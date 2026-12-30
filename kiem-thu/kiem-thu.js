/* Chạy: node kiem-thu/kiem-thu.js [thư mục chứa các đề .txt]
   Kiểm tra bộ đọc đề, cách chấm của back end trên Google Sheet giả, và tệp chuyên đề. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const goc = path.join(__dirname, '..');
const { taoMay } = require('./gia-lap.js'), P = require('../js/phan-tich.js');
const thu = process.argv[2] || path.join(goc, 'de-mau');
const may = taoMay(fs.readFileSync(path.join(goc, 'backend/Code.gs'), 'utf8'));
const goi = (hanhDong, dl) => { const r = JSON.parse(may.goi(JSON.stringify({ hanhDong, ...dl }))); if (!r.ok) throw Object.assign(new Error(r.loi), { ma: r.ma }); return r.duLieu; };
let n = 0; const bai = (ten, f) => { f(); n++; console.log('  đạt', ten); };
const ma = () => 'b' + require('crypto').randomUUID();

assert.throws(() => goi('dangNhap', { matKhau: 'x' }), /chưa cài đặt|Chưa đặt/);
may.datMatKhau('mat-khau-thu');
bai('khách không gọi được chức năng giáo viên', () => { for (const h of ['gvKetQua', 'gvLuuDe', 'gvXemDe', 'gvDanhSachDe', 'gvXoaDe', 'gvLuuHinh', 'gvSuaDe', 'gvXoaKetQua']) { assert.throws(() => goi(h, {}), { ma: 'DANG_NHAP' }); assert.throws(() => goi(h, { ve: 'x'.repeat(72) }), { ma: 'DANG_NHAP' }); } });
bai('không gọi được hàm nội bộ', () => { for (const h of ['luuMatKhau_', 'docDe_', 'constructor', '__proto__', 'toString', 'datMatKhau']) assert.throws(() => goi(h, {}), /Không có chức năng/); });
const { ve } = goi('dangNhap', { matKhau: 'mat-khau-thu' });
const de = {};
for (const t of fs.readdirSync(thu).filter((x) => x.endsWith('.txt'))) {
  const { de: d, loi } = P.docDe(fs.readFileSync(path.join(thu, t), 'utf8'));
  assert.deepStrictEqual(loi, [], t);
  for (const h of JSON.stringify(d).match(/\[\[hinh:hinh\/[^\]]+/g) || []) assert(fs.existsSync(path.join(goc, h.slice(7))), h);
  d.id = goi('gvLuuDe', { ve, de: d }).id; de[t] = d;
}
bai(`lưu ${Object.keys(de).length} đề rồi đọc lại nguyên vẹn`, () => { for (const d of Object.values(de)) { const x = goi('gvXemDe', { ve, id: d.id }); assert.deepStrictEqual(x.phan, JSON.parse(JSON.stringify(d.phan))); assert.strictEqual(x.ten, d.ten); assert.deepStrictEqual(x.soCau.reduce((a, b) => a + b), d.phan.reduce((a, p) => a + p.cau.length, 0)); } });
bai('đề gửi cho học sinh không chứa đáp án hay lời giải', () => { for (const d of Object.values(de)) { const s = JSON.stringify(goi('layDe', { id: d.id })); assert(!/"(dap|td|giai|khac|luuy)"/.test(s)); } });
const dayDu = (d, f) => Object.fromEntries(d.phan.flatMap((p) => p.cau.map((c, i) => [[d.id, p.loai, i].join('|'), f(p.loai, c)])));
const nop = (d, tl, them) => goi('nopBai', { maBai: ma(), hoTen: 'Học sinh thử', idDe: d.id, traLoi: tl, giay: 61, ...them });
bai('làm đúng hết được 10, bỏ trống hết được 0', () => { for (const d of Object.values(de)) { assert.strictEqual(nop(d, dayDu(d, (l, c) => c.dap)).diem, 10); assert.strictEqual(nop(d, {}).diem, 0); } });
const d0 = Object.values(de).find((d) => d.phan.length === 3);
bai('thang điểm phần đúng sai: 0; 0,1; 0,25; 0,5; 1', () => {
  const c = d0.phan[1].cau[0], m = [d0.id, 'DS', 0].join('|'), dao = { Đ: 'S', S: 'Đ' };
  [0, 0.1, 0.25, 0.5, 1].forEach((diem, k) => { const kq = nop(d0, { [m]: [...c.dap].map((x, i) => (i < k ? x : dao[x])).join('') }); assert.strictEqual(kq.cau.find((x) => x.ma === m).d, diem); });
});
bai('trả lời ngắn nhận dấu phẩy, dấu chấm, dấu trừ dài', () => {
  const thuSo = (dap, tl) => { const d = { ten: 't', loai: 'tong-hop', phan: [{ loai: 'TL', cau: [{ de: 'x', cd: '', dap }] }] }; d.id = goi('gvLuuDe', { ve, de: d }).id; const r = nop(d, { [d.id + '|TL|0']: tl }).diem; goi('gvXoaDe', { ve, id: d.id }); return r; };
  assert.strictEqual(thuSo('-7,5', '−7.5'), 10); assert.strictEqual(thuSo('-7,5', '7,5'), 0); assert.strictEqual(thuSo('4,8', ' 4,80 '), 10); assert.strictEqual(thuSo('0', ''), 0); assert.strictEqual(thuSo('12', '12a'), 0);
});
bai('gửi trùng mã bài chỉ ghi một lần', () => { const m = ma(), t = goi('gvKetQua', { ve }).length; nop(d0, {}, { maBai: m }); nop(d0, {}, { maBai: m }); assert.strictEqual(goi('gvKetQua', { ve }).length, t + 1); });
bai('tên bắt đầu bằng dấu = không thành công thức', () => { const k = nop(d0, {}, { hoTen: '=IMPORTXML("x")' }); assert.strictEqual(k.hoTen, 'IMPORTXML("x")'); });
bai('tắt xem lời giải thì bài nộp không trả đáp án, giáo viên vẫn xem được', () => {
  goi('gvSuaDe', { ve, id: d0.id, xemGiai: false });
  const k = nop(d0, {}); assert(!/"(dap|giai|td)"/.test(JSON.stringify(k))); assert(/"dap"/.test(JSON.stringify(goi('xemBai', { ma: k.ma, ve }))));
  goi('gvSuaDe', { ve, id: d0.id, xemGiai: true });
});
bai('đề ẩn thì học sinh không thấy', () => { goi('gvSuaDe', { ve, id: d0.id, hien: false }); assert(!goi('danhSachDe', {}).some((x) => x.id === d0.id)); assert.throws(() => goi('layDe', { id: d0.id }), { ma: 'KHONG_CO_DE' }); goi('gvSuaDe', { ve, id: d0.id, hien: true }); });
bai('luyện nhanh: đúng chuyên đề, không lộ đáp án, chấm được', () => {
  const cd = d0.phan[0].cau[0].cd, l = goi('layLuyen', { chuyenDe: cd, so: 10 }), ds = l.phan.flatMap((p) => p.cau);
  assert(ds.every((c) => c.cd === cd)); assert(!/"dap"/.test(JSON.stringify(l)));
  const tl = {}; ds.forEach((c) => { const [id, lo, i] = c.ma.split('|'); tl[c.ma] = goi('gvXemDe', { ve, id }).phan.find((p) => p.loai === lo).cau[i].dap; });
  assert.strictEqual(goi('nopBai', { maBai: ma(), hoTen: 'A', idDe: 'luyen:' + cd, tenDe: 'Luyện', dsMa: ds.map((c) => c.ma), traLoi: tl }).diem, 10);
});
bai('hình lưu và đọc lại nguyên vẹn, xoá đề thì xoá hình', () => {
  const h = 'data:image/png;base64,' + 'A'.repeat(44978) + '0045' + '='.repeat(0) + '1'.repeat(45000) + '12==';
  const { id } = goi('gvLuuHinh', { ve, duLieu: h }); assert.strictEqual(goi('layHinh', { id }), h);
  const d = goi('gvLuuDe', { ve, de: { ten: 'pdf', loai: 'tong-hop', trang: [id], phan: [{ loai: 'TN', cau: [{ dap: 'A' }] }] } });
  assert.deepStrictEqual(goi('layDe', { id: d.id }).trang, [id]); goi('gvXoaDe', { ve, id: d.id }); assert.throws(() => goi('layHinh', { id }), /Không tìm thấy/);
  assert.throws(() => goi('gvLuuHinh', { ve, duLieu: 'data:image/svg+xml;base64,AAAA' }), /không hợp lệ/);
});
bai('sửa đề ngắn hơn không để sót dữ liệu cũ', () => { const x = goi('gvXemDe', { ve, id: d0.id }); goi('gvLuuDe', { ve, de: { ...x, phan: [x.phan[0]] } }); assert.strictEqual(goi('gvXemDe', { ve, id: d0.id }).phan.length, 1); goi('gvLuuDe', { ve, de: x }); assert.strictEqual(goi('gvXemDe', { ve, id: d0.id }).phan.length, 3); });
bai('sai mật khẩu 5 lần thì khoá tạm', () => { for (let i = 0; i < 5; i++) assert.throws(() => goi('dangNhap', { matKhau: 'sai' }), /chưa đúng/); assert.throws(() => goi('dangNhap', { matKhau: 'mat-khau-thu' }), /quá nhiều lần/); });
bai('chuyên đề: mỗi dạng đủ tên, cách làm, ví dụ, lời giải; công thức nào cũng đọc được', () => {
  const w = {}; new Function('window', fs.readFileSync(path.join(goc, 'js/chuyen-de.js'), 'utf8'))(w);
  const katex = require('../thu-vien/katex/katex.min.js'), cd = w.CHUYEN_DE;
  const canhBao = console.warn; console.warn = () => {}; // chữ có dấu trong \text vẫn hiện đúng, không cần nhắc
  assert.strictEqual(new Set(cd.map((c) => c.id)).size, cd.length);
  for (const nam of ['so25', 'so26']) assert.strictEqual(cd.reduce((t, c) => t + c[nam], 0), 22);
  for (const c of cd) {
    for (const d of c.dang) assert(d.length === 4 && d.every((x) => typeof x === 'string' && x.trim()), `${c.id}: dạng "${d[0]}" thiếu phần`);
    for (const x of [...c.nho, ...c.sai, ...c.dang.flat()]) {
      const khuc = x.split('$'); assert(khuc.length % 2, `${c.id}: thiếu một dấu $ trong "${x.slice(0, 60)}"`);
      for (const t of khuc.filter((_, i) => i % 2)) {
        try { katex.renderToString(t, { throwOnError: true, strict: false, macros: { '\\vt': '\\overrightarrow{#1}' } }); }
        catch (e) { assert.fail(`${c.id}: công thức viết hỏng: ${t}`); }
      }
    }
  }
  console.warn = canhBao;
});
console.log(`Đạt cả ${n} mục.`);
