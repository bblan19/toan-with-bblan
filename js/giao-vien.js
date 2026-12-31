(function () {
  'use strict';
  const { $, $$, esc, so, ngay, main, CD, tenCD, Kho, hienChu, theCau, napAnh, bao, hoi, cho, dinhTuyen, phutGiay, TEN_PHAN } = window.OnToan;
  const P = window.PhanTich, dsCD = CD.map((c) => c.id);

  async function goi(ten, dl) {
    try { return await window.OnToan.goi(ten, Object.assign({ ve: Kho.lay('ve') }, dl)); }
    catch (e) {
      if (e.ma === 'DANG_NHAP') { Kho.xoa('ve'); if (/^#\/giao-vien/.test(location.hash) && !$('#nguon')) { dangNhap(e.message); return new Promise(() => {}); } }
      throw e;
    }
  }

  function mo(a, b) {
    if (!Kho.lay('ve')) return dangNhap();
    if (a === 'de') return trangQuanLyDe();
    if (a === 'them') return trangSoan();
    if (a === 'tep') return trangTep();
    if (a === 'sua') return trangSoan(b);
    return trangKetQua();
  }
  const muc = (chon) => `<h1>Giáo viên</h1><div class="loc" style="margin:14px 0 22px">${[['', 'Kết quả học sinh'], ['de', 'Quản lý đề'], ['them', 'Soạn đề'], ['tep', 'Tải đề lên']].map(([k, t]) => `<a href="#/giao-vien${k ? '/' + k : ''}" ${k === chon ? 'aria-current="page"' : ''}>${t}</a>`).join('')}<button id="ra">Đăng xuất</button></div>`;
  const ganRa = () => { $('#ra').onclick = () => { Kho.xoa('ve'); dinhTuyen(); }; };

  function dangNhap(nhac) {
    if (!window.CAU_HINH.API_URL && !window.GIA_LAP) throw Object.assign(new Error(''), { ma: 'CHUA_NOI' });
    main.innerHTML = `<div style="max-width:420px"><h1>Giáo viên</h1><p class="mo">Xem kết quả học sinh, thêm và sửa đề.</p>
      <form class="khung" id="vao">${nhac ? `<p>${esc(nhac)}</p>` : ''}<label class="o-nhap">Mật khẩu<input type="password" name="mk" required autocomplete="current-password"></label><p id="sai" role="alert" style="color:var(--sai);margin:.6em 0 0"></p><button class="nut" style="margin-top:14px">Đăng nhập</button></form></div>`;
    $('#vao').onsubmit = async (e) => {
      e.preventDefault();
      const nut = $('button', e.target); nut.disabled = true; $('#sai').textContent = '';
      try { Kho.ghi('ve', (await window.OnToan.goi('dangNhap', { matKhau: e.target.mk.value })).ve); dinhTuyen(); }
      catch (err) { nut.disabled = false; $('#sai').textContent = err.message; }
    };
  }

  /* ---------- Kết quả học sinh ---------- */
  const khoaTen = (t) => t.toLocaleLowerCase('vi');
  async function trangKetQua() {
    cho('Đang lấy kết quả…');
    const tatCa = (await goi('gvKetQua')).sort((a, b) => a.luc < b.luc ? 1 : -1);
    const ten = {};
    tatCa.forEach((k) => { ten[khoaTen(k.hoTen)] = ten[khoaTen(k.hoTen)] || k.hoTen; });
    const ds = Object.keys(ten);
    if (!ds.length) { main.innerHTML = muc('') + '<div class="khung"><p>Chưa có học sinh nào nộp bài. Khi có bài đầu tiên, điểm và các dạng còn yếu sẽ hiện ở đây.</p></div>'; return ganRa(); }
    main.innerHTML = muc('') + `<label class="o-nhap" style="max-width:320px">Học sinh<select id="hs">${ds.map((k) => `<option value="${esc(k)}">${esc(ten[k])}</option>`).join('')}</select></label><div id="ho-so"></div>`;
    ganRa();
    const ve = () => hoSo(tatCa.filter((k) => khoaTen(k.hoTen) === $('#hs').value));
    $('#hs').onchange = ve;
    ve();
  }

  function hoSo(ds) {
    const de = ds.filter((k) => !/^luyen:/.test(k.idDe)), cuoi = de.slice().reverse();
    const cd = {};
    ds.forEach((k) => k.chiTiet.forEach((c) => { const t = cd[c.cd] = cd[c.cd] || { d: 0, m: 0, n: 0 }; t.d += c.d; t.m += c.m; t.n++; }));
    const hang = Object.entries(cd).filter(([id]) => dsCD.includes(id)).map(([id, t]) => ({ id, tl: t.d / t.m, n: t.n })).sort((a, b) => a.tl - b.tl);
    const tb = de.length ? de.reduce((s, k) => s + k.diem, 0) / de.length : null;
    $('#ho-so').innerHTML = `<div class="so-lieu"><div><b>${ds.length}</b><span class="nho">bài đã nộp</span></div>${de.length ? `<div><b>${so(de[0].diem)}</b><span class="nho">điểm đề gần nhất</span></div><div><b>${so(tb)}</b><span class="nho">điểm trung bình các đề</span></div>` : ''}</div>
      <div class="khung"><h2>Điểm qua từng đề</h2><p class="nho">Không tính các lượt luyện nhanh.</p><div class="bieu-do" id="tien-bo"></div></div>
      <div class="khung" style="margin-top:18px"><h2>Mức đạt theo chuyên đề</h2><p class="nho">Phần trăm số điểm đạt được, xếp từ thấp lên cao. Chuyên đề mới làm dưới 4 câu thì con số chưa nói lên nhiều.</p>
        <div class="thanh-ngang">${hang.map((h) => `<span>${esc(tenCD(h.id))}</span><div class="ray" title="${esc(tenCD(h.id))}: ${Math.round(h.tl * 100)}% điểm, ${h.n} câu"><div><i style="width:${h.tl * 100}%"></i></div><span>${Math.round(h.tl * 100)}%, ${h.n} câu</span></div>`).join('')}</div></div>
      <div class="khung cuon" style="margin-top:18px"><h2>Các bài đã nộp</h2><table class="bang-kq"><thead><tr><th>Nộp lúc</th><th>Đề</th><th class="phai">Điểm</th><th class="phai">Câu đúng</th><th class="phai">Thời gian</th><th></th></tr></thead><tbody>${ds.map((k) => `<tr><td class="mot-dong" data-nhan="Nộp lúc">${ngay(k.luc)}</td><td class="ten-de">${esc(k.tenDe)}</td><td class="phai" data-nhan="Điểm"><b>${so(k.diem)}</b></td><td class="phai" data-nhan="Câu đúng">${k.dung[0]}/${k.dung[1]}</td><td class="phai" data-nhan="Thời gian">${phutGiay(k.giay)}</td><td><div class="hang" style="flex-wrap:nowrap"><a class="nut phu gon" href="#/bai/${esc(k.ma)}">Xem bài</a><button class="nut nhe gon" data-xoa="${esc(k.ma)}">Xoá</button></div></td></tr>`).join('')}</tbody></table></div>`;
    veTienBo($('#tien-bo'), cuoi);
    $$('[data-xoa]').forEach((b) => { b.onclick = async () => {
      if (!await hoi('Xoá kết quả bài này? Việc này không hoàn tác được.', 'Xoá kết quả', 'Giữ lại')) return;
      try { await goi('gvXoaKetQua', { ma: b.dataset.xoa }); bao('Đã xoá kết quả.'); trangKetQua(); } catch (e) { bao(e.message); }
    }; });
  }

  function veTienBo(o, ds) {
    if (ds.length < 2) { o.innerHTML = '<p style="margin:.8em 0 0">Cần ít nhất hai đề đã nộp để vẽ đường tiến bộ.</p>'; return; }
    const W = Math.max(320, o.clientWidth), H = 230, t = 12, d = 30, l = 30, r = 44;
    const x = (i) => l + i * (W - l - r) / (ds.length - 1), y = (v) => t + (10 - v) * (H - t - d) / 10;
    const cuoi = ds.length - 1, buoc = Math.ceil(ds.length / Math.max(2, Math.floor(W / 90)));
    o.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Điểm qua ${ds.length} đề, từ ${so(ds[0].diem)} đến ${so(ds[cuoi].diem)}">
      ${[0, 5, 10].map((v) => `<line x1="${l}" x2="${W - r}" y1="${y(v)}" y2="${y(v)}" stroke="#d7e1f1"/><text x="${l - 8}" y="${y(v) + 4}" text-anchor="end" font-size="12" fill="#4f5d7c">${v}</text>`).join('')}
      <polyline points="${ds.map((k, i) => `${x(i)},${y(k.diem)}`).join(' ')}" fill="none" stroke="#1557d6" stroke-width="2" stroke-linejoin="round"/>
      ${ds.map((k, i) => `<circle cx="${x(i)}" cy="${y(k.diem)}" r="5" fill="#1557d6" stroke="#fff" stroke-width="2"/>${i % buoc === 0 ? `<text x="${x(i)}" y="${H - 8}" text-anchor="middle" font-size="12" fill="#4f5d7c">${ngay(k.luc).match(/\d+\/\d+/)[0]}</text>` : ''}`).join('')}
      <text x="${x(cuoi) + 10}" y="${y(ds[cuoi].diem) + 5}" font-size="14" font-weight="700" fill="#0e1b3a">${so(ds[cuoi].diem)}</text></svg><div class="chu-thich"></div>`;
    const ct = $('.chu-thich', o), svg = $('svg', o);
    const chi = (e) => {
      const b = svg.getBoundingClientRect(), i = Math.max(0, Math.min(cuoi, Math.round(((e.clientX - b.left) / b.width * W - l) / ((W - l - r) / cuoi)))), k = ds[i];
      ct.innerHTML = `<b>${so(k.diem)} điểm</b><br>${esc(k.tenDe)}<br>${ngay(k.luc)}`;
      ct.style.left = Math.max(100, Math.min(b.width - 100, x(i) / W * b.width)) + 'px'; ct.style.top = y(k.diem) / H * b.height + 'px'; ct.classList.add('hien');
    };
    svg.onpointermove = svg.onpointerdown = chi;
    svg.onpointerleave = () => ct.classList.remove('hien');
  }

  /* ---------- Quản lý đề ---------- */
  async function trangQuanLyDe() {
    cho('Đang lấy danh sách đề…');
    const ds = (await goi('gvDanhSachDe')).reverse();
    main.innerHTML = muc('de') + (ds.length ? `<div class="khung cuon"><table class="bang-kq"><thead><tr><th>Đề</th><th>Số câu</th><th>Học sinh thấy đề</th><th>Cho xem lời giải</th><th></th></tr></thead><tbody>${ds.map((d) => `<tr><td class="ten-de"><b>${esc(d.ten)}</b><br><span class="nho">${d.loai === 'chuyen-de' ? 'Theo dạng: ' + esc(tenCD(d.chuyenDe)) : 'Tổng hợp'}</span></td><td class="mot-dong" data-nhan="Số câu">${d.soCau.join(' + ')}</td>
      ${['hien', 'xemGiai'].map((k) => `<td data-nhan="${k === 'hien' ? 'Học sinh thấy đề' : 'Cho xem lời giải'}"><label class="hang" style="min-height:44px;flex-wrap:nowrap"><input type="checkbox" style="width:20px;height:20px;accent-color:var(--chinh)" data-id="${esc(d.id)}" data-k="${k}" ${d[k] ? 'checked' : ''} aria-label="${k === 'hien' ? 'Học sinh thấy đề' : 'Cho xem lời giải'}: ${esc(d.ten)}"></label></td>`).join('')}
      <td><div class="hang" style="flex-wrap:nowrap"><button class="nut phu gon" data-chep="${esc(d.id)}">Chép liên kết</button><a class="nut nhe gon" href="#/giao-vien/sua/${esc(d.id)}">Sửa</a><button class="nut nhe gon" data-xoa="${esc(d.id)}" data-ten="${esc(d.ten)}">Xoá</button></div></td></tr>`).join('')}</tbody></table></div>`
      : '<div class="khung"><p>Chưa có đề nào.</p><a class="nut" href="#/giao-vien/tep">Tải đề lên</a></div>');
    ganRa();
    $$('[data-chep]').forEach((b) => { b.onclick = async () => {
      const u = location.href.split('#')[0] + '#/lam/' + b.dataset.chep;
      try { await navigator.clipboard.writeText(u); bao('Đã chép liên kết của đề, bạn dán vào tin nhắn gửi học sinh.'); } catch (e) { bao('Liên kết của đề: ' + u); }
    }; });
    $$('[data-k]').forEach((o) => { o.onchange = async () => {
      try { await goi('gvSuaDe', { id: o.dataset.id, [o.dataset.k]: o.checked }); bao('Đã lưu.'); } catch (e) { o.checked = !o.checked; bao(e.message); }
    }; });
    $$('[data-xoa]').forEach((b) => { b.onclick = async () => {
      if (!await hoi(`Xoá "${b.dataset.ten}"? Điểm đã nộp vẫn còn, nhưng không xem lại được nội dung câu hỏi.`, 'Xoá đề', 'Giữ lại')) return;
      try { await goi('gvXoaDe', { id: b.dataset.xoa }); bao('Đã xoá đề.'); trangQuanLyDe(); } catch (e) { bao(e.message); }
    }; });
  }

  /* ---------- Các ô thông tin chung của một đề ---------- */
  const chonCD = (v, trong) => `<option value="">${trong}</option>` + CD.map((c) => `<option value="${c.id}" ${c.id === v ? 'selected' : ''}>${esc(c.ten)}</option>`).join('');
  const truong = (d) => `<div class="truong"><label class="o-nhap" style="grid-column:1/-1">Tên đề<input type="text" name="ten" maxlength="150" value="${esc(d.ten)}"></label>
    <label class="o-nhap">Loại<select name="loai"><option value="tong-hop">Đề tổng hợp</option><option value="chuyen-de" ${d.loai === 'chuyen-de' ? 'selected' : ''}>Đề theo dạng</option></select></label>
    <label class="o-nhap">Chuyên đề của cả đề<select name="chuyenDe">${chonCD(d.chuyenDe, 'Nhiều chuyên đề')}</select></label>
    <label class="o-nhap">Thời gian (phút)<input type="number" name="thoiGian" min="1" max="300" value="${d.thoiGian}"></label>
    <label class="o-nhap">Nguồn của cả đề<input type="text" name="nguon" maxlength="200" placeholder="Đề thi thử Sở A năm 2027, mã 101" value="${esc(d.nguon)}"></label></div>`;
  const docTruong = (f) => ({ ten: f.ten.value.trim(), loai: f.loai.value, chuyenDe: f.chuyenDe.value, thoiGian: Number(f.thoiGian.value) || 90, nguon: f.nguon.value.trim() });
  const hopLoi = (loi) => loi.length ? `<div class="bao-loi"><b>Cần sửa ${loi.length} chỗ trước khi đăng</b><ul>${loi.slice(0, 12).map((x) => `<li>${esc(x)}</li>`).join('')}${loi.length > 12 ? `<li>và ${loi.length - 12} chỗ khác</li>` : ''}</ul></div>` : '';

  const MAU = `PHẦN I

Câu 1.
Chuyên đề: ham-so
Nguồn: Tự soạn
Hàm số $y=x^3-3x$ đạt cực đại tại
A. $x=1$
B. $x=-1$
C. $x=2$
D. $x=0$
Đáp án: B
Tư duy: Giải $y'=0$ rồi xét dấu.
Lời giải: $y'=3x^2-3=0\\Leftrightarrow x=\\pm1$. $y'$ đổi dấu từ dương sang âm tại $x=-1$.

PHẦN II

Câu 1.
Chuyên đề: xac-suat-dk
Một hộp có 3 bi đỏ và 2 bi xanh. Lấy lần lượt hai viên bi, không trả lại.
a) Xác suất viên thứ nhất màu đỏ là $0{,}6$.
b) Biết viên thứ nhất màu đỏ, xác suất viên thứ hai màu đỏ là $0{,}5$.
c) Xác suất cả hai viên màu đỏ là $0{,}36$.
d) Xác suất hai viên khác màu là $0{,}6$.
Đáp án: ĐĐSĐ
Lời giải: c) $0{,}6\\cdot0{,}5=0{,}3$.

PHẦN III

Câu 1.
Chuyên đề: nguyen-ham
Tính $\\displaystyle\\int_0^3 2x\\,dx$.
Đáp án: 9
Lời giải: $x^2\\Big|_0^3=9$.
`;

  /* ---------- Soạn đề bằng chữ ---------- */
  async function trangSoan(id) {
    let goc = { ten: '', loai: 'tong-hop', chuyenDe: '', thoiGian: 90, nguon: '' }, chu = Kho.lay('nhap', '');
    if (id) {
      cho('Đang mở đề…');
      goc = await goi('gvXemDe', { id });
      if (goc.trang && goc.trang.length) return trangTep(goc);
      chu = P.vietDe(goc); chu = chu.slice(chu.indexOf('PHẦN'));
    }
    main.innerHTML = muc(id ? 'de' : 'them') + `<h2>${id ? 'Sửa đề' : 'Soạn đề mới'}</h2><p class="mo">Gõ hoặc dán đề vào khung bên trái, bản xem trước hiện ngay bên cạnh. Công thức đặt giữa hai dấu $, viết theo LaTeX.</p>
      <form id="soan">${truong(goc)}<div class="soan" style="margin-top:18px"><div>
        <div class="hang" style="margin-bottom:8px"><label class="nut nhe gon">Chèn hình<input type="file" accept="image/*" id="chen" hidden></label>${id ? '' : '<button type="button" class="nut nhe gon" id="mau">Điền đề mẫu</button>'}</div>
        <textarea id="nguon" rows="26" spellcheck="false" aria-label="Nội dung đề" placeholder="PHẦN I&#10;&#10;Câu 1.&#10;Đề bài…&#10;A. …&#10;B. …&#10;C. …&#10;D. …&#10;Đáp án: B&#10;Lời giải: …">${esc(chu)}</textarea>
        <details style="margin-top:8px"><summary>Ghi nguồn cho từng câu</summary><p class="nho">Thêm một dòng ngay dưới dòng <code>Câu 1.</code></p><p class="nho">Lấy nguyên văn: <code>Nguồn: Đề thi thử Sở A năm 2027, mã 101, câu 5 phần I</code><br>Đã đổi số liệu: <code>Tham khảo: câu 5 phần I, đề thi thử Sở A năm 2027, mã 101</code><br>Tự viết: <code>Nguồn: Tự soạn</code></p></details>
        <details style="margin-top:8px"><summary>Mã các chuyên đề</summary><p class="nho">Thêm dòng <code>Chuyên đề: mã</code> dưới mỗi câu để biết học sinh yếu dạng nào.</p><p class="nho">${CD.map((c) => `<code>${c.id}</code> ${esc(c.ten)}`).join('<br>')}</p></details></div>
        <div><div id="loi"></div><div class="xem-truoc" id="xem"></div></div></div>
      <div class="hang" style="margin-top:16px"><button class="nut" id="dang">${id ? 'Lưu thay đổi' : 'Đăng đề'}</button></div></form>`;
    ganRa();
    const f = $('#soan'), o = $('#nguon');
    let hen, de;
    const xem = () => {
      const t = docTruong(f), kq = P.docDe(`Chuyên đề: ${t.chuyenDe}\n` + o.value);
      de = Object.assign(kq.de, t);
      const loi = o.value.trim() ? P.kiemDe(de, dsCD) : [];
      $('#loi').innerHTML = hopLoi(loi);
      $('#xem').innerHTML = de.phan.length ? de.phan.map((p) => `<h2 class="dau-phan">${TEN_PHAN[p.loai]}</h2>${p.cau.map((c, i) => theCau(p, Object.assign({ ma: 'x' }, c, p.loai === 'TN' ? { pa: c.pa.concat(['', '', '', '']).slice(0, 4) } : {}), i).replace('</article>', `<p class="dap-so"><b>Đáp án: ${esc(c.dap) || 'chưa có'}</b> <span class="nhan">${esc(tenCD(c.cd))}</span></p>${['td', 'giai', 'khac', 'luuy'].filter((k) => c[k]).map((k) => `<div class="chu">${hienChu(c[k])}</div>`).join('')}</article>`)).join('')}`).join('') : '<p class="nho">Bản xem trước của đề sẽ hiện ở đây.</p>';
      napAnh($('#xem'));
      return loi;
    };
    f.oninput = () => { if (!id) Kho.ghi('nhap', o.value); clearTimeout(hen); hen = setTimeout(xem, 350); };
    if ($('#mau')) $('#mau').onclick = async () => { if (!o.value.trim() || await hoi('Thay nội dung đang soạn bằng đề mẫu?', 'Thay bằng đề mẫu')) { o.value = MAU; f.oninput(); } };
    $('#chen').onchange = async (e) => {
      const tep = e.target.files[0]; e.target.value = '';
      if (!tep) return;
      try { bao('Đang tải hình lên…'); const r = await goi('gvLuuHinh', { duLieu: await thuNho(tep, 900) }); const v = o.selectionStart; o.setRangeText(`\n[[hinh:anh:${r.id}]]\n`, v, o.selectionEnd, 'end'); f.oninput(); bao('Đã chèn hình.'); }
      catch (err) { bao(err.message); }
    };
    f.onsubmit = async (e) => {
      e.preventDefault();
      const loi = xem();
      if (!o.value.trim() || loi.length) { $('#loi').scrollIntoView({ block: 'center' }); if (!o.value.trim()) bao('Bạn chưa nhập nội dung đề.'); return; }
      await dang(id ? Object.assign({ id, hien: goc.hien, xemGiai: goc.xemGiai }, de, { hien: goc.hien, xemGiai: goc.xemGiai }) : de, $('#dang'), () => { if (!id) Kho.xoa('nhap'); });
    };
    xem();
  }
  async function dang(de, nut, sau) {
    const chu = nut.textContent; nut.disabled = true; nut.textContent = 'Đang lưu…';
    try { await goi('gvLuuDe', { de }); sau(); bao('Đã lưu đề.'); location.hash = '#/giao-vien/de'; }
    catch (e) { nut.disabled = false; nut.textContent = chu; bao(e.message + ' Nội dung vẫn còn trên trang này.'); }
  }

  /* ---------- Tải đề lên: tệp chữ, PDF hoặc ảnh ---------- */
  function thuNho(nguon, rong) {
    return new Promise((xong, hong) => {
      const u = URL.createObjectURL(nguon), x = new Image();
      x.onload = () => { const tl = Math.min(1, rong / x.naturalWidth), c = document.createElement('canvas'); c.width = Math.round(x.naturalWidth * tl); c.height = Math.round(x.naturalHeight * tl); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(x, 0, 0, c.width, c.height); URL.revokeObjectURL(u); xong(nenAnh(c)); };
      x.onerror = () => { URL.revokeObjectURL(u); hong(new Error('Không đọc được hình này.')); };
      x.src = u;
    });
  }
  function nenAnh(c) { const w = c.toDataURL('image/webp', 0.82); return /^data:image\/webp/.test(w) ? w : c.toDataURL('image/jpeg', 0.82); }
  async function trangPdf(tep) {
    if (window.GIA_LAP) throw new Error('Bản xem thử này không đọc được PDF, bạn thử bằng ảnh nhé.');
    const pdf = await import(new URL('thu-vien/pdfjs/pdf.min.js', document.baseURI).href);
    pdf.GlobalWorkerOptions.workerSrc = new URL('thu-vien/pdfjs/pdf.worker.min.js', document.baseURI).href;
    let t;
    try { t = await pdf.getDocument({ data: await tep.arrayBuffer() }).promise; } catch (e) { throw new Error(`Không mở được "${tep.name}". Tệp có thể bị hỏng hoặc có mật khẩu.`); }
    if (t.numPages > 20) throw new Error(`"${tep.name}" có ${t.numPages} trang. Mỗi đề nhận tối đa 20 trang.`);
    const ra = [];
    for (let i = 1; i <= t.numPages; i++) {
      const tr = await t.getPage(i), v = tr.getViewport({ scale: 1240 / tr.getViewport({ scale: 1 }).width }), c = document.createElement('canvas');
      c.width = v.width; c.height = v.height;
      await tr.render({ canvasContext: c.getContext('2d'), viewport: v }).promise;
      ra.push(nenAnh(c));
    }
    return ra;
  }

  function trangTep(sua) {
    main.innerHTML = muc(sua ? 'de' : 'tep') + (sua ? '<h2>Sửa đề</h2><p class="mo">Bạn sửa được thông tin và đáp án. Muốn thay các trang đề, hãy tải lên thành đề mới.</p>' : `<h2>Tải đề lên</h2><p class="mo">Chọn tệp PDF hoặc ảnh chụp đề, rồi điền đáp án: học sinh đọc đề trên trang và tô vào phiếu. Tệp chữ (.txt) viết theo mẫu của mục Soạn đề thì được đăng thẳng, chọn nhiều tệp cùng lúc cũng được.</p>
      <label class="nut">Chọn tệp<input type="file" id="tep" accept=".txt,.pdf,image/*,text/plain,application/pdf" multiple hidden></label>`) + '<div id="sau"></div>';
    ganRa();
    if (sua) return oDapAn(sua, sua.trang.map((t) => `<img data-anh="${esc(t)}" alt="Trang đề">`).join(''));
    $('#tep').onchange = async (e) => {
      const ds = [...e.target.files]; e.target.value = '';
      const o = $('#sau'), chu = ds.filter((t) => /\.txt$/i.test(t.name)), hinh = ds.filter((t) => /\.pdf$/i.test(t.name) || /^image\//.test(t.type));
      if (chu.length) return dangTepChu(o, chu);
      if (!hinh.length) { bao('Chỉ nhận tệp .txt, .pdf hoặc ảnh. Tệp Word bạn lưu thành PDF rồi tải lên nhé.'); return; }
      o.innerHTML = '<p class="cho">Đang đọc tệp…</p>';
      try {
        const trang = [];
        for (const t of hinh.sort((a, b) => a.name.localeCompare(b.name, 'vi', { numeric: true }))) trang.push(...(/\.pdf$/i.test(t.name) ? await trangPdf(t) : [await thuNho(t, 1240)]));
        oDapAn({ ten: hinh[0].name.replace(/\.\w+$/, '').replace(/[_-]+/g, ' '), loai: 'tong-hop', chuyenDe: '', thoiGian: 90, nguon: '', phan: [], moi: trang }, trang.map((t) => `<img src="${t}" alt="Trang đề">`).join(''));
      } catch (err) { o.innerHTML = `<div class="bao-loi" style="margin-top:16px">${esc(err.message)}</div>`; }
    };
  }

  async function dangTepChu(o, ds) {
    const kq = await Promise.all(ds.map(async (t) => { const { de } = P.docDe(await t.text()); if (!de.ten) de.ten = t.name.replace(/\.txt$/i, ''); return { tep: t.name, de, loi: P.kiemDe(de, dsCD) }; }));
    // Đề trùng tên với đề đang có thì thay nội dung đề cũ, giữ liên kết, điểm đã nộp và các ô ẩn hiện.
    o.innerHTML = '<p class="cho">Đang so với các đề đang có…</p>';
    let dangCo;
    try { dangCo = await goi('gvDanhSachDe'); } catch (err) { o.innerHTML = `<div class="bao-loi" style="margin-top:16px">${esc(err.message)}</div>`; return; }
    kq.forEach((k) => { const cu = dangCo.filter((d) => d.ten === k.de.ten); if (cu.length === 1) { k.cu = true; Object.assign(k.de, { id: cu[0].id, hien: cu[0].hien, xemGiai: cu[0].xemGiai }); } });
    const tot = kq.filter((k) => !k.loi.length);
    o.innerHTML = `<ul class="ds-de" style="margin-top:18px">${kq.map((k, i) => `<li><div class="than"><b>${esc(k.de.ten)}</b><p class="nho">${esc(k.tep)}. ${k.de.phan.reduce((s, p) => s + p.cau.length, 0)} câu</p>${k.loi.length ? hopLoi(k.loi) : ''}</div><span class="nhan ${k.loi.length ? '' : 'tot'}" data-tt="${i}">${k.loi.length ? 'Chưa đăng được' : k.cu ? 'Sẽ thay đề đang có' : 'Đề mới'}</span></li>`).join('')}</ul>${tot.length ? `<button class="nut" id="dang-het" style="margin-top:16px">Đăng ${tot.length} đề</button>` : ''}`;
    if (!tot.length) return;
    $('#dang-het').onclick = async (e) => {
      const nut = e.target; nut.disabled = true;
      let xong = 0;
      for (const [i, k] of kq.entries()) {
        if (k.loi.length || k.xong) continue;
        const tt = $(`[data-tt="${i}"]`, o);
        nut.textContent = `Đang đăng ${xong + 1} trên ${tot.length}…`;
        try { await goi('gvLuuDe', { de: k.de }); k.xong = true; tt.textContent = 'Đã đăng'; } catch (err) { tt.textContent = 'Lỗi: ' + err.message; tt.classList.remove('tot'); }
        xong++;
      }
      const con = tot.filter((k) => !k.xong).length;
      if (con) { nut.disabled = false; nut.textContent = `Đăng lại ${con} đề`; } else { nut.remove(); bao(`Đã đăng ${tot.length} đề.`); o.insertAdjacentHTML('beforeend', '<p style="margin-top:16px"><a class="nut" href="#/giao-vien/de">Xem danh sách đề</a></p>'); }
    };
  }

  function oDapAn(d, hinh) {
    const cu = (l) => (d.phan.find((p) => p.loai === l) || { cau: [] }).cau;
    const dem = d.phan.length ? [cu('TN').length, cu('DS').length, cu('TL').length] : [12, 4, 6];
    $('#sau').innerHTML = `<div class="trang-nho">${hinh}</div><form id="fd" style="margin-top:20px">${truong(d)}
      <h2 class="day">Đáp án</h2><div class="truong" style="margin-top:10px">${['Phần I, số câu', 'Phần II, số câu', 'Phần III, số câu'].map((t, i) => `<label class="o-nhap">${t}<input type="number" min="0" max="50" data-dem="${i}" value="${dem[i]}"></label>`).join('')}</div>
      <p class="nho" style="margin-top:12px">Phần I ghi một chữ A đến D. Phần II ghi bốn chữ, ví dụ ĐSSĐ. Phần III ghi số, ví dụ -7,5. Dán cả dãy đáp án vào ô câu 1 thì các ô sau tự điền.</p><div id="o-dap"></div>
      <div id="loi" style="margin-top:14px"></div><button class="nut" id="dang" style="margin-top:14px">${d.id ? 'Lưu thay đổi' : 'Đăng đề'}</button></form>`;
    napAnh($('#sau'));
    const f = $('#fd'), LO = ['TN', 'DS', 'TL'];
    const doc = () => LO.map((l) => $$(`[data-l="${l}"]`, f).map((x) => ({ dap: x.value, cd: $('select', x.parentElement).value })));
    const veO = (gt) => {
      $('#o-dap').innerHTML = LO.map((l, i) => { const n = Math.min(50, Number($(`[data-dem="${i}"]`, f).value) || 0); return n ? `<h3 style="margin:16px 0 8px">${TEN_PHAN[l]}</h3><div class="bang-dap">${Array.from({ length: n }, (_, j) => { const c = gt[i][j] || { dap: '', cd: '' }; return `<div class="d"><span>Câu ${j + 1}</span><input type="text" data-l="${l}" value="${esc(c.dap)}" autocomplete="off" aria-label="Đáp án ${TEN_PHAN[l].split('.')[0]} câu ${j + 1}"><select aria-label="Chuyên đề câu ${j + 1}">${chonCD(c.cd, 'Chưa phân loại')}</select></div>`; }).join('')}</div>` : ''; }).join('');
    };
    veO(LO.map((l) => cu(l)));
    $$('[data-dem]', f).forEach((x) => { x.onchange = () => veO(doc()); });
    const xoaLoi = () => { $('#loi').innerHTML = ''; };
    f.addEventListener('input', xoaLoi);
    f.addEventListener('paste', (e) => {
      const l = e.target.dataset.l; if (!l) return;
      const s = e.clipboardData.getData('text').normalize('NFC').trim();
      const manh = l === 'TN' ? (s.replace(/\d+\s*[.\-:)]?/g, ' ').toUpperCase().match(/[A-D]/g) || []) : l === 'DS' ? (P.chuanHoaDS(s).match(/.{4}/g) || []) : s.split(/[;\n\t]+/).map((x) => x.trim()).filter(Boolean);
      if (manh.length < 2) return;
      e.preventDefault();
      const o = $$(`[data-l="${l}"]`, f), dau = o.indexOf(e.target);
      manh.forEach((v, i) => { if (o[dau + i]) o[dau + i].value = v; });
      xoaLoi();
    });
    f.onsubmit = async (e) => {
      e.preventDefault();
      const t = docTruong(f), v = doc();
      const phan = LO.map((l, i) => ({ loai: l, cau: v[i].map((c) => Object.assign({ de: '', cd: c.cd || t.chuyenDe, dap: l === 'TN' ? c.dap.trim().toUpperCase() : l === 'DS' ? P.chuanHoaDS(c.dap) : c.dap.trim() }, l === 'TN' ? { pa: [] } : l === 'DS' ? { y: [] } : {})) })).filter((p) => p.cau.length);
      const de = Object.assign({ phan, trang: d.trang || [] }, t, d.id ? { id: d.id, hien: d.hien, xemGiai: d.xemGiai } : {});
      const loi = P.kiemDe(Object.assign({}, de, { trang: ['co'] }), dsCD);
      $('#loi').innerHTML = hopLoi(loi);
      if (loi.length) return;
      const nut = $('#dang'); nut.disabled = true;
      try {
        d.daTai = d.daTai || [];
        for (let i = d.daTai.length; i < (d.moi || []).length; i++) { nut.textContent = `Đang tải trang ${i + 1} trên ${d.moi.length}…`; d.daTai.push((await goi('gvLuuHinh', { duLieu: d.moi[i] })).id); }
        if (d.moi) de.trang = d.daTai;
      } catch (err) { nut.disabled = false; nut.textContent = 'Đăng lại'; bao(err.message); return; }
      await dang(de, nut, () => {});
    };
  }

  window.GiaoVien = { mo };
})();
