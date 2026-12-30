/* Chạy thử cả web trên máy, không cần Google:
     node kiem-thu/may-chu.js [thư mục chứa các đề .txt]
   rồi mở http://localhost:8123. Mật khẩu giáo viên khi chạy thử: mat-khau-thu */
const http = require('http'), fs = require('fs'), path = require('path');
const { taoMay } = require('./gia-lap.js'), P = require('../js/phan-tich.js');
const CONG = Number(process.env.PORT) || 8123;
const goc = path.join(__dirname, '..'), thu = process.argv[2] || path.join(goc, 'de-mau');
// Bot giả: trả lời một mẫu có sẵn, không gọi ra ngoài và không tốn tiền.
const MAU_TL = 'Mình làm từng bước nhé.\n\n1. Tính đạo hàm: \\(y\'=3x^2-3\\).\n2. Giải $y\'=0$ được $x=\\pm1$.\n3. Xét dấu: $y\'<0$ khi $-1<x<1$.\n\n**Kết luận:** hàm số nghịch biến trên $(-1;1)$.';
const may = taoMay(fs.readFileSync(path.join(goc, 'backend/Code.gs'), 'utf8'), () => ({ ma: 200, tl: { stop_reason: 'end_turn', content: [{ type: 'text', text: MAU_TL }] } }));
if (!process.env.KHONG_BOT) may.caiBot('khoa-gia', 'model-gia', 60);
may.datMatKhau('mat-khau-thu');
const { ve } = JSON.parse(may.goi(JSON.stringify({ hanhDong: 'dangNhap', matKhau: 'mat-khau-thu' }))).duLieu;
for (const t of fs.readdirSync(thu).filter((x) => x.endsWith('.txt'))) may.goi(JSON.stringify({ hanhDong: 'gvLuuDe', ve, de: P.docDe(fs.readFileSync(path.join(thu, t), 'utf8')).de }));
const KIEU = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
http.createServer((yc, tl) => {
  if (yc.method === 'POST') { let s = ''; yc.on('data', (x) => { s += x; }).on('end', () => { tl.setHeader('Content-Type', 'application/json'); tl.end(may.goi(s)); }); return; }
  const duong = decodeURIComponent(yc.url.split('?')[0]), tep = path.join(goc, duong === '/' ? 'index.html' : duong);
  if (!tep.startsWith(goc) || !fs.existsSync(tep) || fs.statSync(tep).isDirectory()) { tl.statusCode = 404; tl.end(); return; }
  tl.setHeader('Content-Type', (KIEU[path.extname(tep)] || 'application/octet-stream') + '; charset=utf-8');
  tl.end(duong === '/js/cau-hinh.js' ? "window.CAU_HINH = { API_URL: '/api' };" : fs.readFileSync(tep));
}).listen(CONG, () => console.log('http://localhost:' + CONG));
