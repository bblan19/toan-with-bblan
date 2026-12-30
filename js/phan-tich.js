/* Đọc đề viết bằng chữ thành dữ liệu, và viết ngược dữ liệu thành chữ để sửa.
   Dùng chung cho trang web và cho phần kiểm thử chạy bằng Node. */
(function (goc) {
  'use strict';
  const KHOA = { 'tư duy': 'td', 'lời giải': 'giai', 'hướng dẫn giải': 'giai', 'cách khác': 'khac', 'lưu ý': 'luuy' };
  const KHOA_DE = { 'tên đề': 'ten', 'loại': 'loai', 'chuyên đề': 'chuyenDe', 'thời gian': 'thoiGian', 'nguồn': 'nguon', 'tham khảo': 'nguon', 'cho xem lời giải': 'xemGiai', 'hiện đề': 'hien' };
  const LOAI = ['TN', 'DS', 'TL'];
  /* Câu lấy nguyên văn viết "Nguồn: …", câu đã đổi số liệu viết "Tham khảo: …". Trong dữ liệu, loại sau mở đầu bằng chữ "Tham khảo". */
  const docNguon = (nhan, v) => (/^tham/i.test(nhan.trim()) && v.trim() && !/^tham khảo/i.test(v.trim()) ? 'Tham khảo ' + v.trim() : v.trim());
  const vietNguon = (s) => (/^tham khảo\s/i.test(s) ? 'Tham khảo: ' + s.replace(/^tham khảo\s+/i, '') : 'Nguồn: ' + s);
  const LA_MA = { I: 0, II: 1, III: 2 };

  const chuanHoaDS = (s) => s.normalize('NFC').replace(/[a-d]\s*[).:]/g, ' ').toUpperCase()
    .replace(/ĐÚNG/g, 'Đ').replace(/SAI/g, 'S').replace(/D/g, 'Đ').replace(/[^ĐS]/g, '');
  const chuanHoaSo = (s) => String(s).replace(/[$\s{}]/g, '').replace(/[−–]/g, '-').replace(',', '.');
  const laSo = (s) => /^-?\d+(\.\d+)?$/.test(chuanHoaSo(s));

  function docDe(vanBan) {
    const de = { ten: '', loai: 'tong-hop', chuyenDe: '', thoiGian: 90, nguon: '', xemGiai: true, hien: true, phan: [] };
    const loi = [];
    let phan = null, cau = null, o = null;   // o: ô đang ghi tiếp, dạng [đối tượng, khoá]
    const ghi = (doiTuong, khoa, chu) => { doiTuong[khoa] = chu; o = [doiTuong, khoa]; };

    for (const dongGoc of String(vanBan).normalize('NFC').replace(/\r/g, '').replace(/\u00a0/g, ' ').split('\n')) {
      const dong = dongGoc.trim();
      let m;
      if ((m = dong.match(/^PHẦN\s+(III|II|I)(?![A-Za-z])/i))) {
        const loai = LOAI[LA_MA[m[1].toUpperCase()]];
        phan = de.phan.find((p) => p.loai === loai);
        if (!phan) de.phan.push(phan = { loai, cau: [] });
        cau = o = null;
        continue;
      }
      if (!phan) {
        if ((m = dong.match(/^([^:]+):\s*(.*)$/)) && KHOA_DE[m[1].trim().toLowerCase()]) {
          const k = KHOA_DE[m[1].trim().toLowerCase()], v = m[2].trim();
          if (k === 'thoiGian') de[k] = parseInt(v, 10) || 90;
          else if (k === 'xemGiai' || k === 'hien') de[k] = !/^(không|ko|sai|0)/i.test(v);
          else if (k === 'nguon') de[k] = docNguon(m[1], v);
          else if (k === 'loai') de[k] = /chuy|dạng/i.test(v) ? 'chuyen-de' : 'tong-hop';
          else de[k] = v;
        } else if (/^Câu\s+\d+/i.test(dong)) loi.push('Thiếu dòng "PHẦN I", "PHẦN II" hoặc "PHẦN III" trước câu đầu tiên.');
        continue;
      }
      if ((m = dong.match(/^Câu\s+(\d+)\s*[.:]?\s*(.*)$/i)) && (!cau || cau.dap !== undefined || /^Câu\s+\d+\s*[.:]/i.test(dong))) {
        cau = { de: '', cd: de.chuyenDe };
        if (phan.loai === 'TN') cau.pa = [];
        if (phan.loai === 'DS') cau.y = [];
        phan.cau.push(cau);
        ghi(cau, 'de', m[2]);
        continue;
      }
      if (!cau) continue;
      if ((m = dong.match(/^(Chuyên đề|Dạng|Nguồn|Tham khảo|Đáp án|Tư duy|Lời giải|Hướng dẫn giải|Cách khác|Lưu ý)\s*:\s*(.*)$/i))) {
        const k = m[1].toLowerCase();
        if (k === 'chuyên đề') cau.cd = m[2].trim();
        else if (k === 'dạng') { if (m[2].trim()) cau.dang = m[2].trim(); }
        else if (KHOA_DE[k] === 'nguon') { if (m[2].trim()) cau.nguon = docNguon(k, m[2]); }
        else if (k === 'đáp án') { cau.dap = m[2].trim(); o = null; }
        else ghi(cau, KHOA[k], m[2]);
        continue;
      }
      if (cau.dap === undefined && phan.loai === 'TN') {
        // Nhận cả khi bốn phương án nằm trên một dòng, thường gặp khi chép từ Word.
        const manh = /^A[.)]\s/.test(dong) ? dong.split(/\s+(?=[BCD][.)]\s)/) : [dong];
        let nhan = 0;
        for (const x of manh) {
          const t = x.match(/^([A-D])[.)]\s*(.*)$/);
          if (t && t[1] === 'ABCD'[cau.pa.length]) { cau.pa.push(t[2]); o = [cau.pa, cau.pa.length - 1]; nhan++; }
        }
        if (nhan) continue;
      }
      if (cau.dap === undefined && phan.loai === 'DS' && (m = dong.match(/^([a-d])[).]\s*(.*)$/)) && m[1] === 'abcd'[cau.y.length]) {
        cau.y.push(m[2]); o = [cau.y, cau.y.length - 1];
        continue;
      }
      if (o && (dong || o[0][o[1]])) o[0][o[1]] += '\n' + dong;
    }

    de.phan = LOAI.map((l) => de.phan.find((p) => p.loai === l)).filter((p) => p && p.cau.length);
    for (const p of de.phan) for (const c of p.cau) {
      for (const k of Object.keys(c)) {
        if (typeof c[k] === 'string') c[k] = c[k].trim();
        if (Array.isArray(c[k])) c[k] = c[k].map((x) => x.trim());
      }
      if (c.dap === undefined) c.dap = '';
      if (p.loai === 'TN') c.dap = c.dap.toUpperCase().replace(/[^A-D]/g, '');
      if (p.loai === 'DS') c.dap = chuanHoaDS(c.dap);
      if (p.loai === 'TL') c.dap = c.dap.replace(/\.$/, '');
    }
    return { de, loi: loi.concat(kiemDe(de)) };
  }

  /* Trả về danh sách lỗi viết cho người đọc; danh sách rỗng nghĩa là đề dùng được. */
  function kiemDe(de, chuyenDe) {
    const loi = [], ten = { TN: 'Phần I', DS: 'Phần II', TL: 'Phần III' };
    if (!de.ten) loi.push('Chưa có tên đề.');
    if (!de.phan.length) loi.push('Chưa đọc được câu hỏi nào. Đề cần có dòng "PHẦN I" rồi tới "Câu 1."');
    const coTrang = de.trang && de.trang.length;
    for (const p of de.phan) p.cau.forEach((c, i) => {
      const cho = `${ten[p.loai]}, câu ${i + 1}: `;
      if (!coTrang && !c.de) loi.push(cho + 'chưa có đề bài.');
      if (p.loai === 'TN') {
        if (!coTrang && c.pa.length !== 4) loi.push(cho + `cần đủ 4 phương án A, B, C, D (đang có ${c.pa.length}).`);
        if (!/^[A-D]$/.test(c.dap)) loi.push(cho + 'đáp án phải là một chữ A, B, C hoặc D.');
      }
      if (p.loai === 'DS') {
        if (!coTrang && c.y.length !== 4) loi.push(cho + `cần đủ 4 ý a), b), c), d) (đang có ${c.y.length}).`);
        if (!/^[ĐS]{4}$/.test(c.dap)) loi.push(cho + 'đáp án phải gồm 4 chữ Đ hoặc S, ví dụ ĐSSĐ.');
      }
      if (p.loai === 'TL' && !laSo(c.dap)) loi.push(cho + 'đáp án phải là một số, ví dụ 12 hoặc -7,5.');
      if (chuyenDe && c.cd && !chuyenDe.includes(c.cd)) loi.push(cho + `không có chuyên đề "${c.cd}".`);
    });
    return loi;
  }

  function vietDe(de) {
    const d = [`Tên đề: ${de.ten}`, `Loại: ${de.loai}`];
    if (de.chuyenDe) d.push(`Chuyên đề: ${de.chuyenDe}`);
    d.push(`Thời gian: ${de.thoiGian}`);
    if (de.nguon) d.push(vietNguon(de.nguon));
    if (de.xemGiai === false) d.push('Cho xem lời giải: không');
    if (de.hien === false) d.push('Hiện đề: không');
    for (const p of de.phan) {
      d.push('', 'PHẦN ' + { TN: 'I', DS: 'II', TL: 'III' }[p.loai]);
      p.cau.forEach((c, i) => {
        d.push('', `Câu ${i + 1}.`);
        if (c.cd && c.cd !== de.chuyenDe) d.push('Chuyên đề: ' + c.cd);
        if (c.dang) d.push('Dạng: ' + c.dang);
        if (c.nguon) d.push(vietNguon(c.nguon));
        d.push(c.de);
        (c.pa || []).forEach((x, j) => d.push(`${'ABCD'[j]}. ${x}`));
        (c.y || []).forEach((x, j) => d.push(`${'abcd'[j]}) ${x}`));
        d.push('Đáp án: ' + c.dap);
        for (const [t, k] of [['Tư duy', 'td'], ['Lời giải', 'giai'], ['Cách khác', 'khac'], ['Lưu ý', 'luuy']]) if (c[k]) d.push(`${t}: ${c[k]}`);
      });
    }
    return d.join('\n') + '\n';
  }

  const PhanTich = { docDe, kiemDe, vietDe, chuanHoaDS, chuanHoaSo, laSo };
  if (typeof module !== 'undefined' && module.exports) module.exports = PhanTich;
  else goc.PhanTich = PhanTich;
})(typeof window !== 'undefined' ? window : globalThis);
