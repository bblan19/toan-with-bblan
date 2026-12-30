/**
 * Back end của web Toán with bblan, chạy trên Google Apps Script gắn với một Google Sheet.
 *
 * Đáp án và lời giải chỉ nằm trong Google Sheet. Web chỉ nhận được chúng
 * sau khi học sinh đã nộp bài (và đề đó cho phép xem lời giải).
 *
 * Lần đầu: mở Google Sheet, chọn menu "Toán with bblan" > "Đặt mật khẩu giáo viên".
 */

const COT_DE = ['id', 'ten', 'loai', 'chuyenDe', 'thoiGian', 'nguon', 'hien', 'xemGiai', 'soCau', 'capNhat'];
const COT_KET_QUA = ['Mã bài', 'Nộp lúc', 'Họ tên', 'Mã đề', 'Tên đề', 'Điểm', 'Câu đúng', 'Số giây làm', 'Chi tiết'];
const COT_HINH = ['id', 'luc'];
const O_TOI_DA = 45000;        // Một ô Google Sheet chứa tối đa 50 000 ký tự.
const DIEM_TN = 0.25, DIEM_TL = 0.5, DIEM_DS = [0, 0.1, 0.25, 0.5, 1];
const SO_LAN_SAI = 5, KHOA_GIAY = 300, HAN_DANG_NHAP = 21600;

/* ---------- Menu trong Google Sheet ---------- */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Toán with bblan').addItem('Đặt mật khẩu giáo viên', 'datMatKhau').addToUi();
}

function datMatKhau() {
  const ui = SpreadsheetApp.getUi();
  const tl = ui.prompt('Đặt mật khẩu giáo viên', 'Nhập mật khẩu mới (ít nhất 8 ký tự):', ui.ButtonSet.OK_CANCEL);
  if (tl.getSelectedButton() !== ui.Button.OK) return;
  const mk = tl.getResponseText();
  if (mk.length < 8) { ui.alert('Mật khẩu cần ít nhất 8 ký tự. Bạn chọn lại menu để thử lần nữa.'); return; }
  luuMatKhau_(mk);
  ui.alert('Đã lưu mật khẩu. Giờ bạn có thể triển khai ứng dụng web.');
}

function luuMatKhau_(mk) {
  const muoi = Utilities.getUuid();
  PropertiesService.getScriptProperties().setProperties({
    SHEET_ID: SpreadsheetApp.getActive().getId(),
    MAT_KHAU: muoi + ':' + bam_(muoi + mk)
  });
  bang_('De', COT_DE); bang_('KetQua', COT_KET_QUA); bang_('Hinh', COT_HINH);
}

/* ---------- Cổng vào ---------- */

const CONG_KHAI = { danhSachDe, layDe, layLuyen, layHinh, nopBai, xemBai, dangNhap };
const GIAO_VIEN = { gvDanhSachDe, gvXemDe, gvLuuDe, gvSuaDe, gvXoaDe, gvLuuHinh, gvKetQua, gvXoaKetQua };

function doGet() { return tra_({ ok: true, duLieu: 'Back end đang chạy.' }); }

function doPost(e) {
  try {
    const yc = JSON.parse(e.postData.contents);
    const ten = String(yc.hanhDong);
    let ham = Object.prototype.hasOwnProperty.call(CONG_KHAI, ten) ? CONG_KHAI[ten] : null;
    if (!ham && Object.prototype.hasOwnProperty.call(GIAO_VIEN, ten)) {
      if (!laGiaoVien_(yc.ve)) throw loi_('Phiên đăng nhập đã hết hạn. Bạn đăng nhập lại nhé.', 'DANG_NHAP');
      ham = GIAO_VIEN[ten];
    }
    if (!ham) throw loi_('Không có chức năng này.');
    return tra_({ ok: true, duLieu: ham(yc) });
  } catch (err) {
    if (!err.choNguoiDung) console.error(err && err.stack || err);
    return tra_({ ok: false, ma: err.ma || '', loi: err.choNguoiDung ? err.message : 'Máy chủ gặp lỗi. Bạn thử lại sau ít phút.' });
  }
}

function tra_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function loi_(chu, ma) { const e = new Error(chu); e.choNguoiDung = true; e.ma = ma; return e; }

/* ---------- Đọc và ghi Google Sheet ---------- */

let soDangMo_ = null;
function so_() {
  if (soDangMo_) return soDangMo_;
  const id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (!id) throw loi_('Back end chưa cài đặt xong: mở Google Sheet, chọn menu Toán with bblan > Đặt mật khẩu giáo viên.');
  return (soDangMo_ = SpreadsheetApp.openById(id));
}
function bang_(ten, cot) {
  const so = so_();
  let b = so.getSheetByName(ten);
  if (!b) { b = so.insertSheet(ten); b.getRange(1, 1, 1, cot.length).setValues([cot]); b.setFrozenRows(1); }
  return b;
}
/* Google Sheet hiểu chữ bắt đầu bằng = + - @ là công thức, nên bỏ các dấu đó ở đầu tên. */
function sach_(v, dai) { return String(v == null ? '' : v).normalize('NFC').replace(/\s+/g, ' ').replace(/^[\s=+\-@']+/, '').trim().slice(0, dai); }
/* Mỗi mảnh dữ liệu dài mở đầu bằng "|" để Google Sheet không tự đổi thành số, ngày hay công thức. */
function cat_(s) { const r = []; for (let i = 0; i < s.length; i += O_TOI_DA) r.push('|' + s.slice(i, i + O_TOI_DA)); return r; }
function noi_(o) { return o.filter((x) => x !== '').map((x) => String(x).slice(1)).join(''); }
function khoaGhi_(viec) {
  const k = LockService.getScriptLock();
  if (!k.tryLock(20000)) throw loi_('Máy chủ đang bận. Bạn thử lại sau vài giây.');
  try { const kq = viec(); SpreadsheetApp.flush(); return kq; } finally { k.releaseLock(); }
}
function timHang_(b, id) {
  const n = b.getLastRow() - 1;
  if (n < 1) return 0;
  const i = b.getRange(2, 1, n, 1).getValues().findIndex((r) => String(r[0]) === String(id));
  return i < 0 ? 0 : i + 2;
}
function docHang_(b, hang, tu) {
  return noi_(b.getRange(hang, tu, 1, Math.max(1, b.getLastColumn() - tu + 1)).getValues()[0]);
}
function ghiHang_(b, hang, dau, duoi) {
  const gt = dau.concat(cat_(duoi)), den = hang || b.getLastRow() + 1;
  if (b.getMaxRows() < den) b.insertRowsAfter(b.getMaxRows(), 100);
  if (b.getMaxColumns() < gt.length) b.insertColumnsAfter(b.getMaxColumns(), gt.length - b.getMaxColumns());
  if (hang) b.getRange(hang, 1, 1, b.getMaxColumns()).clearContent();
  b.getRange(den, 1, 1, gt.length).setValues([gt]);
}

function dauDe_() {
  const b = bang_('De', COT_DE), n = b.getLastRow() - 1;
  if (n < 1) return [];
  return b.getRange(2, 1, n, COT_DE.length).getValues().map((r) => {
    const o = {};
    COT_DE.forEach((k, i) => { o[k] = r[i]; });
    o.id = String(o.id); o.ten = String(o.ten); o.nguon = String(o.nguon);
    o.hien = o.hien === true || o.hien === 'TRUE'; o.xemGiai = o.xemGiai === true || o.xemGiai === 'TRUE';
    o.soCau = (String(o.soCau).match(/\d+/g) || []).map(Number);
    o.capNhat = o.capNhat ? new Date(o.capNhat).toISOString() : '';
    return o;
  });
}
function docDe_(id, choGiaoVien) {
  const d = dauDe_().find((x) => x.id === String(id));
  if (!d || (!d.hien && !choGiaoVien)) throw loi_('Không tìm thấy đề này. Có thể giáo viên đã ẩn hoặc xoá đề.', 'KHONG_CO_DE');
  const b = bang_('De', COT_DE);
  return Object.assign(JSON.parse(docHang_(b, timHang_(b, id), COT_DE.length + 1)), d);
}

/* ---------- Học sinh: xem đề, làm bài, nộp bài ---------- */

function danhSachDe() {
  return dauDe_().filter((d) => d.hien).map((d) => ({ id: d.id, ten: d.ten, loai: d.loai, chuyenDe: d.chuyenDe, thoiGian: d.thoiGian, nguon: d.nguon, soCau: d.soCau, xemGiai: d.xemGiai, capNhat: d.capNhat }));
}

/* Chỉ chép những phần học sinh được thấy. Không bao giờ gửi cả câu đi rồi mới xoá đáp án. */
function giauDapAn_(c, ma) {
  const o = { ma, de: c.de, cd: c.cd };
  if (c.pa) o.pa = c.pa;
  if (c.y) o.y = c.y;
  if (c.nguon) o.nguon = c.nguon;
  return o;
}

/* Lượt luyện nhanh trộn câu của nhiều đề, nên câu nào cũng ghi lấy từ đâu.
   Câu chưa ghi nguồn riêng thì dùng nguồn của cả đề, kèm số câu để tra lại được. */
function nguonLuyen_(d, loai, i, c) {
  if (c.nguon) return c.nguon;
  const cho = `câu ${i + 1} phần ${{ TN: 'I', DS: 'II', TL: 'III' }[loai]}`;
  return /^(tự soạn|tham khảo)/i.test(d.nguon) ? `${d.nguon} (${d.ten}, ${cho})` : `${d.nguon || d.ten}, ${cho}`;
}

function layDe(yc) {
  const d = docDe_(yc.id, false);
  return {
    id: d.id, ten: d.ten, thoiGian: d.thoiGian, nguon: d.nguon, trang: d.trang || [],
    phan: d.phan.map((p) => ({ loai: p.loai, cau: p.cau.map((c, i) => giauDapAn_(c, [d.id, p.loai, i].join('|'))) }))
  };
}

/* Luyện nhanh: bốc câu cùng chuyên đề từ mọi đề đang hiện và cho xem lời giải. */
function layLuyen(yc) {
  const cd = String(yc.chuyenDe), so = Math.min(20, Math.max(4, Number(yc.so) || 10));
  const kho = [], dau = dauDe_();
  if (dau.length) bang_('De', COT_DE).getDataRange().getValues().slice(1).forEach((r, k) => {
    const d = dau[k];
    if (!d.hien || !d.xemGiai) return;
    const de = JSON.parse(noi_(r.slice(COT_DE.length)));
    if (de.trang && de.trang.length) return;
    de.phan.forEach((p) => p.cau.forEach((c, i) => { if (c.cd === cd) kho.push({ loai: p.loai, cau: Object.assign(giauDapAn_(c, [d.id, p.loai, i].join('|')), { nguon: nguonLuyen_(d, p.loai, i, c) }) }); }));
  });
  if (!kho.length) throw loi_('Chuyên đề này chưa có câu nào để luyện.');
  for (let i = kho.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = kho[i]; kho[i] = kho[j]; kho[j] = t; }
  const chon = kho.slice(0, so);
  const phan = ['TN', 'DS', 'TL'].map((l) => ({ loai: l, cau: chon.filter((x) => x.loai === l).map((x) => x.cau) })).filter((p) => p.cau.length);
  const phut = phan.reduce((t, p) => t + p.cau.length * { TN: 2, DS: 6, TL: 6 }[p.loai], 0);
  return { id: 'luyen:' + cd, ten: '', thoiGian: phut, nguon: '', trang: [], phan };
}

function layHinh(yc) {
  const b = bang_('Hinh', COT_HINH), h = timHang_(b, yc.id);
  if (!h) throw loi_('Không tìm thấy hình.');
  return docHang_(b, h, COT_HINH.length + 1);
}

function so2_(v) { const s = String(v == null ? '' : v).replace(/[$\s{}]/g, '').replace(/[−–]/g, '-').replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : NaN; }

function chamCau_(loai, c, tl) {
  tl = String(tl == null ? '' : tl).slice(0, 20);
  if (loai === 'TN') return { tl, d: tl === c.dap ? DIEM_TN : 0, m: DIEM_TN };
  if (loai === 'DS') {
    const y = [0, 1, 2, 3].map((i) => (tl[i] === c.dap[i] ? 1 : 0));
    return { tl, y, d: DIEM_DS[y.reduce((a, b) => a + b, 0)], m: 1 };
  }
  return { tl, d: Math.abs(so2_(tl) - so2_(c.dap)) < 1e-9 ? DIEM_TL : 0, m: DIEM_TL };
}

function nopBai(yc) {
  const ma = String(yc.maBai || ''), hoTen = sach_(yc.hoTen, 60);
  if (!/^b[\w-]{16,40}$/.test(ma)) throw loi_('Mã bài không hợp lệ. Bạn tải lại trang rồi nộp lại.');
  if (!hoTen) throw loi_('Bạn chưa điền họ tên.');
  const luyen = /^luyen:/.test(String(yc.idDe)), traLoi = yc.traLoi || {};
  const kho = {};
  const lay = (id) => kho[id] || (kho[id] = docDe_(id, !luyen));
  let dsMa;
  if (luyen) {
    dsMa = (Array.isArray(yc.dsMa) ? yc.dsMa : []).map(String).filter((x, i, a) => a.indexOf(x) === i).slice(0, 20);
    if (!dsMa.length) throw loi_('Bài nộp không có câu nào.');
  } else {
    const d = lay(yc.idDe);
    dsMa = [].concat.apply([], d.phan.map((p) => p.cau.map((c, i) => [d.id, p.loai, i].join('|'))));
  }
  const chiTiet = dsMa.map((x) => {
    const t = x.split('|'), d = lay(t[0]);
    if (luyen && !d.xemGiai) throw loi_('Có câu không dùng để luyện được. Bạn tạo lượt luyện mới nhé.');
    const p = d.phan.find((q) => q.loai === t[1]), c = p && p.cau[Number(t[2])];
    if (!c) throw loi_('Đề vừa được giáo viên sửa. Bạn tải lại đề rồi làm lại nhé.');
    return Object.assign({ ma: x, cd: c.cd }, chamCau_(t[1], c, traLoi[x]));
  });
  const dat = chiTiet.reduce((s, x) => s + x.d, 0), toiDa = chiTiet.reduce((s, x) => s + x.m, 0);
  const diem = Math.round(dat / toiDa * 1000 + 1e-6) / 100, dung = chiTiet.filter((x) => x.d === x.m).length;
  const ten = luyen ? sach_(yc.tenDe, 80) || 'Luyện nhanh' : lay(yc.idDe).ten;
  const giay = Math.max(0, Math.min(86400, Math.round(Number(yc.giay) || 0)));
  khoaGhi_(() => {
    const b = bang_('KetQua', COT_KET_QUA);
    // Mạng chập chờn có thể khiến một bài được gửi hai lần; mã bài trùng thì không ghi lại.
    if (!timHang_(b, ma)) ghiHang_(b, 0, [ma, new Date(), hoTen, String(yc.idDe).slice(0, 50), ten, diem, `${dung} trên ${chiTiet.length} câu`, giay, JSON.stringify(chiTiet)], '');
  });
  return xemBai({ ma });
}

function dongKetQua_(r) {
  return { ma: String(r[0]), luc: new Date(r[1]).toISOString(), hoTen: String(r[2]), idDe: String(r[3]), tenDe: String(r[4]), diem: Number(r[5]), dung: chiTietDung_(r[8]), giay: Number(r[7]), chiTiet: JSON.parse(r[8]) };
}
function chiTietDung_(s) { const c = JSON.parse(s); return [c.filter((x) => x.d === x.m).length, c.length]; }

function xemBai(yc) {
  const b = bang_('KetQua', COT_KET_QUA), h = timHang_(b, yc.ma);
  if (!h) throw loi_('Không tìm thấy bài làm này.');
  const kq = dongKetQua_(b.getRange(h, 1, 1, COT_KET_QUA.length).getValues()[0]);
  const gv = laGiaoVien_(yc.ve), kho = {}, luyen = /^luyen:/.test(kq.idDe);
  kq.trang = []; kq.nguon = '';
  kq.cau = kq.chiTiet.map((x) => {
    const t = x.ma.split('|');
    if (!(t[0] in kho)) { try { kho[t[0]] = docDe_(t[0], true); } catch (e) { kho[t[0]] = null; } }
    const d = kho[t[0]], p = d && d.phan.find((q) => q.loai === t[1]), c = p && p.cau[Number(t[2])];
    const o = { loai: t[1], ma: x.ma, cd: x.cd, tl: x.tl, d: x.d, m: x.m, y: x.y };
    if (!c) return o;
    o.cau = giauDapAn_(c, x.ma);
    if (luyen) o.cau.nguon = nguonLuyen_(d, t[1], Number(t[2]), c); else kq.nguon = d.nguon;
    if (d.xemGiai || gv) ['dap', 'dang', 'td', 'giai', 'khac', 'luuy'].forEach((k) => { if (c[k]) o.cau[k] = c[k]; });
    if (d.trang && !kq.trang.length) kq.trang = d.trang;
    return o;
  });
  delete kq.chiTiet;
  return kq;
}

/* ---------- Đăng nhập giáo viên ---------- */

function bam_(s) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)); }

function dangNhap(yc) {
  const nho = CacheService.getScriptCache(), sai = Number(nho.get('sai') || 0);
  if (sai >= SO_LAN_SAI) throw loi_('Nhập sai quá nhiều lần. Bạn đợi 5 phút rồi thử lại.');
  const luu = PropertiesService.getScriptProperties().getProperty('MAT_KHAU');
  if (!luu) throw loi_('Chưa đặt mật khẩu giáo viên. Mở Google Sheet, chọn menu Toán with bblan > Đặt mật khẩu giáo viên.');
  const muoi = luu.split(':')[0];
  if (muoi + ':' + bam_(muoi + String(yc.matKhau || '')) !== luu) {
    nho.put('sai', String(sai + 1), KHOA_GIAY);
    throw loi_('Mật khẩu chưa đúng.');
  }
  nho.remove('sai');
  const ve = Utilities.getUuid() + Utilities.getUuid();
  nho.put('ve:' + ve, '1', HAN_DANG_NHAP);
  return { ve };
}
function laGiaoVien_(ve) { return typeof ve === 'string' && ve.length > 30 && CacheService.getScriptCache().get('ve:' + ve) === '1'; }

/* ---------- Giáo viên: quản lý đề và xem kết quả ---------- */

function gvDanhSachDe() { return dauDe_(); }
function gvXemDe(yc) { return docDe_(yc.id, true); }

function gvLuuDe(yc) {
  const d = yc.de || {};
  if (!d.ten || !Array.isArray(d.phan) || !d.phan.length) throw loi_('Đề chưa đủ thông tin.');
  const chu = (v) => String(v == null ? '' : v);
  const phan = d.phan.map((p) => {
    if (['TN', 'DS', 'TL'].indexOf(p.loai) < 0) throw loi_('Có phần không hợp lệ.');
    return { loai: p.loai, cau: p.cau.map((c) => {
      const o = { de: chu(c.de), cd: chu(c.cd), dap: chu(c.dap) };
      const hopLe = p.loai === 'TN' ? /^[A-D]$/.test(o.dap) : p.loai === 'DS' ? /^[ĐS]{4}$/.test(o.dap) : !isNaN(so2_(o.dap));
      if (!hopLe) throw loi_('Có câu chưa có đáp án hợp lệ.');
      if (p.loai === 'TN') o.pa = (c.pa || []).map(chu);
      if (p.loai === 'DS') o.y = (c.y || []).map(chu);
      ['td', 'giai', 'khac', 'luuy'].forEach((k) => { if (c[k]) o[k] = chu(c[k]); });
      const nguon = sach_(c.nguon, 300);
      if (nguon) o.nguon = nguon;
      const dang = sach_(c.dang, 150);
      if (dang) o.dang = dang;
      return o;
    }) };
  });
  const id = d.id ? String(d.id) : 'd' + Utilities.getUuid().slice(0, 8);
  const dem = ['TN', 'DS', 'TL'].map((l) => (phan.find((p) => p.loai === l) || { cau: [] }).cau.length);
  const dau = [id, sach_(d.ten, 150), d.loai === 'chuyen-de' ? 'chuyen-de' : 'tong-hop', sach_(d.chuyenDe, 40), Math.max(1, Math.min(300, Number(d.thoiGian) || 90)), sach_(d.nguon, 200), d.hien !== false, d.xemGiai !== false, `${dem[0]} TN, ${dem[1]} ĐS, ${dem[2]} TLN`, new Date()];
  return khoaGhi_(() => {
    const b = bang_('De', COT_DE), h = timHang_(b, id);
    if (d.id && !h) throw loi_('Đề này không còn nữa, có thể đã bị xoá.');
    ghiHang_(b, h, dau, JSON.stringify({ phan, trang: (d.trang || []).map(chu) }));
    return { id };
  });
}

function gvSuaDe(yc) {
  return khoaGhi_(() => {
    const b = bang_('De', COT_DE), h = timHang_(b, yc.id);
    if (!h) throw loi_('Không tìm thấy đề.');
    ['hien', 'xemGiai'].forEach((k) => { if (typeof yc[k] === 'boolean') b.getRange(h, COT_DE.indexOf(k) + 1).setValue(yc[k]); });
    return true;
  });
}

function gvXoaDe(yc) {
  return khoaGhi_(() => {
    const b = bang_('De', COT_DE), h = timHang_(b, yc.id);
    if (!h) return true;
    const chu = docHang_(b, h, COT_DE.length + 1), hinh = bang_('Hinh', COT_HINH);
    const ds = (JSON.parse(chu).trang || []).concat((chu.match(/\[\[hinh:anh:[\w-]+\]\]/g) || []).map((x) => x.slice(11, -2)));
    b.deleteRow(h);
    ds.forEach((id) => { const k = timHang_(hinh, id); if (k) hinh.deleteRow(k); });
    return true;
  });
}

function gvLuuHinh(yc) {
  const s = String(yc.duLieu || '');
  if (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s)) throw loi_('Tệp hình không hợp lệ.');
  if (s.length > 2000000) throw loi_('Hình quá lớn. Bạn giảm kích thước rồi thử lại.');
  const id = 'h' + Utilities.getUuid();
  khoaGhi_(() => ghiHang_(bang_('Hinh', COT_HINH), 0, [id, new Date()], s));
  return { id };
}

function gvKetQua() {
  const b = bang_('KetQua', COT_KET_QUA), n = b.getLastRow() - 1;
  if (n < 1) return [];
  return b.getRange(2, 1, n, COT_KET_QUA.length).getValues().map((r) => {
    const k = dongKetQua_(r);
    k.chiTiet = k.chiTiet.map((x) => ({ cd: x.cd, d: x.d, m: x.m }));
    return k;
  });
}

function gvXoaKetQua(yc) {
  return khoaGhi_(() => { const b = bang_('KetQua', COT_KET_QUA), h = timHang_(b, yc.ma); if (h) b.deleteRow(h); return true; });
}
