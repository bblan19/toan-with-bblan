(function () {
  'use strict';
  const $ = (s, g) => (g || document).querySelector(s);
  const $$ = (s, g) => [...(g || document).querySelectorAll(s)];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const so = (x, le = 2) => Number(x).toLocaleString('vi-VN', { maximumFractionDigits: le });
  const ngay = (s) => new Date(s).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const main = $('#noi-dung');
  const CD = window.CHUYEN_DE, tenCD = (id) => (CD.find((c) => c.id === id) || {}).ten || 'Chưa phân loại';
  const TEN_PHAN = { TN: 'Phần I. Chọn một phương án', DS: 'Phần II. Đúng hay sai', TL: 'Phần III. Trả lời ngắn' };

  /* ---------- Bộ nhớ trên máy của học sinh ---------- */
  const tam = {};
  const Kho = {
    lay(k, md) { try { const v = localStorage.getItem('on-toan:' + k); if (v !== null) return JSON.parse(v); } catch (e) { /* trình duyệt chặn bộ nhớ */ } return k in tam ? tam[k] : md; },
    ghi(k, v) { tam[k] = v; try { localStorage.setItem('on-toan:' + k, JSON.stringify(v)); } catch (e) { /* vẫn dùng được trong lần mở này */ } },
    xoa(k) { delete tam[k]; try { localStorage.removeItem('on-toan:' + k); } catch (e) { /* bỏ qua */ } }
  };

  /* ---------- Gọi back end ---------- */
  /* Các lượt chỉ để dựng trang: nếu người dùng đã sang trang khác thì bỏ kết quả về muộn. */
  const CHI_XEM = ['danhSachDe', 'layDe', 'layLuyen', 'xemBai', 'gvDanhSachDe', 'gvXemDe', 'gvKetQua'];
  async function goi(hanhDong, duLieu) {
    const luc = luot;
    try { return await goiMay(hanhDong, duLieu); }
    finally { if (luc !== luot && CHI_XEM.includes(hanhDong)) await new Promise(() => {}); }
  }
  async function goiMay(hanhDong, duLieu) {
    const yc = JSON.stringify(Object.assign({ hanhDong }, duLieu));
    let r;
    if (window.GIA_LAP) r = JSON.parse(await window.GIA_LAP(yc));
    else {
      const url = window.CAU_HINH.API_URL;
      if (!url) throw Object.assign(new Error('Web chưa được nối với back end nên chưa lấy được đề.'), { ma: 'CHUA_NOI' });
      const bo = new AbortController(), hen = setTimeout(() => bo.abort(), 60000);
      // Gửi dạng chữ thường (không khai báo JSON) để trình duyệt không hỏi trước, vì Apps Script không trả lời loại yêu cầu đó.
      try { r = await (await fetch(url, { method: 'POST', body: yc, signal: bo.signal })).json(); }
      catch (e) { throw new Error('Không kết nối được máy chủ. Bạn kiểm tra mạng rồi thử lại.'); }
      finally { clearTimeout(hen); }
    }
    if (!r.ok) throw Object.assign(new Error(r.loi), { ma: r.ma });
    return r.duLieu;
  }

  /* ---------- Hiện chữ có công thức, bảng, hình ---------- */
  /* Cho công thức dài ngắt dòng sau dấu quan hệ (=, <, ⇔…). Sau dấu +, − chỉ ngắt khi vế đó quá dài. */
  function choNgat(ct) {
    const khoi = ct.split('</span><span class="base">'), dai = [];
    const laQuanHe = (k) => k.lastIndexOf('<span class="mrel') > k.lastIndexOf('<span class="mbin');
    let ve = 0;
    const thuoc = khoi.map((k) => {
      dai[ve] = (dai[ve] || 0) + k.replace(/^[\s\S]*class="katex-html"[^>]*>/, '').replace(/<[^>]*>/g, '').length;
      return laQuanHe(k) ? ve++ : ve;
    });
    return khoi.map((k, i) => (i === khoi.length - 1 ? k : k + '</span>' + (laQuanHe(k) || dai[thuoc[i]] > 18 ? '<wbr>' : '') + '<span class="base">')).join('');
  }
  function hienChu(s) {
    const toan = [];
    s = String(s || '').replace(/\$\$([^$]+)\$\$|\$([^$]+)\$/g, (_, a, b) => {
      const ct = window.katex.renderToString(a || b, { displayMode: !!a, throwOnError: false, macros: { '\\vt': '\\overrightarrow{#1}' } });
      toan.push(a || b.length <= 16 ? ct : choNgat(ct)); // công thức ngắn không ngắt dòng ở giữa
      return `\u0001${a ? 'k' : ''}${toan.length - 1}\u0002`;
    });
    s = esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*\s][^*\n]*)\*/g, '<em>$1</em>');
    const ra = []; let bang = [];
    const dongBang = () => {
      if (bang.length) ra.push('<div class="bang-cuon"><table>' + bang.map((h) => '<tr>' + h.map((o) => `<td>${o}</td>`).join('') + '</tr>').join('') + '</table></div>');
      bang = [];
    };
    for (const dong of s.split('\n')) {
      const d = dong.trim();
      if (/^\|.*\|$/.test(d)) { bang.push(d.slice(1, -1).split('|').map((x) => x.trim())); continue; }
      dongBang();
      const h = d.match(/^\[\[hinh:([^\]]+)\]\]$/);
      if (h) ra.push(hinh(h[1])); else if (d) ra.push(`<p>${d}</p>`);
    }
    dongBang();
    // Dấu câu và đơn vị đứng ngay sau công thức được gói cùng công thức để không rớt xuống dòng riêng.
    return ra.join('').replace(/\u0001k(\d+)\u0002/g, (_, i) => toan[i])
      .replace(/\u0001(\d+)\u0002([.,;:?!)]*(?: (?:mm|cm|dm|m|km|g|kg|N|lít|giây|phút|giờ)(?!\p{L}))?)/gu, (_, i, sau) => `<span class="lien">${toan[i]}${sau}</span>`);
  }
  /* Câu lấy nguyên văn hiện "Nguồn: …". Câu đổi số liệu đã ghi sẵn "Tham khảo …", câu tự soạn ghi "Tự soạn". */
  const chuNguon = (s) => (/^(tham khảo|tự soạn)/i.test(s) ? '' : 'Nguồn: ') + esc(s).replace(/https?:\/\/[^\s<]+[^\s<.,;)]/g, (u) => `<a href="${u}" target="_blank" rel="noopener">${u.split('/')[2]}</a>`);
  const dongNguon = (s) => (s ? `<p class="nguon-cau">${chuNguon(s)}</p>` : '');
  function hinh(nguon) {
    const m = nguon.match(/^anh:([\w-]+)$/);
    if (m) return `<img class="hinh" data-anh="${m[1]}" alt="Hình vẽ của câu hỏi">`;
    if (/^hinh\/[\w.-]+$/.test(nguon)) return `<img class="hinh" src="${(window.HINH_NHUNG || {})[nguon] || nguon}" alt="Hình vẽ của câu hỏi">`;
    if (/^https:\/\//.test(nguon)) return `<img class="hinh" src="${nguon}" alt="Hình vẽ của câu hỏi">`;
    return '<p class="nho">(Không đọc được hình)</p>';
  }
  const anhDaLay = {};
  function napAnh(goc) {
    $$('img[data-anh]', goc).forEach(async (x) => {
      const id = x.dataset.anh;
      try { x.src = await (anhDaLay[id] || (anhDaLay[id] = goi('layHinh', { id }))); }
      catch (e) { delete anhDaLay[id]; x.alt = 'Chưa tải được hình. Bạn tải lại trang nhé.'; }
    });
  }

  /* ---------- Thông báo và hỏi lại ---------- */
  let henBao;
  function bao(chu) { const b = $('#bao'); b.textContent = chu; b.classList.add('hien'); clearTimeout(henBao); henBao = setTimeout(() => b.classList.remove('hien'), 4200); }
  function hoi(chu, dongY, thoi = 'Quay lại') {
    const h = $('#hop');
    h.innerHTML = `<p id="hop-chu">${esc(chu)}</p><div class="hang" style="margin-top:18px"><button class="nut" value="1">${esc(dongY)}</button><button class="nut nhe" value="">${esc(thoi)}</button></div>`;
    h.returnValue = '';
    return new Promise((xong) => {
      $$('button', h).forEach((b) => { b.onclick = () => h.close(b.value); });
      h.onclose = () => xong(h.returnValue === '1');
      h.showModal();
    });
  }
  function loiTrang(e, thuLai) {
    if (e.ma === 'CHUA_NOI') {
      main.innerHTML = `<h1>Chưa nối với back end</h1><p class="mo">Phần chuyên đề đã đọc được. Để có đề, chấm bài và lưu kết quả, giáo viên cần triển khai Apps Script rồi dán địa chỉ vào tệp <code>js/cau-hinh.js</code>. Các bước nằm trong tệp <code>README.md</code>.</p><a class="nut" href="#/">Xem chuyên đề</a>`;
      return;
    }
    main.innerHTML = `<div class="bao-loi" role="alert"><p>${esc(e.message)}</p><div class="hang"><button class="nut gon" id="thu-lai">Thử lại</button><a href="#/de">Về danh sách đề</a></div></div>`;
    $('#thu-lai').onclick = thuLai || dinhTuyen;
  }
  const cho = (chu) => { main.innerHTML = `<p class="cho" role="status">${esc(chu)}</p>`; };

  /* ---------- Trang chuyên đề ---------- */
  const lichSu = () => Kho.lay('lich-su', []);
  function tienDo() {
    const t = {};
    lichSu().forEach((b) => Object.entries(b.cd || {}).forEach(([k, [d, m]]) => { (t[k] = t[k] || [0, 0]); t[k][0] += d; t[k][1] += m; }));
    return t;
  }
  /* Biểu tượng của từng chuyên đề: vẽ đúng thứ hay gặp trong chuyên đề đó. */
  const N = (d, them = '') => `<path class="ve" pathLength="1" d="${d}" ${them}/>`, MO = 'opacity=".45"';
  const HINH_CD = {
    'ham-so': N('M3 29H31M7 32V3', MO) + N('M9 28C13-4 20 38 30 6'),
    'toi-uu': N('M3 29H31', MO) + N('M5 29C10 2 24 2 29 29') + '<circle cx="17" cy="8.8" r="2.6" fill="currentColor" stroke="none"/>',
    'nguyen-ham': '<path d="M8 29V17C14 7 20 21 27 9V29Z" fill="currentColor" stroke="none" opacity=".25"/>' + N('M3 29H31', MO) + N('M4 21C14 3 19 23 31 5'),
    'vecto': N('M12 21V4M12 21L31 25M12 21L3 31', MO) + N('M12 21L26 8M19.5 8.3L26 8L25.6 14.4'),
    'oxyz': N('M3 25L12 14H31L22 25Z') + N('M17 3V19M17 25V32'),
    'xac-suat-dk': N('M4 17L16 8M4 17L16 26M16 8L29 4M16 8L29 13M16 26L29 21M16 26L29 30'),
    'thong-ke': N('M3 30H31', MO) + N('M5 30V20H11V30M11 30V8H17V30M17 14H23V30M23 23H29V30'),
    'mu-log': N('M3 29H31M10 32V3', MO) + N('M4 27C17 27 23 21 28 4'),
    'luong-giac': N('M2 17H32', MO) + N('M2 17C6 1 13 1 17 17S28 33 32 17'),
    'day-so': '<g fill="currentColor" stroke="none"><circle cx="5" cy="28" r="2.4"/><circle cx="12" cy="19" r="2.4"/><circle cx="19" cy="13.5" r="2.4"/><circle cx="26" cy="11" r="2.4"/></g>' + N('M3 6H31', 'opacity=".45" stroke-dasharray="none"'),
    'hinh-khong-gian': N('M16 3L3 25L20 31L31 21Z') + N('M16 3L20 31') + N('M3 25L14 17L31 21M16 3L14 17', MO),
    'dem-xac-suat': N('M8 4H26Q30 4 30 8V26Q30 30 26 30H8Q4 30 4 26V8Q4 4 8 4Z') + '<g fill="currentColor" stroke="none"><circle cx="11" cy="11" r="2.4"/><circle cx="23" cy="11" r="2.4"/><circle cx="17" cy="17" r="2.4"/><circle cx="11" cy="23" r="2.4"/><circle cx="23" cy="23" r="2.4"/></g>',
    'bpt-he': '<path d="M7 28V13L16 9L25 19V28Z" fill="currentColor" stroke="none" opacity=".25"/>' + N('M3 28H31M7 32V3', MO) + N('M3 14.8L22 6.3M12 4.6L30 24.6')
  };

  /* Đồ thị y = (x³ − 3x)/2 với điểm chạy và tiếp tuyến: hệ số góc của tiếp tuyến chính là đạo hàm. */
  function doThi(o) {
    const f = (x) => (x * x * x - 3 * x) / 2, dh = (x) => 1.5 * (x * x - 1), W = 520, H = 320, k = 88;
    const px = (x) => W / 2 + x * k * 1.18, py = (y) => H / 2 - y * k;
    const diem = []; for (let x = -2.05; x <= 2.051; x += 0.05) diem.push(`${px(x).toFixed(1)} ${py(f(x)).toFixed(1)}`);
    const luoi = []; for (let i = -2; i <= 2; i++) luoi.push(`M${px(i)} 0V${H}`); for (let j = -1; j <= 1; j++) luoi.push(`M0 ${py(j)}H${W}`);
    o.innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${luoi.join('')}" stroke="#2a60d2" stroke-width="1"/><path d="M0 ${H / 2}H${W}M${W / 2} ${H}V0" stroke="#8fb4f7" stroke-width="1.5"/>
      <path d="M${diem.join('L')}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <line data-tt stroke="#ffd166" stroke-width="3" stroke-linecap="round"/><circle data-d r="8" fill="#ffd166" stroke="#1049bf" stroke-width="3"/></svg>
      <figcaption><span>Hoành độ <b data-x></b></span><span>Hệ số góc <b data-k></b></span><span class="chieu">Hàm số đang <b data-c></b></span></figcaption>`;
    const tt = $('[data-tt]', o), d = $('[data-d]', o), hai = (v) => (Math.abs(v) < 0.005 ? 0 : v).toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace('-', '−');
    const ve = (x) => {
      const g = dh(x), X = px(x), Y = py(f(x)), doc = -g * k / (k * 1.18), dx = 92 / Math.hypot(1, doc);
      d.setAttribute('cx', X); d.setAttribute('cy', Y);
      [['x1', X - dx], ['y1', Y - dx * doc], ['x2', X + dx], ['y2', Y + dx * doc]].forEach(([t, v]) => tt.setAttribute(t, v.toFixed(1)));
      $('[data-x]', o).textContent = hai(x); $('[data-k]', o).textContent = hai(g);
      $('[data-c]', o).textContent = Math.abs(g) < 0.06 ? (x < 0 ? 'đạt cực đại' : 'đạt cực tiểu') : g > 0 ? 'đồng biến' : 'nghịch biến';
    };
    const yen = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let pha = -0.9, truoc = 0, giu = 0, khung = 0;
    const theo = (e) => {
      const b = $('svg', o).getBoundingClientRect(), x = Math.max(-1.95, Math.min(1.95, ((e.clientX - b.left) / b.width * W - W / 2) / (k * 1.18)));
      pha = Math.asin(x / 1.95); giu = performance.now() + 1600; ve(x);
    };
    o.onpointermove = theo; o.onpointerdown = theo;
    const chay = (t) => {
      const buoc = Math.min(50, t - (truoc || t)); truoc = t;
      if (t > giu) { pha += buoc / 2600; ve(1.95 * Math.sin(pha)); }
      khung = requestAnimationFrame(chay);
    };
    ve(1.95 * Math.sin(pha));
    if (!yen) khung = requestAnimationFrame(chay);
    donDep = () => cancelAnimationFrame(khung);
  }

  function trangChu() {
    const t = tienDo(), soDang = CD.reduce((s, c) => s + c.dang.length + (c.kho || []).length, 0);
    const the = (c) => {
      const [d, m] = t[c.id] || [0, 0], dat = m ? Math.round(d / m * 100) : 0;
      return `<a class="dong-cd" href="#/chuyen-de/${c.id}"><svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${HINH_CD[c.id] || ''}</svg><strong>${esc(c.ten)}</strong><span class="nho">${esc(c.mo)}</span>
        <span class="muc">${m ? `<i style="--dat:${dat}%"></i>đạt ${dat}% điểm` : 'chưa làm câu nào'}</span></a>`;
    };
    main.innerHTML = `<div class="mo-dau"><div><div><h1>Ôn thi tốt nghiệp THPT môn Toán</h1>
      <p class="mo">${CD.length} chuyên đề với ${soDang} dạng bài có ví dụ giải từng bước. Luyện theo dạng rồi làm đề tổng hợp, nộp bài là có điểm và lời giải.</p>
      <div class="hang"><a class="nut" href="#/de">Làm đề tổng hợp</a><a class="nut phu" href="#/de/chuyen-de">Luyện theo dạng</a></div></div>
      <figure class="do-thi"></figure></div></div>
      ${[12, 11, 10].map((l) => `<section class="lop"><h2>Lớp ${l}</h2><div class="luoi-cd">${CD.filter((c) => c.lop === l).map(the).join('')}</div></section>`).join('')}
      <p class="nho" style="margin-top:18px">Thanh màu xanh cho biết bạn đã đạt bao nhiêu phần điểm của chuyên đề đó, tính từ các bài đã nộp trên máy này.</p>`;
    doThi($('.do-thi'));
  }

  /* ---------- Lời giải theo từng bước ---------- */
  /* Mỗi câu của lời giải thành một dòng. Không cắt bên trong công thức, chữ đậm, bảng hay hình. */
  function tachDong(s) {
    const ra = [];
    for (const dong of String(s || '').split('\n').map((x) => x.trim()).filter(Boolean)) {
      if (/^\|.*\|$|^\[\[hinh:/.test(dong)) { ra.push(dong); continue; }
      let dau = 0, trongCt = false, trongDam = false;
      for (let i = 0; i < dong.length; i++) {
        if (dong[i] === '$') { if (dong[i + 1] === '$') i++; trongCt = !trongCt; continue; }
        if (trongCt) continue;
        if (dong.startsWith('**', i)) { trongDam = !trongDam; i++; continue; }
        if (trongDam) continue;
        const sau = dong.slice(i + 1), truoc = dong.slice(dau, i);
        const hetCau = dong[i] === '.' && /^\s+(?:\p{Lu}|\$|\*\*)/u.test(sau) && !/^(?:.{0,3}|(?:Bước|Cách|Trường hợp|Câu)\s*\d+)$/i.test(truoc);
        const sangY = /[.;]/.test(dong[i]) && /^\s+[b-d]\)\s/.test(sau);
        if (hetCau || sangY) { ra.push(dong.slice(dau, i + 1).trim()); dau = i + 1; }
      }
      if (dong.slice(dau).trim()) ra.push(dong.slice(dau).trim());
    }
    return ra;
  }
  function hienGiai(s) {
    const khoi = [];   // mỗi khối: { nhan: '' hoặc chữ cái của ý, dong: [...] }
    let coY = false;
    // Lời giải viết theo bước có tên: mỗi dòng mở đầu bằng **Tên bước.** là một bước, các dòng sau thuộc bước đó.
    const goc = String(s || '').split('\n').map((x) => x.trim()).filter(Boolean), tenBuoc = /^\*\*(?!Đúng|Sai)[^*]+\*\*/;
    const coTen = goc.length > 1 && tenBuoc.test(goc[0]) && goc.filter((d) => tenBuoc.test(d)).length > 1;
    if (coTen) goc.forEach((d, i) => { if (tenBuoc.test(d) || (i === goc.length - 1 && /^Vậy/.test(d))) khoi.push({ nhan: '', dong: [d] }); else khoi[khoi.length - 1].dong.push(d); });
    else for (const d of tachDong(s)) {
      const y = d.match(/^([a-d])\)\s*(.*)$/), truoc = khoi[khoi.length - 1];
      if (y) { coY = true; khoi.push({ nhan: y[1], dong: [y[2]] }); }
      else if (truoc && (coY || /^\||^\[\[hinh:/.test(d) || /:$/.test(truoc.dong[truoc.dong.length - 1]) && /^\$\$/.test(d))) truoc.dong.push(d);
      else khoi.push({ nhan: '', dong: [d] });
    }
    const ket = (k) => !k.nhan && /^(?:Chọn phương án|Đáp số|Vậy)/.test(k.dong[0]);
    const cuoi = khoi.length - 1;
    if (khoi.length < 2) return `<div class="chu">${hienChu(khoi.length ? khoi[0].dong.join('\n') : '')}</div>`;
    let so = 0;
    return `<ol class="buoc${coTen ? ' co-ten' : ''}">${khoi.map((k, i) => {
      const la = k.nhan || (i === cuoi && ket(k) ? '✓' : ++so);
      return `<li class="${k.nhan ? 'la-y' : la === '✓' ? 'ket' : ''}"><span class="so-buoc" aria-hidden="true">${la}</span><div class="chu">${hienChu((k.nhan ? `<<${k.nhan}>>` : '') + k.dong.join('\n')).replace(/&lt;&lt;([a-d])&gt;&gt;/, '<span class="an-chu">Ý $1. </span>')}</div></li>`;
    }).join('')}</ol>`;
  }

  /* Nút hỏi bot về đúng câu đang xem. Nội dung gửi kèm giữ ở đây, nút chỉ mang số thứ tự. */
  const hoiDuoc = [];
  const nutHoi = (nhan, noiDung, ten) => `<button type="button" class="nut-hoi" data-hoi="${hoiDuoc.push([ten, noiDung]) - 1}">${nhan}</button>`;
  main.addEventListener('click', (e) => { const n = e.target.closest('[data-hoi]'); if (n && window.Bot) window.Bot.hoiVe(...hoiDuoc[n.dataset.hoi]); });

  const cacDang = (ds, tu) => `<dl>${ds.map(([ten, cach, vd, giai], i) => `<dt>Dạng ${tu + i}. ${esc(ten)}</dt><dd>${hienChu(cach)}
    <details class="vi-du"><summary><b>Ví dụ.</b> ${hienChu(vd).replace(/<\/?p>/g, '')} <span class="xem">Xem lời giải</span><span class="an">Ẩn lời giải</span></summary>${hienGiai(giai)}${nutHoi('Hỏi bot ví dụ này', `Dạng: ${ten}\nĐề bài: ${vd}\nLời giải trên trang: ${giai}`, `Ví dụ dạng ${tu + i}`)}</details></dd>`).join('')}</dl>`;
  async function trangChuyenDe(id) {
    const c = CD.find((x) => x.id === id);
    if (!c) return trangChu();
    main.innerHTML = `<p class="nho"><a href="#/">Tất cả chuyên đề</a></p><h1>${esc(c.ten)}</h1><p class="mo">${esc(c.mo)}</p>
      <div class="hai-cot"><div class="khung kien-thuc">
        <section><h2>Kiến thức cần nhớ</h2><ul>${c.nho.map((x) => `<li>${hienChu(x).replace(/<\/?p>/g, '')}</li>`).join('')}</ul></section>
        <section><h2>Các dạng thường gặp</h2>${cacDang(c.dang, 1)}</section>
        ${c.kho ? `<section><h2>Dạng vận dụng, vận dụng cao</h2>${cacDang(c.kho, c.dang.length + 1)}</section>` : ''}
        <section class="nhac"><h2>Chỗ hay sai</h2><ul>${c.sai.map((x) => `<li>${hienChu(x).replace(/<\/?p>/g, '')}</li>`).join('')}</ul></section>
        <p class="nguon-cau">Cách làm, ví dụ và lời giải trên trang này là tự soạn. Tham khảo cách chia dạng: danh mục chuyên đề của <a href="https://www.toannbv.vn/" target="_blank" rel="noopener">toannbv.vn</a>${c.kho ? ', phần giới thiệu bộ <a href="https://www.toannbv.vn/2026/12/ebook-on-toan-kho-vd-vdc.html" target="_blank" rel="noopener">Ebook Ôn Toán Khó</a>' : ''} và đề thi tốt nghiệp THPT năm 2025, 2026.</p></div>
      <aside><div class="khung"><h2>Trong đề thi thật</h2><p style="margin-top:.5em">Mã đề 0101 năm 2025: <b>${c.so25} câu</b><br>Mã đề 0103 năm 2026: <b>${c.so26} câu</b></p><p class="nho">Mỗi đề có 22 câu. Mỗi câu được xếp vào một chuyên đề chính.</p>
        <a class="nut" href="#/luyen/${c.id}">Luyện nhanh 10 câu</a></div><div id="de-cd"></div></aside></div>`;
    try {
      const ds = (await goi('danhSachDe')).filter((d) => d.chuyenDe === id);
      const o = $('#de-cd');
      if (o && ds.length) o.innerHTML = `<h2 style="margin-top:24px">Đề của chuyên đề này</h2><ul class="ds-de">${ds.map(dongDe).join('')}</ul>`;
    } catch (e) { /* phần kiến thức vẫn đọc được khi chưa có mạng */ }
  }

  /* ---------- Danh sách đề ---------- */
  function dongDe(d) {
    const cu = lichSu().filter((b) => b.idDe === d.id), tot = cu.length ? Math.max(...cu.map((b) => b.diem)) : null;
    const dangLam = Kho.lay('bai:' + d.id);
    return `<li><div class="than"><a class="ten" href="#/lam/${esc(d.id)}">${esc(d.ten)}</a><p class="nho">${d.soCau.reduce((a, b) => a + b, 0)} câu, ${d.thoiGian} phút</p>${dongNguon(d.nguon)}</div>
      ${tot !== null ? `<span class="nhan tot">Cao nhất ${so(tot)} điểm</span>` : ''}<a class="nut phu gon" href="#/lam/${esc(d.id)}">${dangLam ? 'Làm tiếp' : cu.length ? 'Làm lại' : 'Làm bài'}</a></li>`;
  }
  async function trangDe(loai) {
    loai = loai === 'chuyen-de' ? loai : 'tong-hop';
    cho('Đang lấy danh sách đề…');
    const ds = (await goi('danhSachDe')).filter((d) => d.loai === loai);
    const nhom = CD.concat({ id: '', ten: 'Chưa xếp chuyên đề' }).map((c) => [c, ds.filter((d) => (CD.some((x) => x.id === d.chuyenDe) ? d.chuyenDe : '') === c.id)]).filter((x) => x[1].length);
    main.innerHTML = `<h1>Đề luyện</h1><p class="mo">Đề tổng hợp có cấu trúc như đề thi thật: 12 câu chọn phương án, 4 câu đúng sai, 6 câu trả lời ngắn. Đề theo dạng ngắn hơn, chỉ xoay quanh một chuyên đề.</p>
      <div class="loc"><a href="#/de" ${loai === 'tong-hop' ? 'aria-current="page"' : ''}>Đề tổng hợp</a><a href="#/de/chuyen-de" ${loai === 'chuyen-de' ? 'aria-current="page"' : ''}>Đề theo dạng</a></div>
      ${loai === 'chuyen-de' && nhom.length > 1 ? `<div class="loc mot-hang" style="margin-top:14px" role="group" aria-label="Lọc theo chuyên đề"><button aria-pressed="true" data-cd="">Tất cả</button>${nhom.map(([c]) => `<button aria-pressed="false" data-cd="${esc(c.id)}">${esc(c.ten)}</button>`).join('')}</div>` : ''}
      ${ds.length ? (loai === 'chuyen-de' ? nhom.map(([c, x]) => `<section class="nhom-de" id="de-${esc(c.id)}"><div class="hang"><h2>${esc(c.ten)}</h2>${c.id ? `<a class="nut nhe gon" href="#/luyen/${c.id}">Luyện nhanh 10 câu ngẫu nhiên</a>` : ''}</div><ul class="ds-de">${x.map(dongDe).join('')}</ul></section>`).join('') : `<ul class="ds-de">${ds.map(dongDe).join('')}</ul>`) : '<div class="khung" style="margin-top:14px"><p>Chưa có đề nào ở mục này. Giáo viên thêm đề trong trang Giáo viên.</p></div>'}`;
    $$('[data-cd]', main).forEach((b) => { b.onclick = () => {
      $$('[data-cd]', main).forEach((x) => x.setAttribute('aria-pressed', x === b));
      $$('.nhom-de', main).forEach((x) => { x.hidden = !!b.dataset.cd && x.id !== 'de-' + b.dataset.cd; });
    }; });
  }

  /* ---------- Làm bài ---------- */
  function oTraLoi(p, c, i, noi) {
    const ten = `${noi}-${p.loai}-${i}`, d = `data-ma="${esc(c.ma)}"`;
    if (p.loai === 'TN') return (noi === 'p' ? 'ABCD'.split('') : c.pa).map((x, j) => {
      const L = 'ABCD'[j], o = `<input type="radio" name="${ten}" value="${L}" ${d}${noi === 'p' ? ` aria-label="Câu ${i + 1}, phương án ${L}"` : ''}><span class="to">${L}</span>`;
      return noi === 'p' ? `<label>${o}</label>` : `<label class="pa">${o}<span class="chu">${hienChu(x)}</span></label>`;
    }).join('');
    const ds = (j) => ['Đ', 'S'].map((v) => `<label><input type="radio" name="${ten}-${j}" value="${v}" data-y="${j}" ${d} aria-label="Câu ${i + 1}, ý ${'abcd'[j]}: ${v === 'Đ' ? 'đúng' : 'sai'}"><span class="to">${v}</span></label>`).join('');
    if (p.loai === 'DS') return noi === 'p' ? [0, 1, 2, 3].map((j) => `<div><span class="y">${'abcd'[j]}</span>${ds(j)}</div>`).join('')
      : c.y.map((x, j) => `<div><div class="chu">${hienChu(`${'abcd'[j]}) ${x}`)}</div><div class="o-ds">${ds(j)}</div></div>`).join('');
    return `<input type="text" autocomplete="off" maxlength="12" ${d} aria-label="Đáp số phần III câu ${i + 1}">`;
  }
  function theCau(p, c, i) {
    const o = oTraLoi(p, c, i, 'c');
    return `<article class="cau" id="${p.loai}-${i}"><h3>Câu ${i + 1}</h3><div class="chu">${hienChu(c.de)}</div>${p.loai === 'TN' ? `<fieldset class="pas" aria-label="Chọn phương án câu ${i + 1}">${o}</fieldset>` : p.loai === 'DS' ? `<fieldset class="ds" aria-label="Chọn đúng sai câu ${i + 1}">${o}</fieldset>` : `<label class="tl">Đáp số ${o}</label>`}${dongNguon(c.nguon)}</article>`;
  }
  function phieuTraLoi(de) {
    return de.phan.map((p) => `<h3>${TEN_PHAN[p.loai].split('.')[0]}</h3><div class="luoi">${p.cau.map((c, i) => {
      const s = `<a class="so" href="#" data-toi="${p.loai}-${i}" aria-label="Tới câu ${i + 1}">${i + 1}</a>`, o = oTraLoi(p, c, i, 'p');
      return p.loai === 'TN' ? `<div class="o1">${s}${o}</div>` : p.loai === 'DS' ? `<div class="o2">${s}${o}</div>` : `<div class="o3">${s}${o}</div>`;
    }).join('')}</div>`).join('');
  }
  const daTraLoi = (v) => !!v && /[^-\s]/.test(v);
  const phutGiay = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const maMoi = () => 'b' + (window.crypto && crypto.randomUUID ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(18))].map((x) => x.toString(16).padStart(2, '0')).join(''));

  async function trangLam(id, chuyenDe) {
    cho(chuyenDe ? 'Đang chọn câu hỏi…' : 'Đang mở đề…');
    const khoa = 'bai:' + id;
    let bai = Kho.lay(khoa), de;
    if (chuyenDe && bai) de = bai.de;
    else de = chuyenDe ? await goi('layLuyen', { chuyenDe, so: 10 }) : await goi('layDe', { id });
    if (chuyenDe) de.ten = 'Luyện nhanh: ' + tenCD(chuyenDe);
    const ma = de.phan.flatMap((p) => p.cau.map((c) => c.ma));
    main.innerHTML = `<div style="max-width:620px"><p class="nho"><a href="#/de">Danh sách đề</a></p><h1>${esc(de.ten)}</h1>${dongNguon(de.nguon)}
      <form class="khung" id="vao" style="margin-top:20px"><p>${ma.length} câu, làm trong <b>${de.thoiGian} phút</b>. Phần trả lời ngắn chỉ ghi số, ví dụ 12 hoặc -7,5.</p>
      <label class="o-nhap">Họ và tên<input type="text" name="ten" required maxlength="60" autocomplete="name" value="${esc(Kho.lay('ho-ten', ''))}"></label>
      <div class="hang" style="margin-top:18px"><button class="nut">${bai ? `Làm tiếp, còn ${phutGiay(Math.max(0, de.thoiGian * 60 - bai.giay))}` : 'Bắt đầu làm bài'}</button>${bai ? '<button type="button" class="nut nhe" id="lam-lai">Làm lại từ đầu</button>' : ''}</div></form></div>`;
    if (bai) $('#lam-lai').onclick = () => { Kho.xoa(khoa); trangLam(id, chuyenDe).catch(loiTrang); };
    $('#vao').onsubmit = (e) => {
      e.preventDefault();
      const ten = e.target.ten.value.trim();
      if (!ten) return;
      Kho.ghi('ho-ten', ten);
      if (!bai) bai = { maBai: maMoi(), traLoi: {}, giay: 0, de: chuyenDe ? de : undefined };
      Kho.ghi(khoa, bai);
      lamBai(id, de, bai, ma);
    };
  }

  function lamBai(id, de, bai, dsMa) {
    const khoa = 'bai:' + id, coTrang = de.trang.length > 0;
    document.body.classList.add('dang-lam');
    main.innerHTML = `<h1 style="font-size:1.35rem">${esc(de.ten)}</h1>${dongNguon(de.nguon)}<div class="lam co-thanh" style="margin-top:16px"><div>${coTrang
      ? de.trang.map((t, i) => `<img class="trang-de" data-anh="${esc(t)}" alt="Trang ${i + 1} của đề">`).join('')
      : de.phan.map((p) => `<h2 class="dau-phan">${TEN_PHAN[p.loai]}</h2>${p.cau.map((c, i) => theCau(p, c, i)).join('')}`).join('')}</div>
      <aside class="phieu ph" id="phieu" aria-label="Phiếu trả lời"><div class="dong-ho"><span class="nho">Còn lại</span><b data-dong-ho></b></div>${phieuTraLoi(de)}<button class="nut" data-nop>Nộp bài</button></aside></div>
      <div class="thanh"><b data-dong-ho></b><button class="nut phu" id="mo-phieu" aria-expanded="false" aria-controls="phieu"></button><button class="nut" data-nop>Nộp bài</button></div>`;
    napAnh(main);
    window.scrollTo(0, 0);

    const dongBo = () => {
      $$('[data-ma]', main).forEach((o) => {
        const v = bai.traLoi[o.dataset.ma] || '';
        if (o.type === 'radio') o.checked = o.dataset.y ? v[o.dataset.y] === o.value : v === o.value;
        else if (o !== document.activeElement) o.value = v;
      });
      const n = dsMa.filter((m) => daTraLoi(bai.traLoi[m])).length;
      $('#mo-phieu').textContent = `Phiếu ${n}/${dsMa.length}`;
    };
    const ghi = (o) => {
      const m = o.dataset.ma;
      if (o.dataset.y) { const a = (bai.traLoi[m] || '----').split(''); a[o.dataset.y] = o.value; bai.traLoi[m] = a.join(''); }
      else bai.traLoi[m] = o.value.trim();
      Kho.ghi(khoa, bai); dongBo();
    };
    const phieu = $('#phieu'), nutMo = $('#mo-phieu');
    const dong = (mo) => { phieu.classList.toggle('mo-ra', mo); nutMo.setAttribute('aria-expanded', mo); };
    nutMo.onclick = () => dong(!phieu.classList.contains('mo-ra'));
    main.oninput = (e) => { if (e.target.dataset.ma) ghi(e.target); };
    main.onclick = (e) => {
      const t = e.target.closest('[data-toi]');
      if (t) { e.preventDefault(); const c = document.getElementById(t.dataset.toi); if (c) { dong(false); c.scrollIntoView({ behavior: 'smooth' }); } }
      if (e.target.closest('[data-nop]')) nop(false);
    };
    dongBo();

    let moc = Date.now(), dangNop = false;
    const nhip = () => {
      const g = Math.round((Date.now() - moc) / 1000);
      if (g > 0) { bai.giay += g; moc += g * 1000; Kho.ghi(khoa, bai); }
      const con = Math.max(0, de.thoiGian * 60 - bai.giay);
      $$('[data-dong-ho]', main).forEach((b) => { b.textContent = phutGiay(con); b.parentElement.classList.toggle('gap', con < 300); });
      if (!con && !dangNop) { bao('Hết giờ. Bài của bạn đang được nộp.'); nop(true); }
    };
    let dem = setInterval(nhip, 1000);
    nhip();
    donDep = () => { clearInterval(dem); main.oninput = main.onclick = null; };

    async function nop(hetGio) {
      if (dangNop) return;
      dangNop = true;
      const trong = dsMa.filter((m) => !daTraLoi(bai.traLoi[m])).length;
      if (!hetGio && !await hoi(trong ? `Còn ${trong} câu chưa trả lời. Bạn vẫn nộp bài chứ?` : 'Bạn đã trả lời hết các câu. Nộp bài nhé?', 'Nộp bài', 'Làm tiếp')) { dangNop = false; return; }
      clearInterval(dem);
      $$('[data-nop]', main).forEach((b) => { b.disabled = true; b.textContent = 'Đang chấm…'; });
      try {
        const kq = await goi('nopBai', { maBai: bai.maBai, hoTen: Kho.lay('ho-ten', ''), idDe: id, tenDe: de.ten, dsMa, traLoi: bai.traLoi, giay: bai.giay });
        const cd = {};
        kq.cau.forEach((c) => { const t = cd[c.cd] = cd[c.cd] || [0, 0]; t[0] += c.d; t[1] += c.m; });
        Kho.ghi('lich-su', [{ ma: kq.ma, idDe: id, ten: kq.tenDe, diem: kq.diem, luc: kq.luc, cd }].concat(lichSu()).slice(0, 200));
        Kho.xoa(khoa);
        vuaNop = kq.ma;
        location.hash = '#/bai/' + kq.ma;
      } catch (e) {
        dangNop = false;
        $$('[data-nop]', main).forEach((b) => { b.disabled = false; b.textContent = 'Nộp lại'; });
        bao(e.message + ' Bài làm vẫn được giữ trên máy.');
        if (!hetGio) { moc = Date.now(); dem = setInterval(nhip, 1000); donDep = () => { clearInterval(dem); main.oninput = main.onclick = null; }; }
      }
    }
  }

  /* ---------- Kết quả ---------- */
  const noiDungCau = (c, q) => [`Đề bài: ${q.de}`, ...(q.pa || []).map((x, j) => `${'ABCD'[j]}. ${x}`), ...(q.y || []).map((x, j) => `${'abcd'[j]}) ${x}`),
    `Đáp án đúng: ${q.dap}`, `Học sinh đã trả lời: ${daTraLoi(c.tl) ? c.tl : 'bỏ trống'}`, q.giai ? `Lời giải trên trang: ${q.giai}` : ''].filter(Boolean).join('\n');
  function cauKetQua(c, i, coTrang) {
    const q = c.cau, dungHet = c.d === c.m, lop = dungHet ? 'dung' : c.d ? 'mot' : 'sai';
    const kq = dungHet ? '<span class="kq d">✓ Đúng</span>' : c.d ? `<span class="kq m">Đúng một phần, ${so(c.d)}/${so(c.m)} điểm</span>` : `<span class="kq s">✗ ${daTraLoi(c.tl) ? 'Sai' : 'Bỏ trống'}</span>`;
    let than = '';
    if (!q) than = '<p class="nho">Câu này không còn trong đề nên không hiện được nội dung.</p>';
    else if (c.loai === 'TN') than = coTrang ? `<p class="dap-so">Bạn chọn: <b>${esc(c.tl) || 'chưa chọn'}</b>${q.dap ? `. Đáp án: <b>${q.dap}</b>` : ''}</p>` : `<div class="pas">${q.pa.map((x, j) => {
      const L = 'ABCD'[j], chon = c.tl === L, dung = q.dap ? q.dap === L : chon && dungHet;
      return `<div class="pa xem ${chon ? 'chon' : ''} ${dung ? 'la-dung' : chon ? 'la-sai' : ''}"><span class="to">${L}</span><span class="chu">${hienChu(x)}</span>${chon ? '<span class="ghi">Bạn chọn</span>' : dung ? '<span class="ghi">Đáp án</span>' : ''}</div>`;
    }).join('')}</div>`;
    else if (c.loai === 'DS') than = `<div class="ds">${[0, 1, 2, 3].map((j) => `<div><div class="chu">${coTrang ? `<p>Ý ${'abcd'[j]}</p>` : hienChu(`${'abcd'[j]}) ${q.y[j]}`)}</div><div class="kq ${c.y[j] ? 'd' : 's'}">${c.y[j] ? '✓' : '✗'} Bạn chọn ${/[ĐS]/.test(c.tl[j] || '') ? c.tl[j] : 'trống'}${q.dap && !c.y[j] ? `, đáp án ${q.dap[j]}` : ''}</div></div>`).join('')}</div>`;
    else than = `<p class="dap-so">Bạn trả lời: <b>${esc(c.tl) || 'trống'}</b>${q.dap ? `. Đáp án: <b>${esc(q.dap)}</b>` : ''}</p>`;
    const muc = q ? [['Tư duy', q.td], ['Lời giải', q.giai], ['Cách làm khác', q.khac], ['Lưu ý', q.luuy]].filter((x) => x[1]) : [];
    return `<article class="cau kq-${lop}" data-kq="${lop}"><h3>Câu ${i + 1} ${kq}<span class="nhan">${esc(tenCD(c.cd))}</span></h3>${q && q.dang ? `<p class="dang-cau">Dạng: ${esc(q.dang)}</p>` : ''}${q && !coTrang ? `<div class="chu">${hienChu(q.de)}</div>` : ''}${than}${q ? dongNguon(q.nguon) : ''}${q && q.dap && !coTrang ? nutHoi('Hỏi bot câu này', noiDungCau(c, q), `Câu ${i + 1} phần ${{ TN: 'I', DS: 'II', TL: 'III' }[c.loai]}`) : ''}
      ${muc.length ? `<details class="giai" ${dungHet ? '' : 'open'}><summary>Hướng dẫn giải</summary>${muc.map(([t, x]) => `<h4>${t}</h4>${/^(Lời giải|Cách làm khác)$/.test(t) ? hienGiai(x) : `<div class="chu">${hienChu(x)}</div>`}`).join('')}</details>` : ''}</article>`;
  }
  let vuaNop = '';
  function thaGiayMau() {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const o = document.createElement('div'), r = (a, b) => a + Math.random() * (b - a);
    o.className = 'giay-mau'; o.setAttribute('aria-hidden', 'true');
    o.innerHTML = Array.from({ length: 70 }, (_, i) => `<i style="left:${r(0, 100)}%;background:${['#1557d6', '#5b95f5', '#ffd166', '#1a7446'][i % 4]};--x:${r(-90, 90)}px;--g:${r(-700, 700)}deg;--t:${r(1.8, 3.4)}s;--tre:${r(0, .7)}s"></i>`).join('');
    document.body.append(o);
    setTimeout(() => o.remove(), 4400);
  }
  async function trangBai(ma) {
    cho('Đang lấy kết quả…');
    const k = await goi('xemBai', { ma, ve: Kho.lay('ve') }), coTrang = k.trang.length > 0;
    const phan = ['TN', 'DS', 'TL'].map((l) => [l, k.cau.filter((c) => c.loai === l)]).filter((p) => p[1].length);
    const cd = {};
    k.cau.forEach((c) => { const t = cd[c.cd] = cd[c.cd] || [0, 0]; t[0] += c.d; t[1] += c.m; });
    const yeu = Object.entries(cd).filter(([id, [d, m]]) => d < m && CD.some((x) => x.id === id)).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).slice(0, 3);
    main.innerHTML = `<div class="phieu diem"><div><div class="vong"><svg viewBox="0 0 176 176" aria-hidden="true"><circle cx="88" cy="88" r="80"/>${k.diem > 0 ? `<circle class="day" cx="88" cy="88" r="80" pathLength="100" style="--dat:${k.diem * 10}"/>` : ''}</svg><span class="nho">Điểm</span><div class="so-to">${so(k.diem)}</div></div>${Math.abs(k.cau.reduce((s, c) => s + c.m, 0) - 10) > 1e-6 ? '<span class="nho">đã quy về thang 10</span>' : ''}</div><div><h1 style="font-size:1.35rem;margin-bottom:8px">${esc(k.tenDe)}</h1>${dongNguon(k.nguon)}<dl><dt>Họ tên</dt><dd>${esc(k.hoTen)}</dd><dt>Nộp lúc</dt><dd>${ngay(k.luc)}</dd><dt>Thời gian làm</dt><dd>${phutGiay(k.giay)}</dd><dt>Câu đúng trọn vẹn</dt><dd>${k.dung[0]} trên ${k.dung[1]}</dd>${phan.map(([l, c]) => `<dt>${TEN_PHAN[l].split('.')[0]}</dt><dd>${so(c.reduce((s, x) => s + x.d, 0))} trên ${so(c.reduce((s, x) => s + x.m, 0))} điểm</dd>`).join('')}</dl></div></div>
      ${yeu.length ? `<div class="khung" style="margin-bottom:22px"><h2>Nên ôn lại</h2><p class="hang" style="margin:.7em 0 0">${yeu.map(([id]) => `<a class="nut phu gon" href="#/chuyen-de/${id}">${esc(tenCD(id))}</a>`).join('')}</p></div>` : ''}
      <div class="loc" style="margin-bottom:14px"><button aria-pressed="true" data-loc="">Tất cả các câu</button><button aria-pressed="false" data-loc="sai">Chỉ câu chưa đúng</button></div>
      ${coTrang ? `<details class="khung" style="margin-bottom:14px"><summary>Xem lại đề</summary>${k.trang.map((t, i) => `<img class="trang-de" data-anh="${esc(t)}" alt="Trang ${i + 1} của đề">`).join('')}</details>` : ''}
      ${phan.map(([l, c]) => `<section><h2 class="dau-phan">${TEN_PHAN[l]}</h2>${c.map((x, i) => cauKetQua(x, i, coTrang)).join('')}</section>`).join('')}`;
    napAnh(main);
    if (vuaNop === ma && k.diem >= 8) thaGiayMau();
    vuaNop = '';
    $$('[data-loc]', main).forEach((b) => { b.onclick = () => {
      $$('[data-loc]', main).forEach((x) => x.setAttribute('aria-pressed', x === b));
      $$('[data-kq]', main).forEach((x) => { x.hidden = b.dataset.loc === 'sai' && x.dataset.kq === 'dung'; });
      $$('section', main).forEach((x) => { x.hidden = !$('[data-kq]:not([hidden])', x); });
    }; });
  }
  function trangDaLam() {
    const ds = lichSu();
    main.innerHTML = `<h1>Bài đã làm</h1><p class="mo">Danh sách này được lưu trên máy bạn đang dùng.</p>${ds.length ? `<ul class="ds-de">${ds.map((b) => `<li><div class="than"><a class="ten" href="#/bai/${esc(b.ma)}">${esc(b.ten)}</a><p class="nho">${ngay(b.luc)}</p></div><b>${so(b.diem)} điểm</b><a class="nut phu gon" href="#/bai/${esc(b.ma)}">Xem lại</a></li>`).join('')}</ul>` : '<div class="khung"><p>Bạn chưa nộp bài nào trên máy này.</p><a class="nut" href="#/de">Chọn một đề</a></div>'}`;
  }

  /* ---------- Chuyển trang ---------- */
  let donDep = null, luot = 0;
  async function dinhTuyen() {
    if (donDep) { donDep(); donDep = null; }
    document.body.classList.remove('dang-lam');
    hoiDuoc.length = 0;
    const [trang = '', a = '', b = ''] = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/');
    const toi = ++luot;
    $$('[data-nav]').forEach((x) => { const n = x.dataset.nav; if (n === trang || (n === '' && trang === 'chuyen-de') || (n === 'de' && /^(lam|luyen)$/.test(trang))) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
    window.scrollTo(0, 0);
    try {
      if (trang === 'chuyen-de') await trangChuyenDe(a);
      else if (trang === 'de') await trangDe(a);
      else if (trang === 'lam') await trangLam(a);
      else if (trang === 'luyen') await trangLam('luyen:' + a, a);
      else if (trang === 'bai') await trangBai(a);
      else if (trang === 'da-lam') trangDaLam();
      else if (trang === 'giao-vien') await window.GiaoVien.mo(a, b);
      else trangChu();
    } catch (e) { if (toi === luot) loiTrang(e); }
    const h = $('h1', main);
    document.title = h ? `${h.textContent} | Toán with bblan` : 'Toán with bblan';
  }
  window.addEventListener('hashchange', () => { dinhTuyen(); main.focus({ preventScroll: true }); });
  window.addEventListener('DOMContentLoaded', dinhTuyen);
  $('.bo-qua').addEventListener('click', (e) => { e.preventDefault(); main.focus(); });
  window.OnToan = { $, $$, esc, so, ngay, main, CD, tenCD, Kho, goi, hienChu, theCau, napAnh, bao, hoi, cho, dinhTuyen, phutGiay, TEN_PHAN };
})();
