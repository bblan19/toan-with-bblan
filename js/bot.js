/* Bot hỏi bài: khung trò chuyện ở góc màn hình. Câu hỏi đi qua back end, trang này không giữ khoá nào. */
(function () {
  'use strict';
  const { $, esc, Kho, goi, hienChu, hoi } = window.OnToan;
  const MAT = '<svg class="bot-mat" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="22" fill="#fff"/><g fill="none" stroke="#1557d6" stroke-width="3.4"><path d="M9.7 11V29M24.7 11V29" stroke-linecap="round"/><circle cx="14.5" cy="24" r="4.8"/><circle cx="29.5" cy="24" r="4.8"/></g><g class="mat" fill="#0e1b3a"><circle cx="14.5" cy="24" r="2"/><circle cx="29.5" cy="24" r="2"/></g><path d="M17 33.5Q22 37 27 33.5" fill="none" stroke="#1557d6" stroke-width="2.4" stroke-linecap="round"/></svg>';
  const GOI_Y = { chung: ['Cách tìm khoảng đồng biến, nghịch biến', 'Khi nào dùng công thức Bayes?', 'Cho mình một bài tích phân để tự làm'], cau: ['Giải thích từng bước giúp mình', 'Mình sai ở đâu?', 'Cho mình một câu tương tự'], vd: ['Giải thích từng bước giúp mình', 'Vì sao lại làm như vậy?', 'Cho mình một bài tương tự'] };
  let tin = Kho.lay('bot', []), ve = null, dangHoi = false;

  const mo = document.createElement('button');
  mo.type = 'button'; mo.className = 'bot-mo'; mo.innerHTML = MAT + 'Hỏi bài'; mo.setAttribute('aria-expanded', 'false');
  const khung = document.createElement('section');
  khung.className = 'bot-khung'; khung.hidden = true; khung.setAttribute('role', 'dialog'); khung.setAttribute('aria-label', 'Bot hỏi bài');
  khung.innerHTML = `<div class="bot-dau">${MAT}<h2>Bot hỏi bài</h2><button type="button" data-moi>Xoá</button><button type="button" data-dong aria-label="Đóng bot">✕</button></div>
    <div class="bot-tin" role="log" aria-live="polite" tabindex="0" aria-label="Nội dung trò chuyện"></div>
    <form class="bot-gui"><div class="bot-ve" hidden><span></span><button type="button" data-bo>Bỏ</button></div>
      <div class="hang"><textarea rows="1" maxlength="3000" aria-label="Câu hỏi của bạn" placeholder="Nhập câu hỏi hoặc chép đề vào đây"></textarea><button class="nut">Gửi</button></div>
      <p class="nho">Bot có thể tính sai, bạn nên tự kiểm tra lại. Đừng gửi thông tin riêng tư.</p></form>`;
  const o = $('.bot-tin', khung), nhap = $('textarea', khung), form = $('form', khung);

  /* Đưa các kiểu viết công thức và danh sách thường gặp về kiểu trang này hiện được. */
  const lamSach = (s) => s.replace(/\\\[([\s\S]*?)\\\]/g, (_, c) => `$$${c.trim().replace(/\n/g, ' ')}$$`).replace(/\\\(([\s\S]*?)\\\)/g, (_, c) => `$${c.trim()}$`)
    .replace(/\$\$\s*([^$]*?)\s*\$\$/g, (_, c) => `$$${c.replace(/\n/g, ' ')}$$`).replace(/\[\[hinh:[^\]]*\]\]/g, '')
    .replace(/^#{1,6}\s*(.+)$/gm, (_, c) => `**${c.replace(/\*\*/g, '')}**`).replace(/^\s*[-*]\s+/gm, '• ').replace(/^\s*(?:-{3,}|```.*)\s*$/gm, '');
  function hienTraLoi(s) {
    // Các dòng "1.", "2."… liền nhau thành danh sách bước như lời giải trên trang; dòng thụt vào sau đó thuộc bước trước.
    const ra = []; let thuong = [], buoc = null;
    const dong = () => {
      if (thuong.length) ra.push(`<div class="chu">${hienChu(thuong.join('\n'))}</div>`);
      if (buoc) ra.push(`<ol class="buoc">${buoc.map((b) => `<li><span class="so-buoc" aria-hidden="true">${b.so}</span><div class="chu">${hienChu(b.dong.join('\n'))}</div></li>`).join('')}</ol>`);
      thuong = []; buoc = null;
    };
    for (const d of lamSach(s).split('\n')) {
      const m = d.match(/^\s*(\d{1,2})[.)]\s+(.+)$/);
      if (m) { if (!buoc) dong(); (buoc = buoc || []).push({ so: m[1], dong: [m[2]] }); }
      else if (!d.trim()) continue;
      else if (buoc && /^\s{2,}|^•|^\$\$/.test(d)) buoc[buoc.length - 1].dong.push(d.trim());
      else { if (buoc) dong(); thuong.push(d); }
    }
    dong();
    return ra.join('');
  }
  const cuon = () => { o.scrollTop = o.scrollHeight; };
  function them(lop, html) { const d = document.createElement('div'); d.className = lop; d.innerHTML = html; o.append(d); return d; }
  function goiY(ds) {
    const d = them('bot-goi-y', ds.map((x) => `<button type="button">${esc(x)}</button>`).join(''));
    d.onclick = (e) => { const n = e.target.closest('button'); if (n) gui(n.textContent); };
  }
  function veLai() {
    o.innerHTML = '';
    if (!tin.length) them('may', '<div class="chu"><p>Chào bạn! Bạn vướng bài nào cứ chép đề vào đây, mình giải từng bước. Muốn tự làm thì bạn bảo mình chỉ gợi ý thôi nhé.</p></div>');
    tin.forEach((t) => them(t.vai === 'bot' ? 'may' : 'toi', t.vai === 'bot' ? hienTraLoi(t.chu) : `<div class="chu">${hienChu(t.chu)}</div>`));
    if (!tin.length || ve) goiY(ve ? ve.kieu : GOI_Y.chung);
    const n = $('.bot-ve', khung); n.hidden = !ve; if (ve) $('span', n).textContent = 'Đang hỏi về: ' + ve.ten;
    cuon();
  }
  function bat(mo_) {
    khung.hidden = !mo_; document.body.classList.toggle('bot-dang-mo', mo_); mo.setAttribute('aria-expanded', mo_);
    if (mo_) { veLai(); nhap.focus(); } else mo.focus();
  }
  async function gui(chu) {
    chu = chu.trim();
    if (!chu || dangHoi) return;
    dangHoi = true; nhap.value = ''; $('.nut', form).disabled = true;
    o.querySelectorAll('.bot-goi-y,.hong').forEach((x) => x.remove());
    const luc = tin = tin.concat({ vai: 'toi', chu });
    them('toi', `<div class="chu">${hienChu(chu)}</div>`);
    const nghi = them('may', '<div class="bot-nghi" role="status" aria-label="Bot đang nghĩ"><i></i><i></i><i></i></div>'); cuon();
    try {
      const r = await goi('hoiBot', { tin: tin.slice(-12), nguCanh: ve ? ve.noiDung : '' });
      nghi.remove();
      if (tin !== luc) return;   // học sinh đã xoá cuộc trò chuyện trong lúc chờ
      const tl = r.chu + (r.dut ? '\n\n*Câu trả lời bị cắt vì quá dài. Bạn nhắn "tiếp đi" để xem phần sau.*' : '');
      tin = tin.concat({ vai: 'bot', chu: tl }).slice(-30); Kho.ghi('bot', tin);
      const d = them('may', hienTraLoi(tl));
      o.scrollTop = Math.max(0, d.offsetTop - o.offsetTop - 70);
    } catch (e) {
      nghi.remove();
      if (tin !== luc) return;
      tin = tin.slice(0, -1); nhap.value = chu;
      them('hong', esc(e.message)); cuon();
    } finally { dangHoi = false; $('.nut', form).disabled = false; if (!khung.hidden) nhap.focus({ preventScroll: true }); }
  }

  mo.onclick = () => bat(true);
  $('[data-dong]', khung).onclick = () => bat(false);
  $('[data-bo]', khung).onclick = () => { ve = null; veLai(); };
  $('[data-moi]', khung).onclick = async () => { if (tin.length && !await hoi('Xoá cuộc trò chuyện này?', 'Xoá', 'Giữ lại')) return; tin = []; ve = null; Kho.xoa('bot'); veLai(); };
  khung.addEventListener('keydown', (e) => { if (e.key === 'Escape') bat(false); });
  nhap.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(hover:hover)').matches) { e.preventDefault(); gui(nhap.value); } });
  form.onsubmit = (e) => { e.preventDefault(); gui(nhap.value); };

  window.Bot = {
    hoiVe(ten, noiDung) { const truoc = ve && ve.noiDung; ve = { ten: ten[0].toLowerCase() + ten.slice(1), noiDung, kieu: /^Ví dụ/.test(ten) ? GOI_Y.vd : GOI_Y.cau }; if (noiDung !== truoc && !dangHoi) { tin = []; Kho.xoa('bot'); } bat(true); },
    async khoiDong() {
      // Back end bản cũ hoặc chưa cài khoá thì trang vẫn chạy như thường, chỉ không có bot.
      try { if (!await goi('coBot')) return; } catch (e) { return; }
      if (mo.isConnected) return;
      document.body.append(mo, khung); document.body.classList.add('co-bot');
    }
  };
  window.Bot.khoiDong();
})();
