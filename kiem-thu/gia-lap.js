/* Google Sheet giả, đủ để chạy backend/Code.gs trên máy tính hoặc trong trình duyệt.
   Cố tình bắt chước cả thói quen tự đổi kiểu của Google Sheet (số, ngày, công thức). */
(function (goc) {
  'use strict';
  const doiKieu = (v) => {
    if (typeof v !== 'string') return v;
    if (v[0] === "'") return v.slice(1);
    if (/^[=+]/.test(v)) return '#ERROR!';
    if (/^\s*-?\d+([.,]\d+)?([eE]\d+)?\s*$/.test(v)) return Number(v.replace(',', '.'));
    if (/^\s*\d{1,4}[/-]\d{1,2}([/-]\d{1,4})?\s*$/.test(v)) return new Date(2026, 0, 1);
    if (/^(true|false)$/i.test(v)) return v.toLowerCase() === 'true';
    if (v.length > 50000) throw new Error('Ô vượt quá 50000 ký tự');
    return v;
  };
  class Bang {
    constructor(ten) { this.ten = ten; this.o = []; this.cot = 26; this.hang = 12; /* Sheet thật có 1000 hàng; để ít cho kiểm thử chạm tới lúc hết hàng */ }
    getLastRow() { for (let i = this.o.length; i > 0; i--) if ((this.o[i - 1] || []).some((x) => x !== '' && x !== undefined)) return i; return 0; }
    getLastColumn() { return this.o.reduce((m, r) => { let n = r.length; while (n && (r[n - 1] === '' || r[n - 1] === undefined)) n--; return Math.max(m, n); }, 0); }
    getMaxColumns() { return this.cot; }
    insertColumnsAfter(_, n) { this.cot += n; }
    getMaxRows() { return this.hang; }
    insertRowsAfter(_, n) { this.hang += n; }
    setFrozenRows() {}
    deleteRow(h) { this.o.splice(h - 1, 1); this.hang--; }
    getDataRange() { return this.getRange(1, 1, this.getLastRow(), this.getLastColumn()); }
    getRange(h, c, sh = 1, sc = 1) {
      if (h < 1 || c < 1 || sh < 1 || sc < 1 || c + sc - 1 > this.cot || h + sh - 1 > this.hang) throw new Error(`Vùng ô không hợp lệ: ${[h, c, sh, sc]}`);
      const b = this;
      const v = {
        getValues: () => Array.from({ length: sh }, (_, i) => Array.from({ length: sc }, (_, j) => { const x = (b.o[h - 1 + i] || [])[c - 1 + j]; return x === undefined ? '' : x; })),
        setValues: (gt) => { if (gt.length !== sh || gt.some((r) => r.length !== sc)) throw new Error('Kích thước dữ liệu không khớp'); gt.forEach((r, i) => { const k = b.o[h - 1 + i] = b.o[h - 1 + i] || []; r.forEach((x, j) => { k[c - 1 + j] = doiKieu(x); }); }); return v; },
        setValue: (x) => v.setValues([[x]]),
        clearContent: () => { const k = b.o[h - 1]; if (k) for (let j = 0; j < sc; j++) k[c - 1 + j] = ''; return v; }
      };
      return v;
    }
  }
  const bam = (s) => { let a = 0x811c9dc5, b = 0x01000193; for (const ch of s) { a = Math.imul(a ^ ch.codePointAt(0), 16777619) >>> 0; b = Math.imul(b + a, 2654435761) >>> 0; } return a.toString(16) + b.toString(16); };
  const uuid = () => 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16));
  /* goiMang(địa chỉ, tuỳ chọn) trả về { ma, tl }; không truyền thì coi như không có mạng. */
  function taoMay(ma, goiMang) {
    const bang = {}, tt = {}, nho = {};
    const so = { getId: () => 'so', getSheetByName: (t) => bang[t] || null, insertSheet: (t) => (bang[t] = new Bang(t)) };
    const moiTruong = {
      SpreadsheetApp: { getActive: () => so, openById: () => so, getUi: () => ({}), flush() {} },
      PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (k in tt ? tt[k] : null), setProperties: (o) => Object.assign(tt, o) }) },
      CacheService: { getScriptCache: () => ({ get: (k) => (k in nho ? nho[k] : null), put: (k, v) => { nho[k] = v; }, remove: (k) => { delete nho[k]; } }) },
      LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
      ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (s) => ({ chu: s, setMimeType() { return this; } }) },
      Utilities: { getUuid: uuid, base64Encode: (x) => x, computeDigest: (_, s) => bam(s), DigestAlgorithm: {}, Charset: {} },
      UrlFetchApp: { fetch: (u, o) => { if (!goiMang) throw new Error('không có mạng'); const r = goiMang(u, o); return { getResponseCode: () => r.ma, getContentText: () => JSON.stringify(r.tl) }; } }
    };
    const k = Object.keys(moiTruong);
    const { doPost, luuMatKhau_, luuBot_, soanHoi_ } = new Function(...k, ma + '\nreturn { doPost, luuMatKhau_, luuBot_, soanHoi_ };')(...k.map((x) => moiTruong[x]));
    return { goi: (chu) => doPost({ postData: { contents: chu } }).chu, datMatKhau: luuMatKhau_, caiBot: luuBot_, soanHoi: soanHoi_, bang, nho, tt };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { taoMay };
  else goc.taoMay = taoMay;
})(typeof window !== 'undefined' ? window : globalThis);
