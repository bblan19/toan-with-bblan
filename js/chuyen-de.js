/* Nội dung các chuyên đề. so25, so26: số câu thuộc chuyên đề trong đề thi tốt nghiệp THPT
   năm 2025 (mã 0101) và năm 2026 (mã 0103), mỗi đề 22 câu. */
const R = String.raw;
window.CHUYEN_DE = [
  { id: 'ham-so', ten: 'Khảo sát hàm số', lop: 12, so25: 2, so26: 3,
    mo: 'Đơn điệu, cực trị, giá trị lớn nhất và nhỏ nhất, tiệm cận, nhận dạng đồ thị.',
    nho: [
      R`$f'(x)>0$ trên khoảng $K$ thì hàm số đồng biến trên $K$; $f'(x)<0$ thì nghịch biến.`,
      R`$f'$ đổi dấu từ $+$ sang $-$ tại $x_0$: cực đại. Từ $-$ sang $+$: cực tiểu.`,
      R`Giá trị lớn nhất trên $[a;b]$: so sánh $f(a)$, $f(b)$ và $f$ tại các điểm $f'(x)=0$ thuộc $(a;b)$.`,
      R`$y=\dfrac{ax+b}{cx+d}$ có tiệm cận đứng $x=-\dfrac{d}{c}$, tiệm cận ngang $y=\dfrac{a}{c}$.`,
      R`$y=mx+n+\dfrac{k}{cx+d}$ (với $m\ne0$, $k\ne0$) có tiệm cận xiên $y=mx+n$.`],
    dang: [
      ['Đọc bảng biến thiên, đọc đồ thị', R`Khoảng đơn điệu đọc theo hàng $x$. Giá trị cực trị đọc theo hàng $y$.`],
      ['Tính đạo hàm rồi xét dấu', R`Tìm tập xác định trước, giải $f'(x)=0$, lập bảng xét dấu một lần và dùng cho mọi ý.`],
      ['Nhận dạng đồ thị', R`Kiểm tra lần lượt tiệm cận, giao điểm với hai trục, rồi mới tới chiều đi lên hay đi xuống.`],
      ['Đếm nghiệm bằng đồ thị', R`Phương trình $f(x)=m$ có số nghiệm bằng số giao điểm của đồ thị với đường thẳng ngang $y=m$.`]],
    sai: [R`Nhầm *điểm* cực trị $x_0$ với *giá trị* cực trị $f(x_0)$.`, R`Viết hàm phân thức nghịch biến trên cả hai khoảng gộp lại, trong khi hàm số bị ngắt tại tiệm cận đứng.`] },

  { id: 'toi-uu', ten: 'Bài toán tối ưu thực tế', lop: 12, so25: 1, so26: 1,
    mo: 'Lập hàm số từ tình huống thực tế rồi tìm lợi nhuận lớn nhất, chi phí thấp nhất.',
    nho: [
      R`Lợi nhuận $=$ doanh thu $-$ tổng chi phí.`,
      R`Nếu đề cho chi phí *bình quân* $G(x)$ thì tổng chi phí là $x\cdot G(x)$.`,
      R`Nếu $f$ chỉ có một điểm cực trị trên khoảng đang xét và đó là cực tiểu thì đó cũng là giá trị nhỏ nhất.`],
    dang: [
      ['Lợi nhuận, doanh thu, chi phí', R`Viết từng đại lượng theo $x$, đổi về cùng đơn vị tiền, rồi mới trừ.`],
      ['Hình học: thể tích, diện tích, vật liệu', R`Dùng dữ kiện cố định để rút một biến theo biến kia, đưa về hàm một biến.`],
      ['Quãng đường, thời gian', R`Gọi $x$ là vị trí cần chọn, viết tổng thời gian theo $x$, chú ý khoảng giá trị của $x$.`]],
    sai: [R`Quên điều kiện của $x$ (số sản phẩm nguyên, độ dài dương, không vượt công suất).`, R`Đề hỏi *giá trị lớn nhất* nhưng lại trả lời $x$, hoặc ngược lại.`] },

  { id: 'nguyen-ham', ten: 'Nguyên hàm và tích phân', lop: 12, so25: 4, so26: 4,
    mo: 'Công thức nguyên hàm, tích phân, diện tích, thể tích, chuyển động và tốc độ thay đổi.',
    nho: [
      R`$\displaystyle\int x^n\,dx=\dfrac{x^{n+1}}{n+1}+C$ (với $n\ne-1$); $\displaystyle\int\dfrac{1}{x}\,dx=\ln|x|+C$; $\displaystyle\int e^x\,dx=e^x+C$.`,
      R`$\displaystyle\int\cos x\,dx=\sin x+C$; $\displaystyle\int\sin x\,dx=-\cos x+C$.`,
      R`$\displaystyle\int_a^bf(x)\,dx=F(b)-F(a)$.`,
      R`Diện tích: $S=\displaystyle\int_a^b|f(x)-g(x)|\,dx$. Thể tích khối tròn xoay quanh $Ox$: $V=\pi\displaystyle\int_a^bf^2(x)\,dx$.`,
      R`Quãng đường là tích phân của tốc độ. Lượng tích lũy là tích phân của tốc độ thay đổi.`],
    dang: [
      ['Tìm nguyên hàm có điều kiện', R`Tìm họ nguyên hàm trước, thay điều kiện để tìm $C$.`],
      ['Diện tích, thể tích vật thể', R`Đặt hệ trục sao cho hình đối xứng, viết phương trình đường cong, rồi lấy tích phân.`],
      ['Chuyển động, nồng độ, năng lượng', R`Xác định hàm đề cho là *tốc độ* hay là *lượng*. Có $y'=ky$ thì $y=Ae^{kt}$.`]],
    sai: [R`Có $\pi$ hay không: diện tích thì không, thể tích tròn xoay thì có.`, R`Bỏ dấu giá trị tuyệt đối khi hàm số đổi dấu trong khoảng lấy tích phân.`, R`Nhầm dấu: nguyên hàm của $\sin x$ là $-\cos x$.`] },

  { id: 'vecto', ten: 'Vectơ và tọa độ trong không gian', lop: 12, so25: 1, so26: 2,
    mo: 'Quy tắc cộng vectơ, tọa độ điểm và vectơ, tích vô hướng, khoảng cách.',
    nho: [
      R`Quy tắc hình hộp $ABCD.A'B'C'D'$: $\vt{AB}+\vt{AD}+\vt{AA'}=\vt{AC'}$.`,
      R`$\vt{AB}=(x_B-x_A;\,y_B-y_A;\,z_B-z_A)$.`,
      R`$\vec a\cdot\vec b=x_1x_2+y_1y_2+z_1z_2$; $\vec a\perp\vec b\Leftrightarrow\vec a\cdot\vec b=0$.`,
      R`$\cos(\vec a,\vec b)=\dfrac{\vec a\cdot\vec b}{|\vec a|\cdot|\vec b|}$.`],
    dang: [
      ['Cộng, trừ vectơ trong hình', R`Dời vectơ về cùng điểm đầu, hoặc nối đuôi nhau theo quy tắc ba điểm.`],
      ['Tính theo tọa độ', R`Viết tọa độ từng vectơ ra giấy trước khi nhân, dễ kiểm tra dấu.`],
      ['Vị trí máy bay, drone', R`Vị trí sau thời gian $t$: điểm đầu cộng $t$ lần vectơ vận tốc. Khoảng cách nhỏ nhất: xét hàm bậc hai theo $t$.`]],
    sai: [R`Lấy điểm đầu trừ điểm cuối nên ngược dấu cả vectơ.`, R`$ABCD$ là hình bình hành khi $\vt{AB}=\vt{DC}$, không phải $\vt{AB}=\vt{CD}$.`] },

  { id: 'oxyz', ten: 'Mặt phẳng, đường thẳng, mặt cầu', lop: 12, so25: 3, so26: 1,
    mo: 'Phương trình trong Oxyz, góc, khoảng cách, bài toán định vị và đường bay.',
    nho: [
      R`Mặt phẳng qua $(x_0;y_0;z_0)$, pháp tuyến $(a;b;c)$: $a(x-x_0)+b(y-y_0)+c(z-z_0)=0$.`,
      R`Đường thẳng qua $(x_0;y_0;z_0)$, chỉ phương $(a;b;c)$: $x=x_0+at$, $y=y_0+bt$, $z=z_0+ct$.`,
      R`$d(M,(P))=\dfrac{|ax_M+by_M+cz_M+d|}{\sqrt{a^2+b^2+c^2}}$.`,
      R`Mặt cầu tâm $I(a;b;c)$ bán kính $R$: $(x-a)^2+(y-b)^2+(z-c)^2=R^2$.`,
      R`Mặt phẳng cắt ba trục tại $(a;0;0)$, $(0;b;0)$, $(0;0;c)$: $\dfrac{x}{a}+\dfrac{y}{b}+\dfrac{z}{c}=1$.`],
    dang: [
      ['Đọc vectơ từ phương trình', R`Mặt phẳng đọc hệ số của $x,y,z$. Đường thẳng đọc hệ số của $t$ hoặc các mẫu số.`],
      ['Hình chiếu, khoảng cách', R`Gọi điểm trên đường thẳng theo $t$, dùng điều kiện vuông góc để tìm $t$.`],
      ['Radar, vùng phủ sóng, đường bay', R`Vùng phát hiện là khối cầu. So sánh khoảng cách tới tâm với bán kính.`]],
    sai: [R`Tâm mặt cầu ngược dấu với số trong ngoặc.`, R`Quên lấy căn khi đọc bán kính từ $R^2$.`, R`Quên đổi đơn vị của hệ trục (1 đơn vị là 10 m, 1 km…).`] },

  { id: 'xac-suat-dk', ten: 'Xác suất có điều kiện', lop: 12, so25: 1, so26: 1,
    mo: 'Công thức nhân, xác suất toàn phần, công thức Bayes.',
    nho: [
      R`$P(A\mid B)=\dfrac{P(AB)}{P(B)}$ với $P(B)>0$.`,
      R`Toàn phần: $P(A)=P(B)\cdot P(A\mid B)+P(\overline B)\cdot P(A\mid\overline B)$.`,
      R`Bayes: $P(B\mid A)=\dfrac{P(B)\cdot P(A\mid B)}{P(A)}$.`],
    dang: [
      ['Đề cho số người, số vật cụ thể', R`Kẻ bảng 2 hàng 2 cột rồi chia, không cần công thức.`],
      ['Đề cho phần trăm', R`Giả sử có 10 000 đối tượng để đưa về bảng số, hoặc vẽ sơ đồ cây.`],
      ['Hỏi ngược: biết kết quả, tìm nguyên nhân', R`Tính xác suất toàn phần trước, sau đó dùng Bayes.`]],
    sai: [R`Lẫn $P(A\mid B)$ với $P(B\mid A)$. Phần sau chữ “biết rằng” là điều kiện, nằm ở mẫu số.`] },

  { id: 'thong-ke', ten: 'Số liệu ghép nhóm', lop: 12, so25: 1, so26: 1,
    mo: 'Khoảng biến thiên, tứ phân vị, phương sai, độ lệch chuẩn.',
    nho: [
      R`Khoảng biến thiên: đầu mút phải của nhóm cuối trừ đầu mút trái của nhóm đầu (các nhóm có tần số khác $0$).`,
      R`$\overline x=\dfrac{n_1x_1+\ldots+n_kx_k}{n}$ với $x_i$ là giá trị đại diện của nhóm.`,
      R`$s^2=\dfrac{n_1x_1^2+\ldots+n_kx_k^2}{n}-\overline x^2$; độ lệch chuẩn $s=\sqrt{s^2}$.`,
      R`$Q_1$, $Q_2$, $Q_3$ ứng với vị trí $\dfrac n4$, $\dfrac n2$, $\dfrac{3n}4$; $Q=u+\dfrac{\text{vị trí}-C}{m}\cdot h$, với $C$ là tổng tần số các nhóm đứng trước, $m$ là tần số và $h$ là độ dài của nhóm.`],
    dang: [
      ['Tìm nhóm chứa trung vị, tứ phân vị', R`Cộng dồn tần số tới khi vượt vị trí cần tìm.`],
      ['Tính phương sai, độ lệch chuẩn', R`Tính trung bình trước, rồi dùng máy tính ở chế độ thống kê để kiểm tra lại.`],
      ['So sánh hai mẫu số liệu', R`Độ lệch chuẩn nhỏ hơn nghĩa là số liệu đồng đều hơn.`]],
    sai: [R`Trả lời phương sai khi đề hỏi độ lệch chuẩn.`, R`Lấy tần số lớn nhất trừ tần số nhỏ nhất làm khoảng biến thiên.`] },

  { id: 'mu-log', ten: 'Mũ và lôgarit', lop: 11, so25: 1, so26: 1,
    mo: 'Phương trình, bất phương trình, lãi kép, tăng trưởng.',
    nho: [
      R`$\log_ab=c\Leftrightarrow b=a^c$ (với $a>0$, $a\ne1$, $b>0$).`,
      R`$\log_a(xy)=\log_ax+\log_ay$; $\log_ax^n=n\log_ax$.`,
      R`$a>1$: giữ chiều bất đẳng thức. $0<a<1$: đổi chiều.`,
      R`Lãi kép: $A_n=A_0(1+r)^n$.`],
    dang: [
      ['Giải phương trình, bất phương trình', R`Viết điều kiện trước, đưa về cùng cơ số.`],
      ['Bài toán lãi kép, dân số, độ pH', R`Hỏi “sau bao lâu” thì lấy lôgarit hai vế.`]],
    sai: [R`Quên điều kiện của biểu thức trong lôgarit.`, R`Quên đổi chiều khi cơ số nhỏ hơn $1$.`] },

  { id: 'luong-giac', ten: 'Lượng giác', lop: 11, so25: 1, so26: 0,
    mo: 'Công thức, hàm số tuần hoàn, phương trình lượng giác cơ bản.',
    nho: [
      R`$\sin^2x+\cos^2x=1$; $\cos2x=1-2\sin^2x$; $\sin2x=2\sin x\cos x$.`,
      R`$\sin x=\sin\alpha\Leftrightarrow x=\alpha+k2\pi$ hoặc $x=\pi-\alpha+k2\pi$.`,
      R`$\cos x=\cos\alpha\Leftrightarrow x=\pm\alpha+k2\pi$; $\tan x=\tan\alpha\Leftrightarrow x=\alpha+k\pi$.`,
      R`$-1\le\sin x\le1$; hàm số $\sin(ax)$ có chu kì $\dfrac{2\pi}{|a|}$.`],
    dang: [
      ['Phương trình cơ bản', R`Đọc nghiệm trên đường tròn lượng giác để không sót nghiệm.`],
      ['Thủy triều, vòng quay, nhiệt độ', R`Tìm giá trị lớn nhất từ $-1\le\sin\le1$; tìm thời điểm bằng cách giải phương trình rồi chặn $t$.`]],
    sai: [R`Thiếu họ nghiệm thứ hai $\pi-\alpha$ của phương trình $\sin$.`, R`Để máy tính ở chế độ độ trong khi đề dùng radian.`] },

  { id: 'day-so', ten: 'Dãy số, cấp số, giới hạn', lop: 11, so25: 1, so26: 2,
    mo: 'Cấp số cộng, cấp số nhân, tổng nhiều số hạng, giới hạn cơ bản.',
    nho: [
      R`Cấp số cộng: $u_n=u_1+(n-1)d$; $S_n=\dfrac{n(u_1+u_n)}{2}$.`,
      R`Cấp số nhân: $u_n=u_1q^{n-1}$; $S_n=u_1\cdot\dfrac{1-q^n}{1-q}$ (với $q\ne1$).`,
      R`Cấp số nhân lùi vô hạn ($|q|<1$): $S=\dfrac{u_1}{1-q}$.`],
    dang: [
      ['Tìm số hạng, công sai, công bội', R`Đếm số *bước* giữa hai số hạng: từ $u_3$ đến $u_7$ là $4$ bước.`],
      ['Bài toán xếp hàng ghế, tiết kiệm', R`Mỗi lần *cộng* thêm một lượng cố định: cấp số cộng. Mỗi lần *nhân* một số cố định: cấp số nhân.`]],
    sai: [R`Dùng $n$ thay vì $n-1$ trong công thức số hạng tổng quát.`] },

  { id: 'hinh-khong-gian', ten: 'Hình học không gian', lop: 11, so25: 3, so26: 1,
    mo: 'Song song, vuông góc, góc, khoảng cách, thể tích.',
    nho: [
      R`$V_{\text{chóp}}=\dfrac13Bh$; $V_{\text{lăng trụ}}=Bh$; $V_{\text{chóp cụt}}=\dfrac h3\left(B+B'+\sqrt{BB'}\right)$.`,
      R`Đường thẳng vuông góc với hai đường cắt nhau trong mặt phẳng thì vuông góc với mặt phẳng đó.`,
      R`Góc giữa đường thẳng và mặt phẳng là góc giữa đường thẳng và hình chiếu của nó.`,
      R`$a\parallel(P)$ và $(P)$ chứa $b$ thì $d(a,b)=d(a,(P))$.`],
    dang: [
      ['Khoảng cách từ điểm đến mặt phẳng', R`Tính từ chân đường cao trước, rồi dùng tỉ lệ để chuyển sang điểm cần tìm.`],
      ['Khoảng cách hai đường chéo nhau', R`Dựng mặt phẳng chứa đường này và song song với đường kia, hoặc tọa độ hóa.`],
      ['Góc nhị diện', R`Tìm giao tuyến, kẻ hai đường cùng vuông góc với giao tuyến tại một điểm.`]],
    sai: [R`Quên hệ số $\dfrac13$ của khối chóp.`, R`Lấy cạnh bên làm chiều cao của hình chóp đều.`] },

  { id: 'dem-xac-suat', ten: 'Đếm và xác suất', lop: 11, so25: 2, so26: 3,
    mo: 'Quy tắc đếm, hoán vị, chỉnh hợp, tổ hợp, xác suất cổ điển.',
    nho: [
      R`$P_n=n!$; $A_n^k=\dfrac{n!}{(n-k)!}$; $C_n^k=\dfrac{n!}{k!(n-k)!}$.`,
      R`Có kể thứ tự: chỉnh hợp. Không kể thứ tự: tổ hợp.`,
      R`$P(A)=\dfrac{n(A)}{n(\Omega)}$; $P(\overline A)=1-P(A)$.`,
      R`$A$, $B$ độc lập: $P(AB)=P(A)P(B)$. $A$, $B$ xung khắc: $P(A\cup B)=P(A)+P(B)$.`],
    dang: [
      ['Lập số có điều kiện', R`Xử lí vị trí bị ràng buộc nhiều nhất trước (chữ số đầu, chữ số cuối).`],
      ['Xếp chỗ, chia nhóm', R`Đứng cạnh nhau: buộc thành khối. Không cạnh nhau: dùng khoảng trống. Chia đồ giống nhau: đặt vách ngăn.`],
      ['Ít nhất một', R`Tính biến cố đối.`]],
    sai: [R`Lẫn “và” (nhân) với “hoặc” (cộng).`, R`Đếm trùng khi chia trường hợp chồng lên nhau.`] },

  { id: 'bpt-he', ten: 'Bất phương trình, hệ, quy hoạch', lop: 10, so25: 1, so26: 2,
    mo: 'Bất phương trình bậc nhất và bậc hai, hệ phương trình, bài toán chọn phương án tốt nhất.',
    nho: [
      R`Tam thức $ax^2+bx+c$ cùng dấu với $a$ ở *ngoài* hai nghiệm, trái dấu với $a$ ở *trong* hai nghiệm.`,
      R`$ax^2+bx+c>0$ với mọi $x$ khi $a>0$ và $\Delta<0$.`,
      R`Biểu thức $F=ax+by$ trên miền đa giác đạt giá trị lớn nhất, nhỏ nhất tại một đỉnh.`],
    dang: [
      ['Lập hệ ba ẩn từ bảng số liệu', R`Mỗi hàng của bảng là một phương trình, bấm máy giải rồi thử lại.`],
      ['Quy hoạch tuyến tính', R`Viết đủ các bất phương trình, vẽ miền nghiệm, tính $F$ tại từng đỉnh.`]],
    sai: [R`Quên điều kiện $x\ge0$, $y\ge0$.`, R`Không kiểm tra nghiệm có nguyên khi đếm số người, số xe.`] }
];
