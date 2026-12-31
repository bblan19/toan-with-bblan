# Toán with bblan

Web ôn thi tốt nghiệp THPT môn Toán: 13 chuyên đề với 119 dạng bài (36 dạng vận dụng, vận dụng cao), đề luyện theo dạng, đề tổng hợp. Học sinh nộp bài là có điểm và lời giải. Giáo viên xem được học sinh sai câu nào, yếu dạng nào, và tự thêm đề ngay trên web.

- **Trang web** (thư mục này) chạy trên GitHub Pages.
- **Back end** (`backend/Code.gs`) chạy trên Google Apps Script, lưu đề và kết quả vào một Google Sheet của bạn.
- Đáp án chỉ nằm trong Google Sheet. Học sinh xem mã nguồn của web cũng không thấy đáp án.

## Cài đặt lần đầu

### 1. Bật trang web

Trong kho này trên GitHub: **Settings → Pages → Source: Deploy from a branch → Branch: main, thư mục / (root) → Save**. Vài phút sau trang có địa chỉ dạng `https://<tên tài khoản>.github.io/<tên kho>/`.

### 2. Tạo back end

Tên nút dưới đây ghi theo tiếng Anh, kèm nghĩa tiếng Việt. Máy bạn có thể hiện hơi khác.

1. Mở <https://sheets.new> để tạo một Google Sheet mới, đặt tên tùy ý.
2. Chọn **Extensions (Tiện ích mở rộng) → Apps Script**.
3. Xóa hết chữ đang có trong khung, dán toàn bộ nội dung tệp `backend/Code.gs`, bấm nút lưu.
4. Quay lại tab Google Sheet và tải lại trang. Chờ vài giây, menu **Toán with bblan** sẽ hiện ra. Chọn **Đặt mật khẩu giáo viên**.
   - Lần đầu Google hỏi quyền và cảnh báo ứng dụng chưa được xác minh, vì đây là đoạn mã riêng của bạn. Chọn tài khoản → **Advanced (Nâng cao)** → **Go to … (Đi tới …)** → **Allow (Cho phép)**.
   - Cấp quyền xong, chọn lại menu đó một lần nữa để nhập mật khẩu (ít nhất 8 ký tự).
5. Sang tab Apps Script: **Deploy (Triển khai) → New deployment (Triển khai mới)** → bấm bánh răng, chọn **Web app (Ứng dụng web)**, rồi đặt:
   - **Execute as (Thực thi với tư cách)**: Me (Tôi)
   - **Who has access (Ai có quyền truy cập)**: Anyone (Bất kỳ ai). Đừng chọn mục có chữ "Google account", học sinh sẽ không vào được.
6. Bấm **Deploy** và chép địa chỉ **Web app**, kết thúc bằng `/exec`.
7. Mở thử địa chỉ đó. Thấy dòng `{"ok":true,"duLieu":"Back end đang chạy."}` là được.

Tệp `backend/appsscript.json` chỉ dành cho người dùng công cụ dòng lệnh. Dán `Code.gs` như trên thì không cần tới nó.

### 3. Nối web với back end

Mở tệp `js/cau-hinh.js` trên GitHub, bấm biểu tượng bút chì, dán địa chỉ vào giữa hai dấu nháy, rồi bấm **Commit changes**:

```js
window.CAU_HINH = {
  API_URL: 'https://script.google.com/macros/s/…/exec'
};
```

### 4. Đưa đề lên

Vào trang web, mục **Giáo viên → Tải đề lên → Chọn tệp**, chọn cùng lúc tất cả các tệp `.txt` trong bộ đề ban đầu rồi bấm **Đăng**.

### 5. Cài bot hỏi bài (không bắt buộc)

Bot dùng Claude của Anthropic, tính tiền theo lượng chữ hỏi và trả lời, trừ vào tài khoản của người có khoá. Chưa cài thì web vẫn chạy bình thường, chỉ không có nút **Hỏi bài**.

1. Tạo tài khoản ở <https://console.anthropic.com>, nạp tiền, đặt giới hạn chi tiêu hằng tháng, rồi tạo một khoá API.
2. Mở Google Sheet, chọn menu **Toán with bblan → Cài bot hỏi bài**. Dán khoá, chọn model, đặt số câu tối đa mỗi ngày cho cả web (để trống là 60). Nếu Google hỏi quyền kết nối ra ngoài thì chọn **Allow**.
3. Mở lại trang web, nút **Hỏi bài** hiện ở góc dưới bên phải.

Khoá chỉ được lưu trong Apps Script, không gửi về trang web. Đừng dán khoá vào tệp nào trong kho này. Muốn tắt bot thì chọn **Tắt bot hỏi bài** trong cùng menu.

Nút **Hỏi bài** được ẩn khi học sinh đang làm bài. Câu hỏi và nội dung bài đang xem được gửi tới Anthropic để trả lời, tên học sinh thì không. Bot có thể tính sai, học sinh nên đối chiếu với lời giải trên trang.

## Thêm đề về sau

| Bạn có | Làm thế nào |
| --- | --- |
| Tệp PDF hoặc ảnh chụp đề | **Tải đề lên**, chọn tệp, điền đáp án. Học sinh đọc đề trên trang và tô vào phiếu. |
| Tệp Word | Lưu thành PDF rồi làm như trên. |
| Tệp `.txt` viết theo mẫu | **Tải đề lên**, chọn nhiều tệp cùng lúc cũng được. Đề trùng tên với đề đang có thì thay nội dung đề cũ. |
| Đề muốn tự gõ | **Soạn đề**, có bản xem trước ngay bên cạnh và nút chèn hình. |

Đề PDF chỉ có điểm và đáp án. Đề viết bằng chữ có thêm lời giải từng câu và được dùng cho phần Luyện nhanh.

## Cách viết đề bằng chữ

Xem tệp mẫu `de-mau/de-mau.txt`.

- Đầu tệp ghi `Tên đề:`, `Loại:` (`tong-hop` hoặc `chuyen-de`), `Thời gian:`. Có thể thêm `Chuyên đề:` và dòng nguồn của cả đề.
- Ba phần mở đầu bằng `PHẦN I`, `PHẦN II`, `PHẦN III`. Mỗi câu mở đầu bằng `Câu 1.`
- Công thức đặt giữa hai dấu `$`, viết theo LaTeX. Số thập phân trong công thức viết `0{,}5`. Vectơ có thể viết gọn `\vt{AB}`.
- Đáp án: phần I một chữ `B`, phần II bốn chữ `ĐSSĐ`, phần III một số `-7,5`.
- Sau đáp án có thể thêm `Tư duy:`, `Lời giải:`, `Cách khác:`, `Lưu ý:`.
- Bảng: mỗi hàng một dòng, các ô cách nhau bằng dấu `|`, đầu và cuối dòng cũng có dấu `|`.
- Nguồn của từng câu ghi trên một dòng riêng, ngay dưới dòng `Câu 1.` (xem mục Ghi nguồn).
- Dòng `Chuyên đề:` dưới mỗi câu cho biết câu thuộc dạng nào. Mã các chuyên đề: `ham-so`, `toi-uu`, `nguyen-ham`, `vecto`, `oxyz`, `xac-suat-dk`, `thong-ke`, `mu-log`, `luong-giac`, `day-so`, `hinh-khong-gian`, `dem-xac-suat`, `bpt-he`.
- Dòng `Dạng:` dưới mỗi câu (không bắt buộc) ghi tên dạng bài. Học sinh chỉ thấy dòng này sau khi nộp bài.
- Lời giải nên viết mỗi bước một dòng. Web hiện các dòng thành những bước nối tiếp nhau; dòng mở đầu bằng `a)`, `b)`, `c)`, `d)` được xếp theo ý.

## Ghi nguồn

| Câu hỏi | Dòng cần viết | Web hiện |
| --- | --- | --- |
| Lấy nguyên văn | `Nguồn: Đề thi thử Sở A năm 2027, mã 101, câu 5 phần I` | Nguồn: Đề thi thử Sở A năm 2027… |
| Đã đổi số liệu | `Tham khảo: câu 5 phần I, đề thi thử Sở A năm 2027, mã 101` | Tham khảo câu 5 phần I… |
| Tự viết | `Nguồn: Tự soạn` | Tự soạn |

Viết ở đầu tệp thì áp dụng cho cả đề. Viết dưới dòng `Câu 1.` thì áp dụng cho riêng câu đó. Phần Luyện nhanh trộn câu của nhiều đề, nên câu nào chưa ghi nguồn riêng sẽ dùng nguồn của cả đề kèm số câu. Dán địa chỉ trang web vào dòng nguồn thì web tự làm thành liên kết.

## Cách chấm

Phần I mỗi câu 0,25 điểm. Phần II mỗi câu đúng 1, 2, 3, 4 ý được 0,1; 0,25; 0,5; 1 điểm. Phần III mỗi câu 0,5 điểm. Đề có số câu khác 12, 4, 6 thì điểm được quy về thang 10.

## Lưu ý

- Kho này công khai, nên **đừng đưa tệp đề có đáp án lên đây**. Đề được tải lên qua trang Giáo viên.
- Tắt mục "Cho xem lời giải" của một đề thì học sinh chỉ thấy điểm và câu nào đúng, câu nào sai. Luyện nhanh cũng không bốc câu từ đề đó.
- Quên mật khẩu: mở Google Sheet, chọn lại menu **Toán with bblan → Đặt mật khẩu giáo viên**.
- Khi thay `Code.gs` bằng bản mới: **Deploy → Manage deployments (Quản lý bản triển khai)** → biểu tượng bút chì → **Version: New version** → **Deploy**. Địa chỉ giữ nguyên.
- Web báo không kết nối được máy chủ dù mạng vẫn tốt: xem lại mục **Who has access** đã là **Anyone** chưa.

## Dành cho người sửa mã

```
index.html, css/, js/     trang web, không cần bước biên dịch
js/chuyen-de.js           nội dung 13 chuyên đề; mỗi dạng gồm tên, cách làm, ví dụ, lời giải
                          (`dang` là dạng thường gặp, `kho` là dạng vận dụng, vận dụng cao)
js/phan-tich.js           bộ đọc đề viết bằng chữ
js/bot.js                 khung trò chuyện của bot hỏi bài
hinh/                     hình vẽ của các đề ban đầu
logo/                     logo, ảnh đại diện, biểu tượng (SVG và PNG)
backend/                  mã chạy trên Google Apps Script
thu-vien/                 KaTeX, pdf.js, phông Be Vietnam Pro
kiem-thu/                 chạy thử trên máy bằng một Google Sheet giả
```

Kiểm tra bộ đọc đề, cách chấm và tệp chuyên đề:

```bash
node kiem-thu/kiem-thu.js
```

Chạy thử cả web tại `http://localhost:8123`, mật khẩu giáo viên là `mat-khau-thu`:

```bash
node kiem-thu/may-chu.js
```

## Nguồn tham khảo

Cách chia dạng bài có đối chiếu với danh mục chuyên đề đăng công khai trên [Nguyễn Bảo Vương Blog](https://www.toannbv.vn/), với sáu mảng nêu trong phần giới thiệu bộ [Ebook Ôn Toán Khó](https://www.toannbv.vn/2026/12/ebook-on-toan-kho-vd-vdc.html) và với đề thi tốt nghiệp THPT môn Toán năm 2025, 2026. Phần cách làm, ví dụ và lời giải trong mục Chuyên đề được soạn riêng cho web này.
