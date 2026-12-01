import type { Problem, Subject, Theory } from "./types";

/**
 * Dữ liệu mặc định: chương trình lớp 12, định hướng ôn thi THPT quốc gia.
 * Lý thuyết được biên soạn lại theo SGK Kết nối tri thức với cuộc sống (GDPT 2018).
 * Riêng mảng Toán được đối chiếu trực tiếp với mục lục và cách dẫn dắt của
 * SGK Toán 12 tập 1 / tập 2 trên taphuan.nxbgd.vn; mảng Lý đối chiếu SGK Vật lí
 * 12 KNTT (Vật lý nhiệt, Khí lý tưởng, Từ trường, Vật lý hạt nhân) qua đường dẫn
 * taphuan.nxbgd.vn. Các bài nền tảng/ôn tập (cấp số cộng, hàm số mũ/logarit,
 * dao động, sóng, điện xoay chiều, quang học) vẫn được giữ lại như tài liệu bổ
 * sung. Đề thi là dạng tổng hợp/mô phỏng theo cấu trúc đề các năm, không trích
 * nguyên văn đề chính thức khi chưa có nguồn file.
 */

const SGK1_URL = "https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-toan-12-tap-mot.4701677790#page=0";
const SGK2_URL = "https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-toan-12-tap-hai.4701686488#page=0";
const SGK_LY_URL = "https://taphuan.nxbgd.vn/tap-huan/doc-sach/shs-vat-li-12.4701697631#page=0";
const KNTT_SOURCE = "Biên soạn lại theo SGK Kết nối tri thức với cuộc sống (GDPT 2018); mảng Toán đối chiếu SGK Toán 12 tập 1/tập 2, mảng Lý đối chiếu SGK Vật lí 12 (nhiệt, khí, từ trường, hạt nhân) trên taphuan.nxbgd.vn. Phần nền tảng, ôn tập bổ sung và mở rộng nâng cao được trình bày riêng.";

function examSource(year: number, subject: string, engine: string): string {
  return `Đề tổng hợp/mô phỏng theo cấu trúc đề THPT quốc gia ${year} (${subject}), không trích nguyên văn; đáp án kiểm chứng bằng ${engine}.`;
}

/** Nguồn cho các câu luyện tập không gắn năm thi (đề tổng hợp). */
function practiceSource(subject: string, engine: string): string {
  return `Bài luyện tập tổng hợp theo chương trình ${subject}, không gắn năm thi; đáp án kiểm chứng bằng ${engine}.`;
}

/** Nguồn cho đề 3 phần theo cấu trúc Kỳ thi tốt nghiệp THPT (từ 2025). */
function threePartSource(year: number, subject: string, engine: string): string {
  return `Đề luyện tập tự soạn theo cấu trúc 3 phần của Kỳ thi tốt nghiệp THPT ${year} (${subject}), không trích nguyên văn; đáp án kiểm chứng bằng ${engine}.`;
}

export const seedTheories: Omit<Theory, "id" | "created_at">[] = [
  {
    slug: "toan-ham-so-mu-logarit",
    title: "Toán 12: Hàm số mũ và logarit — nền tảng ôn lại từ lớp 11",
    subject: "toan",
    topic: "Hàm số mũ & Logarit",
    summary: "Nền tảng ôn lại từ lớp 11 về hàm số mũ và logarit: định nghĩa, đồ thị, luật tính, phương trình, bất phương trình và lãi kép — công cụ mở đường cho Chương I SGK Toán 12.",
    body: `<h3>Mở đầu: một câu hỏi về tăng trưởng</h3>\n<p>Bạn có một bầy vi khuẩn ban đầu gồm $1000$ con và cứ sau mỗi giờ số lượng lại tăng gấp $3$. Sau $5$ giờ có bao nhiêu con? Con số $1000\\cdot 3^5=243000$ đến rất nhanh. Nhưng hãy đảo câu hỏi: nếu biết sau một số giờ có $243000$ con, hỏi đã đi qua bao nhiêu giờ? Lúc này ta cần tìm số $t$ sao cho $3^t=243$. Chính là lúc logarit xuất hiện như một câu hỏi ngược: “Nâng cơ số $3$ lên bao nhiêu thì được $243$?” Bài này ôn lại kiến thức nền tảng từ lớp 11; sang Chương I của SGK Toán 12, khi khảo sát hàm số có chứa $a^x$ hay $\\ln x$, bạn sẽ dùng lại mọi thứ ở đây gần như mỗi bài.</p>\n<h3>1. Lũy thừa $a^x$ với số mũ thực</h3>\n<p>Với $a>0$ và $a\\ne 1$, ký hiệu $a^x$ được định nghĩa cho mọi $x\\in \\mathbb{R}$ (với $x$ hữu tỷ trước, rồi mở rộng bằng giới hạn). Hàm số $y=a^x$ có miền xác định $\\mathbb{R}$, miền giá trị $(0;+\\infty)$, luôn nhận giá trị dương và đi qua điểm $(0;1)$. Các luật lũy thừa vẫn làm việc như ở lớp 9, chỉ khác là số mũ giờ có thể là số thực:</p>\n$$a^{x+y}=a^x a^y,\\qquad \\frac{a^x}{a^y}=a^{x-y},\\qquad (a^x)^y=a^{xy},\\qquad (ab)^x=a^x b^x\\qquad(a,b>0).$$\n<p>Trong đó hệ thức cuối đúng với cùng số mũ $x$, nên mình viết lại gọn là $(ab)^x=a^x b^x$. Đừng nhầm $(a^x)^y=a^{x+y}$ — đây là lỗi kinh điển.</p>\n<h3>2. Logarit là câu hỏi ngược</h3>\n<p>Ta viết $\\log_a x = y$ khi và chỉ khi $a^y=x$, với $a>0$, $a\\ne1$ và $x>0$. Nói cách khác, $\\log_a x$ trả lời câu: “cần nâng $a$ lên mũ bao nhiêu để được $x$?” Khi $a=10$ người ta viết $\\lg x$; khi $a=e$ người ta viết $\\ln x$. Từ định nghĩa có ngay hai đồng nhất thức rất hay dùng: $a^{\\log_a x}=x$ (với $x>0$) và $\\log_a(a^t)=t$ (với mọi $t\\in\\mathbb{R}$).</p>\n<p>Hàm số $y=\\log_a x$ chỉ xác định với $x>0$, đi qua $(1;0)$ và có đường tiệm cận đứng $x=0$. Nó là hàm ngược của $y=a^x$ qua phép đối xứng về đường thẳng $y=x$: hoành độ và tung độ đổi chỗ cho nhau.</p>\n<h3>3. Đồ thị: hai mặt của một câu chuyện</h3>\n<table><thead><tr><th>Cơ số</th><th>$y=a^x$</th><th>$y=\\log_a x$</th></tr></thead><tbody><tr><td>$a>1$</td><td>Đồng biến trên $\\mathbb{R}$; tiến về $0$ khi $x\\to-\\infty$</td><td>Đồng biến trên $(0;+\\infty)$; tiến về $-\\infty$ khi $x\\to0^+$</td></tr><tr><td>$0<a<1$</td><td>Nghịch biến; tiến về $0$ khi $x\\to+\\infty$</td><td>Nghịch biến; tiến về $+\\infty$ khi $x\\to0^+$</td></tr></tbody></table>\n<p>Nhìn đồ thị mà đoán được chiều của phép tính: nếu đường đi lên từ trái sang phải thì cơ số lớn hơn $1$; nếu đi xuống thì cơ số nằm giữa $0$ và $1$. Đây là cảm giác rất có ích khi bạn giải bất phương trình ở phần sau.</p>\n<h3>4. Luật logarit và đổi cơ số</h3>\n<p>Với $x,y>0$, $a>0$, $a\\ne1$:</p>\n$$\\log_a(xy)=\\log_a x+\\log_a y,\\qquad \\log_a\\left(\\frac{x}{y}\\right)=\\log_a x-\\log_a y,\\qquad \\log_a(x^r)=r\\log_a x.$$\n<p>Đổi cơ số giúp bạn dùng máy tính hoặc chuyển về $\\ln$ khi cần:</p>\n$$\\log_a b=\\frac{\\log_c b}{\\log_c a}=\\frac{\\ln b}{\\ln a}\\qquad(c>0,\ c\\ne1),\\qquad \\log_a b\\cdot\\log_b a=1.$$\n<h3>5. Giải phương trình: ba lối đi</h3>\n<p>Quy trình nên là: viết điều kiện — đưa về cùng cơ số, hoặc đặt $t=a^x>0$, hoặc lấy logarit hai vế — giải — đối chiếu điều kiện. Ba lối đi ấy tưởng đơn giản nhưng bao phủ gần hết các bài nền tảng.</p>\n<div class="callout example"><strong>Ví dụ 1 — đặt ẩn phụ.</strong> Giải $4^x-5\\cdot 2^x+4=0$. Đặt $t=2^x$ thì $t>0$ và $4^x=t^2$. Phương trình thành $t^2-5t+4=0=(t-1)(t-4)$, nên $t=1$ hoặc $t=4$. Trở lại: $2^x=1\\Rightarrow x=0$; $2^x=4\\Rightarrow x=2$. Cả hai nghiệm đều hợp lệ vì $t>0$.</div>\n<div class="callout example"><strong>Ví dụ 2 — gom logarit.</strong> Giải $\\log_2(x+2)+\\log_2(x-1)=2$. Điều kiện: $x+2>0$ và $x-1>0$, suy ra $x>1$. Gom lại: $\\log_2[(x+2)(x-1)]=2$, nên $(x+2)(x-1)=2^2=4$. Tức $x^2+x-2=4$, hay $x^2+x-6=0=(x-2)(x+3)$. Được $x=2$ hoặc $x=-3$; chỉ $x=2$ thỏa điều kiện.</div>\n<p>Khi hai cơ số không cùng “họ”, hãy lấy $\\ln$ hai vế. Ví dụ $3^x=5^{x-1}$ cho $x\\ln3=(x-1)\\ln5$, suy ra $x(\\ln3-\\ln5)=-\\ln5$ và $x=\\frac{\\ln5}{\\ln5-\\ln3}$. Phép logarit biến một phương trình mũ thành một phương trình bậc nhất.</p>\n<h3>6. Bất phương trình: chú ý chiều mũi tên</h3>\n<p>Với $a>1$: $a^u>a^v\\iff u>v$ và $\\log_a u>\\log_a v\\iff u>v$ (kèm $u,v>0$). Với $0<a<1$, mũi tên đảo lại: $a^u>a^v\\iff u<v$, $\\log_a u>\\log_a v\\iff u<v$. Đây là chỗ nhiều bạn mất điểm chỉ vì cơ số là một phân số.</p>\n<div class="callout example"><strong>Ví dụ 3 — cơ số nhỏ hơn $1$.</strong> Giải $\\log_{1/2}(2x-1)\\ge -2$. Điều kiện $2x-1>0$ cho $x>\\frac{1}{2}$. Vì cơ số $\\frac{1}{2}$ nhỏ hơn $1$, hàm logarit nghịch biến, nên $\\log_{1/2}(2x-1)\\ge -2$ tương đương $0<2x-1\\le\\left(\\frac{1}{2}\\right)^{-2}=4$. Suy ra $\\frac{1}{2}<x\\le\\frac{5}{2}$.</div>\n<h3>7. Lãi kép và phân rã</h3>\n<p>Lãi kép: $A_n=P(1+r)^n$, với $r$ là lãi suất một kỳ dưới dạng số thập phân. Gửi $10$ triệu với lãi $6\%$ mỗi năm, sau $8$ năm bạn có $10(1{,}06)^8\\approx15{,}94$ triệu. Phân rã phóng xạ dùng $m(t)=m_0\\cdot 2^{-t/T}$ ($T$ là chu kỳ bán rã) hoặc $m(t)=m_0e^{-kt}$. Muốn tìm thời gian, hãy logarit hai vế: trong mô hình tăng trưởng, $t=\\frac{\\ln(m/m_0)}{\\ln(1+r)}$.</p>\n<h3>Mở rộng nâng cao</h3>\n<p>Khi so sánh $a^b$ và $c^d$ (các cơ số dương), lấy logarit tự nhiên rồi so sánh $b\\ln a$ và $d\\ln c$ sẽ nhẹ tay hơn nhiều. Lãi liên tục dùng $A=Pe^{rt}$. Với bài có tham số, hãy tách riêng trường hợp cơ số bằng $1$, hoặc đặt $t=a^x$ rồi xét điều kiện nghiệm dương của $t$. Nhớ rằng $\\ln(1+t)\\sim t$ khi $t\\to0$ là chìa khóa cho nhiều ước lượng.</p>\n<h3>Lỗi hay gặp</h3>\n<p>Quên điều kiện $x>0$ và $a>0,\ a\\ne1$; tưởng $\\log_a(x+y)=\\log_a x+\\log_a y$ (sai!); dùng $\\log_a(x^2)=2\\log_a x$ khi $x<0$; quên đổi chiều khi $0<a<1$; làm tròn quá sớm; hoặc vơ cả nghiệm âm của phương trình đại số sau khi đã logarit.</p>`,
    source: KNTT_SOURCE, source_url: SGK1_URL, order_index: 1,
  },
  {
    slug: "toan-dao-ham",
    title: "Toán 12: Đạo hàm — chiếc kính hiển thị của hàm số",
    subject: "toan",
    topic: "Đạo hàm",
    summary: "Ôn lại đạo hàm từ lớp 11 như công cụ nền tảng cho Chương I SGK Toán 12: định nghĩa qua tỉ số gia, quy tắc tính, bảng đạo hàm, đạo hàm logarit, hàm ẩn và hàm tham số.",
    body: `<h3>Bắt đầu bằng một câu hỏi, không phải bằng công thức</h3>\n<p>Đố bạn: một chiếc xe đi với quãng đường $s(t)=t^2+2t$ (mét). Trong khoảng từ $t=2$ đến $t=2+h$, vận tốc trung bình là $\\frac{s(2+h)-s(2)}{h}=6+h$ m/s. Cho $h$ càng nhỏ, con số đó càng tiến về $6$. Giá trị giới hạn $6$ chính là vận tốc tức thời tại $t=2$. Cách làm này bạn đã gặp ở lớp 11; sang Chương I “Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số” của SGK Toán 12, nó trở thành công cụ số một. Nói hình ảnh: <strong>đây là chiếc kính hiển thị để thấy hàm số tăng hay giảm</strong>, chỗ nào dốc lên, chỗ nào dốc xuống, chỗ nào là đỉnh hay đáy.</p>\n<h3>1. Đạo hàm tại một điểm</h3>\n<p>Đạo hàm của $f$ tại $x_0$ là giới hạn của tỉ số gia khi độ dài khoảng tiến về $0$, nếu giới hạn hữu hạn tồn tại:</p>\n$$f'(x_0)=\\lim_{h\\to0}\\frac{f(x_0+h)-f(x_0)}{h}.$$\n<p>Về hình học, $f'(x_0)$ là hệ số góc của tiếp tuyến tại điểm $(x_0;f(x_0))$: $y=f(x_0)+f'(x_0)(x-x_0)$. Về vật lý, nếu $f$ là quãng đường theo thời gian thì $f'$ là vận tốc tức thời.</p>\n<p>Đạo hàm chỉ tồn tại khi hai đạo hàm một phía bằng nhau: $f'_-(x_0)=\\lim_{h\\to0^-}\\frac{f(x_0+h)-f(x_0)}{h}$ và $f'_+(x_0)=\\lim_{h\\to0^+}\\frac{f(x_0+h)-f(x_0)}{h}$. Tại $y=|x|$ ở $x_0=0$, hai giới hạn là $-1$ và $1$: hàm liên tục nhưng không có đạo hàm, vì đồ thị có một “góc nhọn”. Đừng vơ đạo hàm tại điểm mà hàm không xác định hoặc có góc gãy.</p>\n<h3>2. Các quy tắc tính đạo hàm</h3>\n$$(u\\pm v)'=u'\\pm v',\\qquad (uv)'=u'v+uv',\\qquad \\left(\\frac{u}{v}\\right)'=\\frac{u'v-uv'}{v^2}\\qquad(v\\ne0),$$\n$$(f\\circ g)'(x)=f'(g(x))\\;g'(x).$$\n<p>Quy tắc hợp có thể nhớ bằng câu “ngoài trước, trong sau, nhân thêm đạo hàm của trong”. Đây là chỗ xảy ra nhiều lỗi nhất, đặc biệt với $\\ln(u)$, $e^u$, $\\sin u$.</p>\n<div class="callout example"><strong>Ví dụ 1 — đa thức và tiếp tuyến.</strong> Với $f(x)=x^3-3x^2+2x$, ta có $f'(x)=3x^2-6x+2$ và $f'(2)=12-12+2=2$. Hệ số góc tiếp tuyến tại hoành độ $2$ bằng $2$; mà $f(2)=8-12+4=0$, nên tiếp tuyến là $y=2x-4$.</div>\n<div class="callout example"><strong>Ví dụ 2 — quy tắc hợp.</strong> $g(x)=\\ln(3x^2+1)$ là hợp của $\\ln u$ và $u=3x^2+1$. Ta có $g'(x)=\\frac{1}{3x^2+1}\\cdot6x=\\frac{6x}{3x^2+1}$. Lấy đạo hàm hàm ngoài, rồi nhân đạo hàm hàm trong.</div>\n<div class="callout example"><strong>Ví dụ 3 — quy tắc thương.</strong> $h(x)=\\frac{x^2+1}{x-2}$ với $x\\ne2$. Áp dụng quy tắc thương: $h'(x)=\\frac{2x(x-2)-(x^2+1)\\cdot1}{(x-2)^2}=\\frac{x^2-4x-1}{(x-2)^2}$.</div>\n<h3>3. Bảng đạo hàm cần thuộc lòng</h3>\n<table><thead><tr><th>Hàm số</th><th>Đạo hàm</th><th>Nhớ điều kiện</th></tr></thead><tbody><tr><td>$x^\\alpha$</td><td>$\\alpha x^{\\alpha-1}$</td><td>$x>0$ nếu $\\alpha$ không nguyên</td></tr><tr><td>$e^x$</td><td>$e^x$</td><td>“Đạo hàm của chính nó”</td></tr><tr><td>$a^x$</td><td>$a^x\\ln a$</td><td>$a>0,\ a\\ne1$</td></tr><tr><td>$\\ln x$</td><td>$\\frac{1}{x}$</td><td>$x>0$</td></tr><tr><td>$\\log_a x$</td><td>$\\frac{1}{x\\ln a}$</td><td>$x>0,\ a>0,\ a\\ne1$</td></tr><tr><td>$\\sin x$</td><td>$\\cos x$</td><td>Góc tính bằng radian</td></tr><tr><td>$\\cos x$</td><td>$-\\sin x$</td><td>Có dấu trừ</td></tr><tr><td>$\\tan x$</td><td>$\\frac{1}{\\cos^2 x}$</td><td>$\\cos x\\ne0$</td></tr><tr><td>$\\sqrt{x}$</td><td>$\\frac{1}{2\\sqrt{x}}$</td><td>$x>0$</td></tr></tbody></table>\n<h3>4. Đạo hàm logarit khi biểu thức quá rậm rạp</h3>\n<p>Nếu $y=f(x)>0$, lấy $\\ln$ hai vế: $\\ln y=\\ln f(x)$, suy ra $\\frac{y'}{y}=(\\ln f(x))'$ và $y'=f(x)(\\ln f(x))'$. Kỹ thuật này ngắn hơn nhiều khi có nhiều tích, thương hay lũy thừa. Ví dụ $y=x^x$ với $x>0$: $\\ln y=x\\ln x$, đạo hàm hai vế cho $\\frac{y'}{y}=\\ln x+1$, nên $y'=x^x(\\ln x+1)$.</p>\n<h3>5. Hàm ẩn và hàm tham số (nâng cao nhưng rất hay dùng)</h3>\n<p>Với hàm ẩn $F(x,y)=0$, coi $y$ là hàm của $x$ rồi đạo hàm hai vế. Từ $x^2+y^2=25$ suy ra $2x+2yy'=0$, nên $y'=-\\frac{x}{y}$ (khi $y\\ne0$). Với hàm tham số $x=x(t),\ y=y(t)$ thì $\\frac{dy}{dx}=\\frac{y'(t)}{x'(t)}$ nếu $x'(t)\\ne0$; ví dụ $x=t^2,\ y=t^3$ cho $\\frac{dy}{dx}=\\frac{3t^2}{2t}=\\frac{3}{2}t$ khi $t\\ne0$. Tại $t=0$ phải xét riêng, không được chia vội.</p>\n<h3>6. Đạo hàm báo trước điều gì cho Chương I?</h3>\n<p>Nếu $f'(x)>0$ trên một khoảng thì đồ thị đi lên; nếu $f'(x)<0$ thì đi xuống. Điểm mà $f'$ đổi dấu là ứng viên cực trị. Đạo hàm bậc hai $f''$ cho biết độ cong, còn giới hạn ở biên cho biết tiệm cận. Bảng biến thiên trong SGK 12 thực chất chỉ là cách kể lại câu chuyện của $f'$ và $f''$ bằng mũi tên $+$ và $-$.</p>\n<h3>Mở rộng nâng cao</h3>\n<p>Khả vi suy ra liên tục, nhưng liên tục không suy ra khả vi — lại là ví dụ $|x|$. Xấp xỉ tuyến tính $f(x_0+h)\\approx f(x_0)+f'(x_0)h$ giải thích vì sao đạo hàm hữu ích trong vật lý và kinh tế. Các đạo hàm cấp cao $f''$, $f'''$ dẫn đến điểm uốn; quy tắc L'Hôpital cho $\\frac{0}{0}$ và $\\frac{\\infty}{\\infty}$ sẽ gặp lại khi bạn đã vững giới hạn.</p>\n<h3>Lỗi hay gặp</h3>\n<p>Quên nhân đạo hàm của hàm trong; nhầm $(uv)'=u'v'$ (sai!); lấy sai dấu của $\\cos x$; quên bình phương mẫu số trong quy tắc thương; dùng độ thay vì radian khi lấy đạo hàm lượng giác; và vơ đạo hàm tại điểm hàm không xác định. Đọc lại miền xác định trước khi viết bảng biến thiên là thói quen cứu điểm.</p>`,
    source: KNTT_SOURCE, source_url: SGK1_URL, order_index: 2,
  },
  {
    slug: "toan-ung-dung-dao-ham",
    title: "Toán 12: Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số",
    subject: "toan",
    topic: "Ứng dụng đạo hàm",
    summary: "Đơn điệu, cực trị, tiệm cận, bảng biến thiên và tối ưu thực tế theo Chương I SGK Toán 12 Kết nối tri thức với cuộc sống tập 1.",
    body: `<h3>Mở đầu: đạo hàm là la bàn của đồ thị</h3>
<p>Hãy tưởng tượng bạn đang đi bộ trên một con đường đồi dốc. Đạo hàm $f'(x)$ chính là độ dốc tại đúng chân bạn đứng: dương là đang lên, âm là đang xuống, bằng 0 là chỗ bằng phẳng. Chương I của SGK Toán 12 Kết nối tri thức với cuộc sống (tập 1) dùng chính ý nghĩa ấy để kể lại câu chuyện của hàm số: nó tăng ở đâu, giảm ở đâu, cao nhất ở đâu, và đường nào nó tiến tới nhưng không chạm.</p>

<h3>1. Tính đơn điệu qua dấu của đạo hàm</h3>
<p>Định nghĩa nhớ rất nhanh: với $x_1 < x_2$ trong một khoảng, nếu $f(x_1) < f(x_2)$ thì $f$ tăng (đồng biến) trên khoảng đó; nếu $f(x_1) > f(x_2)$ thì $f$ giảm (nghịch biến). Đừng vội đồng nhất "tăng" với "đạo hàm dương ở mọi điểm" — SGK có một lưu ý rất đáng yêu:</p>
<div class="callout"><strong>Lưu ý từ SGK.</strong> Nếu $f'(x) > 0$ trên một khoảng, chỉ trừ tại hữu hạn điểm mà $f'(x) = 0$ (hoặc $f'$ không tồn tại), thì $f$ vẫn tăng nghiêm ngặt trên khoảng đó. Tương tự với $f'(x) < 0$ cho chiều giảm. Ví dụ kinh điển: $f(x) = x^3$ có $f'(0) = 0$ nhưng đồ thị vẫn leo đều từ trái sang phải.</div>
<p>Vì sao? Vì một điểm đơn lẻ không đủ để bẻ chiều của cả đoạn. Hãy tưởng tượng đoạn đường chỉ có một ổ gà nhỏ: bạn vẫn đi lên dốc.</p>
<p><strong>Cách lập bảng biến thiên (bảng xét dấu của $f'$):</strong></p>
<ol>
<li>Tìm tất cả điểm mà $f'(x) = 0$ hoặc $f'$ không xác định; đó là các điểm tới hạn.</li>
<li>Sắp xếp chúng thành một hàng tăng dần, kể cả các biên của miền xác định.</li>
<li>Chọn một điểm thử trong mỗi khoảng, tính dấu $f'$ tại điểm đó. Điền $+$ hoặc $-$ vào hàng dấu.</li>
<li>Từ dấu của $f'$ suy ra mũi tên tăng/giảm của $f$ ở hàng ngay bên dưới.</li>
<li>Thêm giới hạn ở hai đầu (và ở các điểm mà $f'$ không tồn tại) để bảng kể đủ câu chuyện.</li>
</ol>
<p><strong>Ví dụ 1.</strong> Xét $f(x) = x^3 - 3x + 1$. Ta có $f'(x) = 3x^2 - 3 = 3(x-1)(x+1)$, suy ra $f'(x) = 0$ tại $x = -1$ và $x = 1$.</p>
<table><thead><tr><th>Khoảng</th><th>$(-\\infty; -1)$</th><th>$-1$</th><th>$(-1; 1)$</th><th>$1$</th><th>$(1; +\\infty)$</th></tr></thead><tbody><tr><td>Dấu $f'$</td><td>$+$</td><td>$0$</td><td>$-$</td><td>$0$</td><td>$+$</td></tr><tr><td>Chiều của $f$</td><td>tăng</td><td>đỉnh cục bộ</td><td>giảm</td><td>đáy cục bộ</td><td>tăng</td></tr></tbody></table>
<p>Kết luận: $f$ tăng trên $(-\\infty; -1)$ và $(1; +\\infty)$, giảm trên $(-1; 1)$. Tại $x = -1$ có $f(-1) = -1 + 3 + 1 = 3$; tại $x = 1$ có $f(1) = 1 - 3 + 1 = -1$. Mẹo nhỏ: đừng viết "tăng trên $(-\\infty; -1) \\cup (1; +\\infty)$" rồi tưởng rằng $f(3) > f(-2)$ — hãy tính riêng từng khoảng, rồi mới so sánh nếu cần.</p>

<h3>2. Cực trị: đỉnh đồi và đáy thung lũng</h3>
<p>Điểm $x_0$ là điểm cực đại (cực tiểu) nếu $f(x_0)$ lớn nhất (nhỏ nhất) trong một lân cận nhỏ quanh $x_0$. Đây là khái niệm địa phương. Điều kiện cần: $f'(x_0) = 0$ hoặc $f'$ không tồn tại tại $x_0$. Điều kiện đủ dễ nhớ nhất là nhìn dấu:</p>
<ul><li>$f'$ đổi từ $+$ sang $-$: đỉnh đồi, $f(x_0)$ là giá trị cực đại.</li><li>$f'$ đổi từ $-$ sang $+$: đáy thung lũng, $f(x_0)$ là giá trị cực tiểu.</li><li>$f'$ không đổi dấu (ví dụ $x^3$ tại $0$): không có cực trị, dù $f'(0) = 0$.</li></ul>
<p>Đừng quên trường hợp $f'$ không tồn tại: $y = |x|$ có cực tiểu tại $x = 0$ dù đạo hàm ở đó không có.</p>
<p><strong>Giá trị lớn nhất – nhỏ nhất trên đoạn $[a; b]$</strong> lại là chuyện toàn cục. Công thức an toàn: liệt kê $f(a)$, $f(b)$ và $f(x_i)$ tại mọi điểm tới hạn nằm trong $[a; b]$, rồi chọn số lớn nhất/nhỏ nhất. Không cần quan tâm điểm tới hạn nằm ngoài đoạn.</p>
<div class="callout example"><strong>Ví dụ 2.</strong> Tìm GTLN, GTNB của $f(x) = x^3 - 3x + 1$ trên $[-2; 2]$. Các điểm tới hạn $-1; 1$ đều nằm trong đoạn. Ta tính: $f(-2) = -1$, $f(-1) = 3$, $f(1) = -1$, $f(2) = 3$. Vậy $\\max_{[-2;2]} f = 3$ (đạt tại $x = -1$ và $x = 2$), $\\min_{[-2;2]} f = -1$ (đạt tại $x = -2$ và $x = 1$). Bài này cho thấy hai điều hay: GTLN có thể nằm ở đầu đoạn, và có thể đạt tại nhiều điểm.</div>

<h3>3. Đường tiệm cận: cái đích không bao giờ chạm tới</h3>
<p><strong>Tiệm cận ngang</strong> $y = L$ khi $\\lim_{x \\to +\\infty} f(x) = L$ hoặc $\\lim_{x \\to -\\infty} f(x) = L$. <strong>Tiệm cận đứng</strong> $x = a$ khi một trong các giới hạn một phía tại $a$ bằng $+\\infty$ hoặc $-\\infty$ (thường là nơi mẫu số bằng 0). <strong>Tiệm cận xiên</strong> $y = ax + b$ ($a \\neq 0$) khi $\\lim_{x \\to \\pm\\infty} \\frac{f(x)}{x} = a$ và $\\lim_{x \\to \\pm\\infty} \\big(f(x) - ax\\big) = b$. Mẹo nhỏ: với hàm phân thức, chia tử cho mẫu thường ra ngay phần $ax + b$ và phần dư tiến về 0 — nhanh hơn limit.</p>
<div class="callout example"><strong>Ví dụ 3.</strong> Với $g(x) = \\frac{2x+1}{x-2} = 2 + \\frac{5}{x-2}$: miền xác định là $\\mathbb{R} \\setminus \\{2\\}$. Khi $x \\to 2^+$, $g(x) \\to +\\infty$; khi $x \\to 2^-$, $g(x) \\to -\\infty$ nên có tiệm cận đứng $x = 2$. Khi $x \\to \\pm\\infty$, $\\frac{5}{x-2} \\to 0$ nên có tiệm cận ngang $y = 2$. Đạo hàm $g'(x) = \\frac{2(x-2) - (2x+1)}{(x-2)^2} = \\frac{-5}{(x-2)^2} < 0$ với mọi $x \\neq 2$: đồ thị đi xuống trên từng khoảng $(-\\infty; 2)$ và $(2; +\\infty)$, nhưng không nghịch biến trên toàn bộ miền xác định (hãy so sánh $g(1) = -3$ và $g(3) = 7$).</div>

<h3>4. Khảo sát sự biến thiên và vẽ đồ thị: đúng 5 bước</h3>
<ol>
<li><strong>Miền xác định và điểm đặc biệt.</strong> Tìm nơi hàm tồn tại, xét đối xứng ($f(-x) = f(x)$ hay $-f(x)$), tìm giao điểm với trục hoành ($f(x) = 0$) và trục tung ($f(0)$ nếu có).</li>
<li><strong>Đạo hàm và bảng biến thiên.</strong> Tính $f'$, tìm điểm tới hạn, xét dấu, suy ra khoảng đơn điệu và cực trị như Ví dụ 1.</li>
<li><strong>Tiệm cận và giới hạn.</strong> Tính giới hạn ở $+\\infty$, $-\\infty$ và tại các điểm mà hàm không xác định; điền vào đầu bảng biến thiên.</li>
<li><strong>Vẽ đồ thị.</strong> Đặt các điểm đã biết (giao trục, cực trị), kẻ tiệm cận bằng nét đứt, rồi nối các nhánh theo chiều mũi tên trong bảng. Đừng nối qua một tiệm cận đứng!</li>
<li><strong>Đọc lại tính chất.</strong> Từ đồ thị (hoặc bảng biến thiên) trả lời: hàm tăng/giảm ở đâu, có mấy cực trị, phương trình $f(x) = m$ có bao nhiêu nghiệm theo $m$. Với $g$ ở Ví dụ 3, giải $2 + \\frac{5}{x-2} = m$ cho nghiệm duy nhất $x = 2 + \\frac{5}{m-2}$ khi $m \\neq 2$, còn $m = 2$ vô nghiệm — đồ thị và đại số khớp hoàn toàn.</li>
</ol>

<h3>5. Bài toán thực tế: đạo hàm đi tìm tốt nhất</h3>
<p>Hãy tưởng tượng bạn có 40 mét hàng rào và muốn bao một vườn hình chữ nhật lớn nhất. Công thức chung cho mọi bài tối ưu:</p>
<ol><li>Gọi biến và viết điều kiện (độ dài phải dương, số sản phẩm không âm...).</li><li>Biểu diễn đại lượng cần tối ưu bằng một biến, gọi là $h(x)$.</li><li>Giải $h'(x) = 0$ trên miền điều kiện.</li><li>Kiểm tra dấu của $h'$ (để biết đỉnh hay đáy) hoặc so với hai đầu đoạn.</li><li>Kết luận kèm đơn vị, rồi đọc lại câu hỏi: họ hỏi kích thước hay giá trị lớn nhất?</li></ol>
<div class="callout example"><strong>Ví dụ 4.</strong> Chu vi hình chữ nhật là $40$ m. Gọi một cạnh là $x$ (m), cạnh kia là $20 - x$ (m), với $0 < x < 20$. Diện tích $S(x) = x(20-x) = 20x - x^2$. Ta có $S'(x) = 20 - 2x$, bằng 0 tại $x = 10$. Vì $S'$ đổi từ $+$ sang $-$, hoặc vì $S''(x) = -2 < 0$, đây là cực đại. $S(10) = 100$ m². Vậy nên làm hình vuông cạnh $10$ m, diện tích lớn nhất $100$ m². Kiểm tra đầu đoạn: khi $x \\to 0$ hoặc $x \\to 20$, diện tích tiến về 0 — đúng là nhỏ hơn.</div>

<h3>6. Mở rộng nâng cao</h3>
<p><strong>Hàm có tham số.</strong> Với $F(x) = x^3 - 3mx + 1$, ta có $F'(x) = 3(x^2 - m)$. Nếu $m \\le 0$ thì $F'(x) \\ge 0$ (và chỉ bằng 0 tại hữu hạn điểm), nên $F$ tăng trên $\\mathbb{R}$. Nếu $m > 0$ thì có hai điểm tới hạn $x = \\pm\\sqrt{m}$: cực đại tại $-\\sqrt{m}$, cực tiểu tại $\\sqrt{m}$. Bài dạng này luôn cần tách trường hợp theo dấu của tham số — đừng vội chia cho $\\sqrt{m}$ khi $m = 0$.</p>
<p><strong>Đạo hàm cấp hai, lõm – lồi, điểm uốn.</strong> Nếu $f''(x) > 0$ trên một khoảng thì đồ thị lồi (bẻ lên, tiếp tuyến nằm dưới đồ thị); nếu $f''(x) < 0$ thì lõm (bẻ xuống). Điểm mà $f''$ đổi dấu là điểm uốn. Với $f(x) = x^3 - 3x + 1$, $f''(x) = 6x$ đổi dấu tại $x = 0$, nên $(0; 1)$ là điểm uốn — ngay giữa đỉnh đồi và đáy thung lũng. Lưu ý: $f''(x_0) = 0$ chưa chắc đã là điểm uốn; cần nhìn sự đổi dấu của $f''$. Ngoài ra, khi lập bảng biến thiên cho hàm có $f'$ không tồn tại hữu hạn điểm (như $y = |x|$), hãy đưa chính điểm đó vào bảng.</p>

<h3>7. Lỗi hay gặp</h3>
<ul><li>Nhầm cực trị (địa phương) với GTLN/GTNB (toàn cục); quên so giá trị tại hai đầu đoạn.</li><li>Kết luận "đạo hàm dương nên hàm tăng" dù $f'$ bằng 0 tại vài điểm — vẫn tăng, nhưng phải nói đúng.</li><li>Kết luận hàm nghịch biến trên cả $\\mathbb{R}\\setminus\\{2\\}$ như Ví dụ 3; phải nói "trên từng khoảng".</li><li>Thấy $f'(x_0) = 0$ là khẳng định có cực trị, dù dấu không đổi ($x^3$ tại 0).</li><li>Quên kiểm tra điều kiện thực tế: nghiệm $x = -10$ của bài hình chữ nhật phải bị loại.</li><li>Tính tiệm cận xiên khi $a = 0$ — lúc đó nó là tiệm cận ngang, không phải xiên.</li><li>Vẽ nối liền hai nhánh qua tiệm cận đứng, làm sai hoàn toàn bức tranh đồ thị.</li></ul>`,
    source: KNTT_SOURCE, source_url: SGK1_URL, order_index: 3,
  },
  {
    slug: "toan-phuong-trinh-bat-phuong-trinh",
    title: "Toán 12: Phương trình và bất phương trình — hộp công cụ quyết đoán",
    subject: "toan",
    topic: "Phương trình & Bất phương trình",
    summary: "Hộp công cụ nền tảng ôn lại từ lớp 11: điều kiện xác định, cùng cơ số, ẩn phụ, logarit hai vế, hệ phương trình, bảng xét dấu, căn, giá trị tuyệt đối và tham số.",
    body: `<h3>Nguyên tắc số 0: đừng vội nhân chéo</h3>\n<p>Có một thói quen nhỏ nhưng cứu rất nhiều điểm: <strong>đừng vội nhân chéo</strong>. Trước khi nhân, chia, bình phương hay logarit, hãy hỏi: “Biểu thức nào cần tồn tại?” Mẫu số khác $0$, số dưới căn không âm, số dưới logarit dương, cơ số logarit dương và khác $1$. Viết điều kiện ngay đầu bài giống như bạn cài dây an toàn trước khi xe chạy. Chủ đề này là nền tảng lớp 11 được giữ lại vì nó xuất hiện ở hầu hết các chương của SGK 12.</p>\n<h3>1. Phương trình mũ/logarit: bốn bước không bỏ sót</h3>\n<ol><li>Viết điều kiện xác định.</li><li>Đưa về cùng cơ số, hoặc đặt ẩn phụ $t=a^x\ (t>0)$, hoặc lấy logarit hai vế khi hai cơ số không cùng “họ”.</li><li>Giải phương trình đại số thu được.</li><li>Đối chiếu nghiệm với điều kiện ban đầu.</li></ol>\n<div class="callout example"><strong>Ví dụ 1 — ẩn phụ.</strong> Giải $9^x-4\\cdot3^x+3=0$. Đặt $t=3^x>0$; khi đó $9^x=t^2$. Phương trình thành $t^2-4t+3=0=(t-1)(t-3)$, suy ra $t=1$ hoặc $t=3$. Trở lại: $3^x=1\\Rightarrow x=0$; $3^x=3\\Rightarrow x=1$.</div>\n<div class="callout example"><strong>Ví dụ 2 — gom logarit.</strong> Giải $\\log_3(x-1)+\\log_3(x+1)=1$. Điều kiện $x>1$. Gom: $\\log_3(x^2-1)=1$, nên $x^2-1=3$, tức $x^2=4$. Ứng viên $x=2$ và $x=-2$; chỉ $x=2$ sống sót sau khi đối chiếu $x>1$.</div>\n<p>Khi cơ số khác nhau, ví dụ $3^x=5^{x-1}$, lấy $\\ln$ hai vế: $x\\ln3=(x-1)\\ln5$, suy ra $x(\\ln3-\\ln5)=-\\ln5$ và $x=\\frac{\\ln5}{\\ln5-\\ln3}$. Phép logarit biến phương trình mũ thành phương trình bậc nhất.</p>\n<h3>2. Bất phương trình mũ/logarit: chiều phụ thuộc cơ số</h3>\n<p>Với $a>1$: $a^u>a^v\\iff u>v$ và $\\log_a u>\\log_a v\\iff u>v$ (kèm $u,v>0$). Với $0<a<1$, mũi tên đảo lại: $a^u>a^v\\iff u<v$, $\\log_a u>\\log_a v\\iff u<v$. Ví dụ $\\left(\\frac{1}{2}\\right)^{x-1}>4=\\left(\\frac{1}{2}\\right)^{-2}$ cho $x-1<-2$, tức $x<-1$. Thử lại với $x=-2$: $\\left(\\frac{1}{2}\\right)^{-3}=8>4$, đúng.</p>\n<h3>3. Hệ phương trình: thế, cộng/trừ, hoặc $S$ và $P$</h3>\n<p>Phép thế hợp lệ khi một phương trình cho bạn một biến theo biến kia. Phép cộng/trừ hợp lệ khi hệ số của một biến đối nhau hoặc dễ chỉnh bằng nhân. Với hệ đối xứng như $x+y=5,\ xy=6$, đặt $S=x+y=5$, $P=xy=6$; khi đó $x,y$ là hai nghiệm của $t^2-St+P=0$, tức $t^2-5t+6=0$, nên $\\{x,y\\}=\\{2,3\\}$. Cách này đẹp hơn việc thế ngược vào từng phương trình.</p>\n<h3>4. Bất phương trình đại số: bảng xét dấu là bạn đồng hành</h3>\n<p>Chuyển mọi hạng tử sang một vế, phân tích thành nhân tử, đánh dấu các nghiệm trên trục số rồi đọc dấu. Ví dụ $(x-1)(x+2)(x-3)\\le0$ có các điểm $-2,1,3$; thử một điểm mỗi khoảng cho dấu $+,-,+,-$, nên tập nghiệm là $(-'\\infty;-2]\\cup[1;3]$. Với phân thức $\\frac{x-2}{x+1}>0$, loại $x=-1$ ngay từ đầu rồi vẫn xét dấu như cũ; kết quả $(-'\\infty;-1)\\cup(2;+\\infty)$.</p>\n<h3>5. Giá trị tuyệt đối và căn: chia trường hợp, đừng tin bình phương</h3>\n<p>Với $|f|=g$ hãy yêu cầu $g\\ge0$ rồi xét $f=g$ hoặc $f=-g$. Với căn, bình phương có thể sinh nghiệm lạ, nên phải đối chiếu điều kiện. Ví dụ $|x-1|+|x+2|=5$: xét $x<-2$ cho $-2x-1=5$ suy ra $x=-3$; xét $-2\\le x<1$ cho $3=5$ vô nghiệm; xét $x\\ge1$ cho $2x+1=5$ suy ra $x=2$. Vậy nghiệm là $x=-3$ hoặc $x=2$.</p>\n<p>Còn $\\sqrt{x+5}=x-1$ cần $x\\ge1$. Bình phương: $x+5=(x-1)^2$, tức $x^2-3x-4=0$, suy ra $x=4$ hoặc $x=-1$. Chỉ giữ $x=4$; nghiệm $x=-1$ là nghiệm lạ vì vế phải âm.</p>\n<h3>6. Tham số: phân loại tại điểm làm đổi cấu trúc</h3>\n<p>Đừng cố giải chung chung. Hãy tìm giá trị của tham số làm hệ số cao nhất bằng $0$, làm mẫu số bằng $0$, làm cơ số logarit bằng $1$, hoặc làm công bội bằng $1$. Ví dụ $(m-2)x=-4$: nếu $m\\ne2$ có đúng một nghiệm $x=\\frac{-4}{m-2}$; nếu $m=2$ phương trình thành $0x=-4$, vô nghiệm. Với phương trình bậc hai, nhớ xét thêm $\\Delta$ và trường hợp hệ số cao nhất bằng $0$.</p>\n<h3>Mở rộng nâng cao</h3>\n<p>Khi bế tắc, hãy đổi góc nhìn: đặt $t=\\log_a x$, dùng định lý Viète, hoặc dùng đồ thị/đạo hàm để đếm số giao điểm của hai vế. Bài có tham số thường không khó ở tính toán mà khó ở chỗ bạn có liệt kê đủ trường hợp hay không. Một mẹo nhỏ: sau khi tìm nghiệm, thế ngược vào phương trình gốc — chỉ mất mười giây nhưng đôi khi cứu cả điểm.</p>\n<h3>Lỗi hay gặp</h3>\n<p>Nhân hai vế cho biểu thức chứa biến mà không xét nó bằng $0$; chia cho $x$ làm mất nghiệm $x=0$; quên điều kiện của logarit và căn; đổi sai chiều bất phương trình khi cơ số nhỏ hơn $1$; bình phương rồi quên kiểm tra nghiệm lạ; đọc nhầm dấu ở bảng xét dấu; và lấy giao thay vì hợp khi giải hệ bất phương trình.</p>`,
    source: KNTT_SOURCE, source_url: SGK1_URL, order_index: 4,
  },
  {
    slug: "toan-day-so-gioi-han",
    title: "Toán 12: Dãy số, cấp số cộng, cấp số nhân và giới hạn",
    subject: "toan",
    topic: "Dãy số & Giới hạn",
    summary: "Nền tảng ôn lại từ lớp 11 được mở rộng: cấp số cộng, cấp số nhân (kể cả trường hợp q = 1), nhận diện theo bảng số hạng, giới hạn, các dạng vô định và giới hạn định nghĩa số e.",
    body: `<h3>Dãy số là một danh sách có địa chỉ</h3>\n<p>Dãy số không gì khác hơn là một danh sách có địa chỉ. $u_1$ ngồi ghế số $1$, $u_2$ ngồi ghế số $2$, ..., $u_n$ ngồi ghế số $n$. Có thể đưa bạn tới ghế $n$ bằng công thức, chẳng hạn $u_n=2n+1$, hoặc bằng lệnh truy hồi: “đứng ở $u_n$, cộng thêm $2$ để có $u_{n+1}$”. Hai cách đó cùng mô tả một dãy. Bài này là phần nền tảng ôn lại từ lớp 11, nhưng vẫn hiện diện trong SGK 12: giới hạn mở đường cho đạo hàm ở Chương I, còn cấp số cộng/nhân xuất hiện trong lãi kép, khấu hao và nhiều bài thực tế.</p>\n<h3>1. Cấp số cộng: nhịp cố định $d$</h3>\n<p>Cấp số cộng (CSC) là dãy mà hiệu giữa hai số hạng kề nhau luôn bằng một hằng số $d$, gọi là công sai: $u_{n+1}-u_n=d$. Hãy hình dung $d$ là nhịp chân: cứ mỗi bước lại tăng (hoặc giảm, nếu $d<0$) đúng $d$ đơn vị.</p>\n<p>Từ $u_1$ đi đến $u_n$ phải đi $n-1$ bước, nên $$u_n=u_1+(n-1)d.$$ Chữ $n-1$ hay bị quên: từ ghế $1$ đến ghế $n$ có $n-1$ khoảng cách, không phải $n$.</p>\n<p>Tổng $S_n=u_1+u_2+\\dots+u_n$ được Gauss yêu thích vì một mẹo ghép đôi. Viết tổng xuôi và ngược rồi cộng: $2S_n=(u_1+u_n)+(u_2+u_{n-1})+\\dots+(u_n+u_1)$. Mỗi cặp bằng $u_1+u_n$, có $n$ cặp, nên $$S_n=\\frac{n(u_1+u_n)}{2}=\\frac{n\\bigl[2u_1+(n-1)d\\bigr]}{2}.$$ Công thức này đúng cả khi $d$ âm hoặc $d=0$.</p>\n<div class="callout example"><strong>Ví dụ 1 — CSC trong tiết kiệm không lãi.</strong> Tháng đầu bạn gửi $2$ triệu, mỗi tháng sau gửi thêm $0{,}5$ triệu so với tháng trước. Gọi $u_n$ là số tiền gửi ở tháng thứ $n$: $u_1=2$, $d=0{,}5$. Sau $24$ tháng, số tiền gửi tháng cuối là $u_{24}=2+23\\cdot0{,}5=13{,}5$ triệu. Tổng số tiền đã gửi là $S_{24}=\\frac{24(2+13{,}5)}{2}=186$ triệu. Nhớ rằng $23$ chứ không phải $24$: đó là số nhịp đi từ tháng $1$ đến tháng $24$.</div>\n<h3>2. Cấp số nhân: nhịp là tỉ số $q$</h3>\n<p>Cấp số nhân (CSN) là dãy mà tỉ số giữa hai số hạng kề nhau không đổi: $\\frac{u_{n+1}}{u_n}=q$, hay $u_{n+1}=q u_n$ (thường xét các số hạng khác $0$). Ở đây nhịp không phải “cộng đều” mà là “nhân đều”. Nếu $q=2$ thì dãy tăng gấp đôi; nếu $q=0{,}9$ thì mỗi nhịp giữ lại $90\%$.</p>\n<p>Nhân từ $u_1$ với $q$ trong $n-1$ bước, ta được $$u_n=u_1q^{n-1}.$$ Với tổng, khi $q\\ne1$: $S_n=u_1+u_1q+\\dots+u_1q^{n-1}$. Nhân hai vế với $q$ rồi trừ đi: $(1-q)S_n=u_1(1-q^n)$. Vì $q\\ne1$ mới chia được, nên $$S_n=\\frac{u_1(1-q^n)}{1-q}=\\frac{u_1(q^n-1)}{q-1}\\qquad(q\\ne1).$$</p>\n<p>Còn khi $q=1$, mọi số hạng đều bằng $u_1$: dãy là $u_1,u_1,u_1,\\dots$, nên $S_n=nu_1$. Đây không phải trường hợp “phụ” để bỏ qua mà là trường hợp đặc biệt bắt buộc phải nhắc: công thức có mẫu số $q-1$ sẽ chia cho $0$ nếu bạn quên tách riêng.</p>\n<p>Nếu $0<q<1$ (tổng quát là $|q|<1$) thì $q^n\\to0$, do đó tổng vô hạn của CSN tiến về $\\frac{u_1}{1-q}$. Đây là ý tưởng đứng sau nhiều bài toán khấu hao và chuỗi lặp.</p>\n<div class="callout example"><strong>Ví dụ 2 — CSN trong vi khuẩn và khấu hao.</strong> Một quần thể có $500$ vi khuẩn tại thời điểm ban đầu ($u_1$), sau mỗi $3$ giờ nhân đôi. Sau $24$ giờ đã trôi qua $8$ nhịp, nên số vi khuẩn là $u_9=500\\cdot2^8=128000$. Vì $u_1$ đã đứng ở nhịp $0$, nên cần tới số hạng thứ $9$, không phải thứ $8$ — một bẫy chỉ số rất hay gặp. Ở chiều ngược lại, máy móc trị giá $1$ tỉ đồng mỗi năm giữ lại $85\%$ giá trị: $V_n=1\\cdot(0{,}85)^n$ tỉ đồng. Sau $5$ năm, $V_5\\approx0{,}44$ tỉ đồng.</div>\n<h3>3. Cấp số cộng hay cấp số nhân? Nhìn bảng là biết</h3>\n<p>Đừng đoán bằng cảm giác. Hãy lấy hiệu của các số hạng kề nhau: nếu đều nhau thì là CSC. Lấy tỉ số: nếu đều nhau thì là CSN. Nếu cả hai đều không ổn định, đó là dãy khác.</p>\n<table><thead><tr><th>Các số hạng</th><th>Hiệu kề nhau</th><th>Tỉ số kề nhau</th><th>Kết luận</th></tr></thead><tbody><tr><td>$3;7;11;15$</td><td>$4;4;4$</td><td>Không đều</td><td>CSC, $d=4$</td></tr><tr><td>$2;6;18;54$</td><td>Không đều</td><td>$3;3;3$</td><td>CSN, $q=3$</td></tr><tr><td>$100;90;81;72{,}9$</td><td>Không đều</td><td>$0{,}9;0{,}9;0{,}9$</td><td>CSN, $q=0{,}9$</td></tr><tr><td>$5;5;5;5$</td><td>$0;0;0$</td><td>$1;1;1$</td><td>Vừa CSC ($d=0$), vừa CSN ($q=1$)</td></tr><tr><td>$2;5;9;14$</td><td>$3;4;5$</td><td>Không đều</td><td>Không phải CSC cũng không phải CSN</td></tr></tbody></table>\n<p>Trường hợp $5;5;5;5$ là lý do vì sao luôn phải hỏi thêm “có đang xét tổng không?”. Nếu chỉ cần số hạng, hai cách cho cùng kết quả; nếu cần tổng, CSN bắt bạn nhắc lại $q=1$.</p>\n<h3>4. Giới hạn: dãy tiến về một “địa chỉ”</h3>\n<p>Nói $u_n$ tiến về $L$ khi $n\\to+\\infty$ nghĩa là dù bạn chọn một độ gần $\\varepsilon>0$ nhỏ đến đâu, từ một vị trí $N$ trở đi mọi $u_n$ đều nằm trong khoảng $(L-\\varepsilon,L+\\varepsilon)$. Viết gọn:</p>\n$$\\lim_{n\\to+\\infty}u_n=L\\iff\\forall\\varepsilon>0,\\exists N,\\n>N\\Rightarrow|u_n-L|<\\varepsilon.$$\n<p>Đây chỉ là cách nói chính xác của câu “càng về sau càng gần”. Các phép toán giới hạn rất tự nhiên: $\\lim(u_n\\pm v_n)=\\lim u_n\\pm\\lim v_n$, $\\lim(u_nv_n)=(\\lim u_n)(\\lim v_n)$ và $\\lim\\frac{u_n}{v_n}=\\frac{\\lim u_n}{\\lim v_n}$ nếu giới hạn mẫu khác $0$. Với hàm liên tục như $\\sin$, $e^x$, $\\ln$ (trên miền xác định), ta được phép đưa giới hạn vào trong: $\\lim\\sin u_n=\\sin(\\lim u_n)$.</p>\n<h3>5. Các dạng vô định: đừng thế trực tiếp</h3>\n<table><thead><tr><th>Dạng</th><th>Cách xử lý đầu tiên</th></tr></thead><tbody><tr><td>$\\frac{0}{0}$</td><td>Phân tích nhân tử, triệt tiêu; nếu có căn thì nhân liên hợp.</td></tr><tr><td>$\\frac{\\infty}{\\infty}$</td><td>Chia cho bậc cao nhất của biến (hoặc của $n$).</td></tr><tr><td>$\\infty-\\infty$</td><td>Đưa về phân thức chung hoặc nhân liên hợp.</td></tr><tr><td>$1^\\infty$</td><td>Đưa về $e^{\\lim n\\ln a_n}$ với $a_n\\to1$; nhớ $e=\\lim_{n\\to+\\infty}\\left(1+\\frac{1}{n}\\right)^n$</td></tr></tbody></table>\n<p>Số $e\\approx2{,}71828$ không bí ẩn: nó là điểm tựa của mọi dạng $1^\\infty$. Từ đó, $\\lim_{n\\to+\\infty}\\left(1+\\frac{a}{n}\\right)^n=e^a$ với mọi hệ số $a$ cố định.</p>\n<div class="callout example"><strong>Ví dụ 3 — giới hạn.</strong> Tính $L=\\lim_{n\\to+\\infty}\\frac{3n^2-2n+1}{n^2+5n-4}$. Chia cả tử và mẫu cho $n^2$: $L=\\lim_{n\\to+\\infty}\\frac{3-\\frac{2}{n}+\\frac{1}{n^2}}{1+\\frac{5}{n}-\\frac{4}{n^2}}=\\frac{3}{1}=3$. Còn $M=\\lim_{n\\to+\\infty}\\left(1+\\frac{2}{n}\\right)^n=e^2$: lấy logarit, $n\\ln\\left(1+\\frac{2}{n}\\right)\\to2$ nhờ $\\ln(1+t)\\sim t$ khi $t\\to0$.</div>\n<h3>Mở rộng nâng cao</h3>\n<p>Với dãy truy hồi tuyến tính $u_{n+1}=a u_n+b$ ($a\\ne1$), hãy tìm điểm bất động $L$ thỏa $L=aL+b$, tức $L=\\frac{b}{1-a}$. Đặt $v_n=u_n-L$: khi đó $v_{n+1}=u_{n+1}-L=a(u_n-L)=a v_n$, nên $(v_n)$ là CSN và $v_n=v_1a^{n-1}$. Ví dụ $u_1=1$, $u_{n+1}=\\frac{1}{2}u_n+3$ cho $L=6$ và $u_n=6-5\\left(\\frac{1}{2}\\right)^{n-1}\\to6$ vì $|a|<1$. Nếu $a=1$ thì truy hồi trở thành CSC với công sai $b$ — vòng tròn khép lại rất đẹp. Quy tắc L'Hôpital cũng là công cụ nâng cao cho $\\frac{0}{0}$ và $\\frac{\\infty}{\\infty}$, nhưng hãy dùng sau khi đã vững đạo hàm ở Chương I.</p>\n<h3>Lỗi hay gặp</h3>\n<p>Quên tách $q=1$; nhầm $u_n$ với $S_n$; viết $u_n=u_1+nd$ thay vì $u_1+(n-1)d$; lấy tỉ số khi số hạng bằng $0$; dùng công thức tổng CSN rồi tưởng tổng vô hạn hội tụ dù $|q|>1$; thế trực tiếp vào dạng vô định; hoặc nhầm $\\lim\\left(1+\\frac{1}{n}\\right)^n=e$ thành $1$ vì “$1+\\frac{1}{n}$ tiến về $1$”. Hãy viết lại dạng $1^\\infty$ về $e^{\\dots}$ trước khi kết luận.</p>`,
    source: KNTT_SOURCE, source_url: SGK1_URL, order_index: 5,
  },
  {
    slug: "toan-tich-phan-ung-dung",
    title: "Toán 12: Nguyên hàm, tích phân và ứng dụng theo Chương IV",
    subject: "toan",
    topic: "Tích phân",
    summary: "Từ vận tốc đến quãng đường, nguyên hàm và định lý Newton–Leibniz; đổi biến, từng phần, diện tích và thể tích khối tròn xoay theo SGK Toán 12 KNTT tập 2.",
    body: `<h3>1. Từ vận tốc đến nguyên hàm</h3>
<p>Hãy bắt đầu bằng một tình huống rất tự nhiên trong SGK: một vật chuyển động thẳng, tại thời điểm $t$ người ta biết vận tốc của nó là $v(t)$. Nếu $S(t)$ là quãng đường (hoặc vị trí có dấu) đi được, thì đạo hàm của $S$ chính là vận tốc: $S'(t)=v(t)$. Vậy khi biết $v(t)$ và muốn tìm lại $S(t)$, ta đang làm phép toán ngược của lấy đạo hàm. Đó là ý tưởng của nguyên hàm.</p>
<p>Định nghĩa: hàm $F$ được gọi là nguyên hàm của hàm $f$ trên khoảng $I$ nếu $F'(x)=f(x)$ với mọi $x\\in I$. Ví dụ $F(x)=x^3$ là một nguyên hàm của $f(x)=3x^2$, vì $(x^3)'=3x^2$. Bạn có thể kiểm tra ngay một nguyên hàm bằng cách lấy đạo hàm lại; thói quen này giúp tránh sai dấu và sai hệ số.</p>
<p>Nếu vật xuất phát ở vị trí $S(0)=2$ và $v(t)=3t^2$, thì $S(t)=t^3+C$. Thay $t=0$ cho ta $C=2$, nên $S(t)=t^3+2$. Con số $C$ không phải thừa; nó chính là điểm xuất phát của chuyển động.</p>
<h3>2. Họ các nguyên hàm và tính chất cơ bản</h3>
<p>Nếu $F$ và $G$ cùng là nguyên hàm của $f$ thì $(F-G)'=0$, suy ra $F-G$ là hằng số trên mỗi khoảng liên thông. Vì thế nguyên hàm không phải là một hàm duy nhất mà là cả một họ: nếu $F$ là một nguyên hàm thì $F(x)+C$ với $C\\in\\mathbb{R}$ là tất cả các nguyên hàm. Ta ký hiệu $\\int f(x)\\,dx=F(x)+C$ và gọi $C$ là hằng số tích phân.</p>
<p>Hai tính chất dùng như hít thở: với $k$ không đổi, $\\int kf(x)\\,dx=k\\int f(x)\\,dx$; và $\\int [f(x)+g(x)]\\,dx=\\int f(x)\\,dx+\\int g(x)\\,dx$. Từ đó có thêm hiệu, nhân hệ số và phân tích biểu thức trước khi tìm nguyên hàm. Ở dạng tích phân xác định, $C$ sẽ tự triệt tiêu; còn ở dạng không xác định thì đừng quên $C$.</p>
<h3>3. Bảng nguyên hàm thường dùng</h3>
<p>Đây là bảng bạn nên thuộc theo hướng "nhìn đạo hàm mà nhớ nguyên hàm", không nên học máy móc. Với $\\alpha\\ne -1$ và trên khoảng mà biểu thức xác định, ta có:</p>
<table><thead><tr><th>Hàm cần lấy nguyên hàm</th><th>Một nguyên hàm</th></tr></thead><tbody>
<tr><td>$f(x)=x^\\alpha$</td><td>$\\int x^\\alpha\\,dx=\\dfrac{x^{\\alpha+1}}{\\alpha+1}+C$</td></tr>
<tr><td>$f(x)=\\dfrac1x$</td><td>$\\int \\dfrac{dx}{x}=\\ln|x|+C$</td></tr>
<tr><td>$f(x)=e^x$</td><td>$\\int e^x\\,dx=e^x+C$</td></tr>
<tr><td>$f(x)=a^x$</td><td>$\\int a^x\\,dx=\\dfrac{a^x}{\\ln a}+C$, với $a>0$, $a\\ne1$</td></tr>
<tr><td>$f(x)=\\sin x$</td><td>$\\int \\sin x\\,dx=-\\cos x+C$</td></tr>
<tr><td>$f(x)=\\cos x$</td><td>$\\int \\cos x\\,dx=\\sin x+C$</td></tr>
<tr><td>$f(x)=\\dfrac{1}{\\cos^2 x}$</td><td>$\\int \\dfrac{dx}{\\cos^2 x}=\\tan x+C$</td></tr>
<tr><td>$f(x)=\\dfrac{1}{1+x^2}$</td><td>$\\int \\dfrac{dx}{1+x^2}=\\arctan x+C$</td></tr>
<tr><td>$f(x)=\\dfrac{1}{\\sqrt{1-x^2}}$</td><td>$\\int \\dfrac{dx}{\\sqrt{1-x^2}}=\\arcsin x+C$</td></tr>
</tbody></table>
<p>Chú ý riêng $\\int \\dfrac{dx}{x}=\\ln|x|+C$: dấu giá trị tuyệt đối giúp công thức đúng trên cả hai nửa trục $x>0$ và $x<0$. Nếu lấy đạo hàm $\\ln|x|$ với $x\\ne0$ ta được $1/x$, nên đây không phải là mẹo nhớ vô lý. Với $x^\\alpha$ và $\\alpha$ không nguyên, hãy làm việc trên khoảng $x>0$ để tránh tranh cãi về miền xác định.</p>
<h3>4. Tích phân xác định và định lý Newton–Leibniz</h3>
<p>Tích phân xác định $\\int_a^b f(x)\\,dx$ là giới hạn của tổng các hình chữ nhật siêu mỏng khi chia đoạn $[a,b]$ thành nhiều phần. Nó là một con số, không còn là một hàm. Định lý Newton–Leibniz nối hai ý tưởng lại: nếu $F'=f$ trên $[a,b]$ thì $$\\int_a^b f(x)\\,dx=F(b)-F(a).$$ Hằng số $C$ vì thế biến mất: $(F(b)+C)-(F(a)+C)=F(b)-F(a)$.</p>
<p>Một vài tính chất giúp tính nhanh: $\\int_a^a f(x)\\,dx=0$; $\\int_b^a f(x)\\,dx=-\\int_a^b f(x)\\,dx$; $\\int_a^c f(x)\\,dx=\\int_a^b f(x)\\,dx+\\int_b^c f(x)\\,dx$ khi các tích phân tồn tại. Nhớ chiều của cận: đổi hai đầu thì đổi dấu.</p>
<div class="callout example"><p><strong>Ví dụ 1.</strong> Tính $\\int_0^1(3x^2+2x)\\,dx$.</p><p>Một nguyên hàm là $F(x)=x^3+x^2$. Áp Newton–Leibniz: $\\int_0^1(3x^2+2x)\\,dx=F(1)-F(0)=(1+1)-0=2$. Bạn thấy không có $C$ trong kết quả cuối, vì nó đã bị trừ đi.</p></div>
<h3>5. Đổi biến số (nhớ đổi luôn cận)</h3>
<p>Khi tích phân có dạng $\\int_a^b f(g(x))g'(x)\\,dx$, đặt $u=g(x)$ thì $du=g'(x)\\,dx$ và cận mới là $u(a)$, $u(b)$. Công thức trở thành $\\int_a^b f(g(x))g'(x)\\,dx=\\int_{g(a)}^{g(b)} f(u)\\,du$. Điểm hay quên không nằm ở phép thay thế mà ở hai đầu cận: cận cũ là của $x$, cận mới là của $u$.</p>
<div class="callout example"><p><strong>Ví dụ 2.</strong> Tính $\\int_0^1 2xe^{x^2}\\,dx$.</p><p>Đặt $u=x^2$, suy ra $du=2x\\,dx$. Khi $x=0$ thì $u=0$; khi $x=1$ thì $u=1$. Do đó $\\int_0^1 2xe^{x^2}\\,dx=\\int_0^1 e^u\\,du=[e^u]_0^1=e-1$. Trong ví dụ này cận mới trùng cận cũ là may mắn; hãy luôn đổi cận để không phụ thuộc vào may mắn.</p></div>
<p>Tương tự, $\\int_1^2 \\dfrac{2x}{x^2+1}\\,dx$ với $u=x^2+1$ cho $\\int_2^5 \\dfrac{du}{u}=\\ln 5-\\ln 2=\\ln\\dfrac52$. Đây là dạng "tử số đúng bằng đạo hàm mẫu số" rất hay gặp.</p>
<h3>6. Tích phân từng phần</h3>
<p>Công thức đạo hàm của tích $(uv)'=u'v+uv'$ đọc ngược lại cho ta $\\int u\\,dv=uv-\\int v\\,du$, và trên đoạn $[a,b]$ là $\\int_a^b u\\,dv=[uv]_a^b-\\int_a^b v\\,du$. Chọn $u$ là phần khi lấy đạo hàm sẽ đơn giản lại (thường là logarit hoặc đa thức), phần còn lại gộp vào $dv$ để lấy nguyên hàm. Đừng ngại thử lại bằng đạo hàm nếu bạn chưa chắc.</p>
<div class="callout example"><p><strong>Ví dụ 3.</strong> Tính $\\int_0^1 xe^x\\,dx$.</p><p>Chọn $u=x$, $dv=e^x\\,dx$; khi đó $du=dx$ và $v=e^x$. Áp công thức: $\\int_0^1 xe^x\\,dx=[xe^x]_0^1-\\int_0^1 e^x\\,dx=e-(e-1)=1$. Ở đây $[xe^x]_0^1=e-0=e$; phần tích phân còn lại bằng $e-1$.</p></div>
<h3>7. Ứng dụng hình học</h3>
<p>Nếu $f(x)\\ge0$ trên $[a,b]$ thì diện tích hình phẳng giữa đồ thị $y=f(x)$, trục $Ox$ và hai đường thẳng $x=a$, $x=b$ là $S=\\int_a^b f(x)\\,dx$. Nếu $f$ đổi dấu, tích phân $\\int_a^b f(x)\\,dx$ chỉ cho "diện tích đại số" (có phần trừ), còn diện tích thật là $S=\\int_a^b |f(x)|\\,dx$. Vì vậy bước đầu tiên luôn là tìm nghiệm của $f(x)=0$ để chia khoảng.</p>
<div class="callout example"><p><strong>Ví dụ 4.</strong> Tính diện tích giữa $y=x^2-1$ và $Ox$ trên $[0;2]$.</p><p>Phương trình $x^2-1=0$ cho nghiệm $x=1$ trong đoạn. Trên $[0;1]$ hàm âm, trên $[1;2]$ hàm dương. Do đó $S=\\int_0^1(1-x^2)\\,dx+\\int_1^2(x^2-1)\\,dx=\\left[x-\\dfrac{x^3}{3}\\right]_0^1+\\left[\\dfrac{x^3}{3}-x\\right]_1^2=\\dfrac23+\\dfrac43=2$ đơn vị diện tích.</p></div>
<p>Với hai đường $y=f(x)$ và $y=g(x)$, cắt nhau tại các điểm có hoành độ $x_1,\\ldots,x_m$, ta tính $S=\\int_a^b |f(x)-g(x)|\\,dx$, chia đoạn tại các hoành độ giao điểm và bỏ dấu giá trị tuyệt đối theo hàm nằm phía trên. Đừng vội lấy $f-g$ nếu chưa biết đường nào cao hơn.</p>
<p><strong>Mở rộng về thể tích.</strong> Khi quanh trục $Ox$ vùng hình phẳng dưới đồ thị $y=f(x)$, với $f(x)\\ge0$ trên $[a,b]$, mỗi lát cắt mỏng là một đĩa tròn bán kính $f(x)$ và độ dày $dx$, nên $V=\\pi\\int_a^b f^2(x)\\,dx$. Ví dụ quanh $Ox$ đường $y=\\sqrt{x}$ trên $[0;4]$ cho $V=\\pi\\int_0^4 x\\,dx=8\\pi$. Công thức này là phần mở rộng hình học, rất hợp để nhìn tích phân như "cộng dồn các lát cắt".</p>
<h3>8. Mở rộng nâng cao</h3>
<p>Tích phân từng phần có thể lặp lại: với $\\int e^x\\sin x\\,dx$, lấy từng phần hai lần sẽ thu được chính tích phân ban đầu ở vế phải, rồi chuyển nó sang trái và chia hệ số. Tích phân phân thức hữu tỷ thường cần phân tích mẫu số thành nhân tử rồi viết $\\dfrac{P(x)}{Q(x)}$ thành tổng các phân thức đơn giản. Ngoài ra có thể gặp tích phân suy rộng như $\\int_1^{+\\infty}\\dfrac{dx}{x^p}$: hội tụ khi $p>1$ và phân kỳ khi $p\\le1$. Những ý này vượt khung cơ bản nhưng giúp bạn xử lý bài nâng cao tự tin hơn.</p>
<h3>9. Lỗi hay gặp</h3>
<p>Quên $+C$ ở nguyên hàm không xác định; mang $C$ vào kết quả tích phân xác định; đổi biến nhưng không đổi cận; quên dấu trừ khi nguyên hàm $\\cos x$ là $\\sin x$ và nguyên hàm $\\sin x$ là $-\\cos x$; dùng $\\int_a^b f(x)\\,dx$ cho diện tích khi $f$ đổi dấu; nhầm $\\alpha=-1$ nên áp sai công thức $x^{\\alpha+1}/(\\alpha+1)$; bỏ qua $dx$ khi đặt $u=g(x)$; quên rằng đổi cận trên dưới gây đổi dấu tích phân.</p>`,
    source: KNTT_SOURCE, source_url: SGK2_URL, order_index: 8,
  },
  {
    slug: "toan-xac-suat-chi-tiet",
    title: "Toán 12: Xác suất có điều kiện, Bayes và nhị thức",
    subject: "toan",
    topic: "Xác suất",
    summary: "Xác suất có điều kiện, sơ đồ cây, độc lập, xác suất toàn phần và Bayes theo Chương VI, kèm phụ lục nhị thức cho ngân hàng đề.",
    body: `<h3>1. Điều kiện đã làm thay đổi không gian mẫu</h3>
<p>Trong đời thường ta hay hỏi: "chọn được bạn học giỏi nhưng nếu biết bạn đó là nữ thì sao?" Khi nhận thêm thông tin $B$, tập kết quả có thể xảy ra không còn là $\\Omega$ ban đầu mà thu hẹp lại thành $B$. Đây là điểm xuất phát của xác suất có điều kiện trong Chương VI: không phải phép tính lạ, mà là đổi khung quan sát.</p>
<p>Giả sử lớp có $40$ bạn, trong đó $25$ bạn nữ và $8$ bạn nữ học giỏi. Chọn ngẫu nhiên một bạn và đã biết bạn đó là nữ. Gọi $A$ là "chọn được bạn học giỏi", $B$ là "chọn được bạn nữ". Không gian mới có $25$ kết quả, thuận lợi có $8$, nên $P(A\\mid B)=\\dfrac{8}{25}$. Nếu tính theo công thức thì $P(A\\cap B)=\\dfrac{8}{40}$, $P(B)=\\dfrac{25}{40}$, và $\\dfrac{P(A\\cap B)}{P(B)}=\\dfrac{8/40}{25/40}=\\dfrac{8}{25}$: hai cách cùng cho một kết quả.</p>
<p>Định nghĩa: nếu $P(B)>0$ thì $P(A\\mid B)=\\dfrac{P(A\\cap B)}{P(B)}$. Có thể đọc là "trong những lần $B$ xảy ra, tỷ phần có cả $A$". Cảm giác này quan trọng hơn việc máy móc áp công thức.</p>
<h3>2. Sơ đồ cây cho thử nghiệm nhiều bước</h3>
<p>Sơ đồ cây giúp nhìn từng nhánh: đi từ gốc, mỗi nhánh là một kết quả ở bước đầu, rồi từ mỗi đầu nhánh lại rẽ tiếp ở bước sau. Xác suất trên một đường bằng tích các xác suất ghi trên đường; xác suất của cùng một kết quả cuối bằng tổng các đường dẫn tới nó. Với rút không hoàn lại, xác suất ở nhánh sau thay đổi vì trong túi đã thiếu một viên.</p>
<div class="callout example"><p><strong>Ví dụ 1.</strong> Hộp có $5$ viên đỏ và $3$ viên xanh. Rút liên tiếp $2$ viên không hoàn lại. Tính xác suất viên thứ hai đỏ.</p><p>Gọi $R_1$, $R_2$ lần lượt là "viên thứ nhất đỏ", "viên thứ hai đỏ"; $B_1$ là "viên thứ nhất xanh". Có $P(R_1)=\\dfrac58$, $P(R_2\\mid R_1)=\\dfrac47$ vì còn $4$ đỏ trong $7$ viên; và $P(B_1)=\\dfrac38$, $P(R_2\\mid B_1)=\\dfrac57$ vì vẫn còn $5$ đỏ trong $7$ viên. Hai đường dẫn đến $R_2$ cho $P(R_2)=\\dfrac58\\cdot\\dfrac47+\\dfrac38\\cdot\\dfrac57=\\dfrac{20+15}{56}=\\dfrac{35}{56}=\\dfrac58$. Riêng xác suất cả hai viên đều đỏ là $\\dfrac58\\cdot\\dfrac47=\\dfrac5{14}$.</p></div>
<p>Kết quả $P(R_2)=\\dfrac58$ bằng $P(R_1)$ không có nghĩa là hai biến cố độc lập; nó chỉ là sự cân bằng của bài toán rút không hoàn lại. Đây là bẫy rất hay gặp, ta sẽ nói rõ hơn ở phần sau.</p>
<h3>3. Độc lập và khác biệt với rời nhau</h3>
<p>Hai biến cố $A$, $B$ độc lập nếu biết $B$ xảy ra không làm đổi xác suất của $A$: $P(A\\mid B)=P(A)$ với $P(B)>0$. Tương đương, $P(A\\cap B)=P(A)P(B)$. Với thử nghiệm gồm nhiều lần tung xu độc lập, công thức nhân các xác suất ở sơ đồ cây chính là hệ quả của định nghĩa này.</p>
<p>Rời nhau (loại trừ) lại là chuyện khác: $A\\cap B=\\varnothing$. Nếu $P(A)>0$ và $P(B)>0$ thì hai biến cố rời nhau không thể độc lập, vì $P(A\\cap B)=0$ nhưng $P(A)P(B)>0$. Ví dụ khi rút một lá bài, "được át" và "được vua" là rời nhau; còn khi tung hai đồng xu, "đồng xu thứ nhất ngửa" và "đồng xu thứ hai ngửa" là độc lập. Hãy tự hỏi: thông tin mới có làm thay đổi xác suất không? Nếu có, đừng gọi là độc lập.</p>
<h3>4. Công thức xác suất toàn phần và công thức Bayes</h3>
<p>Giả sử $B_1,B_2,\\ldots,B_n$ là các biến cố rời nhau từng đôi một, có tổng xác suất bằng $1$ và đều có xác suất dương. Chúng lập thành một phép phân hoạch không gian mẫu. Khi $A$ có thể xảy ra theo nhiều đường, ta cộng đóng góp của từng đường: $$P(A)=\\sum_{i=1}^n P(B_i)P(A\\mid B_i).$$ Đây là công thức xác suất toàn phần; sơ đồ cây chính là phiên bản trực quan của nó.</p>
<p>Bayes đảo hướng câu hỏi: đã thấy kết quả $A$, hãy đoán nguyên nhân $B_j$ nào dẫn tới nó. Từ $P(A\\cap B_j)=P(B_j)P(A\\mid B_j)=P(B_j\\mid A)P(A)$, ta suy ra $$P(B_j\\mid A)=\\dfrac{P(B_j)P(A\\mid B_j)}{\\sum_{i=1}^n P(B_i)P(A\\mid B_i)}.$$ Tử số là một đường cụ thể, mẫu số là tất cả các đường. $P(B_j)$ gọi là xác suất tiên nghiệm, còn $P(B_j\\mid A)$ là xác suất hậu nghiệm sau khi có thông tin $A$.</p>
<div class="callout example"><p><strong>Ví dụ 2 (dạng xét nghiệm y tế).</strong> Một bệnh hiếm gặp ở $1\\%$ dân số. Xét nghiệm có độ nhạy $95\\%$ (nếu có bệnh thì dương tính với xác suất $0{,}95$) và độ đặc hiệu $90\\%$ (nếu không bệnh thì âm tính với xác suất $0{,}90$). Một người xét nghiệm dương tính. Xác suất người đó thực sự có bệnh là bao nhiêu?</p><p>Đặt $D$ là "có bệnh", $+$ là "xét nghiệm dương tính". Ta có $P(D)=0{,}01$, $P(\\overline D)=0{,}99$, $P(+\\mid D)=0{,}95$, $P(+\\mid \\overline D)=0{,}10$ vì độ đặc hiệu $0{,}90$ cho âm tính. Theo Bayes: $P(D\\mid +)=\\dfrac{0{,}01\\cdot0{,}95}{0{,}01\\cdot0{,}95+0{,}99\\cdot0{,}10}=\\dfrac{0{,}0095}{0{,}1085}\\approx0{,}0876$, tức khoảng $8{,}8\\%$.</p><p>Con số này gây bất ngờ, nhưng hợp lý: người khỏe chiếm tới $99\\%$, nên dù tỷ lệ dương tính giả chỉ $10\\%$, số dương tính giả vẫn nhiều hơn số dương tính thật. Bayes giúp ta không bị lừa bởi cảm giác "xét nghiệm $95\\%$ nên chắc bị bệnh $95\\%$".</p></div>
<h3>5. Phụ lục: mô hình Bernoulli và nhị thức</h3>
<p>Phần này không nằm trong trục chính của Chương VI, nhưng ngân hàng đề vẫn còn nhiều câu nhị thức, nên ta giữ lại như một phụ lục. Một thử nghiệm Bernoulli là thử nghiệm có đúng hai kết quả "thành công/thất bại", xác suất thành công $p$ không đổi và các lần thử độc lập. Nếu lặp $n$ lần và $X$ là số lần thành công, thì $X$ có phân phối nhị thức, ký hiệu $X\\sim B(n,p)$, và $$P(X=k)=C_n^k p^k(1-p)^{n-k},\\quad k=0,1,\\ldots,n.$$ Ở đây $C_n^k=\\dfrac{n!}{k!(n-k)!}$ đếm số cách chọn $k$ vị trí thành công trong $n$ lần thử.</p>
<p>Kỳ vọng và phương sai: $E(X)=np$, $\\mathrm{Var}(X)=np(1-p)$. Công thức "ít nhất một" cực kỳ hữu ích: $P(X\\ge1)=1-P(X=0)=1-(1-p)^n$. Tương tự, "ít nhất $k$" là $\\sum_{i=k}^n P(X=i)$ hoặc $1-\\sum_{i=0}^{k-1}P(X=i)$, tùy cách nào ngắn hơn.</p>
<div class="callout example"><p><strong>Ví dụ 3.</strong> Một máy chạy ổn định với xác suất $0{,}8$ mỗi ngày, các ngày độc lập. Trong $5$ ngày, tính xác suất máy chạy ổn định đúng $3$ ngày và xác suất có ít nhất một ngày không ổn định.</p><p>Đúng $3$ ngày: $P(X=3)=C_5^3(0{,}8)^3(0{,}2)^2=10\\cdot0{,}512\\cdot0{,}04=0{,}2048$. Có ít nhất một ngày không ổn định là biến cố đối lập của "cả $5$ ngày đều ổn định", nên $1-(0{,}8)^5=1-0{,}32768=0{,}67232$. Chú ý $p=0{,}8$ ở đây là xác suất thành công "chạy ổn định"; nếu đề hỏi số lần hỏng, hãy đổi sang $q=0{,}2$ cho rõ ràng.</p></div>
<h3>6. Mở rộng nâng cao</h3>
<p>Bayes thường được viết gọn dưới dạng tỷ lệ: $\\dfrac{P(B_j\\mid A)}{P(B_i\\mid A)}=\\dfrac{P(B_j)P(A\\mid B_j)}{P(B_i)P(A\\mid B_i)}$, nhờ đó so sánh hai nguyên nhân mà không cần tính ngay mẫu số chung. Với biến ngẫu nhiên rời rạc nhận giá trị $x_1,\\ldots,x_m$ với xác suất $p_i$, ta có $E(X)=\\sum x_ip_i$ và $\\mathrm{Var}(X)=\\sum (x_i-E(X))^2p_i$; công thức nhị thức ở phụ lục là trường hợp đặc biệt. Khi $n$ lớn, $p$ nhỏ và $np$ vừa phải, phân phối Poisson với $\\lambda=np$ có thể xấp xỉ nhị thức. Đây là mở rộng ngoài SGK, chỉ nên dùng khi đề cho phép hoặc khi bạn cần ước lượng nhanh.</p>
<h3>7. Lỗi hay gặp</h3>
<p>Dùng nhầm mẫu số: $P(A\\mid B)$ chia cho $P(B)$, không phải cho $P(A)$. Coi $P(A\\mid B)$ và $P(B\\mid A)$ là một; thực tế chúng thường rất khác, như ví dụ xét nghiệm ở trên. Nhầm rời nhau với độc lập. Quên cập nhật xác suất khi rút không hoàn lại. Áp nhị thức dù các lần thử không độc lập hoặc $p$ thay đổi. Nhầm "đúng $k$" với "ít nhất $k$" và quên hệ số $C_n^k$. Cuối cùng, làm tròn quá sớm có thể đổi đáp án ở bài trắc nghiệm; hãy giữ phân số hoặc nhiều chữ số trung gian đến bước cuối.</p>`,
    source: KNTT_SOURCE, source_url: SGK2_URL, order_index: 10,
  },
  {
    slug: "toan-on-tap-chung",
    title: "Toán 12: Bản đồ ôn tập cuối năm theo hai tập SGK",
    subject: "toan",
    topic: "Ôn tập chung",
    summary: "Bản đồ Chương I đến VI theo SGK Toán 12 KNTT hai tập, kèm các công cụ nền tảng đã giữ lại: sơ đồ tư duy bằng lời, quy trình 3 bước, bảng dấu hiệu → công cụ → lỗi và checklist trước thi.",
    body: `<h3>Bạn đang đứng ở đâu?</h3>\n<p>Bạn đã đi qua một năm Toán 12 với hai tập SGK và một vài người bạn cũ từ lớp 11 được giữ lại. Bài cuối này không dạy công thức mới; nó là bản đồ để bạn biết mình đang đứng ở đâu và nên cầm công cụ nào khi gặp một câu hỏi. Cấu trúc SGK đi từ Chương I đến Chương VI: tập 1 mở đầu bằng ứng dụng đạo hàm, đi qua không gian và thống kê; tập 2 tiếp với nguyên hàm/tích phân, hình học giải tích không gian tiếp theo và xác suất có điều kiện.</p>\n<h3>Sơ đồ tư duy bằng lời</h3>\n<p>Hãy đọc dòng sau như một bản đồ đường bộ: <strong>nền tảng</strong> (mũ/logarit, phương trình & bất phương trình, cấp số cộng/nhân, giới hạn, đạo hàm) <em>mở đường</em> tới <strong>Chương I</strong> — Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số; từ đó tách hai nhánh: <strong>Chương II và Chương V</strong> — hệ tọa độ/hình học giải tích không gian (vectơ, mặt phẳng, đường thẳng, góc, khoảng cách), và <strong>Chương III</strong> — thống kê với số liệu ghép nhóm (tần số, trung vị, phương sai, độ lệch chuẩn). Sang tập 2, <strong>Chương IV</strong> — nguyên hàm và tích phân (diện tích, thể tích) dùng lại giới hạn; <strong>Chương VI</strong> — xác suất có điều kiện (sơ đồ cây, biến cố độc lập, Bayes) dùng lại đếm và logic. Các chủ đề nền tảng không nằm ngoài bản đồ: chúng là lớp nền dưới mọi chương.</p>\n<h3>3 bước khi gặp một câu Toán</h3>\n<ol><li><strong>Đọc dấu hiệu và viết điều kiện.</strong> Có $a^x$? Có $\\log$? Có mẫu số, căn, tham số? Viết điều kiện trước khi tính.</li><li><strong>Chọn công cụ rồi mới viết công thức.</strong> Hỏi: câu này đang hỏi tốc độ thay đổi, tổng, hình học, hay xác suất? Chọn đúng ngăn trong bảng dưới đây.</li><li><strong>Kiểm tra ngược.</strong> Thử nghiệm vào phương trình gốc, kiểm tra đơn vị, dấu, chỉ số số hạng, và nếu được thì đối chiếu bằng máy trên trang này sau khi đã tự làm.</li></ol>\n<h3>Bảng dấu hiệu → công cụ → lỗi cần tránh</h3>\n<table><thead><tr><th>Dấu hiệu nhận biết</th><th>Công cụ nên dùng</th><th>Lỗi cần tránh</th></tr></thead><tbody><tr><td>Có $a^x$, $\\log_a x$, hai cơ số khác nhau</td><td>Cùng cơ số, đặt $t=a^x$, hoặc lấy $\\ln$ hai vế</td><td>Quên $x>0$, quên đổi chiều khi $0<a<1$</td></tr><tr><td>Hỏi tăng/giảm, cực trị, số nghiệm của $f(x)=m$</td><td>$f'$, bảng biến thiên, tiệm cận (Chương I)</td><td>Nhầm cực trị với giá trị lớn nhất tuyệt đối</td></tr><tr><td>Có vectơ, mặt phẳng, đường thẳng trong không gian</td><td>Tọa độ, tích vô hướng, tích có hướng, phương trình (Chương II/V)</td><td>Quên kiểm tra độ dài khác $0$ và dấu của pháp vectơ</td></tr><tr><td>Bảng số liệu ghép nhóm, tần số theo khoảng</td><td>Điểm đại diện giữa khoảng, $\\bar x$, trung vị, phương sai $s^2$ (Chương III)</td><td>Dùng tần số thay cho giá trị đại diện</td></tr><tr><td>Hỏi diện tích, thể tích xoay</td><td>$\\int_a^b|f(x)|\\,dx$, $\\pi\\int_a^b f^2(x)\\,dx$ (Chương IV)</td><td>Quên chia đoạn khi hàm đổi dấu; nhầm $f$ với $|f|$</td></tr><tr><td>Cụm từ “biết rằng”, “rút không hoàn lại”, “ít nhất một”</td><td>$P(A\\mid B)$, sơ đồ cây, biến cố đối lập, Bayes (Chương VI)</td><td>Nhầm độc lập với rời nhau; quên cập nhật xác suất</td></tr><tr><td>Dãy số lặp nhịp cộng hoặc nhịp nhân</td><td>$u_n=u_1+(n-1)d$ hoặc $u_n=u_1q^{n-1}$</td><td>Quên $q=1$, nhầm chỉ số $n-1$</td></tr><tr><td>Giới hạn dạng $\\frac{0}{0}$, $\\frac{\\infty}{\\infty}$, $1^\\infty$</td><td>Triệt tiêu, chia bậc cao nhất, hoặc $e^{\\lim n\\ln a_n}$</td><td>Thay trực tiếp vào dạng vô định</td></tr></tbody></table>\n<h3>Checklist trước giờ thi</h3>\n<ul><li>Thuộc bảng đạo hàm và nguyên hàm cơ bản, kèm điều kiện của $\\ln x$, $\\frac{1}{x}$, $\\tan x$.</li><li>Viết được bảng biến thiên năm bước và đọc được số nghiệm của $f(x)=m$ trên đồ thị.</li><li>Nhớ các công thức dãy số: $u_n$ và $S_n$ của CSC, $u_n$ và $S_n$ của CSN kể cả $q=1$, và $e=\\lim\\left(1+\\frac{1}{n}\\right)^n$.</li><li>Phân biệt diện tích đại số $\\int f$ với diện tích hình phẳng $\\int|f|$.</li><li>Với không gian: viết đúng phương trình mặt phẳng/đường thẳng, biết lấy pháp vectơ và tính góc bằng $\\cos\\theta=\\frac{|\\vec a\\cdot\\vec b|}{|\\vec a||\\vec b|}$ (bỏ trị tuyệt đối nếu đề hỏi góc có hướng).</li><li>Với thống kê: dùng điểm đại diện giữa khoảng, không dùng tần số làm giá trị.</li><li>Với xác suất: ghi rõ không gian mẫu, phân biệt “đúng $k$” và “ít nhất $k$”, cập nhật điều kiện sau mỗi lần rút không hoàn lại.</li><li>Cứ bước vào phòng thi với bản đồ này: nhận dấu hiệu, chọn công cụ, rồi dành một phút cuối để thế ngược nghiệm và đọc lại điều kiện. Đó là “bảo hiểm” rẻ nhất.</li></ul>`,
    source: KNTT_SOURCE, source_url: SGK2_URL, order_index: 11,
  },

  {
    slug: "toan-vecto-toa-do-khong-gian",
    title: "Toán 12: Vectơ và hệ trục tọa độ trong không gian",
    subject: "toan",
    topic: "Hình học không gian",
    summary: "Vectơ trong không gian, hệ trục Oxyz, phép toán tọa độ, độ dài, tích vô hướng và nhịp cầu sang phương trình đường thẳng – mặt phẳng theo Chương II tập 1.",
    body: `<h3>Mở đầu: từ mặt phẳng bước lên không gian</h3>
<p>Hãy tưởng tượng bạn đứng ở một góc phòng: cạnh sàn ngang trước mặt là trục $Ox$, cạnh sàn ngang bên phải là trục $Oy$, còn đường thẳng đứng lên trần là trục $Oz$. Ba trục ấy vuông góc từng đôi và cùng một đơn vị độ dài: đó là hệ trục tọa độ trực chuẩn $Oxyz$. Chương II của SGK Toán 12 tập 1 đưa bạn từ những vectơ hai chiều quen thuộc lên không gian ba chiều, còn Chương V (tập 2) sẽ dùng chính ngôn ngữ này để viết phương trình đường thẳng, mặt phẳng, mặt cầu.</p>

<h3>1. Vectơ trong không gian là gì</h3>
<p>Vectơ là một mũi tên có độ dài và hướng; vị trí đặt mũi tên không quan trọng, nên ta còn gọi nó là vectơ tự do. Ký hiệu $\\vec{a}$, $\\overrightarrow{AB}$, hoặc $\\vec{0}$ cho vectơ không. Hai vectơ bằng nhau khi cùng hướng và cùng độ dài; hai vectơ cùng phương nếu chúng song song hoặc nằm trên cùng một đường thẳng (kể cả ngược hướng).</p>
<p>Các phép toán vẫn giống như ở mặt phẳng: cộng theo quy tắc hình bình hành $\\overrightarrow{AB} + \\overrightarrow{BC} = \\overrightarrow{AC}$, trừ $\\overrightarrow{AB} - \\overrightarrow{AC} = \\overrightarrow{CB}$, nhân với số thực $k$ làm đổi độ dài $|k|$ lần và đổi hướng nếu $k < 0$. Các luật giao hoán, kết hợp, phân phối đều giữ nguyên. Mẹo nhỏ: đừng cộng hai vectơ bằng quy tắc tam giác khi chúng chưa được đặt đầu này nối cuối kia — hãy vẽ lại mũi tên trước đã.</p>
<p>Phân biệt giúp bạn rất nhiều: điểm có vị trí cố định, còn vectơ thì không. Đoạn thẳng có hướng $\\overrightarrow{AB}$ chỉ là một đại diện của vectơ ấy; bạn dời nó đi đâu cũng được miễn giữ nguyên độ dài và hướng. Trong thực tế, một lực đẩy, một vận tốc hay sự dịch chuyển của máy bay đều là vectơ: nói "bay về hướng Bắc 300 km" thì không cần biết máy bay xuất phát từ đâu vẫn mô tả được hướng và độ dài. Chính vì thế, khi tính $\\overrightarrow{AB}$ ta chỉ cần sáu tọa độ của hai điểm, không cần dựng lại cả không gian.</p>

<h3>2. Tọa độ của điểm và của vectơ</h3>
<p>Với điểm $M$ trong không gian, kẻ từ $M$ các mặt phẳng song song với các mặt phẳng tọa độ; giao điểm trên ba trục cho ba số $(x; y; z)$. Ta viết $M(x; y; z)$ và có $\\overrightarrow{OM} = (x; y; z)$. Mặt phẳng $Oxy$ là $z = 0$, $Oxz$ là $y = 0$, $Oyz$ là $x = 0$. Điểm có $z > 0$ nằm phía trên mặt phẳng $Oxy$.</p>
<p>Để hình dung, hãy chiếu $M$ thẳng xuống sàn nhà $Oxy$: hình chiếu có tọa độ $(x; y; 0)$, còn $z$ chính là độ cao tính từ sàn. Nếu $M$ nằm trên trục $Ox$ thì $y = z = 0$; nằm trong mặt phẳng $Oyz$ thì $x = 0$. Viết đúng dấu của $z$ quan trọng ngang với viết đúng dấu của $y$: điểm $(1; 2; -1)$ nằm dưới sàn, còn $(1; 2; 1)$ nằm trên sàn, dù hai điểm có cùng hình chiếu.</p>
<p>Nếu $\\vec{a} = (a_1; a_2; a_3)$, $\\vec{b} = (b_1; b_2; b_3)$ thì</p>
<ul>
<li>$\\vec{a} \\pm \\vec{b} = (a_1 \\pm b_1; a_2 \\pm b_2; a_3 \\pm b_3)$ — cộng/trừ từng tọa độ.</li>
<li>$k\\vec{a} = (ka_1; ka_2; ka_3)$.</li>
<li>$\\vec{a} = \\vec{b} \\iff a_1 = b_1, a_2 = b_2, a_3 = b_3$; $\\vec{a} = \\vec{0} \\iff a_1 = a_2 = a_3 = 0$.</li>
<li>$\\overrightarrow{AB} = (x_B - x_A; y_B - y_A; z_B - z_A)$ — nhớ trừ $A$ khỏi $B$, không phải ngược lại.</li>
<li>$\\vec{a}$ và $\\vec{b}$ ($\\vec{b} \\neq \\vec{0}$) cùng phương khi có $k$ để $\\vec{a} = k\\vec{b}$, tức $\\frac{a_1}{b_1} = \\frac{a_2}{b_2} = \\frac{a_3}{b_3}$ (khi các mẫu khác 0).</li>
</ul>
<p>Độ dài và khoảng cách là định lý Pythagoras lặp lại ba lần: $|\\vec{a}| = \\sqrt{a_1^2 + a_2^2 + a_3^2}$ và $AB = |\\overrightarrow{AB}| = \\sqrt{(x_B-x_A)^2 + (y_B-y_A)^2 + (z_B-z_A)^2}$. Trung điểm $I$ của $AB$ có tọa độ $I\\left(\\frac{x_A+x_B}{2}; \\frac{y_A+y_B}{2}; \\frac{z_A+z_B}{2}\\right)$. Vectơ đơn vị cùng hướng $\\vec{a}$ là $\\frac{\\vec{a}}{|\\vec{a}|}$.</p>
<div class="callout example"><strong>Ví dụ 1.</strong> Cho $A(1; 2; -1)$ và $B(3; 0; 5)$. Khi đó $\\overrightarrow{AB} = (3-1; 0-2; 5-(-1)) = (2; -2; 6)$, $|\\overrightarrow{AB}| = \\sqrt{2^2 + (-2)^2 + 6^2} = \\sqrt{44} = 2\\sqrt{11}$. Trung điểm $I(2; 1; 2)$. Vectơ đơn vị cùng hướng $\\overrightarrow{AB}$ là $\\frac{(2; -2; 6)}{2\\sqrt{11}} = \\left(\\frac{1}{\\sqrt{11}}; \\frac{-1}{\\sqrt{11}}; \\frac{3}{\\sqrt{11}}\\right)$. Hãy tự kiểm tra $\\overrightarrow{BA} = (-2; 2; -6)$ — cùng độ dài, ngược hướng.</div>

<h3>3. Tích vô hướng và góc giữa hai vectơ</h3>
<p>Tích vô hướng biến ba cặp tọa độ thành một số: $\\vec{a} \\cdot \\vec{b} = a_1b_1 + a_2b_2 + a_3b_3$. Mặt khác $\\vec{a} \\cdot \\vec{b} = |\\vec{a}|\,|\\vec{b}|\\cos\\theta$, với $\\theta$ là góc giữa hai vectơ ($0 \\le \\theta \\le 180^\\circ$). Do đó</p>
<p>$$\\cos\\theta = \\frac{a_1b_1 + a_2b_2 + a_3b_3}{\\sqrt{a_1^2+a_2^2+a_3^2}\\,\\sqrt{b_1^2+b_2^2+b_3^2}}$$</p>
<p>Dấu của tích vô hướng kể chuyện rất nhanh: nếu $\\vec{a}\\cdot\\vec{b} > 0$ thì góc nhọn, nếu bằng 0 thì vuông góc, nếu nhỏ hơn 0 thì góc tù. Hai vectơ cùng hướng cho $\\cos\\theta = 1$, ngược hướng cho $\\cos\\theta = -1$. Trong vật lý, công thức $W = \\vec{F}\\cdot\\overrightarrow{d}$ tính công của lực $\\vec{F}$ trên quãng dịch chuyển $\\overrightarrow{d}$: kéo cùng hướng thì công dương, kéo ngược hướng thì công âm. Đây là lý do tích vô hướng dù gọi là "tích" nhưng lại trả về một số.</p>
<p>Hệ quả cực kỳ hay dùng: $\\vec{a} \\perp \\vec{b} \\iff \\vec{a}\\cdot\\vec{b} = 0$ (với hai vectơ khác $\\vec{0}$), và $\\vec{a}\\cdot\\vec{a} = |\\vec{a}|^2$. Chữ "vô hướng" ở đây nghĩa là kết quả là một số, không phải một vectơ — đừng cộng nó với $\\vec{a}$!</p>
<div class="callout example"><strong>Ví dụ 2.</strong> Với $\\vec{u} = (1; 2; -2)$ và $\\vec{v} = (3; -1; 2)$: $\\vec{u}\\cdot\\vec{v} = 3 - 2 - 4 = -3$, $|\\vec{u}| = \\sqrt{1+4+4} = 3$, $|\\vec{v}| = \\sqrt{9+1+4} = \\sqrt{14}$. Vậy $\\cos(\\vec{u}, \\vec{v}) = -\\frac{3}{3\\sqrt{14}} = -\\frac{1}{\\sqrt{14}}$, góc là góc tù. Thử thêm $\\vec{w} = (2; 2; 3)$: $\\vec{u}\\cdot\\vec{w} = 2 + 4 - 6 = 0$, nên $\\vec{u} \\perp \\vec{w}$. Mẹo nhỏ: muốn nhanh, kiểm tra tích vô hướng trước khi tính căn.</div>

<h3>4. Vectơ chỉ phương, vectơ pháp tuyến — nhịp cầu sang tập 2</h3>
<p>Đường thẳng đi qua $M_0(x_0; y_0; z_0)$ và có vectơ chỉ phương $\\vec{u} = (a; b; c) \\neq \\vec{0}$ được mô tả bằng $\\overrightarrow{M_0M} = t\\vec{u}$, tức</p>
<p>$$x = x_0 + at,\\quad y = y_0 + bt,\\quad z = z_0 + ct \\quad (t \\in \\mathbb{R}).$$</p>
<p>Nếu $a, b, c$ đều khác 0, ta cũng viết $\\frac{x-x_0}{a} = \\frac{y-y_0}{b} = \\frac{z-z_0}{c}$. Mặt phẳng đi qua $M_0$ có vectơ pháp tuyến $\\vec{n} = (A; B; C) \\neq \\vec{0}$ (vuông góc với mặt phẳng) thì $\\vec{n}\\cdot\\overrightarrow{M_0M} = 0$, suy ra $A(x-x_0) + B(y-y_0) + C(z-z_0) = 0$, hay $Ax + By + Cz + D = 0$. Trong Chương V tập 2, hai dạng này sẽ dẫn tới góc đường thẳng – mặt phẳng, khoảng cách điểm – mặt phẳng và phương trình mặt cầu $(x-a)^2 + (y-b)^2 + (z-c)^2 = R^2$.</p>
<div class="callout example"><strong>Ví dụ 3.</strong> Đường thẳng $AB$ với $A(1;2;-1)$, $B(3;0;5)$ nhận $\\overrightarrow{AB} = (2;-2;6)$ làm vectơ chỉ phương; rút gọn thành $\\vec{u} = (1;-1;3)$. Phương trình: $\\frac{x-1}{1} = \\frac{y-2}{-1} = \\frac{z+1}{3}$. Mặt phẳng qua $A$ và vuông góc với đường thẳng ấy có $\\vec{n} = \\vec{u}$, nên $(x-1) - (y-2) + 3(z+1) = 0$, tức $x - y + 3z + 4 = 0$. Thay $A$ vào: $1 - 2 - 3 + 4 = 0$, khớp.</div>
<p>Khi làm bài, hãy luôn hỏi: mình đang cần vectơ song song hay vectơ vuông góc? Đường thẳng cần vectơ chỉ phương, mặt phẳng cần vectơ pháp tuyến; lấy nhầm là phương trình sai ngay từ dòng đầu. Một cách kiểm tra rẻ tiền là thay tọa độ một điểm đã biết vào phương trình vừa viết — như ta vừa làm với điểm $A$ ở Ví dụ 3. Với mặt phẳng, bạn có thể lấy thêm một điểm $B$ thuộc mặt phẳng rồi kiểm tra tiếp $\\vec{n}\\cdot\\overrightarrow{AB} = 0$.</p>

<h3>5. Mở rộng nâng cao</h3>
<p>Tích có hướng (tích vectơ) $[\\vec{a}, \\vec{b}] = (a_2b_3 - a_3b_2; a_3b_1 - a_1b_3; a_1b_2 - a_2b_1)$ là một vectơ vuông góc với cả $\\vec{a}$ và $\\vec{b}$, có độ dài $|\\vec{a}|\,|\\vec{b}|\\sin\\theta$. Nó cho pháp tuyến của mặt phẳng đi qua ba điểm $A, B, C$: $\\vec{n} = [\\overrightarrow{AB}, \\overrightarrow{AC}]$. Bốn điểm $A, B, C, D$ đồng mặt phẳng khi $[\\overrightarrow{AB}, \\overrightarrow{AC}]\\cdot\\overrightarrow{AD} = 0$. Nếu chỉ cần tìm pháp tuyến của mặt phẳng qua ba điểm, lấy tích có hướng của hai cạnh cùng xuất phát từ một đỉnh thường nhanh hơn giải một hệ phương trình. Công thức độ dài và tích vô hướng ở trên chỉ đúng trong hệ trực chuẩn; nếu trục không vuông góc hoặc đơn vị khác nhau, phải đổi lại. Ngoài ra, hãy quen thuộc với hệ trục tay phải (xoay $Ox$ sang $Oy$ thì $Oz$ hướng theo ngón cái) để dấu của tích có hướng không bị ngược.</p>

<h3>6. Lỗi hay gặp</h3>
<ul><li>Nhầm tọa độ điểm với tọa độ vectơ: $\\overrightarrow{AB}$ phải trừ tọa độ $A$ từ $B$, không phải cộng.</li><li>Quên dấu trừ ở tọa độ $z$ (như ví dụ $5 - (-1) = 6$).</li><li>Viết $\\vec{a} = k\\vec{b}$ rồi chia cho một tọa độ của $\\vec{b}$ bằng 0; hãy dùng dạng từng tọa độ.</li><li>Lấy tích vô hướng bằng 0 và kết luận một trong hai vectơ là $\\vec{0}$ — thật ra chúng có thể chỉ vuông góc.</li><li>Nhầm vectơ chỉ phương (song song đường thẳng) với vectơ pháp tuyến (vuông góc mặt phẳng).</li><li>Dùng $\\frac{x-x_0}{a}$ khi $a = 0$; lúc đó phải giữ dạng tham số hoặc viết riêng $x = x_0$.</li><li>Quên căn khi tính $|\\vec{a}|$ hoặc nhầm $|k\\vec{a}| = k|\\vec{a}|$ với $k < 0$.</li></ul>`,
    source: KNTT_SOURCE, source_url: SGK1_URL, order_index: 6,
  },
  {
    slug: "toan-thong-ke-ghep-nhom",
    title: "Toán 12: Thống kê mẫu số liệu ghép nhóm",
    subject: "toan",
    topic: "Thống kê",
    summary: "Bảng tần số, giá trị đại diện, khoảng biến thiên, tứ phân vị, IQR, phương sai và độ lệch chuẩn theo Chương III SGK Toán 12 tập 1.",
    body: `<h3>Mở đầu: khi bảng điểm quá dài</h3>
<p>Hãy tưởng tượng cô giáo ghi điểm của 40 bạn vào một tờ giấy: con số nào cũng có giá trị, nhưng nhìn cả dãy ấy thì khó hình dung lớp học thế nào. Chương III của SGK Toán 12 tập 1 dạy một cách gộp nhóm để bức tranh hiện ra: không giả mạo dữ liệu, chỉ xếp các con số vào những ngăn gần nhau, rồi dùng vài con số tiêu biểu để kể lại câu chuyện.</p>

<h3>1. Mẫu số liệu ghép nhóm và bảng tần số</h3>
<p>Chia đoạn giá trị thành các nhóm như $[0; 10)$, $[10; 20)$, $[20; 30)$... Mỗi nhóm có tần số $n_i$ (số lần xuất hiện) và tần suất $f_i = \\frac{n_i}{n}$, với $n = n_1 + n_2 + \\cdots + n_k$ là cỡ mẫu. Tần suất lũy kế tại một nhóm là tổng tần suất từ nhóm đầu đến nhóm đó. Vì trong mỗi nhóm ta không còn biết chính xác từng giá trị, SGK chọn giá trị đại diện là trung điểm $x_i = \\frac{a_i + b_i}{2}$ của nhóm $[a_i; b_i)$. Mẹo nhỏ: mọi công thức trung bình, phương sai về sau đều thay mỗi giá trị bằng $x_i$ nhân với $n_i$ — coi như cân nặng của nhóm.</p>
<p>Gộp nhóm có cái giá của nó: ta đánh đổi chi tiết để lấy bức tranh tổng thể. Nếu nhóm quá rộng, chẳng hạn gộp cả $[0; 50)$ vào một ô, mọi phân biệt đều mất; nếu nhóm quá hẹp thì bảng lại dài như dữ liệu ban đầu. Vì thế các nhóm thường có cùng độ dài $d$ và được viết dạng nửa khoảng để một giá trị không bao giờ rơi vào hai ô. Khi đọc bảng, hãy kiểm tra ngay $\\sum n_i = n$ và $\\sum f_i = 1$ — hai phép cộng đơn giản nhưng cứu bạn khỏi nhiều lỗi tính về sau.</p>

<h3>2. Khoảng biến thiên $R$ và tứ phân vị</h3>
<p>Với dữ liệu nguyên thủy, khoảng biến thiên là $R = x_{\\max} - x_{\\min}$: số lớn nhất trừ số nhỏ nhất. Nó trả lời câu hỏi dãy số trải dài bao nhiêu. Với dữ liệu ghép nhóm, ta không còn biết $x_{\\max}, x_{\\min}$ chính xác, nên dùng các giá trị đại diện để ước lượng $R \\approx x_k - x_1$ với $x_1, x_k$ là trung điểm của nhóm đầu và nhóm cuối; một số đề lại chọn hiệu giữa cận trên nhóm cuối và cận dưới nhóm đầu. Hãy đọc kỹ cách đề yêu cầu và ghi rõ cách bạn chọn.</p>
<p>Tứ phân vị là ba điểm chia dữ liệu đã sắp xếp thành bốn phần có số lượng bằng nhau: $Q_1$ (dưới), $Q_2$ (trung vị) và $Q_3$ (trên). Với dữ liệu chưa ghép nhóm, bạn chỉ cần sắp xếp rồi lấy trung vị của nửa dưới, cả dãy, nửa trên. Khoảng tứ phân vị $IQR = Q_3 - Q_1$ đo độ dài của nửa giữa dữ liệu — vì thế nó ít bị vài giá trị cực đoan lôi kéo hơn $R$.</p>
<div class="callout example"><strong>Ví dụ 1 (dữ liệu chưa ghép nhóm).</strong> Dãy $2; 4; 5; 7; 8; 9; 11; 12$ có $n = 8$. Trung vị $Q_2 = \\frac{7+8}{2} = 7,5$. Nửa dưới là $2; 4; 5; 7$ nên $Q_1 = \\frac{4+5}{2} = 4,5$; nửa trên là $8; 9; 11; 12$ nên $Q_3 = \\frac{9+11}{2} = 10$. Vậy $IQR = 10 - 4,5 = 5,5$ và $R = 12 - 2 = 10$. Thấy không? $IQR$ nhỏ hơn $R$ vì nó bỏ qua hai đầu.</div>
<p>Với mẫu 40 bạn, $n/4 = 10$, $n/2 = 20$ và $3n/4 = 30$: tứ phân vị thứ nhất là giá trị ở vị trí thứ 10, trung vị ở vị trí thứ 20, tứ phân vị thứ ba ở vị trí thứ 30 sau khi sắp xếp. Khi dữ liệu đã ghép nhóm, ta không biết từng vị trí chính xác, nhưng biết chúng nằm trong nhóm nào nhờ cột lũy kế; phép nội suy tuyến tính giả định các giá trị phân bố đều bên trong nhóm ấy.</p>
<p>Với dữ liệu ghép nhóm, tìm $Q_k$ ($k = 1, 2, 3$) bằng nội suy tuyến tính trong nhóm chứa vị trí $\\frac{kn}{4}$:</p>
<p>$$Q_k = a + \\frac{\\frac{kn}{4} - C}{n_i}\\, d$$</p>
<p>trong đó $a$ là cận dưới của nhóm chứa $Q_k$, $C$ là tổng tần số các nhóm trước nhóm đó, $n_i$ là tần số nhóm đó, $d$ là độ dài nhóm. Đừng vội lấy tần số lũy kế của chính nhóm — phải lấy của các nhóm đứng trước nó.</p>

<h3>3. Phương sai và độ lệch chuẩn của mẫu ghép nhóm</h3>
<p>Trước hết tính số trung bình mẫu $\\bar{x} = \\frac{1}{n}\\sum_{i=1}^{k} n_i x_i$. Sau đó đo mức độ rải ra quanh $\\bar{x}$ bằng</p>
<p>$$S^2 = \\frac{1}{n}\\sum_{i=1}^{k} n_i (x_i - \\bar{x})^2,\\qquad S = \\sqrt{S^2}.$$</p>
<p>Độ lệch chuẩn $S$ có cùng đơn vị với dữ liệu (điểm, cm, kg...), còn $S^2$ có đơn vị bình phương — đó là lý do ta thường trả lời bằng $S$. Mẹo nhỏ để tính nhanh: $S^2 = \\frac{1}{n}\\sum n_i x_i^2 - \\bar{x}^2$, đặc biệt tiện khi $\\bar{x}$ là số thập phân khó.</p>

<h3>4. Ví dụ đầy đủ: đọc bảng tần số và so sánh hai lớp</h3>
<p>Một lớp 40 bạn làm bài kiểm tra (thang 50 điểm). Bảng sau xếp theo nhóm nửa khoảng $[a; b)$:</p>
<table><thead><tr><th>Nhóm điểm</th><th>Tần số $n_i$</th><th>Tần suất $f_i$</th><th>Lũy kế</th><th>Giá trị đại diện $x_i$</th></tr></thead><tbody>
<tr><td>$[0; 10)$</td><td>$5$</td><td>$0,125$</td><td>$5$</td><td>$5$</td></tr>
<tr><td>$[10; 20)$</td><td>$10$</td><td>$0,25$</td><td>$15$</td><td>$15$</td></tr>
<tr><td>$[20; 30)$</td><td>$10$</td><td>$0,25$</td><td>$25$</td><td>$25$</td></tr>
<tr><td>$[30; 40)$</td><td>$10$</td><td>$0,25$</td><td>$35$</td><td>$35$</td></tr>
<tr><td>$[40; 50)$</td><td>$5$</td><td>$0,125$</td><td>$40$</td><td>$45$</td></tr>
</tbody></table>
<div class="callout example"><strong>Ví dụ 2.</strong> Từ bảng trên, $d = 10$.
<p>$\\bar{x} = \\frac{5\\cdot 5 + 10\\cdot 15 + 10\\cdot 25 + 10\\cdot 35 + 5\\cdot 45}{40} = \\frac{1000}{40} = 25$ (điểm).</p>
<p>$Q_1$: vị trí $n/4 = 10$ nằm trong nhóm $[10;20)$ vì lũy kế trước nhóm là 5. $Q_1 = 10 + \\frac{10-5}{10}\\cdot 10 = 15$. $Q_2$: vị trí 20 nằm trong $[20;30)$, $Q_2 = 20 + \\frac{20-15}{10}\\cdot 10 = 25$. $Q_3$: vị trí 30 nằm trong $[30;40)$, $Q_3 = 30 + \\frac{30-25}{10}\\cdot 10 = 35$. Vậy $IQR = 35 - 15 = 20$ (điểm) và $R \\approx 45 - 5 = 40$ (điểm) nếu dùng trung điểm hai nhóm đầu cuối.</p>
<p>$S^2 = \\frac{5(5-25)^2 + 10(15-25)^2 + 10(25-25)^2 + 10(35-25)^2 + 5(45-25)^2}{40} = \\frac{2000 + 1000 + 0 + 1000 + 2000}{40} = 150$, suy ra $S = \\sqrt{150} \\approx 12,25$ (điểm).</p>
<p>Kiểm chứng bằng công thức nhanh: $\\frac{5\\cdot25 + 10\\cdot225 + 10\\cdot625 + 10\\cdot1225 + 5\\cdot2025}{40} - 25^2 = 775 - 625 = 150$. Khớp!</p></div>

<div class="callout example"><strong>Ví dụ 3 (so sánh).</strong> Một lớp khác cũng 40 bạn, cùng các nhóm điểm nhưng tần số là $1; 9; 20; 9; 1$. Trung bình vẫn là $\\frac{1\\cdot5 + 9\\cdot15 + 20\\cdot25 + 9\\cdot35 + 1\\cdot45}{40} = 25$. Phương sai $S^2 = \\frac{1\\cdot400 + 9\\cdot100 + 0 + 9\\cdot100 + 1\\cdot400}{40} = 65$, nên $S \\approx 8,06$. Ở bảng này, $Q_1 = 20$ và $Q_3 = 30$, nên $IQR = 10$. So sánh: lớp thứ nhất có $S \\approx 12,25$ và $IQR = 20$, lớp thứ hai có $S \\approx 8,06$ và $IQR = 10$. Dù cùng điểm trung bình 25, lớp thứ nhất phân tán mạnh hơn; lớp thứ hai có nhiều bạn tập trung quanh 25 hơn. Kết luận phải kèm con số: nói "độ lệch chuẩn lớn hơn" chứ đừng chỉ nói chung chung là rời rạc hơn.</div>
<p>Hãy dừng lại một nhịp để đọc bảng trước khi tính. Cột tần số cho biết "có bao nhiêu", cột tần suất cho biết "chiếm phần mấy", cột lũy kế cho biết "đã đi qua bao nhiêu ở phía trái", còn cột giá trị đại diện biến mỗi nhóm thành một số duy nhất. Bốn cột ấy đủ để dựng lại gần như toàn bộ câu chuyện. Ở Ví dụ 3, hai lớp cùng trung bình 25 nhưng tần số ở nhóm giữa là 20 thay vì 10 — chỉ một cột thay đổi mà độ lệch chuẩn đã giảm từ $12,25$ xuống $8,06$. Đó là sức mạnh của việc nhìn bảng bằng mắt toán học.</p>

<h3>5. Cách đọc bức tranh độ phân tán</h3>
<ul><li>$R$ và $IQR$ đo độ rộng; $S^2$ và $S$ đo độ rải quanh trung bình. Hai góc nhìn này bổ trợ nhau.</li><li>$R$ nhạy với một giá trị cực đoan; $IQR$ thì bỏ qua 25% ở mỗi đầu nên bền vững hơn. Một điểm $100$ trong dãy $1; 2; 2; 3; 3; 4; 4; 100$ làm $R$ tăng vọt, nhưng $Q_1$ và $Q_3$ gần như đứng yên.</li><li>So sánh chỉ có nghĩa khi cùng đơn vị. Nếu hai mẫu có trung bình rất khác nhau, hãy thêm hệ số biến thiên $CV = \\frac{S}{\\bar{x}}$ (phần nâng cao).</li></ul>

<h3>6. Mở rộng nâng cao</h3>
<p>Hệ số biến thiên $CV = S/\\bar{x}$ (thường nhân 100 để ra phần trăm) cho phép so sánh độ phân tán giữa hai tập có đơn vị hoặc trung bình khác nhau, ví dụ chiều cao (cm) và cân nặng (kg). Công thức nội suy tứ phân vị thực chất giả định dữ liệu phân bố đều trong nhóm; vì thế các con số $Q_1, Q_2, Q_3$ và $S$ của mẫu ghép nhóm là ước lượng, không phải giá trị thật. Một số tài liệu thống kê dùng phương sai không chệch với mẫu số $n-1$ thay vì $n$; SGK Toán 12 và các đề thi ở đây dùng $n$, hãy theo đúng yêu cầu đề. Cuối cùng, nếu bảng cho tần suất thay vì tần số, công thức $Q_k$ vẫn chạy với $\\frac{k}{4}$ và tần suất lũy kế — chỉ cần đổi đơn vị của $C$ và $n_i$ cho thống nhất.</p>

<h3>7. Lỗi hay gặp</h3>
<ul><li>Quên rằng $x_i$ là trung điểm, không phải cận trái hay cận phải của nhóm.</li><li>Dùng $C$ là lũy kế của chính nhóm thay vì của các nhóm trước nó; đây là lỗi kinh điển khi tính $Q_k$.</li><li>Nhầm vị trí $\\frac{kn}{4}$ với $\\frac{k}{4}$ rồi trộn tần số với tần suất.</li><li>Tính $S^2$ rồi trả lời $S^2$ khi đề hỏi độ lệch chuẩn (phải lấy căn), hoặc quên căn khi ghi đơn vị.</li><li>Nhầm $IQR = Q_3 - Q_1$ với $R = x_{\\max} - x_{\\min}$.</li><li>Làm tròn sớm các tứ phân vị rồi cộng dồn sai số đến vài đơn vị.</li><li>So sánh độ phân tán của hai mẫu có trung bình rất khác nhau mà không nghĩ đến $CV$.</li></ul>`,
    source: KNTT_SOURCE, source_url: SGK1_URL, order_index: 7,
  },
  {
    slug: "toan-phuong-phap-toa-do-khong-gian",
    title: "Toán 12: Phương pháp tọa độ trong không gian (Chương V)",
    subject: "toan",
    topic: "Hình học không gian",
    summary: "Từ vectơ đến mặt phẳng, đường thẳng, góc và mặt cầu trong hệ Oxyz theo Chương V SGK Toán 12 KNTT tập 2, giải thích bằng hình ảnh đời thường.",
    body: `<h3>Mở đầu: khi bản đồ phẳng không còn đủ</h3>
<p>Ở Chương II bạn đã quen với vectơ và hệ trục tọa độ trong không gian. Sang Chương V của SGK Toán 12 tập 2, ta dùng chính chiếc "bản đồ ba chiều" đó để viết phương trình của mặt phẳng, đường thẳng, tính góc và mô tả mặt cầu. Hãy tưởng tượng góc bàn học là gốc $O$, cạnh ngang là trục $Ox$, cạnh dọc là $Oy$, còn bút dựng đứng là $Oz$. Mọi điểm trong phòng lúc này đều có một địa chỉ $(x;y;z)$. Viết được địa chỉ là ta có thể bắt hình học làm phép tính.</p>
<h3>1. Nhắc lại hệ trục $Oxyz$: địa chỉ của một điểm</h3>
<p>Trong hệ trục trực chuẩn $Oxyz$, điểm $M$ có tọa độ $(x;y;z)$ nghĩa là $\\overrightarrow{OM}=x\\vec i+y\\vec j+z\\vec k$. Độ dài đoạn $OM$ là $|\\overrightarrow{OM}|=\\sqrt{x^2+y^2+z^2}$. Với hai điểm $M_1(x_1;y_1;z_1)$ và $M_2(x_2;y_2;z_2)$, vectơ nối hai điểm là $\\overrightarrow{M_1M_2}=(x_2-x_1;\\,y_2-y_1;\\,z_2-z_1)$ và khoảng cách là $M_1M_2=\\sqrt{(x_2-x_1)^2+(y_2-y_1)^2+(z_2-z_1)^2}$. Công thức này chính là định lý Pythagoras áp dụng ba lần, nên đừng cố nhập nó như một điều gì đó xa lạ.</p>
<p>Hai vectơ $\\vec u=(u_1;u_2;u_3)$ và $\\vec v=(v_1;v_2;v_3)$ có tích vô hướng $\\vec u\\cdot\\vec v=u_1v_1+u_2v_2+u_3v_3$. Nhân vô hướng này xuất hiện ở hầu hết các công thức góc phía dưới, vì vậy hãy coi nó như người bạn đồng hành.</p>
<h3>2. Phương trình mặt phẳng: một vectơ đứng canh cổng</h3>
<p>Hãy tưởng tượng mặt phẳng là một cái cổng. Vectơ pháp tuyến $\\vec n=(A;B;C)$ là một cây sào cắm vuông góc với cổng ấy: chỉ cần biết cây sào và một điểm $M_0(x_0;y_0;z_0)$ trên cổng là cổng bị khóa chặt. Với mọi điểm $M(x;y;z)$ thuộc mặt phẳng, vectơ $\\overrightarrow{M_0M}$ vuông góc với $\\vec n$, nên $\\vec n\\cdot\\overrightarrow{M_0M}=0$, tức là $$A(x-x_0)+B(y-y_0)+C(z-z_0)=0.$$ Khai triển ta được dạng quen thuộc $Ax+By+Cz+D=0$, trong đó $(A;B;C)\\ne(0;0;0)$.</p>
<p><strong>Mẹo nhỏ:</strong> nhìn phương trình $2x-y+3z+5=0$ là bạn đọc ngay pháp tuyến $(2;-1;3)$. Các mặt phẳng đặc biệt cũng rất dễ: $x=a$ song song với mặt phẳng $Oyz$; $y=b$ song song $Oxz$; $z=c$ song song $Oxy$.</p>
<p>Khoảng cách từ điểm $M_0(x_0;y_0;z_0)$ đến mặt phẳng $\\Pi: Ax+By+Cz+D=0$ là $$d(M_0,\\Pi)=\\dfrac{|Ax_0+By_0+Cz_0+D|}{\\sqrt{A^2+B^2+C^2}}.$$ Dấu giá trị tuyệt đối có mặt vì khoảng cách không bao giờ âm; mẫu số chính là độ dài của pháp tuyến.</p>
<div class="callout example"><p><strong>Ví dụ 1.</strong> Viết phương trình mặt phẳng đi qua $M(1;2;-1)$ và có vectơ pháp tuyến $\\vec n=(2;-1;3)$, rồi tính khoảng cách từ gốc $O$ đến mặt phẳng đó.</p><p>Thay vào công thức: $2(x-1)-(y-2)+3(z+1)=0$, tức $2x-y+3z+3=0$. Khi đó $d(O,\\Pi)=\\dfrac{|3|}{\\sqrt{2^2+(-1)^2+3^2}}=\\dfrac{3}{\\sqrt{14}}$. Kiểm tra ngược: thay $M$ vào vế trái được $2-2-3+3=0$, đúng.</p></div>
<h3>3. Phương trình đường thẳng: một vectơ dẫn đường</h3>
<p>Đường thẳng đi qua $M_0(x_0;y_0;z_0)$ và có vectơ chỉ phương $\\vec u=(a;b;c)$ được mô tả bằng một tham số $t$: $$x=x_0+at,\\qquad y=y_0+bt,\\qquad z=z_0+ct.$$ Nếu $a,b,c$ đều khác $0$, ta viết gọn dạng chính tắc $$\\dfrac{x-x_0}{a}=\\dfrac{y-y_0}{b}=\\dfrac{z-z_0}{c}.$$ Nếu có một mẫu bằng $0$, đừng hoảng: hiểu rằng tử tương ứng cũng bằng $0$. Ví dụ $\\dfrac{x-1}{2}=\\dfrac{y}{0}=\\dfrac{z-2}{3}$ có nghĩa là $y=0$ và $\\dfrac{x-1}{2}=\\dfrac{z-2}{3}$.</p>
<p>Một cách khác để có đường thẳng là lấy giao tuyến của hai mặt phẳng. Khi ấy pháp tuyến của đường thẳng chính là tích vô hướng của hai pháp tuyến (xem phần mở rộng), hoặc đơn giản là bạn giải hệ hai phương trình và cho một biến làm tham số.</p>
<div class="callout example"><p><strong>Ví dụ 2.</strong> Viết phương trình đường thẳng qua $A(1;0;2)$ và $B(3;-2;5)$.</p><p>Vectơ chỉ phương là $\\overrightarrow{AB}=(3-1;\\,-2-0;\\,5-2)=(2;-2;3)$. Chọn $A$ làm điểm gốc, ta được $\\dfrac{x-1}{2}=\\dfrac{y}{-2}=\\dfrac{z-2}{3}$, hay dạng tham số $x=1+2t$, $y=-2t$, $z=2+3t$. Thử $t=1$ cho ra $B$: cách kiểm tra này rất nên làm trước khi nộp bài.</p></div>
<h3>4. Góc trong không gian: đưa về góc giữa hai vectơ</h3>
<p>Với hai vectơ khác không, góc $\\varphi$ giữa chúng thỏa mãn $$\\cos\\varphi=\\dfrac{\\vec u\\cdot\\vec v}{|\\vec u|\\,|\\vec v|}.$$ Đây là nhịp cầu: mọi bài góc trong không gian cuối cùng đều đưa về công thức này, chỉ khác là chọn vectơ nào và có lấy trị tuyệt đối hay không.</p>
<ul>
<li><strong>Hai đường thẳng:</strong> lấy góc nhỏ giữa hai vectơ chỉ phương, $\\cos\\varphi=\\dfrac{|\\vec u\\cdot\\vec v|}{|\\vec u|\\,|\\vec v|}$. Dấu trừ bị "dẹp" đi vì góc giữa hai đường luôn chọn góc không quá $90^\\circ$.</li>
<li><strong>Đường thẳng và mặt phẳng:</strong> nếu $\\vec u$ là vectơ chỉ phương và $\\vec n$ là pháp tuyến, thì $\\sin\\varphi=\\dfrac{|\\vec u\\cdot\\vec n|}{|\\vec u|\\,|\\vec n|}$. Chú ý là $\\sin$, không phải $\\cos$ — vì $\\varphi$ là góc giữa đường và mặt phẳng, còn $\\vec n$ lại vuông góc với mặt phẳng.</li>
<li><strong>Hai mặt phẳng:</strong> lấy góc giữa hai pháp tuyến, $\\cos\\varphi=\\dfrac{|\\vec n_1\\cdot\\vec n_2|}{|\\vec n_1|\\,|\\vec n_2|}$.</li>
</ul>
<div class="callout example"><p><strong>Ví dụ 3.</strong> Mặt phẳng $\\Pi: x+y-1=0$ có pháp tuyến $\\vec n=(1;1;0)$; đường thẳng $d$ có vectơ chỉ phương $\\vec u=(1;0;1)$. Gọi $\\varphi$ là góc giữa $d$ và $\\Pi$, ta có $\\sin\\varphi=\\dfrac{|1\\cdot1+0\\cdot1+1\\cdot0|}{\\sqrt2\\cdot\\sqrt2}=\\dfrac12$, nên $\\varphi=30^\\circ$.</p></div>
<h3>5. Mặt cầu: một tâm và một bán kính</h3>
<p>Mặt cầu tâm $I(a;b;c)$, bán kính $R$ là tập hợp các điểm $M(x;y;z)$ sao cho $IM=R$. Bình phương hai vế dùng công thức khoảng cách, ta được $$(x-a)^2+(y-b)^2+(z-c)^2=R^2.$$ Khai triển ra dạng tổng quát $x^2+y^2+z^2+Dx+Ey+Fz+G=0$ thì tâm là $I\\left(-\\dfrac D2;-\\dfrac E2;-\\dfrac F2\\right)$ và $R^2=\\dfrac{D^2+E^2+F^2}{4}-G$. Điều kiện để đây thực sự là mặt cầu là $R^2>0$; nếu $R^2=0$ chỉ còn một điểm, nếu $R^2<0$ không có điểm nào cả.</p>
<div class="callout example"><p><strong>Ví dụ 4.</strong> Xác định tâm và bán kính mặt cầu $x^2+y^2+z^2-2x+4y-4=0$.</p><p>So sánh ta có $D=-2$, $E=4$, $F=0$, $G=-4$. Tâm $I(1;-2;0)$ và $R^2=\\dfrac{4+16+0}{4}+4=9$, nên $R=3$. Điểm $M(1;1;0)$ cách tâm đúng $IM=|1-(-2)|=3$, nên nằm ngay trên mặt cầu. Nếu bạn tính ra $IM=1$ thì đã nhầm dấu của tung độ tâm; đây là lỗi rất hay gặp.</p></div>
<h3>6. Mở rộng nâng cao</h3>
<p>Tích vectơ $\\vec u\\times\\vec v=(u_2v_3-u_3v_2;\\,u_3v_1-u_1v_3;\\,u_1v_2-u_2v_1)$ cho một vectơ vuông góc với cả $\\vec u$ và $\\vec v$. Đây là công cụ cực kỳ tiện để tìm pháp tuyến của mặt phẳng chứa hai vectơ đã biết, hoặc chỉ phương của giao tuyến hai mặt phẳng. Khoảng cách từ điểm $M_0$ đến đường thẳng qua $M_1$ với chỉ phương $\\vec u$ là $d=\\dfrac{|\\overrightarrow{M_1M_0}\\times\\vec u|}{|\\vec u|}$. Với mặt cầu, mặt phẳng tiếp xúc tại điểm $T$ có pháp tuyến $\\overrightarrow{IT}$, nên phương trình là $\\overrightarrow{IT}\\cdot\\overrightarrow{TM}=0$. Những công thức này nằm ngoài phần bắt buộc tối thiểu nhưng thường xuất hiện trong bài nâng cao.</p>
<h3>7. Lỗi hay gặp</h3>
<ul>
<li>Viết $\\dfrac{x-x_0}{a}=\\dfrac{y-y_0}{b}=\\dfrac{z-z_0}{c}$ rồi quên mất trường hợp $a=0$; hãy đổi sang dạng tham số khi thấy mẫu số bằng $0$.</li>
<li>Nhầm giữa pháp tuyến $\\vec n$ và chỉ phương $\\vec u$: pháp tuyến vuông góc mặt phẳng, chỉ phương song song đường thẳng. Đọc to tên của chúng trước khi áp công thức góc.</li>
<li>Dùng $\\cos$ cho góc giữa đường và mặt phẳng. Nhớ mẹo: vì $\\vec n$ vuông góc mặt phẳng nên góc với $\\vec n$ là phần bù, vì vậy công thức dùng $\\sin$.</li>
<li>Quên điều kiện $R^2>0$ khi nhận dạng mặt cầu từ phương trình tổng quát.</li>
<li>Tính khoảng cách điểm–mặt phẳng rồi bỏ dấu giá trị tuyệt đối, hoặc chia cho $\\sqrt{A^2+B^2+C^2}$ khi $A,B,C$ chưa được rút gọn.</li>
</ul>
<p><strong>Tóm lại:</strong> tọa độ hóa giúp hình học trở thành đại số. Bạn chỉ cần nhớ ba nhân vật — điểm có tọa độ, vectơ pháp tuyến cho mặt phẳng, vectơ chỉ phương cho đường thẳng — rồi để tích vô hướng lo phần góc. Khi bối rối, hãy vẽ lại cái cổng và cây sào ở đầu bài; hình ảnh đó thường kéo bạn về đúng công thức.</p>`,
    source: KNTT_SOURCE, source_url: SGK2_URL, order_index: 9,
  },
  {
    slug: "ly-vat-li-nhiet",
    title: "Lý 12: Vật lý nhiệt — cấu trúc chất, nội năng và chuyển thể (Chương I)",
    subject: "ly",
    topic: "Vật lý nhiệt",
    summary: "Đi từ mô hình động học phân tử đến nội năng, định luật I nhiệt động lực học và các công thức nhiệt lượng. Có đường cong chuyển thể, ví dụ đời thường và phần nâng cao cho bạn khá.",
    body: `<h3>Mở đầu: Chuyện gì đang xảy ra trong ấm nước?</h3>
<p>Sáng sôi mì, bạn bật bếp. Nước lặng lẽ nóng lên. Rồi nổi những bọt nhỏ. Sau đó sôi sùng sục. Bạn có thắc mắc: nước đã nóng thêm, vì sao lúc sôi nhiệt độ lại đứng yên? Chương I Vật lí 12 KNTT sẽ trả lời câu hỏi đó. Ta bắt đầu từ những hạt mà mắt thường không thấy được.</p>

<h3>1. Mô hình động học phân tử: chất làm bằng gì?</h3>
<p>Mọi chất đều làm bằng hạt: nguyên tử hoặc phân tử. Các hạt này luôn chuyển động. Nước trong ly, bàn trong phòng, không khí bạn thở — chỗ nào cũng có hạt chuyển động.</p>
<p>Vật lí dùng một mô hình đơn giản, gọi là <strong>mô hình động học phân tử</strong>. Mô hình nói ba điều:</p>
<ul>
<li>Chất được cấu tạo từ hạt rất nhỏ.</li>
<li>Các hạt luôn chuyển động ngẫu nhiên.</li>
<li>Giữa các hạt có khoảng cách và có lực tương tác.</li>
</ul>
<p>Hãy tưởng tượng sân trường giờ ra chơi. Bạn và các bạn chạy nháo nhác. Khi đông người, khó chạy hơn. Khi vắng, chạy tự do hơn. Các hạt cũng vậy. Nóng lên là các hạt chạy nhanh hơn. Chuyển động của hạt gọi là chuyển động nhiệt.</p>

<h3>2. Rắn, lỏng, khí — ba dạng của chất</h3>
<p>Cùng là nước, nhưng đá, nước lỏng và hơi nước rất khác nhau. Lí do nằm ở khoảng cách và sức liên kết giữa các hạt.</p>
<ul>
<li><strong>Chất rắn:</strong> hạt nằm gần nhau, chỉ dao động quanh một vị trí cố định. Rắn giữ hình dạng và thể tích. Như các bạn ngồi yên đúng chỗ trong lớp.</li>
<li><strong>Chất lỏng:</strong> hạt vẫn gần nhau nhưng trượt qua nhau được. Lỏng giữ thể tích nhưng không giữ hình dạng. Nước đổ vào cốc nào thành hình cốc đó. Như đoàn học sinh đi lại trong hành lang, vẫn sát nhau nhưng dịch chuyển được.</li>
<li><strong>Chất khí:</strong> hạt xa nhau, bay tự do và va chạm nhau. Khí không giữ hình dạng, cũng không giữ thể tích. Khí luôn chiếm toàn bộ bình chứa. Như mấy bạn chạy thả bộ trong sân rộng.</li>
</ul>
<p>Nhiệt độ càng cao, hạt càng chạy nhanh. Nếu hạt đủ nhanh, nó thoát được chỗ đứng hoặc thoát khỏi mặt chất lỏng. Đó là chìa khóa để hiểu chuyển thể.</p>

<h3>3. Chuyển thể và đường cong đun nóng</h3>
<p>Chuyển thể là sự chuyển từ thể này sang thể khác. Có nóng chảy, đông đặc, hóa hơi, ngưng tụ, thăng hoa và ngưng tụ trực tiếp thành rắn. Chương này chủ yếu xem bốn dạng đầu.</p>
<p>Bây giờ nhìn đường cong nhiệt độ. Bạn đun một cục nước đá từ $-10^\\circ\\mathrm{C}$. Nhiệt độ tăng dần. Đến $0^\\circ\\mathrm{C}$, đá bắt đầu chảy. <strong>Nhiệt độ đứng yên</strong> dù bạn vẫn tiếp tục đun. Đá và nước cùng tồn tại. Khi đá chảy hết, nhiệt độ lại tăng. Đến $100^\\circ\\mathrm{C}$, nước sôi. Nhiệt độ lại đứng yên lần nữa cho đến khi nước hóa hơi hết.</p>
<p>Vì sao nhiệt độ đứng yên? Vì nhiệt lượng lúc đó dùng để phá vỡ liên kết giữa các hạt, chứ không dùng để tăng tốc độ hạt. Năng lượng vẫn vào, nhưng đi vào cấu trúc, nên kim nhiệt kế không nhích.</p>
<div class="callout example"><p><strong>Ví dụ 1: Đá trong ly nước</strong>Bỏ vài viên đá vào ly nước mát. Ly nước lạnh dần. Đá tan dần. Trong lúc đá còn tan, hỗn hợp đá và nước thường ở khoảng $0^\\circ\\mathrm{C}$. Bạn đưa tay vào thấy lạnh, nhưng nhiệt độ không đổi vội. Đó chính là đoạn nằm ngang của đường cong chuyển thể.</p></div>

<h3>4. Nhiệt độ, thang nhiệt độ và nhiệt kế</h3>
<p>Nhiệt độ đo mức nóng hay lạnh. Nhưng cảm giác bằng tay không đáng tin. Hãy dùng nhiệt kế. Nhiệt kế thủy ngân dựa vào thủy ngân dãn ra khi nóng, co lại khi lạnh. Cột thủy ngân càng cao, nhiệt độ càng lớn.</p>
<p>Có hai thang thường dùng. Thang Celsius lấy $0^\\circ\\mathrm{C}$ là nước đông và $100^\\circ\\mathrm{C}$ là nước sôi ở áp suất chuẩn. Thang Kelvin bắt đầu từ zero tuyệt đối. Quan hệ rất đơn giản:</p>
$$T = t + 273$$
<p>Ở đây $t$ là nhiệt độ Celsius (độ C), còn $T$ là nhiệt độ Kelvin (K). Ví dụ $t = 25^\\circ\\mathrm{C}$ thì $T = 298\\,\\mathrm{K}$. Ở mức phổ thông ta cộng 273; nếu đề yêu cầu chính xác hơn mới dùng 273,15.</p>
<div class="callout example"><p><strong>Ví dụ 2: Đổi thang nhiệt độ</strong>Nước trong bình ở $37^\\circ\\mathrm{C}$. Đổi sang Kelvin: $T = 37 + 273 = 310\\,\\mathrm{K}$. Ngược lại, nếu $T = 200\\,\\mathrm{K}$ thì $t = 200 - 273 = -73^\\circ\\mathrm{C}$.</p></div>

<h3>5. Nội năng và định luật I nhiệt động lực học</h3>
<p>Mỗi vật có một dạng năng lượng bên trong, gọi là <strong>nội năng</strong> $U$. Đó là tổng động năng của chuyển động nhiệt và thế năng tương tác giữa các hạt. Nóng hơn thì hạt chạy nhanh hơn, nên nội năng lớn hơn. Cọ xát hai bàn tay cũng làm nội năng tăng — không cần bếp vẫn ấm.</p>
<p>Định luật I nhiệt động lực học nói: nội năng thay đổi được bằng hai cách — truyền nhiệt và sinh công. Cùng một ý, nhưng có hai cách viết. Bạn phải nhìn rõ cách kí hiệu của đề bài.</p>
<p><strong>Cách 1 — $A$ là công do hệ thực hiện lên ngoại vật</strong> (hệ sinh công, như khí đẩy pít-tông ra):</p>
$$Q = \\Delta U + A$$
<p>Nhiệt lượng nhận vào dùng để tăng nội năng và để sinh công. Hệ sinh công thì $A > 0$.</p>
<p><strong>Cách 2 — $A'$ là công do ngoại vật thực hiện lên hệ</strong> (hệ nhận công, như ta ép pít-tông vào):</p>
$$\\Delta U = Q + A'$$
<p>Hai công thức cùng nói một chuyện, chỉ khác chiều chọn của công. Vì $A' = -A$, dạng này biến ra dạng kia ngay. Mẹo nhỏ: đọc kỹ chữ “do hệ sinh ra” hay “tác dụng lên hệ” rồi chọn dạng cho đúng.</p>
<div class="callout example"><p><strong>Ví dụ 3: Bơm xe đạp</strong>Bạn bơm lốp xe. Tay ép pít-tông, tức là ngoại vật sinh công lên khí trong bơm. Dùng cách 2: $A' > 0$ nên $U$ tăng. Vòi bơm thấy ấm lên dù bạn không đun. Ngược lại, khí trong máy đẩy pít-tông ra là cách 1, với $A > 0$.</p></div>

<h3>6. Tính nhiệt lượng: ba công thức cần nhớ</h3>
<p><strong>a) Nâng nhiệt độ — nhiệt dung riêng.</strong> Đun nước từ $20^\\circ\\mathrm{C}$ lên $80^\\circ\\mathrm{C}$ cần nhiệt lượng:</p>
$$Q = mc\\Delta t$$
<p>$m$ là khối lượng (kg), $c$ là nhiệt dung riêng (J/(kg·K)), $\\Delta t = t_2 - t_1$ là độ tăng nhiệt độ. Nước có $c$ lớn nên đun lâu hơn đun dầu cùng khối lượng. Đó là lí do nước làm chất làm mát trong két xe.</p>
<p><strong>b) Cân bằng nhiệt.</strong> Cho vật nóng vào nước lạnh. Nhiệt lượng vật nóng tỏa ra bằng nhiệt lượng phần lạnh nhận vào, nếu không thất thoát ra ngoài:</p>
$$m_1c_1(t_1-t)=m_2c_2(t-t_2)$$
<p>$t$ là nhiệt độ cuối. Vật 1 nóng hơn ($t_1 > t$), vật 2 lạnh hơn ($t_2 < t$). Cứ như chuyện chia đồ: cái đang dư cho cái đang thiếu, cho đến khi bằng nhau.</p>
<p><strong>c) Nóng chảy và hóa hơi.</strong> Khi đã tới nhiệt độ chuyển thể, nhiệt độ đứng yên. Lúc đó dùng:</p>
$$Q=m\\lambda$$
<p>cho nóng chảy hoặc đông đặc, với $\\lambda$ là nhiệt nóng chảy riêng. Rồi:</p>
$$Q=mL$$
<p>cho hóa hơi hoặc ngưng tụ, với $L$ là nhiệt hóa hơi riêng. $L$ của nước rất lớn. Vì thế hơi nước bỏng nặng hơn nước sôi cùng nhiệt độ: khi ngưng tụ, hơi nhả ra nhiều nhiệt.</p>
<p><strong>Hóa hơi và sôi khác nhau thế nào?</strong> Hóa hơi xảy ra ở <em>mọi nhiệt độ</em>, chỉ trên mặt chất lỏng, và chậm. Quần ướt phơi khô dù trời không nóng là hóa hơi. Sôi xảy ra ở <em>một nhiệt độ nhất định</em> (nước sôi ở $100^\\circ\\mathrm{C}$ khi áp suất chuẩn), trên cả mặt và trong lòng chất lỏng, và dữ dội. Bọt khí nổi từ đáy nồi là dấu hiệu nhận biết sôi.</p>
<div class="callout example"><p><strong>Ví dụ 4: Tính nhiệt độ cuối</strong>Thả $0{,}2\\,\\mathrm{kg}$ nước nóng $80^\\circ\\mathrm{C}$ vào $0{,}3\\,\\mathrm{kg}$ nước lạnh $20^\\circ\\mathrm{C}$. Bỏ qua thất thoát, cùng chất nên $c$ triệt tiêu:</p>
$$0{,}2(80-t)=0{,}3(t-20)$$
<p>Giải ra $16 - 0{,}2t = 0{,}3t - 6$, suy ra $0{,}5t = 22$ và $t = 44^\\circ\\mathrm{C}$. Nhiệt độ cuối nằm giữa hai nhiệt độ ban đầu, nghe rất hợp lí.</p></div>

<h3>Mở rộng nâng cao</h3>
<p><strong>Nhiệt dung mol $C=Mc$.</strong> Với khối lượng mol $M$, nhiệt dung mol là nhiệt lượng cần để nâng nhiệt độ của <em>một mol</em> chất thêm $1\\,\\mathrm{K}$. Công thức $C=Mc$ ăn khớp với $Q=mc\\Delta t$: thay khối lượng bằng số mol $\\nu$ thì $Q=\\nu C\\Delta T$. Đây là nhịp cầu sang các bài về khí.</p>
<p><strong>Entropy trong quá trình đẳng nhiệt thuận nghịch.</strong> Khi hệ nhận nhiệt $Q$ ở nhiệt độ tuyệt đối $T$ giữ nguyên, độ thay đổi entropy là:</p>
$$\\Delta S=Q/T$$
<p>Đẳng nhiệt nghĩa là $T$ không đổi; thuận nghịch nghĩa là đi ngược lại mà không để lại dấu vết. Nóng chảy đúng tại nhiệt độ nóng chảy là ví dụ gần đúng. Nhớ dùng $T$ tính bằng Kelvin, không dùng $t$. Đơn vị của $\\Delta S$ là J/K.</p>
<p><strong>Nhiệt lượng kế có kèm chuyển thể.</strong> Cộng từng đoạn một: đun vật đến nhiệt độ chuyển thể ($mc\\Delta t$), cho nó chuyển thể ($m\\lambda$ hoặc $mL$), rồi đun tiếp chất mới ($mc'\\Delta t'$). Đun đá $-10^\\circ\\mathrm{C}$ thành hơi nước $110^\\circ\\mathrm{C}$ cần cộng đủ năm đoạn. Đừng quên đoạn đứng yên — chỗ này dễ mất điểm nhất.</p>
<p><strong>Nhịp cầu sang chương khác.</strong> Sang <em>Khí lý tưởng</em>, bạn gặp lại nhiệt độ: $T$ không chỉ là số trên nhiệt kế, mà đo động năng trung bình của hạt. Nóng hơn nghĩa là hạt chạy nhanh hơn. Sang <em>Hạt nhân</em>, bạn dùng đơn vị năng lượng như $\\mathrm{eV}$ và $\\mathrm{MeV}$, với $1\\,\\mathrm{MeV} = 1{,}6\\times 10^{-13}\\,\\mathrm{J}$. Cùng là năng lượng, chỉ khác cỡ đo: bếp đun dùng joule, hạt nhân dùng MeV.</p>

<h3>Lỗi hay gặp</h3>
<ul>
<li><strong>Quên đổi Celsius sang Kelvin.</strong> Nhiều công thức bắt buộc dùng $T = t + 273$. Đừng thế $25$ vào chỗ cần $298$.</li>
<li><strong>Nhầm dấu của công.</strong> $A$ là công hệ sinh ra, $A'$ là công tác dụng lên hệ. Đọc kỹ đề rồi mới chọn $Q = \\Delta U + A$ hay $\\Delta U = Q + A'$.</li>
<li><strong>Dùng $Q = mc\\Delta t$ lúc đang chuyển thể.</strong> Đá đang chảy hay nước đang sôi thì $\\Delta t = 0$ nhưng vẫn cần nhiệt. Lúc đó dùng $Q = m\\lambda$ hoặc $Q = mL$.</li>
<li><strong>Nhầm $m\\lambda$ và $mL$.</strong> $\\lambda$ cho nóng chảy, $L$ cho hóa hơi. Hóa hơi cần nhiều nhiệt hơn nóng chảy rất nhiều.</li>
<li><strong>Nghĩ hóa hơi chỉ xảy ra khi sôi.</strong> Không đúng. Quần khô dần là hóa hơi ở nhiệt độ thường. Sôi là hóa hơi mạnh tại nhiệt độ sôi.</li>
<li><strong>Nhầm $\\Delta t$ với nhiệt độ cuối.</strong> $\\Delta t = t_{\\text{cuối}} - t_{\\text{đầu}}$. Ghi nhầm là bài lệch ngay.</li>
</ul>
<p><strong>Tóm lại:</strong> Chất làm bằng hạt luôn chuyển động. Rắn, lỏng, khí khác nhau vì khoảng cách và liên kết giữa hạt. Nhiệt độ $T = t + 273$ đo mức nóng; nội năng $U$ là năng lượng bên trong; định luật I cho $Q = \\Delta U + A$ khi hệ sinh công và $\\Delta U = Q + A'$ khi hệ nhận công. Đun nóng dùng $Q = mc\\Delta t$, cân bằng nhiệt dùng $m_1c_1(t_1-t)=m_2c_2(t-t_2)$, chuyển thể dùng $Q = m\\lambda$ và $Q = mL$. Nhớ thêm: hóa hơi ở mọi nhiệt độ, còn sôi chỉ ở nhiệt độ sôi.</p>`,
    source: KNTT_SOURCE, source_url: SGK_LY_URL, order_index: 1,
  },
  {
    slug: "ly-khi-ly-tuong",
    title: "Lý 12: Khí lý tưởng — mô hình phân tử và các định luật (Chương II)",
    subject: "ly",
    topic: "Khí lý tưởng",
    summary: "Khí lý tưởng là “đám đông” các hạt chuyển động ngẫu nhiên: xi lanh kể chuyện Boyle, bóng bay kể chuyện Charles, rồi mọi thứ gặp nhau trong phương trình trạng thái và động năng phân tử.",
    body: `<h3>Mở đầu: Khí lý tưởng là “đám đông trong phòng”</h3>
<p>Hãy tưởng tượng một “đám đông trong phòng”. Ai cũng đi lung tung, va vào tường, va vào nhau. Mỗi va chạm vào tường là một cái “xô” nhỏ. Tổng các cái xô đó ta gọi là áp suất. Phân tử khí cũng vậy. Chúng không đứng yên. Chúng chuyển động hỗn loạn và liên tục va chạm.</p>
<p>Khí lý tưởng không có trong đời thường một cách hoàn hảo. Nhưng nó là mô hình rất hữu ích. Nó giúp ta hiểu bóng bay, xi lanh, bình nén, hay không khí trong phòng học. Chương II của SGK Vật lí 12 KNTT đi từ mô hình động học phân tử đến các định luật khí. Ta sẽ đi theo nhịp đó: đơn giản, chậm, và có ví dụ.</p>

<h3>1. Giả thiết của khí lý tưởng</h3>
<p>Để dễ tính, SGK dùng một “bóng bay” rất lí tưởng. Các phân tử:</p>
<ul>
  <li>chuyển động ngẫu nhiên, mọi hướng như nhau;</li>
  <li>có kích thước rất nhỏ so với khoảng cách giữa chúng;</li>
  <li>không hút hay đẩy nhau, trừ lúc va chạm;</li>
  <li>va chạm đàn hồi, nên động năng không bị mất đi;</li>
  <li>thời gian va chạm rất ngắn so với thời gian đi giữa hai va chạm.</li>
</ul>
<p>Nói ngắn gọn: khí lý tưởng là đám đông các hạt nhỏ, chỉ “chạm” rồi “chạy”.</p>

<div class="callout example"><strong>Ví dụ 1 — Đám đông trong phòng:</strong> Nếu thêm người vào cùng một phòng, số va vào tường tăng. Nếu họ chạy nhanh hơn, lực va cũng tăng. Khí cũng thế: nhiều phân tử hơn hoặc nóng hơn thì áp suất thường lớn hơn, nếu thể tích không đổi.</div>

<h3>2. Định luật Boyle: khi nhiệt độ đứng yên</h3>
<p>Lấy một xi lanh có piston. Giữ nhiệt độ không đổi. Đẩy piston từ từ. Thể tích giảm, các phân tử dồn lại. Chúng va vào thành xi lanh thường xuyên hơn. Áp suất tăng. Đó là “cảm giác” của định luật Boyle.</p>
<p>Ở nhiệt độ không đổi, áp suất nhân thể tích là một hằng số:</p>
$$pV = \\mathrm{const} \\quad (T = \\mathrm{const}).$$
<p>Hay giữa hai trạng thái: $p_1V_1 = p_2V_2$. Nếu thể tích giảm một nửa, áp suất tăng gấp đôi.</p>

<div class="callout example"><strong>Ví dụ 2 — Xi lanh bơm xe đạp:</strong> Bịt đầu ra rồi ấn piston. Khí trong xi lanh bị ép, thể tích nhỏ lại. Tay thấy nặng dần vì áp suất tăng. Nếu làm chậm để khí không nóng lên nhiều, ta dùng được $p_1V_1 = p_2V_2$.</div>

<h3>3. Định luật Charles: khi áp suất đứng yên</h3>
<p>Bây giờ nhìn một bóng bay mỏng, áp suất trong và ngoài gần bằng nhau. Hơ nhẹ bóng bay bằng tay ấm. Phân tử bên trong chạy nhanh hơn. Chúng đẩy màng bóng ra. Bóng phình to. Đó là định luật Charles.</p>
<p>Ở áp suất không đổi, thể tích tỉ lệ thuận với nhiệt độ tuyệt đối:</p>
$$\\frac{V}{T} = \\mathrm{const} \\quad (p = \\mathrm{const}),$$
<p>suy ra $\\frac{V_1}{T_1} = \\frac{V_2}{T_2}$.</p>
<p>Nhiệt độ tuyệt đối dùng thang Kelvin. Nhiệt độ Celsius $t$ và nhiệt độ Kelvin $T$ liên hệ bằng:</p>
$$T = t + 273.$$
<p>Độ không tuyệt đối là $0\\,\\mathrm{K}$, tức khoảng $-273\\,^\\circ\\mathrm{C}$. Ở mức đó, mô hình nói động năng phân tử tiến về 0. Thực tế khí đã hóa lỏng hoặc hóa rắn trước khi tới đó.</p>

<div class="callout example"><strong>Ví dụ 3 — Bóng bay và lò sưởi:</strong> Một bóng bay để gần lò sưởi sẽ phình to hơn. Nếu đem ra ngoài trời lạnh, bóng xẹo lại. Áp suất gần như không đổi, nên ta dùng $\\frac{V_1}{T_1} = \\frac{V_2}{T_2}$. Nhớ đổi $^\\circ C$ sang $K$ trước khi tính.</div>

<h3>4. Phương trình trạng thái của khí lý tưởng</h3>
<p>Boyle giữ $T$. Charles giữ $p$. Ghép chúng lại, ta được phương trình cho mọi trạng thái cân bằng:</p>
$$pV = nRT = \\frac{m}{M}RT = Nk_B T.$$
<p>Ở đây $n$ là số mol, $m$ là khối lượng khí, $M$ là khối lượng mol, $N$ là số phân tử. Còn:</p>
$$R = 8,31\\ \\mathrm{J/(mol\\cdot K)}, \\qquad k_B = 1,38\\times 10^{-23}\\ \\mathrm{J/K}.$$
<p>$R$ là hằng số khí, còn $k_B$ là hằng số Boltzmann. Công thức này như “cầu nối”. Nó nối áp suất $p$, thể tích $V$, nhiệt độ $T$ và số hạt trong cùng một câu.</p>

<h3>5. Áp suất theo mô hình động học phân tử</h3>
<p>Trở lại “đám đông trong phòng”. Áp suất không phải do một người đẩy tường. Nó là trung bình của rất nhiều cú va. Với khí lý tưởng, ta có:</p>
$$p = \\frac13 n_0 m \\overline{v^2}.$$
<p>Ở đây $n_0 = \\frac{N}{V}$ là <strong>mật độ số phân tử</strong>, tức số phân tử trong một đơn vị thể tích. Chữ $n_0$ khác với $n$ là số mol. Còn $m$ là khối lượng một phân tử, $\\overline{v^2}$ là trung bình bình phương vận tốc.</p>
<p>Công thức nói điều rất hợp lí. Thêm phân tử thì $n_0$ tăng. Phân tử nặng hơn hoặc chạy nhanh hơn thì động lượng va chạm lớn hơn. Áp suất vì thế tăng.</p>

<h3>6. Động năng phân tử và nhiệt độ</h3>
<p>Nhiệt độ không đo trực tiếp từng phân tử. Nhiệt độ nói về mức chuyển động trung bình. Với khí lý tưởng:</p>
$$\\overline{E_k} = \\frac32 k_B T.$$
<p>Nóng hơn nghĩa là $T$ lớn hơn. Khi đó $\\overline{E_k}$ lớn hơn. Phân tử chạy nhanh hơn. Tốc độ căn trung bình bình phương là:</p>
$$v_{rms} = \\sqrt{\\frac{3k_BT}{m}} = \\sqrt{\\frac{3RT}{M}}.$$
<p>Công thức này giải thích vì sao khí nhẹ như hidro “bay” nhanh hơn oxi ở cùng nhiệt độ. Cùng $T$, khối lượng phân tử $m$ nhỏ hơn thì $v_{rms}$ lớn hơn.</p>

<h3>Mở rộng nâng cao</h3>
<p>Phần này đi xa hơn bài trong SGK, nhưng vẫn dựa trên các ý đã học.</p>
<ul>
  <li><strong>Nhiệt động học I cho khí lý tưởng:</strong> $Q = \\Delta U + A$, trong đó $Q$ là nhiệt nhận vào, $A$ là công do khí thực hiện. Với khí lý tưởng, $\\Delta U = \\frac{3}{2}nR\\Delta T$ nếu bỏ qua dao động phân tử.</li>
  <li><strong>Nhiệt dung:</strong> $C_p - C_v = R$. Giải thích ngắn gọn: ở áp suất không đổi, khí vừa nóng lên vừa giãn ra, nên cần thêm nhiệt để làm công.</li>
  <li><strong>Quá trình đẳng nhiệt:</strong> khi $T$ không đổi, công khí thực hiện là $A = nRT\\ln(V_2/V_1)$.</li>
  <li><strong>Quá trình đoạn nhiệt:</strong> khi không trao đổi nhiệt, $pV^\\gamma = const$, với $\\gamma = \\frac{C_p}{C_v}$.</li>
</ul>
<p><strong>Công thức liên hệ:</strong> Ý “nhiệt độ là thước đo động năng trung bình” nối Chương II này với phần <em>Vật lý nhiệt</em> (thang nhiệt, cân bằng nhiệt, định luật I nhiệt động học). Khi tính năng lượng hạt trong <em>Vật lý hạt nhân</em>, nhớ quy đổi $1\\,\\mathrm{eV} = 1,602\\times 10^{-19}\\,\\mathrm{J}$ để dùng chung với $R$, $k_B$ và các công thức ở trên.</p>

<h3>Lỗi hay gặp</h3>
<ul>
  <li>Dùng Celsius thay cho Kelvin trong $\\frac{V}{T}$ hoặc $\\frac{pV}{T}$. Phải đổi $T = t + 273$ trước.</li>
  <li>Nhầm $n$ và $n_0$: $n$ là số mol, còn $n_0$ là mật độ số phân tử. Công thức áp suất dùng $n_0$.</li>
  <li>Viết $\\overline{v}$ thay vì $\\overline{v^2}$. Áp suất liên quan đến bình phương vận tốc, không phải vận tốc trung bình đơn thuần.</li>
  <li>Áp dụng $pV = \\mathrm{const}$ khi nhiệt độ đổi, hoặc áp dụng $\\frac{V}{T} = \\mathrm{const}$ khi áp suất đổi. Mỗi định luật có một điều kiện riêng.</li>
  <li>Quên rằng khí lý tưởng là mô hình. Khí thật chỉ gần đúng khi áp suất không quá lớn và nhiệt độ không quá thấp.</li>
</ul>

<p><strong>Tóm lại:</strong> Khí lý tưởng là “đám đông” phân tử va chạm đàn hồi. Ở $T$ không đổi, $pV = \\mathrm{const}$. Ở $p$ không đổi, $\\frac{V}{T} = \\mathrm{const}$. Ghép lại ta có $pV = nRT = \\frac{m}{M}RT = Nk_B T$. Áp suất là $p = \\frac13 n_0 m \\overline{v^2}$, và nhiệt độ đo động năng trung bình $\\overline{E_k} = \\frac32 k_B T$. Nhớ xi lanh, bóng bay và đám đông trong phòng: ba hình ảnh đó kể gần như toàn bộ chương này.</p>`,
    source: KNTT_SOURCE, source_url: SGK_LY_URL, order_index: 2,
  },
  {
    slug: "ly-tu-truong",
    title: "Lý 12: Từ trường — cảm ứng từ, từ thông và sóng điện từ (Chương III)",
    subject: "ly",
    topic: "Từ trường",
    summary: "Ôn tập Chương III Vật lí 12 KNTT (Bài 14–19): từ trường và cảm ứng từ, lực từ lên dây dẫn và hạt mang điện, từ thông, định luật Faraday và Lenz, máy phát điện, máy biến áp, bếp từ, điện từ trường và sóng điện từ. Có ví dụ, phần nâng cao và lỗi hay gặp.",
    body: `<h3>Mở đầu: từ trường là một “cổng từ” vô hình</h3>
<p>Đặt kim nam châm nhỏ gần nam châm hoặc gần dây có dòng điện, kim lập tức quay. Kim như một chiếc kim dò gió, chỉ khác là “gió” ở đây là từ trường. Độ mạnh của “gió” đó được đo bằng cảm ứng từ $\\vec B$, đơn vị là tesla (T). Hướng của $\\vec B$ chính là hướng cực Bắc của kim nam châm nhỏ đặt tại điểm đó.</p>
<p>Hãy giữ ba hình ảnh: kim nam châm để cảm nhận hướng, quy tắc nắm tay phải để tìm đường sức từ, và “cổng từ” để đếm số đường sức lọt qua một vòng dây. Ba hình ảnh ấy kéo theo hầu hết công thức của Chương III.</p>

<h3>1. Từ trường và đường sức từ</h3>
<p>Từ trường là môi trường đặc biệt truyền tác dụng từ. Đường sức từ là đường mà tiếp tuyến tại mỗi điểm trùng với $\\vec B$. Các đường này không cắt nhau. Chỗ đường sức dày thì từ trường mạnh, chỗ thưa thì từ trường yếu. Bên ngoài nam châm, đường sức đi từ cực Bắc đến cực Nam; bên trong đi từ Nam đến Bắc, tạo thành đường khép kín.</p>
<p>Với dây thẳng dài có dòng điện, đường sức là những vòng tròn đồng tâm quanh dây. Dùng <strong>quy tắc nắm tay phải</strong>: nắm bàn tay phải, ngón cái chỉ chiều dòng điện, bốn ngón còn lại chỉ chiều đường sức từ. Với ống dây có dòng, bốn ngón cuộn theo chiều dòng, ngón cái chỉ đầu cực Bắc và cũng là chiều $\\vec B$ trong lòng ống.</p>

<div class="callout example"><p><strong>Ví dụ 1:</strong> Dòng điện chạy từ dưới lên trong dây thẳng đứng. Nhìn từ trên xuống, đường sức từ quanh dây theo chiều ngược kim đồng hồ. Đặt kim nam châm nhỏ gần dây, kim quay theo chiều đó. Tăng cường độ dòng điện, kim quay dứt khoát hơn vì $\\vec B$ lớn hơn.</p></div>

<h3>2. Lực từ lên dây dẫn mang dòng điện</h3>
<p>Dây dẫn có dòng điện đặt trong từ trường thì chịu lực. Độ lớn của lực là $F=BIl\\sin\\alpha$. Ở đây $l$ là chiều dài đoạn dây nằm trong từ trường, $\\alpha$ là góc giữa dây (chiều dòng điện) và $\\vec B$. Dây vuông góc $\\vec B$ thì lực lớn nhất $F=BIl$; dây song song $\\vec B$ thì lực bằng không.</p>
<p>Dạng vectơ là $\\vec F=I\\vec l\\times\\vec B$, với $\\vec l$ hướng theo chiều dòng điện. Chiều lực tìm bằng <strong>quy tắc bàn tay trái</strong>: đưa đường sức từ vào lòng bàn tay trái, bốn ngón chỉ chiều dòng điện, ngón cái xòe ra chỉ chiều lực. Tay phải dùng để tìm $\\vec B$ sinh ra từ dòng điện; tay trái dùng để tìm lực. Đừng đảo hai quy tắc này.</p>
<p>Tưởng tượng dây dẫn như “cánh cửa quay”. Gió $\\vec B$ thổi xiên vào cánh cửa thì cửa bị đẩy; chỉnh cửa thẳng gió thì không còn đẩy. Chính lực này làm động cơ điện quay.</p>

<div class="callout example"><p><strong>Ví dụ 2:</strong> Đoạn dây dài $0{,}20$ m mang dòng $3{,}0$ A đặt vuông góc với từ trường $0{,}50$ T. Ta có $F=BIl=0{,}50\\times3{,}0\\times0{,}20=0{,}30$ N. Nếu nghiêng dây còn $30^\\circ$ so với $\\vec B$, lực giảm còn $0{,}30\\times\\sin30^\\circ=0{,}15$ N. Chỉ đổi góc là đổi lực.</p></div>

<h3>3. Lực từ lên hạt mang điện chuyển động</h3>
<p>Dòng điện thực chất là nhiều hạt mang điện cùng chuyển động. Với hạt điện tích $q$ bay với vận tốc $\\vec v$, độ lớn lực là $F=qvB\\sin\\alpha$ (độ lớn không âm nên đọc là $|q|vB\\sin\\alpha$), dạng vectơ là $\\vec F=q\\vec v\\times\\vec B$. Ở đây $\\alpha$ là góc giữa $\\vec v$ và $\\vec B$.</p>
<p>Hạt bay song song $\\vec B$ thì không bị lệch. Hạt bay vuông góc $\\vec B$ thì bị bẻ cong thành đường tròn: lực luôn vuông góc vận tốc nên không sinh công, tốc độ giữ nguyên, chỉ hướng đổi. Với điện tích âm, chiều lực ngược lại vì công thức đã mang dấu của $q$.</p>

<h3>4. Từ thông và hiện tượng cảm ứng điện từ</h3>
<p>Hãy tưởng tượng từ trường là dòng gió, còn vòng dây là một “cổng từ”. Số đường sức lọt qua cổng chính là từ thông. Với mặt diện tích $S$:</p>
<p>$\\Phi=BS\\cos\\alpha$,</p>
<p>trong đó $\\alpha$ là góc giữa $\\vec B$ và <strong>pháp tuyến của mặt</strong>, tức đường vuông góc với mặt, không phải góc giữa $\\vec B$ và mặt phẳng. Cổng quay thẳng gió thì $\\alpha=0$ và $\\Phi=BS$ lớn nhất; cổng nghiêng $90^\\circ$ thì gió lướt qua mặt cổng và $\\Phi=0$. Đơn vị từ thông là weber (Wb). Nếu có $N$ vòng giống hệt nhau, ta xét từ thông liên kết $N\\Phi$.</p>
<p>Hiện tượng cảm ứng điện từ là sự xuất hiện dòng điện trong mạch kín khi từ thông qua mạch thay đổi. Điều kiện là <strong>$\\Phi$ phải đổi theo thời gian</strong>: đổi $B$, đổi $S$ hoặc đổi góc đều được. Từ trường mạnh nhưng không đổi thì không sinh dòng cảm ứng.</p>

<div class="callout example"><p><strong>Ví dụ 3:</strong> Vòng dây phẳng diện tích $0{,}010$ m² đặt vuông góc với từ trường $0{,}20$ T. Ban đầu $\\Phi_1=BS=2{,}0\\times10^{-3}$ Wb. Quay vòng đi $90^\\circ$ cho mặt song song $\\vec B$ thì $\\Phi_2=0$. Từ thông đã thay đổi nên mạch xuất hiện dòng cảm ứng.</p></div>

<h3>5. Định luật Faraday, định luật Lenz và ứng dụng</h3>
<p>Faraday phát biểu: suất điện động cảm ứng tỉ lệ với tốc độ biến thiên từ thông. Với cuộn $N$ vòng:</p>
<p>$\\mathcal{E}=-N\\frac{\\Delta\\Phi}{\\Delta t}$, và dạng vi phân là $\\mathcal{E}=-N\\frac{d\\Phi}{dt}$.</p>
<p>Dấu trừ chính là nội dung của <strong>định luật Lenz</strong>: dòng cảm ứng luôn chạy sao cho từ trường do nó sinh ra chống lại sự biến thiên của từ thông ban đầu. Nam châm tiến lại gần thì vòng sinh cực cùng tên để đẩy ra; nam châm lùi đi thì vòng đổi cực để giữ lại. Lenz không nói “chống từ trường”, mà nói chống sự thay đổi của nó. Đây là “sự lười đổi” của tự nhiên.</p>
<p>Ứng dụng chính:</p>
<ul>
<li><strong>Máy phát điện:</strong> quay cuộn dây trong từ trường làm $\\Phi$ biến thiên liên tục, sinh suất điện động xoay chiều. Cơ năng thành điện năng, ngược với động cơ điện.</li>
<li><strong>Máy biến áp:</strong> dòng xoay chiều ở cuộn sơ cấp tạo từ thông biến thiên trong lõi sắt; cuộn thứ cấp cảm ứng suất điện động. Với máy lý tưởng $\\frac{U_2}{U_1}=\\frac{N_2}{N_1}$. Máy không làm việc với dòng một chiều không đổi.</li>
<li><strong>Bếp từ:</strong> cuộn dây mang dòng xoay chiều tần số cao tạo từ trường biến thiên; đáy nồi dẫn từ sinh dòng xoáy, rồi tỏa nhiệt theo $I^2R$. Chính là cảm ứng biến từ thông thành nhiệt, không phải lửa đốt nồi.</li>
</ul>
<p><strong>Công thức liên hệ đến Điện xoay chiều (ôn tập):</strong> suất điện động của máy phát có dạng $e=E_0\\sin\\omega t$, với $E_0=BS\\omega N$ và $\\omega=2\\pi f$; giá trị hiệu dụng $E=E_0/\\sqrt{2}$. Vì thế bài Điện xoay chiều và Chương III nối nhau qua cùng một đại lượng: từ thông biến thiên theo thời gian.</p>

<h3>6. Điện từ trường và sóng điện từ</h3>
<p>Điện trường biến thiên sinh từ trường; từ trường biến thiên lại sinh điện trường. Hai trường tiếp sức nhau lan đi trong không gian: đó là điện từ trường. Maxwell dự đoán, Hertz chứng minh bằng thí nghiệm. Trong sóng, $\\vec E$ vuông góc $\\vec B$, cả hai vuông góc chiều truyền: sóng điện từ là sóng ngang và không cần môi trường vật chất.</p>
<p>Trong chân không, tốc độ của sóng là $c=\\lambda f$ và cũng là $c=\\frac{1}{\\sqrt{\\varepsilon_0\\mu_0}}\\approx3{,}0\\times10^8$ m/s. Dải phổ điện từ xếp theo tần số tăng dần: sóng vô tuyến, vi ba, hồng ngoại, ánh sáng nhìn thấy, tử ngoại, tia X, tia gamma. Tần số càng cao thì bước sóng càng ngắn và năng lượng càng lớn.</p>
<p><strong>Công thức liên hệ đến sóng điện từ và quang học:</strong> ánh sáng chỉ là một dải hẹp của phổ điện từ, nên $c=\\lambda f$ áp dụng trực tiếp cho cả sóng ánh sáng. Khi truyền vào môi trường chiết suất $n$, tốc độ thành $v=c/n$, tần số giữ nguyên, còn bước sóng đổi thành $\\lambda_0/n$. Đó là lý do màu của ánh sáng không đổi khi qua mặt phân cách, dù bước sóng có thay đổi.</p>

<h3>Mở rộng nâng cao</h3>
<p><em>Phần này vượt mức bắt buộc của SGK, dành cho bạn muốn hiểu sâu hơn.</em></p>
<p><strong>Dây dẫn thẳng dài vô hạn:</strong> ở cách dây một đoạn $r$, cảm ứng từ là $B=\\frac{\\mu_0I}{2\\pi r}$, với $\\mu_0=4\\pi\\times10^{-7}$ H/m. Công thức suy từ định luật Ampère và giải thích vì sao lùi xa dây thì kim nam châm lệch ít dần theo $1/r$.</p>
<p><strong>Ống dây solenoid dài:</strong> trong lòng ống có $B=\\mu_0nI$, với $n$ là số vòng trên một mét. Từ trường bên trong gần đều như giữa hai cực nam châm, bên ngoài rất yếu. Muốn tăng $B$, tăng dòng hoặc quấn dày hơn; lõi sắt làm từ trường tăng mạnh hơn nữa.</p>
<p><strong>Mật độ năng lượng từ trường:</strong> $u=\\frac{B^2}{2\\mu_0}$ (J/m³). Từ trường cũng chứa năng lượng như điện trường. Tăng dòng lên gấp đôi thì $B$ gấp đôi, còn $u$ tăng gấp bốn — một chi tiết dễ bẫy. Nhân $u$ với thể tích ta được năng lượng tích lũy trong cuộn cảm.</p>

<h3>Lỗi hay gặp</h3>
<ul>
<li>Nhầm góc $\\alpha$: trong $\\Phi=BS\\cos\\alpha$ lấy góc với pháp tuyến, còn trong $F=BIl\\sin\\alpha$ lấy góc giữa dây và $\\vec B$.</li>
<li>Dùng tay phải để tìm chiều lực. Lực lên dây dùng bàn tay trái; tay phải chỉ dùng khi tìm $\\vec B$ sinh ra từ dòng điện.</li>
<li>Quên dấu trừ trong $\\mathcal{E}=-N\\frac{\\Delta\\Phi}{\\Delta t}$. Dấu trừ nhắc chiều theo Lenz, không phải suất điện động “âm vô lý”.</li>
<li>Tưởng chỉ cần có từ trường là có dòng cảm ứng. Phải có sự thay đổi từ thông thì mới có suất điện động cảm ứng.</li>
<li>Áp dụng máy biến áp cho dòng một chiều không đổi. Không có $\\Delta\\Phi/\\Delta t$ thì cuộn thứ cấp không có suất điện động.</li>
<li>Quên điện tích âm: $\\vec F=q\\vec v\\times\\vec B$ đã mang dấu của $q$, nên electron cong ngược chiều proton.</li>
<li>Nhầm đơn vị: $\\vec B$ tính bằng tesla (T), $\\Phi$ tính bằng weber (Wb), và $1$ Wb $=1$ T$\\cdot$m².</li>
<li>Coi sóng điện từ cần không khí hay nước như sóng âm. Sóng điện từ đi được trong chân không.</li>
</ul>
<p><strong>Tóm lại:</strong> Chương III là một vòng tròn: dòng điện sinh $\\vec B$, $\\vec B$ đẩy dây dẫn và hạt mang điện, từ thông $\\Phi$ biến thiên sinh $\\mathcal{E}$, rồi điện trường và từ trường biến thiên cùng bay đi thành sóng với $c=\\lambda f$. Khi bối rối, hãy vẽ kim nam châm, “cổng từ” và “cánh cửa quay”, rồi mới thay số vào công thức.</p>`,
    source: KNTT_SOURCE, source_url: SGK_LY_URL, order_index: 3,
  },
  {
    slug: "ly-dao-dong-dieu-hoa",
    title: "Lý 12: Dao động cơ điều hòa — ôn tập bổ sung",
    subject: "ly",
    topic: "Dao động cơ",
    summary: "Bài được giữ lại để ôn tập. Dao động điều hòa không còn là chương chính của SGK Vật lí 12 KNTT hiện hành (Nhiệt, Khí, Từ, Hạt nhân), nhưng vẫn có ích: nó giúp hiểu nhịp đi đi lại lại và làm nền cho sóng, âm thanh.",
    body: `<h3>Mở đầu: Nhìn một con lắc đang đung đưa</h3>
<p>Kéo quả lắc lệch một chút rồi buông ra. Quả lắc đi qua vị trí cân bằng, lên phía kia, rồi lại trở về. Cứ thế lặp lại. Đó là dao động. Nếu li độ thay đổi theo hàm sin hoặc cos của thời gian, ta gọi là dao động điều hòa. Đây là dạng đơn giản nhất, dễ hình dung nhất, nên rất đáng ôn lại.</p>
<p>Gọi <strong>li độ</strong> $x$ là khoảng cách có dấu từ vị trí cân bằng. Gọi <strong>biên độ</strong> $A$ là độ lệch lớn nhất. Góc $\\omega t+\\varphi$ gọi là <strong>pha</strong>; $\\varphi$ là pha ban đầu. Phương trình dao động điều hòa là:</p>
$$x=A\\cos(\\omega t+\\varphi)$$
<p>Trong đó $\\omega$ là tần số góc, tính bằng rad/s. Khi $t=0$, ta có $x=A\\cos\\varphi$. Nhờ pha ban đầu mà ta biết vật bắt đầu ở đâu và đang đi về phía nào.</p>

<h3>1. Chu kỳ và tần số</h3>
<p>Chu kỳ $T$ là thời gian để vật trở lại đúng trạng thái cũ (cùng li độ, cùng chiều vận tốc). Tần số $f$ là số dao động trong một giây. Hai bạn ấy nối với nhau bằng:</p>
$$T=2\\pi/\\omega, \\qquad f=1/T=\\omega/(2\\pi)$$
<p>Đơn vị: $T$ tính bằng giây (s), $f$ bằng hertz (Hz), $\\omega$ bằng rad/s. Nhớ đổi phút, mili giây sang giây trước khi tính.</p>

<div class="callout example"><p><strong>Ví dụ 1 — Đọc phương trình:</strong> Cho $x=5\\cos(2\\pi t)$ cm. Ta đọc ngay: biên độ $A=5$ cm, tần số góc $\\omega=2\\pi$ rad/s, suy ra $T=2\\pi/\\omega=1$ s và $f=1$ Hz. Vật làm một vòng đi về trong đúng một giây.</p></div>

<h3>2. Vận tốc và gia tốc</h3>
<p>Lấy đạo hàm của li độ theo thời gian, ta được vận tốc; lấy đạo hàm một lần nữa, ta được gia tốc:</p>
$$v=-A\\omega\\sin(\\omega t+\\varphi), \\qquad a=-\\omega^2x$$
<p>Dấu trừ trong $a=-\\omega^2x$ có nghĩa là gia tốc luôn hướng về vị trí cân bằng. Vật càng lệch xa, gia tốc càng lớn và càng kéo vật về. Ở vị trí cân bằng ($x=0$), vận tốc cực đại $v_{\\max}=A\\omega$. Ở hai đầu biên độ ($x=\\pm A$), vận tốc bằng $0$, gia tốc cực đại $a_{\\max}=\\omega^2A$. Hãy tưởng tượng quả lắc: giữa thì phóng nhanh, hai đầu thì khựng lại rồi quay về.</p>

<div class="callout example"><p><strong>Ví dụ 2 — Ở giữa và ở đầu:</strong> Với $A=5$ cm và $\\omega=2\\pi$ rad/s, ở vị trí cân bằng vật đi nhanh nhất: $v_{\\max}=A\\omega=10\\pi$ cm/s. Ở đầu biên độ, vật dừng một thoáng để đổi hướng, nên $v=0$ nhưng gia tốc đang lớn nhất.</p></div>

<h3>3. Con lắc lò xo</h3>
<p>Treo khối lượng $m$ vào lò xo độ cứng $k$, kéo rồi buông. Lực đàn hồi $F=-kx$ luôn kéo vật về cân bằng, nên vật dao động điều hòa với:</p>
$$T=2\\pi\\sqrt{m/k}, \\qquad \\omega=\\sqrt{k/m}$$
<p>Khối lượng càng lớn thì chu kỳ càng dài (vật chậm hơn). Lò xo càng cứng ($k$ lớn) thì chu kỳ càng ngắn (vật nhanh hơn). Nếu cắt lò xo hoặc mắc song song, độ cứng thay đổi, nên chu kỳ cũng thay đổi theo.</p>

<h3>4. Con lắc đơn</h3>
<p>Con lắc đơn là quả nặng treo bằng sợi dây nhẹ dài $l$. Với góc lệch nhỏ, chu kỳ là:</p>
$$T=2\\pi\\sqrt{l/g}, \\qquad \\omega=\\sqrt{g/l}$$
<p>Ở đây $g$ là gia tốc trọng trường. Dây càng dài thì chu kỳ càng dài. Đáng chú ý: chu kỳ không phụ thuộc vào khối lượng quả lắc. Hai quả nặng khác nhau nhưng cùng chiều dài dây thì đung đưa cùng nhịp.</p>

<h3>5. Năng lượng của dao động</h3>
<p>Động năng là $\\frac12mv^2$, thế năng đàn hồi là $\\frac12kx^2$. Cộng lại ta được cơ năng:</p>
$$E=\\frac12kA^2$$
<p>Nếu bỏ qua ma sát, $E$ không đổi. Ở vị trí cân bằng, thế năng bằng $0$, động năng đạt $E$. Ở đầu biên độ, động năng bằng $0$, thế năng đạt $E$. Năng lượng chỉ chuyển qua lại giữa hai dạng, không mất đi.</p>

<h3>Mở rộng nâng cao</h3>
<ul>
  <li><strong>Cộng hưởng dao động:</strong> khi cộng hai dao động cùng phương, cùng tần số, li độ tổng là $x=x_1+x_2$. Biên độ tổng lớn nhất khi cùng pha và nhỏ nhất khi ngược pha.</li>
  <li><strong>Dao động tắt dần:</strong> biên độ giảm dần theo $A(t)=A_0e^{-\\beta t}$ vì lực cản ăn mòn năng lượng.</li>
  <li><strong>Dao động cưỡng bức:</strong> hệ dao động theo tần số của ngoại lực $\\Omega$, không theo tần số riêng $\\omega_0$. Khi $\\Omega$ tiến về $\\omega_0$, biên độ vọt lên — đó là cộng hưởng.</li>
  <li><strong>Công thức liên hệ:</strong> cơ năng $E=\\frac12kA^2$ nối bài này với phần Nhiệt trong SGK hiện hành. Khi ma sát làm dao động tắt dần, cơ năng biến thành nhiệt và góp vào <em>nội năng</em> của vật. Nhìn theo cách ấy, “mất năng lượng của con lắc” chính là “tăng nội năng của môi trường”.</li>
</ul>

<h3>Lỗi hay gặp</h3>
<ul>
  <li>Nhầm tần số góc $\\omega$ với tần số $f$: nhớ $T=2\\pi/\\omega$ và $f=\\omega/(2\\pi)$.</li>
  <li>Quên đổi đơn vị: cm sang m, mili giây sang giây trước khi thay vào công thức.</li>
  <li>Viết sai dấu ở $v=-A\\omega\\sin(\\omega t+\\varphi)$ hoặc quên dấu trừ trong $a=-\\omega^2x$. Dấu trừ của $a$ là dấu hiệu của lực phục hồi.</li>
  <li>Tưởng chu kỳ con lắc đơn phụ thuộc khối lượng quả lắc; thực ra chỉ phụ thuộc $l$ và $g$ (với góc lệch nhỏ).</li>
  <li>Dùng $T=2\\pi\\sqrt{l/g}$ cho góc lệch lớn. Công thức này chỉ đúng khi góc nhỏ.</li>
</ul>

<p><strong>Tóm lại:</strong> Dao động điều hòa có $x=A\\cos(\\omega t+\\varphi)$, $v=-A\\omega\\sin(\\omega t+\\varphi)$ và $a=-\\omega^2x$; chu kỳ $T=2\\pi/\\omega$. Với lò xo, $T=2\\pi\\sqrt{m/k}$; với con lắc đơn, $T=2\\pi\\sqrt{l/g}$. Cơ năng $E=\\frac12kA^2$ được giữ nguyên nếu không có ma sát. Nhớ hình ảnh quả lắc đung đưa: giữa nhanh, đầu chậm, và luôn luôn quay về cân bằng.</p>`,
    source: KNTT_SOURCE, source_url: "", order_index: 5,
  },
  {
    slug: "ly-dao-dong-tat-dan-cuong-buc",
    title: "Lý 12: Dao động tắt dần, cưỡng bức và cộng hưởng — ôn tập bổ sung",
    subject: "ly",
    topic: "Dao động cơ",
    summary: "Bài được giữ lại để ôn tập. Dao động tắt dần, cưỡng bức và cộng hưởng không còn là chương chính của SGK Vật lí 12 KNTT hiện hành (Nhiệt, Khí, Từ, Hạt nhân), nhưng vẫn có ích để giải thích vì sao dao động bị êm đi hoặc bị đẩy mạnh lên.",
    body: `<h3>Mở đầu: Vì sao con lắc rồi sẽ ngừng</h3>
<p>Kéo con lắc rồi buông, lúc đầu nó đung đưa rất đều. Một lúc sau biên độ nhỏ dần và cuối cùng nó đứng yên. Lý do là ma sát, lực cản không khí. Ngược lại, nếu ta cứ đẩy nhẹ theo nhịp, con lắc có thể đung đưa mãi, thậm chí rất mạnh. Đó là ba dạng dao động ta sẽ ôn lại: tự do, tắt dần và cưỡng bức.</p>

<h3>1. Bốn dạng dao động</h3>
<ul>
  <li><strong>Dao động tự do:</strong> đẩy hệ khỏi cân bằng rồi buông ra. Hệ dao động với tần số riêng $\\omega_0$.</li>
  <li><strong>Dao động tắt dần:</strong> vẫn là tự do, nhưng có lực cản nên biên độ giảm dần.</li>
  <li><strong>Dao động cưỡng bức:</strong> ngoại lực tuần hoàn liên tục cấp năng lượng, nên dao động được duy trì.</li>
  <li><strong>Dao động tự kích:</strong> hệ lấy năng lượng từ sự thay đổi tham số của chính nó (ví dụ đu dây chuyển động). Chỉ cần biết tên và ý nghĩa.</li>
</ul>

<h3>2. Dao động tắt dần</h3>
<p>Biên độ không giảm đều mà giảm theo hàm mũ:</p>
$$A(t)=A_0e^{-\\beta t}$$
<p>$\\beta$ là hệ số tắt dần, càng lớn thì biên độ tụt càng nhanh. Vì năng lượng tỉ lệ với bình phương biên độ ($E\\propto A^2$), năng lượng cũng giảm theo hàm mũ, còn nhanh hơn. Trên đồ thị, dao động nằm gọn trong hai đường bao $A_0e^{-\\beta t}$ và $-A_0e^{-\\beta t}$.</p>

<div class="callout example"><p><strong>Ví dụ 1 — Con lắc trong nước:</strong> Đung đưa con lắc trong không khí thì lâu tắt; đưa vào nước thì tắt rất nhanh. Nước cản mạnh hơn, nên $\\beta$ lớn hơn và đường bao $A(t)=A_0e^{-\\beta t}$ ép vào trục thời gian sớm hơn.</p></div>

<h3>3. Dao động cưỡng bức</h3>
<p>Ngoại lực có dạng $F=F_0\\cos(\\Omega t)$ cứ đẩy hệ theo nhịp của nó. Khi đã ổn định, hệ dao động với tần số $\\Omega$ <em>của ngoại lực</em>, không phải tần số riêng $\\omega_0$. Dao động còn bị lệch pha một góc so với ngoại lực; góc lệch phụ thuộc vào $\\Omega$ và vào độ tắt dần.</p>

<h3>4. Cộng hưởng</h3>
<p>Khi $\\Omega$ tiến về $\\omega_0$, biên độ cưỡng bức tăng vọt. Đó là cộng hưởng. Tắt dần càng nhỏ, đỉnh cộng hưởng càng cao và càng hẹp; tắt dần lớn thì đỉnh bị “dẹt” đi. Ở trạng thái ổn định, năng lượng ngoại lực cấp mỗi chu kỳ đúng bằng năng lượng mất do cản, nên biên độ không tăng vô hạn.</p>

<div class="callout example"><p><strong>Ví dụ 2 — Đẩy xích đu:</strong> Đẩy không đúng nhịp thì tay bị vướng, xích đu khó lên. Đẩy đúng nhịp của xích đu thì chỉ cần một cú nhẹ mà biên độ tăng dần. Nhịp của cái đẩy ($\\Omega$) khớp với nhịp riêng ($\\omega_0$) chính là cộng hưởng.</p></div>

<h3>Mở rộng nâng cao</h3>
<ul>
  <li><strong>Hệ số chất lượng:</strong> $Q=\\frac{\\omega_0}{2\\beta}$. $Q$ càng lớn thì dao động càng “bền”, đỉnh cộng hưởng càng sắc. Đây là cách đo độ sắc của đỉnh bằng một con số.</li>
  <li><strong>Đo tần số riêng:</strong> quét dần $\\Omega$ từ thấp lên cao, ghi biên độ ứng với mỗi tần số; đỉnh của đường cong cho ta $\\omega_0$.</li>
  <li><strong>Lợi và hại:</strong> radio thu đài nhờ cộng hưởng điện; nhưng cầu, máy móc, cánh quạt nếu rơi đúng tần số riêng thì rung mạnh, có thể hỏng. Kỹ sư phải tránh cộng hưởng ở những chỗ không mong muốn.</li>
  <li><strong>Công thức liên hệ:</strong> cộng hưởng cơ ở đây giống hệt cộng hưởng điện trong mạch RLC ở phần <em>Từ</em> của SGK hiện hành. Suất điện động xoay chiều do <em>cảm ứng điện từ</em> đóng vai trò như ngoại lực $F=F_0\\cos(\\Omega t)$; khi tần số nguồn bằng tần số riêng, dòng điện cũng vọt lên như biên độ con lắc. Cùng một ý “đúng nhịp thì mạnh lên”, chỉ đổi từ cơ sang điện.</li>
</ul>

<h3>Lỗi hay gặp</h3>
<ul>
  <li>Tưởng dao động cưỡng bức mang tần số riêng $\\omega_0$. Không, nó mang tần số $\\Omega$ của ngoại lực.</li>
  <li>Nhầm tắt dần với cưỡng bức: tắt dần <em>mất</em> năng lượng, cưỡng bức <em>được cấp</em> năng lượng. Hai ý trái nhau, dễ viết ngược.</li>
  <li>Đọc sai $A(t)=A_0e^{-\\beta t}$: dấu trừ ở mũ là để biên độ <em>giảm</em>; nếu viết $e^{+\\beta t}$ thì biên độ tăng vô lí.</li>
  <li>Cho rằng cộng hưởng xảy ra khi $\\Omega$ rất lớn. Thực ra là khi $\\Omega$ <em>gần $\\omega_0$</em>, dù tần số đó nhỏ hay lớn.</li>
  <li>Viết $Q=\\frac{\\omega_0}{2\\beta}$ thành $Q=2\\beta/\\omega_0$. Nhớ $Q$ lớn khi tắt dần nhỏ ($\\beta$ nhỏ).</li>
</ul>

<p><strong>Tóm lại:</strong> Dao động tự do dùng tần số riêng $\\omega_0$; tắt dần làm biên độ giảm theo $A(t)=A_0e^{-\\beta t}$; cưỡng bức bắt nhịp ngoại lực $\\Omega$. Cộng hưởng là $\\Omega\\approx\\omega_0$, lúc đó biên độ cực đại và độ sắc đo bằng $Q=\\frac{\\omega_0}{2\\beta}$. Nhớ cái xích đu: đúng nhịp thì mạnh, sai nhịp thì êm đi.</p>`,
    source: KNTT_SOURCE, source_url: "", order_index: 6,
  },
  {
    slug: "ly-song-co-am-thanh",
    title: "Lý 12: Sóng cơ và âm thanh — ôn tập bổ sung",
    subject: "ly",
    topic: "Sóng cơ",
    summary: "Bài được giữ lại để ôn tập. Sóng cơ và âm thanh không còn là chương chính của SGK Vật lí 12 KNTT hiện hành (Nhiệt, Khí, Từ, Hạt nhân), nhưng vẫn có ích: nó dạy cách một dao động lan đi và vì sao ta nghe được tiếng.",
    body: `<h3>Mở đầu: Một dao động lan đi xa</h3>
<p>Thả một hòn sỏi xuống mặt nước. Vòng tròn lan ra. Nước ở chỗ rơi chỉ nhấp nhô tại chỗ, còn <em>vòng nhấp nhô</em> thì đi xa dần. Đó là sóng: dao động lan truyền trong môi trường. Với âm thanh, môi trường là không khí; các lớp không khí nén – giãn theo chuỗi đẩy nhau nên tai ta nghe thấy tiếng.</p>

<h3>1. Sóng ngang và sóng dọc</h3>
<p>Nếu phương dao động vuông góc với chiều truyền, ta có <strong>sóng ngang</strong> (sóng trên mặt nước). Nếu phương dao động trùng với chiều truyền, ta có <strong>sóng dọc</strong> (sóng âm trong không khí). Tốc độ truyền do <em>môi trường</em> quyết định; tần số do <em>nguồn</em> quyết định. Nhớ đúng hai “chủ nhân” này sẽ tránh được nhiều lỗi.</p>

<h3>2. Bốn đại lượng đặc trưng</h3>
<p>Biên độ $A$, chu kỳ $T$, tần số $f=1/T$, bước sóng $\\lambda$ (quãng đường sóng đi được trong một chu kỳ) và tốc độ $v$. Liên hệ quan trọng nhất:</p>
$$v=\\lambda f=\\lambda/T$$
<p>Muốn tính nhanh: bước sóng bằng tốc độ chia tần số.</p>

<div class="callout example"><p><strong>Ví dụ 1 — Tính bước sóng âm thanh:</strong> Âm có $f=50$ Hz truyền trong không khí với $v=340$ m/s. Áp dụng $v=\\lambda f$, ta được $\\lambda=v/f=340/50=6{,}8$ m. Âm trầm có bước sóng dài; âm cao có bước sóng ngắn.</p></div>

<h3>3. Phương trình sóng</h3>
<p>Sóng truyền theo chiều $+x$ có phương trình:</p>
$$u=A\\cos(\\omega t-kx+\\varphi)$$
<p>Trong đó $k$ là số sóng:</p>
$$k=2\\pi/\\lambda$$
<p>Nếu sóng truyền theo chiều $-x$, dấu trước $kx$ đổi thành dấu cộng. Tại điểm cách nguồn một đoạn $d$, dao động bị chậm lại $d/v$, nên $u=A\\cos[\\omega(t-d/v)+\\varphi]$.</p>

<h3>4. Giao thoa</h3>
<p>Hai sóng cùng tần số, cùng phương gặp nhau thì chỗ này mạnh, chỗ kia yên — đó là giao thoa. Gọi $\\Delta$ là hiệu đường đi từ hai nguồn tới điểm đang xét. Cực đại (cùng pha) xảy ra khi:</p>
$$\\Delta=k\\lambda$$
<p>Còn cực tiểu (ngược pha) xảy ra khi:</p>
$$\\Delta=(k+\\frac12)\\lambda$$
<p>Ở đây $k=0,1,2,...$ là số nguyên. Chú ý ký hiệu $k$ này trùng với số sóng $k=2\\pi/\\lambda$ ở trên nhưng mang nghĩa khác; đọc theo ngữ cảnh là rõ.</p>

<div class="callout example"><p><strong>Ví dụ 2 — Hai loa cùng phát:</strong> Đứng giữa hai loa phát cùng nhịp, hai đường đi bằng nhau nên $\\Delta=0=k\\lambda$: tiếng to nhất. Bước sang chỗ mà đường đi hơn kém nhau nửa bước sóng, $\\Delta=\\frac12\\lambda$: tiếng gần như tắt. Đó là cực đại và cực tiểu giao thoa.</p></div>

<h3>5. Âm thanh và mức cường độ âm</h3>
<p>Âm thanh là sóng dọc cơ học. Tai người nghe được khoảng từ 20 Hz đến 20 000 Hz; dưới 20 Hz là hạ âm, trên 20 000 Hz là siêu âm. Độ to liên quan đến cường độ: $I\\propto A^2$. Để đo theo thang logarithm, dùng mức cường độ âm:</p>
$$\\beta=10\\lg(I/I_0)$$
<p>Đơn vị là decibel (dB); $I_0=10^{-12}$ W/m$^2$ là ngưỡng nghe. Mỗi khi cường độ tăng gấp 10, $\\beta$ tăng thêm 10 dB; tăng gấp 100 thì tăng 20 dB.</p>

<h3>Mở rộng nâng cao</h3>
<p>Phần này đi xa hơn bài trong SGK, nhưng vẫn dựa trên các ý vừa ôn.</p>
<ul>
  <li><strong>Hiệu ứng Doppler:</strong> khi nguồn hoặc người nghe chuyển động, tần số thu được đổi đi. Công thức tổng quát cho ta $f'=f\\frac{v\\pm v_{nghe}}{v\\mp v_{nguon}}$. Chọn dấu trên khi nguồn và người nghe tiến lại gần nhau (nghe cao hơn), dấu dưới khi xa nhau (nghe thấp hơn). Xe tiến đến gần thì tiếng còi chói hơn; qua rồi đi xa thì trầm hơn.</li>
  <li><strong>Sóng dừng:</strong> hai sóng cùng tần số đi ngược chiều cộng với nhau tạo nút (biên độ $0$) và bụng (biên độ $2A$) đứng yên tại chỗ. Đây là nền tảng để hiểu âm của dây đàn và ống sáo.</li>
  <li><strong>Công thức liên hệ:</strong> $v=\\lambda f$ ở đây chính là $c=\\lambda f$ của <em>sóng điện từ</em> trong phần <em>Từ</em> của SGK hiện hành: chỉ đổi tên tốc độ từ $v$ sang $c=3\\times10^8$ m/s trong chân không. Còn $k=2\\pi/\\lambda$ cũng là số sóng dùng cho ánh sáng. Cùng một bộ ý “dao động lan ra theo nhịp”, khác môi trường mà thôi.</li>
</ul>

<h3>Lỗi hay gặp</h3>
<ul>
  <li>Tưởng tốc độ sóng do nguồn quyết định. Không: tần số do nguồn, tốc độ do môi trường; đổi môi trường thì $\\lambda$ đổi theo $v=\\lambda f$.</li>
  <li>Quên đổi cm sang m, mili giây sang giây trước khi thay vào $v=\\lambda f$.</li>
  <li>Nhầm điều kiện giao thoa: cực đại là $\\Delta=k\\lambda$, cực tiểu là $\\Delta=(k+\\frac12)\\lambda$. Nhớ “nguyên thì mạnh, thêm nửa thì yên”.</li>
  <li>Viết sai dấu trong $u=A\\cos(\\omega t-kx+\\varphi)$ khi sóng đi theo chiều $-x$: phải đổi thành $u=A\\cos(\\omega t+kx+\\varphi)$.</li>
  <li>Dùng sai dấu trong $f'=f\\frac{v\\pm v_{nghe}}{v\\mp v_{nguon}}$. Nhớ gần nhau thì nghe cao hơn, xa nhau thì nghe thấp hơn rồi chọn dấu cho khớp.</li>
</ul>

<p><strong>Tóm lại:</strong> Sóng là dao động lan đi; tốc độ do môi trường, tần số do nguồn, và $v=\\lambda f$. Phương trình sóng là $u=A\\cos(\\omega t-kx+\\varphi)$ với $k=2\\pi/\\lambda$. Giao thoa cho cực đại ở $\\Delta=k\\lambda$ và cực tiểu ở $\\Delta=(k+\\frac12)\\lambda$; độ to đo bằng $\\beta=10\\lg(I/I_0)$; còn Doppler là $f'=f\\frac{v\\pm v_{nghe}}{v\\mp v_{nguon}}$. Nhớ vòng nước lan ra từ hòn sỏi: một hình ảnh cho cả bài.</p>`,
    source: KNTT_SOURCE, source_url: "", order_index: 7,
  },
  {
    slug: "ly-dien-xoay-chieu",
    title: "Lý 12: Dòng điện xoay chiều và mạch RLC — ôn tập bổ sung",
    subject: "ly",
    topic: "Điện học",
    summary: "Bài giữ lại để ôn tập bổ sung; không phải chương chính của SGK Vật lí 12 KNTT hiện hành, nhưng hữu ích để nhớ công thức và cách làm bài.",
    body: `<h3>1. Dòng điện hình sin</h3>
<p>Dòng điện xoay chiều thay đổi theo thời gian. Công thức thường dùng là $i=I_0\\sin(\\omega t+\\varphi)$. Ở đây $I_0$ là biên độ, $\\omega$ là tần số góc, $\\varphi$ là pha ban đầu. Dụng cụ đo không đọc $I_0$ mà đọc giá trị hiệu dụng:</p>
<p>$I=I_0/\\sqrt2$. Với điện áp cũng vậy: $U=U_0/\\sqrt2$. Thầy thường nhắc: “ampe kế, vôn kế đều nói giá trị hiệu dụng”.</p>

<div class="callout example"><p><strong>Ví dụ 1 — Đọc ampe kế:</strong> Ampe kế chỉ $2,0\\,\\mathrm{A}$ thì đó là $I$, không phải $I_0$. Khi tính công suất, em dùng thẳng $P=UI\\cos\\varphi$, không nhân thêm $\\sqrt2$ nữa.</p></div>

<h3>2. Từng phần tử trong mạch</h3>
<ul>
  <li>Thuần trở $R$: điện áp cùng pha dòng điện, $U=IR$.</li>
  <li>Cuộn cảm $L$: điện áp trước dòng điện một góc $\\pi/2$; cảm kháng $X_L=\\omega L$.</li>
  <li>Tụ điện $C$: điện áp sau dòng điện một góc $\\pi/2$; dung kháng $X_C=1/(\\omega C)$.</li>
</ul>
<p>Nhớ đơn giản: cuộn cảm “chạy trước”, tụ điện “chạy sau”.</p>

<h3>3. Mạch RLC nối tiếp</h3>
<p>Tổng trở của mạch là $Z=\\sqrt{R^2+(X_L-X_C)^2}$, suy ra $I=U/Z$. Độ lệch pha giữa $u$ và $i$ cho bởi $\\cos\\varphi=R/Z$. Nếu $X_L$ lớn hơn $X_C$ thì mạch thiên cảm; nếu nhỏ hơn thì mạch thiên dung.</p>

<div class="callout example"><p><strong>Ví dụ 2 — So sánh cảm kháng và dung kháng:</strong> Cùng tần số, nếu $X_L=30\\,\\Omega$ và $X_C=10\\,\\Omega$ thì mạch thiên cảm, điện áp dẫn trước dòng điện. Khi ấy $Z$ vẫn tính bằng $Z=\\sqrt{R^2+(X_L-X_C)^2}$, đừng cộng $X_L$ với $X_C$.</p></div>

<h3>4. Công suất</h3>
<p>Công suất tức thời thay đổi, còn công suất trung bình là $P=UI\\cos\\varphi$. Gọi $UI$ là công suất biểu kiến, $\\cos\\varphi$ là hệ số công suất. Khi $\\varphi=0$, ta có $P=UI$; khi $\\varphi$ khác 0, chỉ một phần năng lượng sinh công có ích.</p>

<h3>5. Cộng hưởng điện</h3>
<p>Cộng hưởng xảy ra khi $X_L=X_C$, tức $\\omega=1/\\sqrt{LC}$. Lúc đó $Z=R$ nhỏ nhất, dòng điện cực đại và $\\cos\\varphi=1$. Ứng dụng quen thuộc là mạch chọn sóng của radio.</p>

<h3>6. Máy biến áp và truyền tải điện</h3>
<p>Với máy biến áp lý tưởng, $U_2/U_1=N_2/N_1$. Tăng áp trước khi truyền tải sẽ làm dòng điện giảm, nhờ đó tổn thất trên đường dây $\\Delta P=I^2R$ giảm theo bình phương của dòng. Đây là ý em hay gặp trong bài tập truyền tải điện năng.</p>

<h3>Mở rộng nâng cao</h3>
<p>Phần này là nâng cao, không bắt buộc ở mức cơ bản nhưng giúp em nhìn sâu hơn.</p>
<ul>
  <li>Giản đồ vectơ pha: biểu diễn $U_R$, $U_L$, $U_C$ bằng các vectơ; từ đó đoán dấu của $\\varphi$ nhanh hơn là nhớ công thức.</li>
  <li>Mạch song song có điều kiện cộng hưởng khác mạch nối tiếp; em chỉ cần biết ý tưởng chung là phần cảm và phần dung triệt tiêu nhau.</li>
  <li>Giá trị trung bình của $i^2$ trong một chu kỳ đúng bằng $I^2$. Đó là lý do định nghĩa giá trị hiệu dụng $I=I_0/\\sqrt2$.</li>
</ul>
<p><strong>Công thức liên hệ:</strong> Điều kiện cộng hưởng $\\omega=1/\\sqrt{LC}$ nối bài này với <em>Từ trường</em>, vì cảm kháng $X_L=\\omega L$ mô tả cách cuộn cảm “chống” dòng đổi. Máy biến áp $U_2/U_1=N_2/N_1$ cũng hoạt động nhờ cảm ứng điện từ trong <em>Từ trường</em>. Khi tăng áp truyền tải, dòng giảm nên $\\Delta P=I^2R$ giảm — một vòng nối rất gọn giữa ba ý.</p>

<h3>Lỗi hay gặp</h3>
<ul>
  <li>Dùng biên độ thay cho giá trị hiệu dụng khi tính công suất; phải nhớ $P=UI\\cos\\varphi$ dùng $U$ và $I$ hiệu dụng.</li>
  <li>Nhầm chiều lệch pha của cuộn cảm và tụ điện: $L$ trước, $C$ sau.</li>
  <li>Cộng $X_L$ với $X_C$ thay vì lấy hiệu $(X_L-X_C)$ trong $Z=\\sqrt{R^2+(X_L-X_C)^2}$.</li>
  <li>Quên bình phương dòng trong $\\Delta P=I^2R$; giảm dòng 2 lần thì tổn thất giảm 4 lần.</li>
  <li>Đọc $\\cos\\varphi=R/Z$ rồi nhầm sang $\\sin\\varphi$; với mạch nối tiếp, cạnh kề là $R$, cạnh huyền là $Z$.</li>
</ul>

<p><strong>Tóm lại:</strong> Dòng hình sin có $i=I_0\\sin(\\omega t+\\varphi)$ và $I=I_0/\\sqrt2$. Với mạch RLC nối tiếp, $X_L=\\omega L$, $X_C=1/(\\omega C)$, $Z=\\sqrt{R^2+(X_L-X_C)^2}$, $\\cos\\varphi=R/Z$ và $P=UI\\cos\\varphi$. Cộng hưởng khi $\\omega=1/\\sqrt{LC}$; máy biến áp có $U_2/U_1=N_2/N_1$; tổn thất là $\\Delta P=I^2R$. Giữ bài này để ôn tập bổ sung, không phải chương chính của SGK Vật lí 12 KNTT hiện hành, nhưng rất hữu ích khi làm bài.`,
    source: KNTT_SOURCE, source_url: "", order_index: 8,
  },
  {
    slug: "ly-vat-ly-hat-nhan",
    title: "Lý 12: Vật lý hạt nhân — cấu trúc, phản ứng và phóng xạ (Chương IV)",
    subject: "ly",
    topic: "Vật lý hạt nhân",
    summary: "Hạt nhân là một “túi đựng hạt nhỏ”. Chương IV mở túi ấy ra: proton, notron, đồng vị và lực hạt nhân; rồi cân bằng phản ứng, tính năng lượng liên kết, nghe “đồng hồ cát hạt nhân” tích tắc và xem C-14, tia γ, nhà máy điện dùng năng lượng hạt nhân thế nào.",
    body: `<h3>Mở đầu: Mở túi hạt nhân ra</h3>
<p>Hãy tưởng tượng hạt nhân là một túi đựng hạt nhỏ. Trong túi có proton và notron. Chúng đông đúc, dính chặt lấy nhau. Cái túi ấy nhỏ đến mức mắt thường không thấy. Thế mà nó giữ gần như toàn bộ khối lượng của nguyên tử.</p>
<p>Cái túi này không yên tĩnh. Có túi bền, có túi dễ vỡ. Có túi tự “nhả” hạt ra. Có túi bị bắn vào thì vỡ thành hai túi nhỏ hơn. Có túi lại hợp với túi khác để thành túi to hơn. Chương IV của SGK Vật lí 12 KNTT kể đúng chuyện đó. Ta đi qua Bài 21, Bài 22, Bài 23, Bài 24, rồi đến bài tập. Mỗi bước có một hình ảnh đi cùng.</p>

<h3>1. Cấu trúc hạt nhân (Bài 21)</h3>
<p>Mở túi ra, ta thấy hai loại hạt:</p>
<ul>
  <li><strong>Proton:</strong> mang điện dương. Số proton gọi là số hiệu nguyên tử $Z$. Chính $Z$ quyết định nguyên tố là gì.</li>
  <li><strong>Notron:</strong> không mang điện. Số notron là $N$.</li>
</ul>
<p>Proton và notron gọi chung là nucleon. Đếm cả hai ta được số khối $A$:</p>
$$A = Z + N.$$
<p>Người ta viết hạt nhân ngắn gọn bằng ký hiệu $^{A}_{Z}X$. Chữ $X$ là tên nguyên tố. Con số ở trên cho biết tổng số nucleon. Con số ở dưới cho biết số proton. Ví dụ $^{12}_{6}\\mathrm{C}$ là carbon có 6 proton và 6 notron.</p>
<p><strong>Đồng vị</strong> là các hạt nhân cùng $Z$ nhưng khác $N$. Nói đơn giản: cùng họ, khác cân nặng. Carbon-12 và carbon-14 đều có 6 proton. Nhưng carbon-14 có 8 notron. Nó nặng hơn và không bền bằng carbon-12.</p>
<p>Vậy cái gì giữ các proton lại với nhau? Các proton đều mang điện dương nên đẩy nhau. Phải có một “keo” mạnh hơn. Đó là <strong>lực hạt nhân</strong>. Lực này rất mạnh, nhưng chỉ tác dụng ở khoảng cách rất ngắn, chừng $10^{-15}\\,\\mathrm{m}$. Nó hút mọi cặp: proton–proton, proton–notron, notron–notron. Nhờ có notron mà túi thêm chắc mà không tăng lực đẩy điện.</p>

<div class="callout example"><strong>Ví dụ 1 — Đếm trong cái túi urani:</strong> Hạt nhân $^{238}_{92}\\mathrm{U}$ có $Z = 92$ proton. Số khối $A = 238$. Vậy số notron là $N = A - Z = 238 - 92 = 146$. Ta viết gọn: 92 proton, 146 notron, tổng 238 nucleon. Chỉ cần nhớ $A = Z + N$ là đọc được mọi ký hiệu $^{A}_{Z}X$.</div>

<h3>2. Phản ứng hạt nhân và năng lượng liên kết (Bài 22)</h3>
<p>Phản ứng hạt nhân là chuyện hạt nhân này gặp hạt nhân kia rồi đổi nhau. Cách viết giống phương trình hoá học, nhưng có thêm hai quy tắc.</p>
<p><strong>Quy tắc cân bằng:</strong> tổng số khối $A$ ở hai vế bằng nhau. Tổng số điện tích, tức tổng $Z$, cũng bằng nhau. Cân bằng $A$ rồi mới cân bằng $Z$. Khối lượng thì không nhất thiết bằng nhau — phần chênh chính là năng lượng.</p>
<p>Ví dụ phân hạch urani:</p>
$$^{1}_{0}\\mathrm{n} + ^{235}_{92}\\mathrm{U} \\to ^{141}_{56}\\mathrm{Ba} + ^{92}_{36}\\mathrm{Kr} + 3\\,^{1}_{0}\\mathrm{n}.$$
<p>Đếm thử: bên trái $1 + 235 = 236$, bên phải $141 + 92 + 3 = 236$. Về điện tích: $0 + 92 = 92$, và $56 + 36 = 92$. Khớp cả hai.</p>
<p><strong>Khối lượng khiết</strong> là phần khối lượng “mất đi” khi tập hợp các nucleon thành hạt nhân, hoặc khi phản ứng chuyển từ đầu sang cuối:</p>
$$\\Delta m = \\sum m_{\\text{đầu}} - \\sum m_{\\text{cuối}}.$$
<p>Phần mất ấy hoá thành năng lượng theo công thức nổi tiếng:</p>
$$E = \\Delta m\\,c^2.$$
<p>Ở đây $c$ là tốc độ ánh sáng trong chân không. Với riêng hạt nhân, ta cũng dùng công thức này cho <strong>năng lượng liên kết</strong>:</p>
$$E_{\\text{lk}} = \\bigl(Zm_p + Nm_n - m_{\\text{hạt nhân}}\\bigr)c^2.$$
<p>Năng lượng liên kết trên mỗi nucleon là $\\frac{E}{A}$ (viết gọn là $E/A$). Giá trị $E/A$ càng lớn thì hạt nhân càng bền. Nhóm sắt là đỉnh bền nhất. Hạt nhân rất nhẹ và rất nặng đều có $E/A$ nhỏ hơn. Vì thế cả hai hướng đều có thể tỏa năng lượng:</p>
<ul>
  <li><strong>Phân hạch:</strong> hạt nhân nặng hấp thụ một notron rồi vỡ làm đôi. Mỗi lần vỡ lại nhả thêm 2 đến 3 notron. Các notron này đi gây vỡ hạt nhân khác. Cứ thế 1 thành 2, 2 thành 4, 4 thành 8 — đó là <strong>phản ứng dây chuyền</strong>. Trong lò phản ứng, thanh điều kiểm soát hấp thụ notron để giữ nhịp không cho nó chạy quá nhanh.</li>
  <li><strong>Nhiệt hạch:</strong> hai hạt nhân nhẹ hợp lại thành hạt nhân nặng hơn. Ví dụ đơteri và triti hợp thành heli. Cần nhiệt độ rất cao để chúng thắng được lực đẩy điện. Mặt Trời là một lò nhiệt hạch khổng lồ.</li>
</ul>
<p>Hai con số quy đổi rất hay dùng:</p>
$$1\\,\\mathrm{eV} = 1,6\\times10^{-19}\\,\\mathrm{J}, \\qquad 1\\,\\mathrm{u} \\longleftrightarrow 931,5\\,\\mathrm{MeV}/c^2.$$
<p>Nghĩa là nếu $\\Delta m$ tính bằng $\\mathrm{u}$ thì năng lượng tính bằng $\\mathrm{MeV}$ lấy bằng $\\Delta m \\times 931,5$. Nhẩm rất nhanh.</p>

<div class="callout example"><strong>Ví dụ 2 — Đổi khối lượng thành năng lượng:</strong> Một phản ứng có khối lượng khiết $\\Delta m = 0,10\\,\\mathrm{u}$. Ta có ngay $E = 0,10 \\times 931,5 \\approx 93\\,\\mathrm{MeV}$. Muốn đổi ra jou: $93\\,\\mathrm{MeV} = 93 \\times 10^6\\,\\mathrm{eV}$, rồi nhân với $1,6\\times10^{-19}\\,\\mathrm{J}$. Kết quả chừng $1,5\\times10^{-11}\\,\\mathrm{J}$. Nhớ đổi $1\\,\\mathrm{MeV} = 10^6\\,\\mathrm{eV}$ trước khi nhân.</div>

<h3>3. Hiện tượng phóng xạ (Bài 23)</h3>
<p>Có hạt nhân không bền. Tự nhiên, không cần ai bắn vào, nó biến thành hạt nhân khác và phát ra hạt hoặc photon. Đó là <strong>phóng xạ</strong>. Quy tắc cho biết hạt nhân “dịch” đi chỗ nào trong bảng tuần hoàn gọi là <strong>định luật dịch chuyển</strong>.</p>
<ul>
  <li><strong>Phóng xạ $\\alpha$:</strong> hạt nhân bật ra một hạt heli $^{4}_{2}\\mathrm{He}$. Số $A$ giảm 4, số $Z$ giảm 2: $^{A}_{Z}X \\to ^{A-4}_{Z-2}Y + ^{4}_{2}\\mathrm{He}$. Nó bị một tờ giấy chặn lại.</li>
  <li><strong>Phóng xạ $\\beta^-$:</strong> một notron biến thành proton, phát electron và phản neutrino. $A$ giữ nguyên, $Z$ tăng 1: $^{A}_{Z}X \\to ^{A}_{Z+1}Y + e^- + \\bar{\\nu}_e$. Tia này đi xuyên được giấy, nhưng bị tấm nhôm mỏng chặn.</li>
  <li><strong>Phóng xạ $\\beta^+$:</strong> một proton biến thành notron, phát positron. $A$ giữ nguyên, $Z$ giảm 1. Đây là chiều ngược lại với $\\beta^-$. Cần nhầm là dễ lắm!</li>
  <li><strong>Phóng xạ $\\gamma$:</strong> hạt nhân đang “nóng” năng lượng hạ về trạng thái bền hơn và phát photon. $A$ và $Z$ đều không đổi. Tia $\\gamma$ xuyên mạnh, phải dùng chì dày hoặc bê tông để che.</li>
</ul>
<p>Giờ đến cái “đồng hồ cát hạt nhân”. Mỗi hạt nhân không bền có một nhịp riêng. Ta không thể biết hạt nào sẽ phân rã trước. Nhưng với một đống hạt đông, tỉ lệ phân rã rất đều. Sau một <strong>chu kỳ bán rã</strong> $T$, một nửa số hạt còn lại. Sau hai chu kỳ, còn một phần tư. Sau ba chu kỳ, còn một phần tám. Như lật đồng hồ cát: mỗi lần lật, cát lại chảy đi một nửa.</p>
<p>Số hạt chưa phân rã sau thời gian $t$ là:</p>
$$N = N_0 2^{-t/T}.$$
<p>Độ phóng xạ, tức số phân rã trong mỗi giây, là $H = \\lambda N$. Hằng số phóng xạ liên hệ với chu kỳ bán rã bằng:</p>
$$\\lambda = \\frac{\\ln 2}{T}.$$
<p>Đơn vị của $H$ là <strong>becquerel (Bq)</strong>. Một becquerel bằng một phân rã mỗi giây. Vì $H$ tỉ lệ thuận với $N$, nên <strong>sau đúng một chu kỳ bán rã, $N$ giảm một nửa và $H$ cũng giảm một nửa</strong>. Nhớ câu này: hai cái cùng lật nhịp với nhau.</p>

<div class="callout example"><strong>Ví dụ 3 — Đồng hồ cát của carbon-14:</strong> Carbon-14 có chu kỳ bán rã $T = 5730$ năm. Một mảnh gỗ cổ còn lại $25\\%$ lượng carbon-14 ban đầu. Ta thấy $25\\% = \\frac{1}{4}$, tức đã qua 2 chu kỳ. Tuổi mảnh gỗ chừng $2 \\times 5730 = 11\\,460$ năm. Độ phóng xạ của nó cũng chỉ còn $25\\%$ của lúc gỗ còn tươi.</div>

<h3>4. Công nghiệp hạt nhân (Bài 24)</h3>
<p><strong>Định tuổi.</strong> Sinh vật còn sống thì hấp thụ carbon-14 từ không khí và thức ăn. Tỉ lệ carbon-14 trong cơ thể lúc đó gần như không đổi. Khi chết, việc hấp thụ dừng lại. Đồng hồ cát bắt đầu chạy. Đo lượng carbon-14 còn lại, ta đoán được tuổi gỗ, xương, vải hay di vật cổ.</p>
<p><strong>Y tế.</strong> Tia $\\gamma$ được dùng để xạ trị, tiêu diệt tế bào ung thư. Chất phát $\\beta^+$ đứng sau máy chụp PET. Tia phóng xạ còn dùng để khử trùng dụng cụ y tế và bảo quản thực phẩm. Lợi ích lớn, nhưng liều lượng phải do bác sĩ tính toán.</p>
<p><strong>Năng lượng.</strong> Nhà máy điện hạt nhân dùng phân hạch urani hay plutoni. Năng lượng từ phân hạch đun nóng nước, nước thành hơi, hơi quay tuabin, tuabin phát điện. Còn nhiệt hạch thì vẫn là mục tiêu nghiên cứu, vì nó sạch hơn và ít rác thải dài hạn hơn.</p>
<p><strong>An toàn bức xạ.</strong> Ba từ khoá: <em>ít thời gian, xa nguồn, che chắn</em>. Đứng lâu hơn thì liều cộng thêm. Đứng xa hơn thì tia loãng ra. Che bằng chì hay bê tông thì tia bị cản lại. Người làm việc trong khu vực bức xạ còn đeo thiết bị đo liều và tuân thủ nghiêm quy định an toàn bức xạ.</p>

<h3>5. Cách làm bài tập về vật lí hạt nhân</h3>
<p>Bài tập trong SGK xoay quanh bốn thao tác. Cứ làm theo thứ tự này là ít nhầm:</p>
<ol>
  <li>Đọc ký hiệu $^{A}_{Z}X$: viết ngay $Z$, rồi tính $N = A - Z$.</li>
  <li>Cân bằng phản ứng: cân bằng $A$ trước, cân bằng $Z$ sau.</li>
  <li>Tính năng lượng: tìm $\\Delta m$, đổi $\\mathrm{u}$ sang $\\mathrm{MeV}$ với số $931,5$, rồi đổi sang jou nếu đề hỏi jou.</li>
  <li>Tính phóng xạ: đếm số chu kỳ $n = \\frac{t}{T}$, rồi dùng $N = \\frac{N_0}{2^n}$. Nhớ $H$ cũng theo nhịp đó mà giảm.</li>
</ol>
<p>Viết đầy đủ đơn vị vào cuối mỗi câu trả lời. Một con số đúng mà quên đơn vị vẫn dễ bị trừ điểm.</p>

<h3>Mở rộng nâng cao</h3>
<p><em>Ngoài SGK — phần này dành cho bạn muốn hiểu sâu hơn. Đọc chậm, không cần học thuộc.</em></p>
<ul>
  <li><strong>Định luật phóng xạ dạng vi phân.</strong> Ở mỗi khoảnh khắc, một tỉ lệ cố định $\\lambda$ trong số hạt hiện có phân rã. Viết gọn:</li>
</ul>
$$\\frac{dN}{dt} = -\\lambda N.$$
<p>Dấu trừ nói số hạt đang giảm. Từ đó ta có dạng tích phân, dùng khi đề cho số hạt cần tìm thời gian:</p>
$$t = \\frac{1}{\\lambda}\\ln\\frac{N_0}{N}.$$
<p>Hai dạng $N = N_0 2^{-t/T}$ và công thức trên là cùng một chuyện, chỉ khác cách viết. Dạng đầu tiên tiện khi đếm chu kỳ. Dạng thứ hai tiện khi giải thời gian.</p>
<ul>
  <li><strong>Bán kính hạt nhân.</strong> Hạt nhân không phải hình cầu cứng, nhưng ta vẫn ước lượng được “độ lớn” của túi:</li>
</ul>
$$R = R_0 A^{1/3}, \\qquad R_0 \\approx 1,2\\,\\mathrm{fm}.$$
<p>Ở đây $1\\,\\mathrm{fm} = 10^{-15}\\,\\mathrm{m}$. Nhờ luỹ thừa $\\frac{1}{3}$ mà $A$ tăng 8 lần thì $R$ chỉ tăng 2 lần. Hạt nhân càng nặng thì cái túi càng to, nhưng không to tỉ lệ thuận với số hạt.</p>
<ul>
  <li><strong>Năng lượng phân hạch điển hình.</strong> Một lần vỡ của urani-235 giải phóng chừng $200\\,\\mathrm{MeV}$. Đổi ra jou: $200 \\times 10^6 \\times 1,6\\times10^{-19} \\approx 3,2\\times10^{-11}\\,\\mathrm{J}$. Con số một hạt thì nhỏ, nhưng một gram urani có vô số hạt, nên tổng năng lượng rất lớn.</li>
</ul>
<p><strong>Công thức liên hệ với Vật lý nhiệt và Khí lý tưởng:</strong> năng lượng hạt nhân sau khi toả ra trở thành nhiệt. Đổi $\\mathrm{MeV}$ sang jou bằng $1\\,\\mathrm{eV} = 1,6\\times10^{-19}\\,\\mathrm{J}$, rồi dùng $Q = mc\\Delta T$ hay $Q = nC\\Delta T$ để tìm độ tăng nhiệt. Đây chính là nhịp của Chương II và các bài về nhiệt. Cẩn thận: chữ $c$ trong $E = \\Delta m c^2$ là <em>tốc độ ánh sáng</em>, còn chữ $c$ trong $Q = mc\\Delta T$ là <em>nhiệt dung riêng</em>. Cùng một chữ cái, khác hoàn toàn nghĩa.</p>
<p><strong>Công thức liên hệ với Từ trường:</strong> tia $\\gamma$ là một photon, tức sóng điện từ có bước sóng rất ngắn. Nó trung hoà nên đi gần như thẳng. Ngược lại, hạt $\\alpha$ và $\\beta$ mang điện, nên khi bay qua từ trường chúng bị bẻ cong quỹ đạo. Nhớ lại Chương III: chính lực từ $F = qvB\\sin\\theta$ làm nên sự khác biệt đó. Đây là cách đơn giản để phân biệt ba loại tia trong thí nghiệm.</p>

<h3>Lỗi hay gặp</h3>
<ul>
  <li>Nhầm $A$ và $Z$. $A$ là tổng số nucleon, còn $Z$ chỉ là số proton. Muốn có $N$ thì lấy $A - Z$.</li>
  <li>Viết sai chiều dịch chuyển của $\\beta$. Với $\\beta^-$, $Z$ <strong>tăng</strong> 1. Với $\\beta^+$, $Z$ <strong>giảm</strong> 1. Phóng xạ $\\alpha$ mới làm $A$ giảm 4 và $Z$ giảm 2.</li>
  <li>Chỉ cân bằng $A$, quên cân bằng $Z$. Phản ứng hạt nhân cần khớp cả hai.</li>
  <li>Lấy dấu $\\Delta m$ ngược. Muốn phản ứng toả năng lượng thì $\\Delta m = m_{\\text{đầu}} - m_{\\text{cuối}}$ phải dương.</li>
  <li>Quên đổi MeV sang eV. Nhớ $1\\,\\mathrm{MeV} = 10^6\\,\\mathrm{eV}$ rồi mới nhân với $1,6\\times10^{-19}\\,\\mathrm{J}$.</li>
  <li>Nghĩ chu kỳ bán rã thay đổi theo số hạt ban đầu hay theo nhiệt độ. Không. $T$ là hằng số đặc trưng cho từng loại hạt nhân.</li>
  <li>Lẫn số hạt $N$ với độ phóng xạ $H$. Chúng khác nhau, nhưng cùng giảm một nửa sau một chu kỳ bán rã, vì $H = \\lambda N$.</li>
  <li>Tưởng tia $\\gamma$ làm đổi $A$ hay $Z$. Không đổi. Nó chỉ là hạt nhân “xả” năng lượng thừa.</li>
  <li>Nhầm hai chữ $c$: tốc độ ánh sáng trong $E = \\Delta m c^2$ và nhiệt dung riêng trong $Q = mc\\Delta T$.</li>
</ul>

<p><strong>Tóm lại:</strong> Hạt nhân là một túi đựng hạt nhỏ gồm proton và notron, với $A = Z + N$ và ký hiệu $^{A}_{Z}X$. Đồng vị cùng $Z$ khác $N$; lực hạt nhân là “keo” giữ túi lại. Phản ứng hạt nhân phải cân bằng $A$ và $Z$; phần khối lượng khiết $\\Delta m$ hoá thành $E = \\Delta m c^2$, và $E/A$ càng lớn thì hạt nhân càng bền. Phân hạch, nhiệt hạch và phản ứng dây chuyền đều nhờ chuyện đó. Phóng xạ có $\\alpha$, $\\beta^-$, $\\beta^+$, $\\gamma$ với định luật dịch chuyển riêng; đồng hồ cát hạt nhân chạy theo $N = N_0 2^{-t/T}$, $H = \\lambda N$, $\\lambda = \\frac{\\ln 2}{T}$ — sau một chu kỳ bán rã, $N$ và $H$ cùng giảm một nửa. Từ định tuổi C-14, xạ trị đến nhà máy điện, hạt nhân đã vào đời sống; chỉ cần nhớ ít thời gian, xa nguồn, che chắn là ta dùng nó an toàn.</p>`,
    source: KNTT_SOURCE, source_url: SGK_LY_URL, order_index: 4,
  },
  {
    slug: "ly-quang-hoc",
    title: "Lý 12: Quang học — khúc xạ, thấu kính và dụng cụ quang — ôn tập bổ sung",
    subject: "ly",
    topic: "Quang học",
    summary: "Bài giữ lại để ôn tập bổ sung; không phải chương chính của SGK Vật lí 12 KNTT hiện hành, nhưng hữu ích để nhớ định luật khúc xạ, thấu kính và giao thoa ánh sáng.",
    body: `<h3>1. Khúc xạ ánh sáng</h3>
<p>Khi ánh sáng sang môi trường khác, tần số không đổi còn tốc độ thay đổi. Chiết suất tuyệt đối là $n=c/v$. Định luật khúc xạ:</p>
<p>$n_1\\sin i=n_2\\sin r$.</p>
<p>Góc $i$ và $r$ đều đo so với pháp tuyến, không đo so với mặt phân cách. Nếu đi từ môi trường “nhẹ” sang “nặng” thì tia uốn về phía pháp tuyến.</p>

<div class="callout example"><p><strong>Ví dụ 1 — Tia vào nước:</strong> Ánh sáng đi từ không khí vào nước có $n$ lớn hơn. Khi ấy góc khúc xác $r$ nhỏ hơn góc tới $i$. Em chỉ cần nhớ $n_1\\sin i=n_2\\sin r$: môi trường có $n$ lớn hơn thì góc nhỏ hơn.</p></div>

<h3>2. Phản xạ toàn phần</h3>
<p>Phản xạ toàn phần xảy ra khi ánh sáng đi từ môi trường chiết suất lớn sang nhỏ và góc tới vượt góc tới hạn. Góc tới hạn thỏa $\\sin i_h=n_2/n_1$, với $n_2\\lt n_1$. Ứng dụng là cáp quang và lăng kính lập thể.</p>

<h3>3. Thấu kính mỏng</h3>
<p>Công thức thấu kính là $1/f=1/u+1/v$. Độ phóng đại là $k=-v/u$. Quy ước dấu cần nhớ: thấu kính hội tụ có $f>0$, phân kỳ có $f\\lt 0$; vật thật cho $u>0$, ảnh thật cho $v>0$. Vật ở ngoài tiêu điểm của thấu kính hội tụ cho ảnh thật, ngược chiều; vật nằm trong tiêu điểm cho ảnh ảo, cùng chiều.</p>

<div class="callout example"><p><strong>Ví dụ 2 — Máy ảnh:</strong> Vật ở xa thấu kính hội tụ hơn $2f$ cho ảnh thật, ngược chiều và nhỏ hơn, nằm gần tiêu điểm phim. Muốn tính vị trí ảnh, em viết ngay $1/f=1/u+1/v$ rồi mới thay số.</p></div>

<h3>4. Dụng cụ quang học</h3>
<ul>
  <li>Máy ảnh: tạo ảnh thật, ngược chiều, nhỏ hơn trên phim hoặc cảm biến.</li>
  <li>Kính hiển vi: vật kính tạo ảnh trung gian, thị kính phóng đại thêm; tổng độ phóng đại là tích của hai phần.</li>
  <li>Kính thiên văn: tăng góc nhìn của vật ở xa, ảnh có đảo hay không tùy sơ đồ.</li>
</ul>

<h3>5. Giao thoa ánh sáng</h3>
<p>Trong thí nghiệm khe Young, hai khe là hai nguồn kết hợp. Vân sáng khi hiệu đường đi bằng $k\\lambda$, vân tối khi bằng $(k+1/2)\\lambda$. Khoảng cách giữa hai vân sáng kề nhau là $i=\\lambda D/a$, với $D$ là khoảng cách từ khe đến màn và $a$ là khoảng cách hai khe.</p>

<h3>6. Quang phổ và tia vô hình</h3>
<p>Quang phổ phát xạ hay hấp thụ giúp nhận dạng nguyên tố. Tia hồng ngoại có $\\lambda \\gt 0,76\\,\\mu\\mathrm{m}$, nổi bật với tác dụng nhiệt. Tia tử ngoại có $\\lambda \\lt 0,4\\,\\mu\\mathrm{m}$, có tác dụng hóa học và diệt khuẩn. Tia X xuyên thấu tốt nên dùng trong chụp phim.</p>

<h3>Mở rộng nâng cao</h3>
<p>Phần này là nâng cao, chỉ đọc thêm khi em đã chắc phần cơ bản.</p>
<ul>
  <li>Lăng kính có góc lệch cực tiểu khi đường đi qua lăng kính đối xứng; khi đó công thức có dạng $\\sin[(A+D_{\\min})/2]=n\\sin(A/2)$.</li>
  <li>Độ phân giải của dụng cụ quang bị giới hạn bởi nhiễu xạ; khẩu độ càng lớn thì càng phân giải được chi tiết nhỏ.</li>
  <li>Khi đổi môi trường, bước sóng đổi theo chiết suất nhưng màu của ánh sáng vẫn giữ nguyên vì tần số không đổi.</li>
</ul>
<p><strong>Công thức liên hệ:</strong> Từ $n=c/v$ và đẳng thức $c=\\lambda f$ của bài <em>Sóng điện từ</em>, ta suy ra trong môi trường $v=c/n$ nên bước sóng cũng giảm theo $n$. Như vậy $c=\\lambda f$ là công thức liên hệ giữa quang học và sóng điện từ: tần số do nguồn quyết định, còn tốc độ và bước sóng do môi trường quyết định.</p>

<h3>Lỗi hay gặp</h3>
<ul>
  <li>Đo góc tới so với mặt phân cách thay vì pháp tuyến; phải dùng đúng góc trong $n_1\\sin i=n_2\\sin r$.</li>
  <li>Quên điều kiện phản xạ toàn phần: phải đi từ $n$ lớn sang $n$ nhỏ thì mới dùng $\\sin i_h=n_2/n_1$.</li>
  <li>Dùng sai quy ước dấu của thấu kính trong $1/f=1/u+1/v$ và $k=-v/u$.</li>
  <li>Nhầm vân sáng với vân tối trong công thức $i=\\lambda D/a$; công thức này là khoảng cách giữa hai vân sáng kề nhau.</li>
  <li>Quên đổi $\\mathrm{nm}$ sang $\\mathrm{m}$ và nhầm ngưỡng $0,76\\,\\mu\\mathrm{m}$, $0,4\\,\\mu\\mathrm{m}$ của hồng ngoại, tử ngoại.</li>
</ul>

<p><strong>Tóm lại:</strong> Quang học mở đầu bằng $n=c/v$ và $n_1\\sin i=n_2\\sin r$. Phản xạ toàn phần dùng $\\sin i_h=n_2/n_1$. Thấu kính mỏng có $1/f=1/u+1/v$ và $k=-v/u$; khe Young cho $i=\\lambda D/a$. Hồng ngoại có $\\lambda \\gt 0,76\\,\\mu\\mathrm{m}$, tử ngoại có $\\lambda \\lt 0,4\\,\\mu\\mathrm{m}$. Nhớ thêm $c=\\lambda f$ để nối với <em>Sóng điện từ</em>. Đây là bài ôn tập bổ sung, không phải chương chính của SGK Vật lí 12 KNTT hiện hành, nhưng rất hữu ích.`,
    source: KNTT_SOURCE, source_url: "", order_index: 9,
  },
  {
    slug: "ly-on-tap-chung",
    title: "Lý 12: Sổ tay công thức — SGK hiện hành và ôn tập bổ sung",
    subject: "ly",
    topic: "Ôn tập chung",
    summary: "Sổ tay công thức Lý 12 gồm hai phần: (A) chương SGK KNTT hiện hành về Nhiệt, Khí, Từ trường, Hạt nhân; (B) phần ôn tập bổ sung về dao động, sóng, điện xoay chiều, quang học để củng cố, không thay thế chương chính.",
    body: `“Sổ tay” này giúp bạn mở nhanh công thức khi học và khi ôn thi. Nội dung chia làm hai nhóm rõ ràng. Nhóm A là các chương SGK Lý 12 KNTT hiện hành. Nhóm B chỉ là ôn tập bổ sung để củng cố thêm, không phải chương chính của SGK hiện hành.

<h3>A. SGK 12 KNTT hiện hành — Nhiệt, Khí, Từ trường, Hạt nhân</h3>

<p>Đây là bốn chương chính cần học kỹ nhất. Các công thức dưới đây được viết theo ký hiệu thường dùng trong SGK và đề thi.</p>

<h3>1. Nhiệt học</h3>
<p>Nhiệt độ tuyệt đối <em>T</em> liên hệ với nhiệt độ Celsius <em>t</em>. Nhiệt lượng làm đổi nhiệt độ hoặc đổi trạng thái. Công thức nhiệt động ghi rõ dấu của công để tránh nhầm.</p>

<h3>2. Khí lý tưởng</h3>
<p>Phương trình trạng thái áp dụng cho khí lý tưởng. Các định luật Boyle, Charles là trường hợp riêng. Từ mô hình động học phân tử có áp suất, động năng trung bình và tốc độ căn trung bình bình phương.</p>

<h3>3. Từ trường</h3>
<p>Từ trường tác dụng lực lên dây dẫn có dòng điện và lên hạt điện tích chuyển động. Từ thông và định luật cảm ứng điện từ cho thấy flux đổi thì xuất hiện suất điện động.</p>

<h3>4. Hạt nhân</h3>
<p>Phân rã phóng xạ giảm số hạt theo lũy thừa. Độ phóng xạ, hằng số phân rã, năng lượng liên kết và số khối, số proton, số nơtron là nền tảng của chương này.</p>

<h3>Bảng nhớ nhanh — nhóm A</h3>
<p><strong>Nhiệt:</strong> $T=t+273$; $Q=mc\\Delta t$; $Q=m\\lambda$; $Q=mL$; $Q=\\Delta U+A$ (trong đó $A$ là công do ngoại lực thực hiện trên hệ; nếu hệ sinh công ra ngoài thì đổi dấu, $Q=\\Delta U-A'$ với $A'$ là công hệ sinh ra).</p>
<p><strong>Khí:</strong> $pV=nRT=\\frac{m}{M}RT=Nk_BT$; Boyle: $pV=const$ khi $T$ không đổi; Charles: $V/T=const$ khi $p$ không đổi; $p=\\frac13n_0m\\overline{v^2}$; $\\overline{E_k}=\\frac32k_BT$; $v_{rms}=\\sqrt{3RT/M}$.</p>
<p><strong>Từ trường:</strong> $F=BIl\\sin\\alpha$; $F=qvB\\sin\\alpha$; $\\Phi=BS\\cos\\alpha$; $\\mathcal{E}=-N\\frac{\\Delta\\Phi}{\\Delta t}$; $c=\\lambda f$.</p>
<p><strong>Hạt nhân:</strong> $N=N_02^{-t/T}$; $H=\\lambda N$; $\\lambda=\\frac{\\ln2}{T}$; $E=\\Delta mc^2$; $A=Z+N$.</p>

<h3>B. Ôn tập bổ sung — dao động, sóng, điện xoay chiều, quang học</h3>

<p><strong>Lưu ý quan trọng:</strong> Nhóm B chỉ dùng để <em>củng cố</em> kiến thức đã học ở lớp dưới và để làm bài tổng hợp. Đây không phải chương chính của SGK Lý 12 KNTT hiện hành. Khi cần theo sát SGK, ưu tiên nhóm A.</p>

<h3>1. Dao động và sóng</h3>
<p>Dao động điều hòa có tần số góc, gia tốc hướng về vị trí cân bằng. Chu kỳ của con lắc lò xo và con lắc đơn là hai kết quả cần nhớ. Sóng cơ lan truyền với vận tốc bằng bước sóng nhân tần số.</p>

<h3>2. Điện xoay chiều</h3>
<p>Mạch RLC nối tiếp có tổng trở là căn của bình phương phần thực và phần phản kháng. Công suất tiêu thụ phụ thuộc hệ số công suất.</p>

<h3>3. Quang học</h3>
<p>Khúc xạ tại mặt phân cách hai môi trường tuân theo định luật Snell. Giao thoa đãng khe cho vị trí vân sáng, vân tối theo bước sóng và khoảng cách màn.</p>

<h3>Bảng nhớ nhanh — nhóm B</h3>
<p><strong>Dao động — sóng:</strong> $\\omega=2\\pi f$; $a=-\\omega^2x$; $T_{lx}=2\\pi\\sqrt{m/k}$; $T_{cl}=2\\pi\\sqrt{l/g}$; $v=\\lambda f$.</p>
<p><strong>Điện xoay chiều:</strong> $Z=\\sqrt{R^2+(X_L-X_C)^2}$; $P=UI\\cos\\varphi$.</p>
<p><strong>Quang học:</strong> $n_1\\sin i=n_2\\sin r$; $i=\\lambda D/a$.</p>

<h3>Checklist đổi đơn vị</h3>
<p>Trước khi thế số vào công thức, hãy đổi về đơn vị chuẩn:</p>
<ul>
<li>$cm\\to m$: chia cho $100$.</li>
<li>$g\\to kg$: chia cho $1000$.</li>
<li>$eV\\to J$: nhân $1,602\\times10^{-19}$.</li>
<li>$u\\to MeV/c^2$: $1u$ tương ứng $931,5\\,MeV/c^2$; khi cần năng lượng thì dùng $E=931,5\\,MeV\\times\\Delta m/u$.</li>
<li>$nm\\to m$: nhân $10^{-9}$.</li>
</ul>

<h3>Chiến lược làm bài</h3>
<ul>
<li>Đọc đề và ghi rõ đại lượng đã cho, đại lượng cần tìm, đơn vị của từng đại lượng.</li>
<li>Phân loại bài toán: nhiệt, khí, từ, hạt nhân (nhóm A) hay dao động, sóng, xoay chiều, quang (nhóm B).</li>
<li>Vẽ sơ đồ hoặc đồ thị khi có chuyển động, mạch điện, giao thoa hoặc phân rã.</li>
<li>Chọn công thức gốc, đổi đơn vị, rồi mới thay số; giữ kết quả đến ba chữ số có nghĩa.</li>
<li>Kiểm tra dấu và chiều: dấu của công nhiệt, chiều của lực từ, dấu trừ trong định luật cảm ứng.</li>
<li>Đối chiếu kết quả với ước lượng nhanh để phát hiện sai sót thập phân.</li>
</ul>

<h3>Mở rộng nâng cao</h3>
<p>Các liên kết liên chủ đề giúp nhìn bài toán tổng hợp dễ hơn:</p>
<ul>
<li><strong>Nhiệt – Khí – Hạt nhân:</strong> cùng đi qua khái niệm năng lượng. Nhiệt lượng làm đổi nội năng, khí lý tưởng nối nội năng với động năng phân tử, hạt nhân giải phóng năng lượng theo $E=\\Delta mc^2$. Có thể coi phân rã là nguồn năng lượng rồi truyền sang nhiệt và khí.</li>
<li><strong>Từ – Quang:</strong> coi là hai mặt của trường điện từ. Từ trường đổi sinh suất điện động theo $\\mathcal{E}=-N\\frac{\\Delta\\Phi}{\\Delta t}$; ánh sáng là sóng điện từ với $c=\\lambda f$. Khi học quang học, nhớ cách sóng mang năng lượng và mang thông tin pha.</li>
<li><strong>Dao động – RLC – cảm ứng:</strong> ba nội dung cùng nhịp với tần số. Dao động điều hòa có $\\omega=2\\pi f$; mạch RLC có cộng hưởng khi $X_L=X_C$; cảm ứng điện từ tạo dao động trong mạch LC. Cộng hưởng là cầu nối giữa ba phần này.</li>
</ul>

<p>Tóm lại: học nhóm A trước vì đó là chương hiện hành. Dùng nhóm B để luyện thêm và để nối các chương với nhau.</p>`,
    source: KNTT_SOURCE, source_url: SGK_LY_URL, order_index: 10,
  },

  {
    slug: "tin-he-dem-bieu-dien-du-lieu",
    title: "Tin học 12: Hệ đếm và biểu diễn dữ liệu",
    subject: "tin",
    topic: "Hệ đếm & Dữ liệu",
    summary: "Đổi cơ số, bit/byte, biểu diễn số nguyên và số thực, mã hóa ký tự, âm thanh, hình ảnh và nén dữ liệu.",
    body: `<h3>1. Hệ đếm</h3>
<p>Hệ thập phân dùng 10 chữ số <code>0–9</code>, hệ nhị phân dùng <code>0, 1</code>, hệ bát phân <code>0–7</code>, hệ thập lục phân <code>0–9, A–F</code>. Đổi từ thập phân sang cơ số <code>b</code>: chia liên tiếp cho <code>b</code>, đọc phần dư từ dưới lên. Đổi từ cơ số <code>b</code> sang thập phân: nhân mỗi chữ số với <code>b^k</code> rồi cộng.</p>
<div class="callout"><strong>Ví dụ.</strong> <code>25₁₀ = 11001₂ = 31₈ = 19₁₆</code>. Kiểm tra ngược: <code>1·16 + 9 = 25</code>.</div>
<h3>2. Bit, byte và đơn vị</h3>
<p><code>1 bit</code> là một chữ số nhị phân; <code>1 byte = 8 bit</code>; <code>1 KB = 1024 byte</code>, <code>1 MB = 1024 KB</code>, <code>1 GB = 1024 MB</code>. Số nguyên không dấu với <code>n</code> bit biểu diễn được từ <code>0</code> đến <code>2ⁿ − 1</code>.</p>
<h3>3. Biểu diễn số trong máy</h3>
<p>Số nguyên có dấu thường dùng bù 2: lấy đảo bit rồi cộng 1 để biểu diễn số âm. Số thực dùng dấu chấm động gồm dấu, phần mantissa và phần số mũ; vì vậy phép chia có thể gây sai số làm tròn và không nên so sánh trực tiếp hai số thực bằng <code>==</code>.</p>
<h3>4. Mã hóa ký tự</h3>
<p>ASCII dùng 7 bit cho 128 ký tự Latin. Unicode (UTF-8) mã hóa được hầu hết ngôn ngữ, trong đó một ký tự tiếng Việt có thể chiếm 2–3 byte. Cần phân biệt <code>số ký tự</code> và <code>số byte</code> khi tính dung lượng lưu trữ văn bản.</p>
<h3>5. Biểu diễn âm thanh và hình ảnh</h3>
<p>Âm thanh số hóa qua lấy mẫu (sample rate) và lượng hóa (bit depth); dung lượng ≈ <code>tần số lấy mẫu × số bit × số kênh × thời gian</code>. Hình ảnh là ma trận pixel; ảnh màu RGB dùng 3 kênh, mỗi kênh thường 8 bit. Ảnh đen trắng mức xám dùng 1 kênh.</p>
<h3>6. Nén dữ liệu</h3>
<p>Nén không tổn hao (ZIP, PNG, FLAC) cho phép khôi phục đúng dữ liệu gốc; nén có tổn hao (JPEG, MP3) bỏ bớt thông tin khó nhận thấy để giảm kích thước. Đây là nội dung mở rộng giúp hiểu vì sao tệp ảnh JPEG nhẹ hơn BMP.</p>
<h3>7. Đại số Boolean</h3>
<p>Toán tử <code>and (∧)</code>, <code>or (∨)</code>, <code>not (¬)</code>, <code>xor (⊕)</code>. Với <code>n</code> biến, bảng chân giá trị có <code>2ⁿ</code> dòng. Phép AND/OR/XOR trên số nguyên thực hiện theo từng bit: <code>12 AND 10 = 8</code>, <code>7 XOR 3 = 4</code>.</p>
<h3>8. Mở rộng nâng cao</h3>
<p>Phép dịch bit trái <code>&lt;&lt;</code> tương đương nhân với <code>2^k</code>, dịch phải <code>&gt;&gt;</code> tương đương chia nguyên cho <code>2^k</code>. Đây là nền tảng của mã hóa, kiểm tra lỗi và thuật toán nhanh.</p>
<h3>9. Lỗi hay gặp</h3>
<p>Đọc phần dư sai thứ tự; nhầm <code>KB</code> với <code>1000 byte</code>; quên rằng UTF-8 không phải lúc nào cũng 1 byte/ký tự; lẫn phép logic trên bit với phép logic trên giá trị True/False.</p>`,
    source: KNTT_SOURCE, source_url: "", order_index: 16,
  },
  {
    slug: "tin-html-cau-truc-trang",
    title: "Tin học 12: HTML — cấu trúc trang web",
    subject: "tin",
    topic: "HTML & Web",
    summary: "Thẻ, thuộc tính, cây DOM và các thẻ thường gặp; cách đếm thẻ/thuộc tính trong đoạn HTML.",
    body: `<h3>1. HTML không phải ngôn ngữ lập trình</h3>
<p>HTML (HyperText Markup Language) dùng <strong>thẻ</strong> để đánh dấu nội dung: tiêu đề, đoạn văn, liên kết, hình ảnh, bảng, biểu mẫu. Trình duyệt dựng các thẻ thành cây <strong>DOM</strong>; CSS và JavaScript sau đó mới tác động lên cây này.</p>
<div class="callout"><strong>Nhớ.</strong> HTML mô tả <em>nội dung và cấu trúc</em>; CSS mô tả <em>cách trình bày</em>. Đây là điểm hay bị hỏi trong đề trắc nghiệm gần đây.</div>
<h3>2. Thẻ mở, thẻ đóng, thuộc tính</h3>
<p>Thẻ thường có dạng <code>&lt;ten-the thuoc-tinh="gia-tri"&gt;noi dung&lt;/ten-the&gt;</code>. Một số thẻ rỗng như <code>&lt;img&gt;</code>, <code>&lt;br&gt;</code>, <code>&lt;input&gt;</code> không có thẻ đóng. Thuộc tính <code>id</code> phải duy nhất trong trang; thuộc tính <code>class</code> có thể dùng cho nhiều phần tử.</p>
<pre><code>&lt;!DOCTYPE html&gt;
&lt;html lang="vi"&gt;
  &lt;head&gt;&lt;meta charset="utf-8"&gt;&lt;title&gt;Ôn thi&lt;/title&gt;&lt;/head&gt;
  &lt;body&gt;
    &lt;h1 class="tieude"&gt;Toán 12&lt;/h1&gt;
    &lt;p id="ghi-chu"&gt;Đọc kỹ đề.&lt;/p&gt;
    &lt;img src="dong-ho.png" alt="Đồng hồ"&gt;
  &lt;/body&gt;
&lt;/html&gt;</code></pre>
<h3>3. Các thẻ cần nhận diện nhanh</h3>
<ul><li><code>h1</code>–<code>h6</code>: tiêu đề các cấp; <code>p</code>: đoạn văn.</li><li><code>a href="..."</code>: liên kết; <code>img src="..." alt="..."</code>: hình ảnh.</li><li><code>ul/ol</code> với <code>li</code>: danh sách; <code>table/tr/th/td</code>: bảng.</li><li><code>form/input/button</code>: biểu mẫu; <code>header/nav/main/footer</code>: thẻ ngữ nghĩa.</li></ul>
<h3>4. Đếm thẻ và đếm thuộc tính</h3>
<p>Khi đề hỏi "có bao nhiêu thẻ <code>p</code>?", hãy đếm <strong>thẻ mở</strong> <code>&lt;p&gt;</code>, không đếm <code>&lt;/p&gt;</code>. Khi hỏi "thuộc tính <code>class</code> xuất hiện bao nhiêu lần?", chỉ xét bên trong thẻ mở và không đếm nếu chữ <code>class</code> nằm trong giá trị của thuộc tính khác.</p>
<h3>5. Mở rộng nâng cao</h3>
<p>Dùng thẻ ngữ nghĩa giúp người dùng trình đọc màn hình hiểu cấu trúc trang. Thuộc tính <code>alt</code> của ảnh nên mô tả nội dung, không chỉ ghi tên tệp. Tránh lạm dụng <code>&lt;div&gt;</code> cho mọi thứ khi đã có thẻ phù hợp hơn.</p>
<h3>6. Lỗi hay gặp</h3>
<p>Quên đóng thẻ hoặc đóng sai thứ tự; nhầm <code>id</code> và <code>class</code>; đếm cả thẻ đóng; nhầm giữa số thẻ và số thuộc tính; viết <code>srcset</code> thành <code>src</code>.</p>`,
    source: KNTT_SOURCE, source_url: "", order_index: 17,
  },
  {
    slug: "tin-css-trinh-bay-va-mo-hinh-hop",
    title: "Tin học 12: CSS — trình bày và mô hình hộp",
    subject: "tin",
    topic: "CSS & Web",
    summary: "Bộ chọn, khai báo, mô hình hộp, box-sizing và cách tính chiều rộng phần tử trong đề gần đây.",
    body: `<h3>1. Quy tắc CSS</h3>
<p>Một quy tắc gồm <strong>bộ chọn</strong> và khối khai báo: <code>p { color: blue; }</code>. Bộ chọn loại theo tên thẻ, <code>.lớp</code> theo class, <code>#id</code> theo id. Một quy tắc có thể liệt kê nhiều bộ chọn cách nhau bằng dấu phẩy: <code>h1, .tieude { ... }</code>.</p>
<pre><code>.hop { width: 200px; padding: 10px; border: 2px solid #333; }
#chinh { color: var(--mau-chinh); }
h1, h2, h3 { font-weight: 700; }</code></pre>
<h3>2. Mô hình hộp</h3>
<p>Mỗi phần tử gồm <strong>content</strong> (nội dung), <strong>padding</strong> (đệm trong), <strong>border</strong> (viền) và <strong>margin</strong> (lề ngoài). Padding và border làm tăng diện tích chiếm chỗ; margin tạo khoảng cách với phần tử khác nhưng không nằm trong nền của hộp.</p>
<div class="callout"><strong>Ví dụ hay gặp.</strong> <code>width: 200px</code>, <code>padding: 10px</code> mỗi bên, <code>border: 2px</code> mỗi bên. Với <code>box-sizing: content-box</code>, tổng chiều rộng là <code>200 + 2·10 + 2·2 = 224px</code>. Với <code>box-sizing: border-box</code>, tổng chiều rộng vẫn là <code>200px</code>.</div>
<h3>3. Độ ưu tiên và kế thừa</h3>
<p>Khi nhiều quy tắc cùng tác động, quy tắc có độ ưu tiên cao hơn thắng: khai báo inline &gt; <code>#id</code> &gt; <code>.class</code> &gt; tên thẻ. Nếu bằng nhau, quy tắc đứng sau cùng thường được áp dụng. Một số thuộc tính như <code>color</code> được kế thừa, nhưng <code>border</code> thì không.</p>
<h3>4. Bố cục cơ bản</h3>
<p><code>display: block</code> chiếm cả dòng, <code>display: inline</code> nằm trên cùng dòng, <code>inline-block</code> là trung gian. <code>position: relative/absolute</code> và <code>flexbox</code> (<code>display: flex</code>, <code>justify-content</code>, <code>align-items</code>) là các dạng hay xuất hiện trong phần ứng dụng của đề gần đây.</p>
<h3>5. Mở rộng nâng cao</h3>
<p><code>@media</code> giúp đổi bố cục theo chiều rộng màn hình — nền tảng của thiết kế đáp ứng. Dùng <code>rem</code> thay vì <code>px</code> cho cỡ chữ để người dùng dễ phóng to. Kiểm tra bằng công cụ thanh tra phần tử của trình duyệt trước khi đoán kết quả.</p>
<h3>6. Lỗi hay gặp</h3>
<p>Quên dấu chấm khi viết class hoặc dấu <code>#</code> khi viết id; nhầm padding với margin; quên rằng <code>border-box</code> đã gồm padding và border; đếm nhầm số quy tắc khi một quy tắc có nhiều bộ chọn.</p>`,
    source: KNTT_SOURCE, source_url: "", order_index: 18,
  },
  {
    slug: "tin-python-de-gan-day",
    title: "Tin học 12: Python trong đề gần đây — chỉ đọc chương trình ngắn",
    subject: "tin",
    topic: "Python gần đây",
    summary: "Kỹ năng tối thiểu để đọc đoạn Python ngắn hay gặp: biến, range, rẽ nhánh, danh sách và print.",
    body: `<h3>1. Phạm vi của bài này</h3>
<p>Python vẫn xuất hiện trong một số câu hỏi thi gần đây, nhưng chủ yếu ở mức <strong>đoạn chương trình ngắn</strong>. Bài này chỉ rèn kỹ năng trace: nhìn code và dự đoán kết quả in ra. Các nội dung dài như xử lý tệp, ngoại lệ, hàm nâng cao không phải trọng tâm ôn tập ở đây.</p>
<h3>2. Ba nguyên tắc đọc nhanh</h3>
<ul><li>Ghi bảng giá trị biến theo từng dòng, kể cả giá trị ngay trước lệnh <code>print</code>.</li><li><code>range(a, b)</code> sinh <code>a, a+1, ..., b−1</code> — <strong>không lấy b</strong>.</li><li><code>%</code> lấy phần dư; <code>//</code> chia nguyên; <code>a[i]</code> lấy phần tử thứ i (đánh số từ 0), <code>a[-1]</code> là phần tử cuối.</li></ul>
<pre><code>s = 0
for i in range(1, 5):
    s = s + i
print(s)        # 10

a = [2, 4, 6]
print(a[0] + a[-1])   # 8</code></pre>
<h3>3. Rẽ nhánh và vòng lặp while</h3>
<p>So sánh dùng <code>==</code>, <code>!=</code>, <code>&lt;</code>, <code>&gt;=</code>; <code>=</code> là phép gán. Vòng lặp <code>while</code> tiếp tục khi điều kiện còn đúng, nên cần theo dõi biến điều khiển ở cuối mỗi lần lặp.</p>
<pre><code>n = 0
while n &lt; 4:
    n = n + 2
print(n)   # 4</code></pre>
<h3>4. Đối chiếu với đề</h3>
<p>Sau khi tính tay, hãy dùng công cụ "Thực thi Python an toàn" của hệ thống để chạy lại đoạn code trong sandbox. Kết quả máy chỉ là đối chiếu số học; giải thích bằng lời vẫn phải do bạn trình bày và kiểm chứng.</p>
<h3>5. Lỗi hay gặp</h3>
<p>Nhầm <code>=</code> với <code>==</code>; tưởng <code>range(1, 5)</code> có số 5; quên chỉ số bắt đầu từ 0; nhầm <code>/</code> và <code>//</code>; đọc nhầm giá trị biến sau lần lặp cuối.</p>`,
    source: KNTT_SOURCE, source_url: "", order_index: 19,
  },
  {
    slug: "tin-thuat-toan-tim-kiem-sap-xep",
    title: "Tin học 12: Thuật toán tìm kiếm và sắp xếp",
    subject: "tin",
    topic: "Thuật toán",
    summary: "Độ phức tạp, tìm kiếm tuần tự/nhị phân, sắp xếp bọt bóng/chọn/chèn và cách đếm thao tác.",
    body: `<h3>1. Độ phức tạp</h3>
<p>Ký hiệu <code>O(1)</code> là không đổi, <code>O(log n)</code> là logarit, <code>O(n)</code> là tuyến tính, <code>O(n²)</code> là bậc hai, <code>O(n log n)</code> là tuyến tính logarit. Ta thường xét số phép so sánh hoặc số lần truy cập phần tử bỏ qua hằng số.</p>
<h3>2. Tìm kiếm tuần tự</h3>
<p>Duyệt từng phần tử từ đầu đến khi gặp giá trị cần tìm. Độ phức tạp <code>O(n)</code>; dãy không cần sắp xếp. Số lần so sánh tối đa bằng <code>n</code>.</p>
<h3>3. Tìm kiếm nhị phân</h3>
<p><strong>Chỉ dùng cho dãy đã sắp xếp.</strong> Mỗi bước lấy <code>mid = (l + r)//2</code>, so sánh <code>a[mid]</code> với <code>target</code>, rồi loại bỏ một nửa dãy. Độ phức tạp <code>O(log n)</code>.</p>
<div class="callout"><strong>Ví dụ.</strong> Tìm <code>9</code> trong <code>[1,3,5,7,9,11,13]</code>: so sánh 7 → 11 → 9, tổng 3 lần.</div>
<h3>4. Sắp xếp bọt bóng</h3>
<p>Liên tiếp so sánh các cặp kề nhau và đổi chỗ nếu chúng sai thứ tự. Sau mỗi lượt, phần tử lớn nhất "nổi" về cuối. Số lần đổi chỗ đúng bằng <strong>số nghịch thế</strong> (cặp <code>i &lt; j</code> nhưng <code>a[i] &gt; a[j]</code>). Độ phức tạp <code>O(n²)</code>.</p>
<h3>5. Sắp xếp chọn và chèn</h3>
<p>Sắp xếp chọn: mỗi lượt tìm phần tử nhỏ nhất trong đoạn chưa sắp xếp rồi đổi về đầu đoạn. Sắp xếp chèn: lấy phần tử hiện tại và dịch các phần tử lớn hơn sang phải để chèn vào đúng chỗ. Cả hai đều <code>O(n²)</code>, nhưng sắp xếp chèn chạy nhanh với dãy gần đúng thứ tự.</p>
<h3>6. Mở rộng nâng cao</h3>
<p>Sắp xếp nhanh (quick sort) và sắp xếp trộn (merge sort) có độ phức tạp trung bình <code>O(n log n)</code>. Sắp xếp ổn định giữ nguyên thứ tự tương đối của các phần tử bằng nhau — tiêu chí quan trọng khi sắp xếp bản ghi theo nhiều trường.</p>
<h3>7. Lỗi hay gặp</h3>
<p>Dùng tìm kiếm nhị phân trên dãy chưa sắp xếp; quên cập nhật <code>l</code>/<code>r</code> dẫn đến lặp vô hạn; nhầm số lần so sánh với số lần đổi chỗ; viết sai điều kiện vòng lặp <code>i &lt; n−1</code>.</p>`,
    source: KNTT_SOURCE, source_url: "", order_index: 20,
  },
  {
    slug: "tin-de-quy-quy-hoach-dong",
    title: "Tin học 12: Đệ quy và nhập môn quy hoạch động",
    subject: "tin",
    topic: "Thuật toán",
    summary: "Nguyên lý đệ quy, trường hợp dừng, đếm lời gọi, tháp Hà Nội và ý tưởng quy hoạch động.",
    body: `<h3>1. Đệ quy là gì</h3>
<p>Đệ quy là kỹ thuật trong đó hàm gọi lại chính nó để giải bài toán con có cùng dạng. Mọi hàm đệ quy cần <strong>trường hợp dừng</strong> (base case) và bước thu nhỏ dần kích thước; nếu thiếu một trong hai sẽ gặp lặp vô hạn hoặc tràn ngăn xếp.</p>
<pre><code>def giai_thua(n):
    if n &lt;= 1:      # trường hợp dừng
        return 1
    return n * giai_thua(n - 1)   # bước đệ quy</code></pre>
<h3>2. Đếm số lời gọi</h3>
<p>Với Fibonacci naïve <code>F(0)=F(1)=1</code>, <code>F(n)=F(n−1)+F(n−2)</code>, số lời gọi thỏa <code>T(0)=T(1)=1</code>, <code>T(n)=T(n−1)+T(n−2)+1</code>. Tính từ dưới lên: <code>T(2)=3</code>, <code>T(3)=5</code>, <code>T(4)=9</code>, <code>T(5)=15</code>, <code>T(6)=25</code>.</p>
<h3>3. Tháp Hà Nội</h3>
<p>Chuyển <code>n</code> đĩa từ cột A sang C qua B: chuyển <code>n−1</code> đĩa A → B, chuyển đĩa lớn nhất A → C, rồi chuyển <code>n−1</code> đĩa B → C. Số nước đi <code>H(n) = 2H(n−1) + 1 = 2ⁿ − 1</code> — tăng rất nhanh theo cấp số nhân.</p>
<h3>4. Khi nào dùng đệ quy</h3>
<p>Đệ quy phù hợp với cấu trúc cây, danh sách liên kết, chia để trị (tìm kiếm nhị phân, sắp xếp trộn). Với dãy dài, hãy cân nhắc chuyển sang vòng lặp để tránh tốn bộ nhớ ngăn xếp.</p>
<h3>5. Mở rộng nâng cao: quy hoạch động</h3>
<p>Đệ quy naïve tính lại cùng một bài toán con nhiều lần. Quy hoạch động lưu kết quả đã tính (memoization) hoặc tính từ dưới lên (tabulation). Với Fibonacci, số phép tính giảm từ <code>O(2ⁿ)</code> xuống <code>O(n)</code>. Các bài kinh điển: dãy con tăng dài nhất, balô 0/1, đổi tiền.</p>
<h3>6. Lỗi hay gặp</h3>
<p>Quên trường hợp dừng; không thu nhỏ kích thước bài toán; đếm thiếu lời gọi ban đầu; nhầm số lời gọi với giá trị hàm trả về.</p>`,
    source: KNTT_SOURCE, source_url: "", order_index: 21,
  },
  {
    slug: "tin-co-so-du-lieu-an-toan",
    title: "Tin học 12: Cơ sở dữ liệu và an toàn thông tin",
    subject: "tin",
    topic: "Dữ liệu & An toàn",
    summary: "Mô hình quan hệ, khóa chính, truy vấn SELECT, chuẩn hóa, an toàn thông tin và đạo đức khi dùng AI.",
    body: `<h3>1. Mô hình quan hệ</h3>
<p>Cơ sở dữ liệu quan hệ tổ chức dữ liệu thành các bảng. Mỗi <strong>bản ghi</strong> là một hàng, mỗi <strong>trường</strong> là một cột. <code>Khóa chính</code> xác định duy nhất một bản ghi (ví dụ mã học sinh); <code>khóa ngoại</code> liên kết sang bảng khác.</p>
<h3>2. Truy vấn SELECT</h3>
<pre><code>SELECT ten, tuoi FROM hoc_sinh WHERE tuoi &gt;= 12 ORDER BY tuoi DESC;</code></pre>
<p><code>SELECT</code> chọn cột, <code>FROM</code> chỉ bảng, <code>WHERE</code> lọc bản ghi, <code>ORDER BY</code> sắp xếp, <code>COUNT()/SUM()</code> là hàm tổng hợp. <code>JOIN</code> ghép dữ liệu từ nhiều bảng dựa trên khóa liên kết.</p>
<h3>3. Chuẩn hóa</h3>
<p>Chuẩn hóa giúp tránh lặp dữ liệu và mâu thuẫn khi cập nhật. Nguyên tắc cơ bản: mỗi bảng nên lưu một loại thực thể, thông tin lặp lại nên tách thành bảng riêng và liên kết bằng khóa ngoại.</p>
<h3>4. An toàn thông tin</h3>
<ul><li>Không chia sẻ mật khẩu; dùng mật khẩu đủ mạnh và khác nhau cho các dịch vụ.</li><li>Không mở tệp/link lạ; cập nhật phần mềm để vá lỗi bảo mật.</li><li>Sao lưu dữ liệu định kỳ; kiểm tra nguồn gốc trước khi tải xuống.</li><li>Với ứng dụng web, không ghép trực tiếp dữ liệu người dùng vào câu SQL — hãy dùng tham số hóa để tránh SQL injection.</li></ul>
<h3>5. Đạo đức và AI</h3>
<p>Khi dùng công cụ AI: kiểm chứng thông tin trước khi tin, không đưa dữ liệu cá nhân nhạy cảm vào dịch vụ công khai, ghi rõ nguồn và không xem kết quả AI là đáp án cuối cùng. Trên hệ thống này, mọi giải thích AI luôn được gắn nhãn <em>bản nháp, cần kiểm chứng</em>.</p>
<h3>6. Mở rộng nâng cao</h3>
<p>Chỉ số (index) tăng tốc truy vấn nhưng làm chậm thao tác ghi. Giao dịch (transaction) đảm bảo nhiều thao tác hoặc là tất cả thành công, hoặc không thay đổi gì. Đây là nền tảng cho các ứng dụng quy mô lớn.</p>
<h3>7. Lỗi hay gặp</h3>
<p>Quên <code>WHERE</code> khi cập nhật/xóa; nhầm <code>COUNT(*)</code> với <code>COUNT(cột)</code> khi cột có giá trị NULL; lưu mật khẩu dưới dạng văn bản thuần thay vì hash.</p>`,
    source: KNTT_SOURCE, source_url: "", order_index: 22,
  },
];

const baseProblems: Omit<Problem, "id" | "created_at">[] = [
  {
    code: "TOAN-001",
    subject: "toan",
    topic: "Logarit",
    difficulty: "co-ban",
    statement: "Giải phương trình log₂x + log₂(x − 2) = 3.",
    choices: ["A. x = 4", "B. x = −2", "C. x = 2", "D. x = 8"],
    official_answer: "x = 4",
    solution: "Điều kiện x > 2. Phương trình tương đương x(x−2) = 8 → x²−2x−8 = 0 → x = 4 hoặc x = −2. Loại x = −2.",
    source: practiceSource("Toán 12", "SymPy và kiểm tra lại điều kiện"),
    source_url: "",
    verified: true,
    year: null,
    kind: "algebra.solve_equation",
    data: { equation: "log(x, 2) + log(x - 2, 2) = 3", variable: "x", constraints: ["x > 2"] },
  },
  {
    code: "TOAN-002",
    subject: "toan",
    topic: "Đạo hàm",
    difficulty: "nang-cao",
    statement: "Cho f(x) = x³ − 3x² + 2. Tìm hoành độ điểm cực tiểu của đồ thị hàm số.",
    choices: null,
    official_answer: "x = 2",
    solution: "f'(x) = 3x² − 6x = 3x(x−2). f' đổi dấu từ − sang + tại x = 2 nên đó là cực tiểu.",
    source: examSource(2024, "Toán", "SymPy và kiểm tra đổi dấu đạo hàm"),
    source_url: "",
    verified: true,
    year: 2024,
    kind: "calculus.extremum",
    data: { expression: "x**3 - 3*x**2 + 2", variable: "x", mode: "min" },
  },
  {
    code: "TOAN-003",
    subject: "toan",
    topic: "Tích phân",
    difficulty: "co-ban",
    statement: "Tính ∫₀¹ (3x² + 2x) dx.",
    choices: null,
    official_answer: "2",
    solution: "Nguyên hàm F(x) = x³ + x², suy ra F(1) − F(0) = 2.",
    source: examSource(2023, "Toán", "SymPy và tích phân số"),
    source_url: "",
    verified: true,
    year: 2023,
    kind: "calculus.definite_integral",
    data: { expression: "3*x**2 + 2*x", variable: "x", lower: "0", upper: "1" },
  },
  {
    code: "TOAN-004",
    subject: "toan",
    topic: "Giới hạn",
    difficulty: "nang-cao",
    statement: "Tính lim (1 + 1/n)ⁿ khi n → +∞.",
    choices: ["A. 0", "B. 1", "C. e", "D. +∞"],
    official_answer: "E",
    solution: "Theo định nghĩa số e: lim(1+1/n)ⁿ = e.",
    source: examSource(2022, "Toán", "SymPy giới hạn và kiểm tra số học"),
    source_url: "",
    verified: true,
    year: 2022,
    kind: "calculus.limit",
    data: { expression: "(1 + 1/n)**n", variable: "n", point: "oo" },
  },
  {
    code: "TOAN-005",
    subject: "toan",
    topic: "Phương trình & bất phương trình",
    difficulty: "co-ban",
    statement: "Giải bất phương trình x² − 5x + 6 > 0.",
    choices: ["A. 2 < x < 3", "B. x < 2 hoặc x > 3", "C. x > 3", "D. x < 2"],
    official_answer: "x < 2 hoặc x > 3",
    solution: "x²−5x+6 = (x−2)(x−3) > 0 khi x nằm ngoài đoạn [2,3].",
    source: examSource(2021, "Toán", "SymPy và thử điểm đại diện"),
    source_url: "",
    verified: true,
    year: 2021,
    kind: "algebra.solve_inequality",
    data: { expression: "x**2 - 5*x + 6", operator: ">", variable: "x" },
  },
  {
    code: "TOAN-006",
    subject: "toan",
    topic: "Xác suất",
    difficulty: "co-ban",
    statement: "Tung một đồng xu cân đối 3 lần. Tính xác suất được đúng 2 mặt ngửa.",
    choices: ["A. 1/8", "B. 1/4", "C. 3/8", "D. 1/2"],
    official_answer: "3/8",
    solution: "P = C(3,2)·(1/2)²·(1/2) = 3/8.",
    source: examSource(2020, "Toán", "SymPy và liệt kê không gian mẫu"),
    source_url: "",
    verified: true,
    year: 2020,
    kind: "probability.binomial",
    data: { n: "3", k: "2", p: "1/2" },
  },
  {
    code: "TOAN-007",
    subject: "toan",
    topic: "Đại số",
    difficulty: "co-ban",
    statement: "Giải hệ phương trình: x + y = 3 và x − y = 1.",
    choices: null,
    official_answer: "x = 2, y = 1",
    solution: "Cộng hai phương trình: 2x = 4 → x = 2, suy ra y = 1.",
    source: examSource(2019, "Toán", "SymPy và thế ngược"),
    source_url: "",
    verified: true,
    year: 2019,
    kind: "algebra.solve_system",
    data: { equations: ["x + y = 3", "x - y = 1"], variables: ["x", "y"] },
  },
  {
    code: "TOAN-008",
    subject: "toan",
    topic: "Đạo hàm",
    difficulty: "co-ban",
    statement: "Cho f(x) = x⁴ − 3x² + 2x. Tính f'(2).",
    choices: null,
    official_answer: "22",
    solution: "f'(x) = 4x³ − 6x + 2, thay x = 2 được 32 − 12 + 2 = 22.",
    source: examSource(2018, "Toán", "SymPy và sai phân số"),
    source_url: "",
    verified: true,
    year: 2018,
    kind: "calculus.derivative_at",
    data: { expression: "x**4 - 3*x**2 + 2*x", variable: "x", point: "2" },
  },
  {
    code: "TOAN-009",
    subject: "toan",
    topic: "Dãy số",
    difficulty: "co-ban",
    statement: "Cấp số nhân có a₁ = 1, công bội q = 2. Tính tổng 6 số hạng đầu.",
    choices: ["A. 31", "B. 63", "C. 64", "D. 127"],
    official_answer: "63",
    solution: "S₆ = a₁(q⁶ − 1)/(q − 1) = (64 − 1)/1 = 63.",
    source: practiceSource("Toán 12", "SymPy và cộng trực tiếp 6 số hạng"),
    source_url: "",
    verified: true,
    year: null,
    kind: "sequence.geometric_sum",
    data: { a1: "1", ratio: "2", n: "6" },
  },
  {
    code: "TOAN-010",
    subject: "toan",
    topic: "Phương trình",
    difficulty: "co-ban",
    statement: "Giải phương trình x² − 7x + 12 = 0.",
    choices: null,
    official_answer: "x = 3, 4",
    solution: "Phân tích (x−3)(x−4) = 0 nên x = 3 hoặc x = 4.",
    source: examSource(2018, "Toán", "SymPy và thay ngược vào phương trình"),
    source_url: "",
    verified: true,
    year: 2018,
    kind: "algebra.solve_equation",
    data: { equation: "x**2 - 7*x + 12 = 0", variable: "x", constraints: [] },
  },
  {
    code: "TOAN-011",
    subject: "toan",
    topic: "Tích phân",
    difficulty: "co-ban",
    statement: "Tính ∫₁² 2x dx.",
    choices: ["A. 1", "B. 2", "C. 3", "D. 4"],
    official_answer: "3",
    solution: "Nguyên hàm F(x) = x², suy ra F(2) − F(1) = 4 − 1 = 3.",
    source: examSource(2020, "Toán", "SymPy và tích phân số"),
    source_url: "",
    verified: true,
    year: 2020,
    kind: "calculus.definite_integral",
    data: { expression: "2*x", variable: "x", lower: "1", upper: "2" },
  },
  {
    code: "TOAN-012",
    subject: "toan",
    topic: "Dãy số",
    difficulty: "nang-cao",
    statement: "Cấp số nhân có a₁ = 3, công bội q = 2. Tính tổng 5 số hạng đầu.",
    choices: null,
    official_answer: "93",
    solution: "S₅ = 3(2⁵ − 1)/(2 − 1) = 93.",
    source: examSource(2022, "Toán", "SymPy và cộng trực tiếp 5 số hạng"),
    source_url: "",
    verified: true,
    year: 2022,
    kind: "sequence.geometric_sum",
    data: { a1: "3", ratio: "2", n: "5" },
  },
  {
    code: "LY-001",
    subject: "ly",
    topic: "Dao động cơ",
    difficulty: "co-ban",
    statement: "Một vật dao động điều hòa có phương trình x = 5cos(2πt) cm. Tính tần số dao động.",
    choices: ["A. 0.5 Hz", "B. 1 Hz", "C. 2 Hz", "D. 2π Hz"],
    official_answer: "1",
    solution: "ω = 2π rad/s mà ω = 2πf nên f = 1 Hz.",
    source: practiceSource("Vật lí 12", "SymPy và đối chiếu ω = 2πf"),
    source_url: "",
    verified: true,
    year: null,
    kind: "physics.shm",
    data: { expression: "5*cos(2*pi*t)", variable: "t", quantity: "frequency" },
  },
  {
    code: "LY-002",
    subject: "ly",
    topic: "Sóng cơ",
    difficulty: "co-ban",
    statement: "Sóng âm có tần số 50 Hz, tốc độ 340 m/s. Tính bước sóng.",
    choices: null,
    official_answer: "6.8",
    solution: "λ = v/f = 340/50 = 6.8 m.",
    source: examSource(2024, "Lý", "SymPy và kiểm tra đơn vị"),
    source_url: "",
    verified: true,
    year: 2024,
    kind: "physics.wave",
    data: { speed: "340", frequency: "50", quantity: "wavelength" },
  },
  {
    code: "LY-003",
    subject: "ly",
    topic: "Điện & Hạt nhân",
    difficulty: "co-ban",
    statement: "Hai điện trở 6 Ω và 3 Ω mắc song song. Tính điện trở tương đương.",
    choices: ["A. 9 Ω", "B. 2 Ω", "C. 4.5 Ω", "D. 18 Ω"],
    official_answer: "2",
    solution: "R = R₁R₂/(R₁+R₂) = 18/9 = 2 Ω.",
    source: examSource(2023, "Lý", "SymPy và công thức nghịch đảo"),
    source_url: "",
    verified: true,
    year: 2023,
    kind: "physics.resistors",
    data: { r1: "6", r2: "3", connection: "parallel", quantity: "equivalent" },
  },
  {
    code: "LY-004",
    subject: "ly",
    topic: "Điện & Hạt nhân",
    difficulty: "co-ban",
    statement: "Điện trở 10 Ω mắc vào hiệu điện thế 12 V. Tính công suất tiêu thụ.",
    choices: ["A. 1.2 W", "B. 12 W", "C. 14.4 W", "D. 120 W"],
    official_answer: "14.4",
    solution: "P = U²/R = 144/10 = 14.4 W.",
    source: examSource(2022, "Lý", "SymPy và hai công thức công suất"),
    source_url: "",
    verified: true,
    year: 2022,
    kind: "physics.ohm",
    data: { u: "12", r: "10", quantity: "power" },
  },
  {
    code: "LY-005",
    subject: "ly",
    topic: "Điện & Hạt nhân",
    difficulty: "nang-cao",
    statement: "Chất phóng xạ có chu kỳ bán rã 10 ngày. Sau 30 ngày, phần còn lại là bao nhiêu?",
    choices: ["A. 1/2", "B. 1/4", "C. 1/8", "D. 1/16"],
    official_answer: "1/8",
    solution: "Số chu kỳ n = 30/10 = 3, phần còn lại = (1/2)³ = 1/8.",
    source: examSource(2021, "Lý", "SymPy và luật phóng xạ"),
    source_url: "",
    verified: true,
    year: 2021,
    kind: "physics.half_life",
    data: { half_life: "10", elapsed: "30", quantity: "fraction" },
  },
  {
    code: "LY-006",
    subject: "ly",
    topic: "Cơ học",
    difficulty: "nang-cao",
    statement: "Vật ném xiên với v₀ = 20 m/s, góc 45°, lấy g = 10 m/s². Tính tầm xa.",
    choices: ["A. 20 m", "B. 40 m", "C. 20√2 m", "D. 80 m"],
    official_answer: "40",
    solution: "R = v₀² sin(2θ)/g = 400·1/10 = 40 m.",
    source: examSource(2020, "Lý", "SymPy và tách thành phần chuyển động"),
    source_url: "",
    verified: true,
    year: 2020,
    kind: "physics.projectile",
    data: { v0: "20", angle_deg: "45", g: "10", quantity: "range" },
  },
  {
    code: "LY-007",
    subject: "ly",
    topic: "Cơ học",
    difficulty: "co-ban",
    statement: "Vật chuyển động thẳng biến đổi đều với v₀ = 4 m/s, a = 3 m/s². Tính quãng đường sau 5 s.",
    choices: null,
    official_answer: "57.5",
    solution: "s = v₀t + ½at² = 20 + 37.5 = 57.5 m.",
    source: examSource(2019, "Lý", "SymPy và kiểm tra bằng v trung bình"),
    source_url: "",
    verified: true,
    year: 2019,
    kind: "physics.kinematics",
    data: { u: "4", a: "3", t: "5", quantity: "distance" },
  },
  {
    code: "LY-008",
    subject: "ly",
    topic: "Cơ học",
    difficulty: "nang-cao",
    statement: "Khối lượng 2 kg vận tốc 3 m/s va chạm mềm vào khối lượng 1 kg đứng yên. Tính vận tốc sau va chạm.",
    choices: null,
    official_answer: "2",
    solution: "V = (m₁v₁ + m₂v₂)/(m₁+m₂) = 6/3 = 2 m/s.",
    source: examSource(2018, "Lý", "SymPy và bảo toàn động lượng"),
    source_url: "",
    verified: true,
    year: 2018,
    kind: "physics.collision",
    data: { m1: "2", v1: "3", m2: "1", v2: "0" },
  },
  {
    code: "LY-009",
    subject: "ly",
    topic: "Cơ học",
    difficulty: "nang-cao",
    statement: "Vật ném xiên v₀ = 20 m/s, góc 45°, g = 10 m/s². Tính độ cao cực đại.",
    choices: null,
    official_answer: "10",
    solution: "H = v₀²sin²θ/(2g) = 400·0.5/20 = 10 m.",
    source: practiceSource("Vật lí 12", "SymPy và phân tích chuyển động thẳng đứng"),
    source_url: "",
    verified: true,
    year: null,
    kind: "physics.projectile",
    data: { v0: "20", angle_deg: "45", g: "10", quantity: "max_height" },
  },
  {
    code: "LY-010",
    subject: "ly",
    topic: "Sóng cơ",
    difficulty: "co-ban",
    statement: "Sóng âm truyền với tốc độ 330 m/s, tần số 50 Hz. Tính bước sóng.",
    choices: ["A. 6.6 m", "B. 8.8 m", "C. 66 m", "D. 3.3 m"],
    official_answer: "6.6",
    solution: "λ = v/f = 330/50 = 6.6 m.",
    source: examSource(2019, "Lý", "SymPy và kiểm tra v = fλ"),
    source_url: "",
    verified: true,
    year: 2019,
    kind: "physics.wave",
    data: { speed: "330", frequency: "50", quantity: "wavelength" },
  },
  {
    code: "LY-011",
    subject: "ly",
    topic: "Điện & Hạt nhân",
    difficulty: "co-ban",
    statement: "Điện trở 5 Ω mắc vào hiệu điện thế 20 V. Tính cường độ dòng điện.",
    choices: null,
    official_answer: "4",
    solution: "I = U/R = 20/5 = 4 A.",
    source: examSource(2021, "Lý", "SymPy và định luật Ohm"),
    source_url: "",
    verified: true,
    year: 2021,
    kind: "physics.ohm",
    data: { u: "20", r: "5", quantity: "current" },
  },
  {
    code: "LY-012",
    subject: "ly",
    topic: "Cơ học",
    difficulty: "co-ban",
    statement: "Vật bắt đầu chuyển động thẳng biến đổi đều từ v₀ = 0, gia tốc 2 m/s². Tính quãng đường sau 5 s.",
    choices: ["A. 10 m", "B. 20 m", "C. 25 m", "D. 50 m"],
    official_answer: "25",
    solution: "s = ½at² = ½·2·25 = 25 m.",
    source: examSource(2023, "Lý", "SymPy và kiểm tra bằng v trung bình"),
    source_url: "",
    verified: true,
    year: 2023,
    kind: "physics.kinematics",
    data: { u: "0", a: "2", t: "5", quantity: "distance" },
  },
  {
    code: "TIN-001",
    subject: "tin",
    topic: "Hệ đếm & Dữ liệu",
    difficulty: "co-ban",
    statement: "Viết số 25 ở hệ thập phân sang hệ nhị phân.",
    choices: ["A. 10011", "B. 11001", "C. 10101", "D. 11101"],
    official_answer: "11001",
    solution: "25 = 16 + 8 + 1 = 11001₂.",
    source: practiceSource("Tin học 12", "Python và đổi ngược về thập phân"),
    source_url: "",
    verified: true,
    year: null,
    kind: "cs.base_convert",
    data: { value: "25", from_base: "10", to_base: "2" },
  },
  {
    code: "TIN-002",
    subject: "tin",
    topic: "Hệ đếm & Dữ liệu",
    difficulty: "nang-cao",
    statement: "Với biểu thức logic (A and B) or not C, có bao nhiêu dòng trong bảng chân giá trị cho kết quả True?",
    choices: ["A. 3", "B. 4", "C. 5", "D. 6"],
    official_answer: "5",
    solution: "C = 0 cho 4 dòng đúng; C = 1 cần A = B = 1 cho thêm 1 dòng. Tổng 5 dòng.",
    source: examSource(2024, "Tin học", "Python liệt kê toàn bộ bảng chân giá trị"),
    source_url: "",
    verified: true,
    year: 2024,
    kind: "cs.boolean_count",
    data: { expression: "(A and B) or not C", variables: ["A", "B", "C"] },
  },
  {
    code: "TIN-003",
    subject: "tin",
    topic: "Python",
    difficulty: "co-ban",
    statement: "Đoạn chương trình sau in ra số nào?\ns = 0\nfor i in range(1, 5):\n    s = s + i\nprint(s)",
    choices: ["A. 6", "B. 10", "C. 15", "D. 4"],
    official_answer: "10",
    solution: "range(1,5) chạy i = 1, 2, 3, 4 nên s = 1+2+3+4 = 10.",
    source: examSource(2023, "Tin học", "Python sandbox và tự tính tổng"),
    source_url: "",
    verified: true,
    year: 2023,
    kind: "cs.python_trace",
    data: { code: "s = 0\nfor i in range(1, 5):\n    s = s + i\nprint(s)" },
  },
  {
    code: "TIN-004",
    subject: "tin",
    topic: "Thuật toán",
    difficulty: "nang-cao",
    statement: "Dùng tìm kiếm nhị phân trên dãy đã sắp xếp [1, 3, 5, 7, 9, 11, 13] để tìm 9. Cần bao nhiêu lần so sánh?",
    choices: ["A. 1", "B. 2", "C. 3", "D. 4"],
    official_answer: "3",
    solution: "So sánh với 7, sau đó 11, cuối cùng 9: tổng 3 lần.",
    source: examSource(2022, "Tin học", "Python mô phỏng từng bước"),
    source_url: "",
    verified: true,
    year: 2022,
    kind: "cs.binary_search",
    data: { array: "[1, 3, 5, 7, 9, 11, 13]", target: "9", quantity: "comparisons" },
  },
  {
    code: "TIN-005",
    subject: "tin",
    topic: "Thuật toán",
    difficulty: "nang-cao",
    statement: "Sắp xếp dãy [5, 1, 4, 2, 8] bằng thuật toán bọt bóng. Cần bao nhiêu lần đổi chỗ?",
    choices: ["A. 3", "B. 4", "C. 5", "D. 6"],
    official_answer: "4",
    solution: "Số lần đổi chỗ bằng số nghịch thế: (5,1), (5,4), (5,2), (4,2) → 4.",
    source: examSource(2021, "Tin học", "Python và đếm nghịch thế độc lập"),
    source_url: "",
    verified: true,
    year: 2021,
    kind: "cs.bubble_sort",
    data: { array: "[5, 1, 4, 2, 8]", quantity: "swaps" },
  },
  {
    code: "TIN-006",
    subject: "tin",
    topic: "Thuật toán",
    difficulty: "olympiad",
    statement: "Cho F(0) = F(1) = 1 và F(n) = F(n−1) + F(n−2). Tính F(6) bằng đệ quy naïve. Hàm được gọi bao nhiêu lần (kể cả lời gọi ban đầu)?",
    choices: ["A. 15", "B. 20", "C. 25", "D. 32"],
    official_answer: "25",
    solution: "Gọi T(n) là số lần gọi: T(0)=T(1)=1, T(2)=3, T(3)=5, T(4)=9, T(5)=15, T(6)=25.",
    source: examSource(2020, "Tin học", "Python truy hồi và công thức T(n)"),
    source_url: "",
    verified: true,
    year: 2020,
    kind: "cs.fibonacci_calls",
    data: { n: "6", base: "1" },
  },
  {
    code: "TIN-007",
    subject: "tin",
    topic: "Thuật toán",
    difficulty: "co-ban",
    statement: "Dùng đệ quy tính 5! (với 0! = 1). Kết quả bằng bao nhiêu?",
    choices: ["A. 24", "B. 60", "C. 120", "D. 720"],
    official_answer: "120",
    solution: "5! = 5·4·3·2·1 = 120.",
    source: examSource(2019, "Tin học", "Python math.factorial"),
    source_url: "",
    verified: true,
    year: 2019,
    kind: "cs.factorial",
    data: { n: "5" },
  },
  {
    code: "TIN-008",
    subject: "tin",
    topic: "Python",
    difficulty: "co-ban",
    statement: "Chuỗi \"A man, a plan, a canal: Panama\" có phải là chuỗi đối xứng (palindrome) khi bỏ qua dấu và chữ hoa không?",
    choices: ["A. True", "B. False"],
    official_answer: "True",
    solution: "Sau khi chuẩn hóa ta được 'amanaplanacanalpanama', đọc xuôi và ngược giống nhau.",
    source: examSource(2018, "Tin học", "Python chuẩn hóa và đảo chuỗi"),
    source_url: "",
    verified: true,
    year: 2018,
    kind: "cs.palindrome",
    data: { text: "A man, a plan, a canal: Panama" },
  },
  {
    code: "TIN-009",
    subject: "tin",
    topic: "Hệ đếm & Dữ liệu",
    difficulty: "nang-cao",
    statement: "Tính kết quả của phép toán bitwise: 12 AND 10 (viết ở hệ thập phân).",
    choices: ["A. 2", "B. 8", "C. 10", "D. 14"],
    official_answer: "8",
    solution: "12 = 1100₂, 10 = 1010₂. AND theo từng bit cho 1000₂ = 8.",
    source: practiceSource("Tin học 12", "Python bitwise và kiểm tra ở hệ nhị phân"),
    source_url: "",
    verified: true,
    year: null,
    kind: "cs.bitwise",
    data: { a: "12", b: "10", op: "and" },
  },
  {
    code: "TIN-010",
    subject: "tin",
    topic: "Hệ đếm & Dữ liệu",
    difficulty: "co-ban",
    statement: "Viết số 31 ở hệ thập phân sang hệ thập lục phân.",
    choices: ["A. 1E", "B. 1F", "C. 31", "D. 37"],
    official_answer: "1F",
    solution: "31 = 16 + 15 = 1F₁₆.",
    source: examSource(2018, "Tin học", "Python và đổi ngược về thập phân"),
    source_url: "",
    verified: true,
    year: 2018,
    kind: "cs.base_convert",
    data: { value: "31", from_base: "10", to_base: "16" },
  },
  {
    code: "TIN-011",
    subject: "tin",
    topic: "Hệ đếm & Dữ liệu",
    difficulty: "co-ban",
    statement: "Tính kết quả của phép toán bitwise: 7 XOR 3.",
    choices: ["A. 4", "B. 5", "C. 7", "D. 10"],
    official_answer: "4",
    solution: "7 = 111₂, 3 = 011₂. XOR theo từng bit cho 100₂ = 4.",
    source: examSource(2020, "Tin học", "Python bitwise và kiểm tra ở hệ nhị phân"),
    source_url: "",
    verified: true,
    year: 2020,
    kind: "cs.bitwise",
    data: { a: "7", b: "3", op: "xor" },
  },
  {
    code: "TIN-012",
    subject: "tin",
    topic: "Thuật toán",
    difficulty: "co-ban",
    statement: "Sắp xếp dãy [3, 1, 2] bằng thuật toán bọt bóng. Cần bao nhiêu lần đổi chỗ?",
    choices: ["A. 1", "B. 2", "C. 3", "D. 4"],
    official_answer: "2",
    solution: "Nghịch thế là (3,1) và (3,2) nên cần 2 lần đổi chỗ.",
    source: examSource(2022, "Tin học", "Python và đếm nghịch thế độc lập"),
    source_url: "",
    verified: true,
    year: 2022,
    kind: "cs.bubble_sort",
    data: { array: "[3, 1, 2]", quantity: "swaps" },
  },
];

type SeedProblem = Omit<Problem, "id" | "created_at">;

function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

function fraction(numerator: number, denominator: number): string {
  const divisor = gcd(numerator, denominator);
  const top = numerator / divisor;
  const bottom = denominator / divisor;
  return bottom === 1 ? String(top) : `${top}/${bottom}`;
}

function binaryComparisons(values: number[], target: number): number {
  let left = 0;
  let right = values.length - 1;
  let count = 0;
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    count += 1;
    if (values[mid] === target) break;
    if (values[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return count;
}

function bubbleSwaps(values: number[]): number {
  const array = [...values];
  let swaps = 0;
  for (let i = 0; i < array.length; i += 1) {
    for (let j = 0; j < array.length - 1 - i; j += 1) {
      if (array[j] > array[j + 1]) {
        [array[j], array[j + 1]] = [array[j + 1], array[j]];
        swaps += 1;
      }
    }
  }
  return swaps;
}

function fibonacciCalls(n: number): number {
  if (n <= 1) return 1;
  let previous = 1;
  let current = 1;
  for (let i = 2; i <= n; i += 1) {
    const next = previous + current + 1;
    previous = current;
    current = next;
  }
  return current;
}

function makeExamProblem(
  subject: Subject,
  number: number,
  year: number,
  topic: string,
  difficulty: Problem["difficulty"],
  statement: string,
  choices: string[],
  officialAnswer: string,
  solution: string,
  kind: string,
  data: Record<string, unknown>,
  engine: string,
): SeedProblem {
  const names: Record<Subject, string> = { toan: "Toán", ly: "Lý", tin: "Tin học" };
  return {
    code: `${subject.toUpperCase()}-${number}`,
    subject,
    topic,
    difficulty,
    statement,
    choices,
    official_answer: officialAnswer,
    solution,
    source: examSource(year, names[subject], engine),
    source_url: "",
    verified: true,
    year,
    kind,
    data,
  };
}

/** Bổ sung đề mô phỏng trắc nghiệm phẳng các năm 2021–2024 (cấu trúc cũ, một đáp án A–D). */
function buildRecentExamProblems(): SeedProblem[] {
  const output: SeedProblem[] = [];
  const years = [2024, 2023, 2022, 2021];
  const serial = { toan: 200, ly: 200, tin: 200 };
  const push = (subject: Subject, year: number, topic: string, difficulty: Problem["difficulty"], statement: string, correct: string, wrong: string[], official: string, solution: string, kind: string, data: Record<string, unknown>, engine: string) => {
    output.push(makeExamProblem(
      subject, serial[subject]++, year, topic, difficulty, statement,
      [correct, ...wrong].map((value, index) => `${"ABCD"[index]}. ${value}`),
      official, solution, kind, data, engine,
    ));
  };

  for (let k = 0; k < years.length; k += 1) {
    const year = years[k];

    // Toán: 10 câu trắc nghiệm phủ đại số, giải tích, dãy số, xác suất.
    const ra = 1 + (k % 3);
    const rb = ra + 2 + (k % 2);
    push("toan", year, "Phương trình", "co-ban",
      `Giải phương trình x² − ${ra + rb}x + ${ra * rb} = 0.`,
      `x = ${ra}, ${rb}`, [`x = ${-ra}, ${-rb}`, `x = ${ra}, ${rb + 1}`, `x = ${ra + 1}, ${rb}`],
      `x = ${ra}, ${rb}`, `Phân tích (x−${ra})(x−${rb}) = 0 nên x = ${ra} hoặc x = ${rb}.`,
      "algebra.solve_equation", { equation: `x**2 - ${ra + rb}*x + ${ra * rb} = 0`, variable: "x", constraints: [] }, "SymPy");

    const ia = 1 + (k % 2);
    const ib = ia + 2 + (k % 3);
    push("toan", year, "Bất phương trình", "nang-cao",
      `Giải bất phương trình (x − ${ia})(x − ${ib}) > 0.`,
      `x < ${ia} hoặc x > ${ib}`, [`${ia} < x < ${ib}`, `x > ${ib}`, `x < ${ia}`],
      `x < ${ia} hoặc x > ${ib}`, `Tích hai nhân tử dương khi x nằm ngoài đoạn [${ia}; ${ib}].`,
      "algebra.solve_inequality", { expression: `(x - ${ia})*(x - ${ib})`, operator: ">", variable: "x" }, "SymPy");

    const dc = 2 + (k % 3);
    const dp = 2 + (k % 2);
    const dvalue = 3 * dp * dp - 2 * dc * dp + 2;
    push("toan", year, "Đạo hàm", "co-ban",
      `Cho f(x) = x³ − ${dc}x² + 2x. Tính f'(${dp}).`,
      String(dvalue), [String(dvalue + 1), String(dvalue - 2), String(dvalue * 2)],
      String(dvalue), `f'(x) = 3x² − ${2 * dc}x + 2, thay x = ${dp} được ${dvalue}.`,
      "calculus.derivative_at", { expression: `x**3 - ${dc}*x**2 + 2*x`, variable: "x", point: String(dp) }, "SymPy");

    const ea = 1 + (k % 3);
    push("toan", year, "Cực trị", "nang-cao",
      `Cho f(x) = x³ − ${3 * ea}x² + 2. Tìm hoành độ điểm cực tiểu.`,
      `x = ${2 * ea}`, [`x = ${ea}`, `x = ${2 * ea + 1}`, `x = 0`],
      `x = ${2 * ea}`, `f'(x) = 3x(x − ${2 * ea}) đổi dấu từ âm sang dương tại x = ${2 * ea}.`,
      "calculus.extremum", { expression: `x**3 - ${3 * ea}*x**2 + 2`, variable: "x", mode: "min" }, "SymPy");

    const integralPower = 2 + (k % 3);
    const ivalue = 2 + (k % 2);
    const coef = ivalue * (integralPower + 1);
    push("toan", year, "Tích phân", "co-ban",
      `Tính ∫₀¹ ${coef}x^${integralPower} dx.`,
      String(ivalue), [String(ivalue + 1), String(ivalue * 2), String(ivalue - 1)],
      String(ivalue), `Nguyên hàm F(x) = ${ivalue}x^${integralPower + 1}, suy ra F(1) − F(0) = ${ivalue}.`,
      "calculus.definite_integral", { expression: `${coef}*x**${integralPower}`, variable: "x", lower: "0", upper: "1" }, "SymPy");

    const ga = 1 + (k % 3);
    const gn = 4 + (k % 3);
    const gsum = ga * (2 ** gn - 1);
    push("toan", year, "Dãy số", "co-ban",
      `Cấp số nhân có a₁ = ${ga}, công bội q = 2. Tính tổng ${gn} số hạng đầu.`,
      String(gsum), [String(gsum + ga), String(gsum - 1), String(gsum * 2)],
      String(gsum), `Sₙ = ${ga}(2^${gn} − 1)/(2 − 1) = ${gsum}.`,
      "sequence.geometric_sum", { a1: String(ga), ratio: "2", n: String(gn) }, "SymPy");

    const binomialCases = [[4, 2], [5, 2], [3, 1], [6, 3], [4, 1], [5, 3]];
    const [bn, bk] = binomialCases[k];
    const bFraction = fraction(Number(binomial(bn, bk)), 2 ** bn);
    push("toan", year, "Xác suất", "co-ban",
      `Tung một đồng xu cân đối ${bn} lần. Tính xác suất được đúng ${bk} mặt ngửa.`,
      bFraction, [fraction(1, 2), fraction(Number(binomial(bn, bk)) + 1, 2 ** bn), fraction(Number(binomial(bn, bk)), 2 ** (bn - 1))],
      bFraction, `P = C(${bn},${bk})·(1/2)^${bn} = ${bFraction}.`,
      "probability.binomial", { n: String(bn), k: String(bk), p: "1/2" }, "SymPy");

    const ss = 6 + 2 * (k % 3);
    const sd = 2 + 2 * (k % 2);
    const sx = (ss + sd) / 2;
    const sy = (ss - sd) / 2;
    push("toan", year, "Hệ phương trình", "co-ban",
      `Giải hệ phương trình: x + y = ${ss}, x − y = ${sd}.`,
      `x = ${sx}, y = ${sy}`, [`x = ${sy}, y = ${sx}`, `x = ${sx + 1}, y = ${sy}`, `x = ${sx}, y = ${sy + 1}`],
      `x = ${sx}, y = ${sy}`, `Cộng hai phương trình được 2x = ${ss + sd} nên x = ${sx}, suy ra y = ${sy}.`,
      "algebra.solve_system", { equations: [`x + y = ${ss}`, `x - y = ${sd}`], variables: ["x", "y"] }, "SymPy");

    const limitVar = k % 2 === 0 ? "n" : "m";
    push("toan", year, "Giới hạn", "nang-cao",
      `Tính lim (1 + 1/${limitVar})^${limitVar} khi ${limitVar} → +∞.`,
      "E", ["0", "1", "+∞"], "E", `Theo định nghĩa số e: lim(1 + 1/${limitVar})^${limitVar} = e.`,
      "calculus.limit", { expression: `(1 + 1/${limitVar})**${limitVar}`, variable: limitVar, point: "oo" }, "SymPy");

    const exponent = 2 + (k % 4);
    push("toan", year, "Phương trình mũ", "co-ban",
      `Giải phương trình 2^x = ${2 ** exponent}.`,
      `x = ${exponent}`, [`x = ${exponent + 1}`, `x = ${2 * exponent}`, `x = ${exponent - 1}`],
      `x = ${exponent}`, `Vì ${2 ** exponent} = 2^${exponent} nên x = ${exponent}.`,
      "algebra.solve_equation", { equation: `2**x = ${2 ** exponent}`, variable: "x", constraints: [] }, "SymPy");

    // Lý: 10 câu trắc nghiệm theo các chương lớp 12.
    const omega = 2 * (2 + (k % 3));
    const shmA = 4 + (k % 3);
    const shmF = omega / 2;
    push("ly", year, "Dao động cơ", "co-ban",
      `Một vật dao động điều hòa có phương trình x = ${shmA}cos(${omega}πt) cm. Tính tần số dao động.`,
      `${shmF} Hz`, [`${omega} Hz`, `${shmF / 2} Hz`, `${2 * omega} Hz`],
      String(shmF), `ω = ${omega}π rad/s mà ω = 2πf nên f = ${shmF} Hz.`,
      "physics.shm", { expression: `${shmA}*cos(${omega}*pi*t)`, variable: "t", quantity: "frequency" }, "SymPy");

    const waveSpeed = 50 * (6 + k);
    push("ly", year, "Sóng cơ", "co-ban",
      `Sóng âm có tần số 50 Hz, tốc độ ${waveSpeed} m/s. Tính bước sóng.`,
      `${6 + k} m`, [`${waveSpeed} m`, `${50} m`, `${(6 + k) / 2} m`],
      String(6 + k), `λ = v/f = ${waveSpeed}/50 = ${6 + k} m.`,
      "physics.wave", { speed: String(waveSpeed), frequency: "50", quantity: "wavelength" }, "SymPy");

    const resistor = 2 * (2 + (k % 4));
    push("ly", year, "Điện học", "co-ban",
      `Hai điện trở ${resistor} Ω và ${resistor} Ω mắc song song. Tính điện trở tương đương.`,
      `${resistor / 2} Ω`, [`${resistor} Ω`, `${2 * resistor} Ω`, `${resistor / 4} Ω`],
      String(resistor / 2), `R = R/2 = ${resistor / 2} Ω.`,
      "physics.resistors", { r1: String(resistor), r2: String(resistor), connection: "parallel", quantity: "equivalent" }, "SymPy");

    const voltage = 12 + 3 * k;
    const power = (voltage * voltage) / 9;
    push("ly", year, "Điện học", "co-ban",
      `Điện trở 9 Ω mắc vào hiệu điện thế ${voltage} V. Tính công suất tiêu thụ.`,
      `${power} W`, [`${voltage / 9} W`, `${power / 2} W`, `${power * 2} W`],
      String(power), `P = U²/R = ${voltage}²/9 = ${power} W.`,
      "physics.ohm", { u: String(voltage), r: "9", quantity: "power" }, "SymPy");

    const halfLife = 4 + k;
    const cycles = 2 + (k % 3);
    const remaining = 2 ** cycles;
    push("ly", year, "Hạt nhân", "nang-cao",
      `Chất phóng xạ có chu kỳ bán rã ${halfLife} ngày. Sau ${halfLife * cycles} ngày, phần còn lại là bao nhiêu?`,
      `1/${remaining}`, [`1/${halfLife}`, `1/${remaining / 2}`, `1/${remaining * 2}`],
      `1/${remaining}`, `Số chu kỳ n = ${cycles}, phần còn lại = (1/2)^${cycles} = 1/${remaining}.`,
      "physics.half_life", { half_life: String(halfLife), elapsed: String(halfLife * cycles), quantity: "fraction" }, "SymPy");

    const projectileV = 10 * (1 + k);
    const rangeValue = projectileV * projectileV / 10;
    push("ly", year, "Cơ học", "nang-cao",
      `Vật ném xiên với v₀ = ${projectileV} m/s, góc 45°, lấy g = 10 m/s². Tính tầm xa.`,
      `${rangeValue} m`, [`${rangeValue / 2} m`, `${rangeValue * 2} m`, `${projectileV} m`],
      String(rangeValue), `R = v₀²/g = ${projectileV}²/10 = ${rangeValue} m.`,
      "physics.projectile", { v0: String(projectileV), angle_deg: "45", g: "10", quantity: "range" }, "SymPy");

    const kinU = 2 + (k % 3);
    const kinA = 2 * (1 + (k % 3));
    const kinS = kinU * 4 + 0.5 * kinA * 16;
    push("ly", year, "Cơ học", "co-ban",
      `Vật chuyển động thẳng biến đổi đều với v₀ = ${kinU} m/s, a = ${kinA} m/s². Tính quãng đường sau 4 s.`,
      `${kinS} m`, [`${kinS / 2} m`, `${kinS + kinU} m`, `${kinS * 2} m`],
      String(kinS), `s = v₀t + ½at² = ${kinU}·4 + ½·${kinA}·16 = ${kinS} m.`,
      "physics.kinematics", { u: String(kinU), a: String(kinA), t: "4", quantity: "distance" }, "SymPy");

    const collisionMass = 1 + (k % 3);
    const collisionV = 3 * (1 + (k % 2));
    const collisionResult = 2 * (1 + (k % 2));
    push("ly", year, "Cơ học", "nang-cao",
      `Khối lượng ${2 * collisionMass} kg vận tốc ${collisionV} m/s va chạm mềm vào khối lượng ${collisionMass} kg đứng yên. Tính vận tốc sau va chạm.`,
      `${collisionResult} m/s`, [`${collisionV} m/s`, `${collisionResult / 2} m/s`, `${collisionResult * 2} m/s`],
      String(collisionResult), `V = (m₁v₁)/(m₁+m₂) = ${2 * collisionMass}·${collisionV}/${3 * collisionMass} = ${collisionResult} m/s.`,
      "physics.collision", { m1: String(2 * collisionMass), v1: String(collisionV), m2: String(collisionMass), v2: "0" }, "SymPy");

    const amplitude = 3 + k;
    push("ly", year, "Dao động cơ", "co-ban",
      `Vật dao động điều hòa theo x = ${amplitude}cos(2πt) cm. Tính biên độ dao động.`,
      `${amplitude} cm`, [`${2 * amplitude} cm`, `${amplitude / 2} cm`, `2 cm`],
      String(amplitude), `Hệ số trước cos chính là biên độ A = ${amplitude} cm.`,
      "physics.shm", { expression: `${amplitude}*cos(2*pi*t)`, variable: "t", quantity: "amplitude" }, "SymPy");

    const currentVoltage = 20 + 5 * k;
    push("ly", year, "Điện học", "co-ban",
      `Điện trở 5 Ω mắc vào hiệu điện thế ${currentVoltage} V. Tính cường độ dòng điện.`,
      `${4 + k} A`, [`${currentVoltage} A`, `${(4 + k) / 2} A`, `${2 * (4 + k)} A`],
      String(4 + k), `I = U/R = ${currentVoltage}/5 = ${4 + k} A.`,
      "physics.ohm", { u: String(currentVoltage), r: "5", quantity: "current" }, "SymPy");

    // Tin học: 8 câu theo hướng HTML/CSS, dữ liệu, thuật toán và một đoạn Python ngắn gần đây.
    const binaryValue = [25, 31, 42, 57, 63, 73][k];
    const binaryAnswer = binaryValue.toString(2);
    push("tin", year, "Hệ đếm", "co-ban",
      `Viết số ${binaryValue} ở hệ thập phân sang hệ nhị phân.`,
      binaryAnswer, [(binaryValue + 1).toString(2), (binaryValue - 2).toString(2), binaryValue.toString(8)],
      binaryAnswer, `${binaryValue} = ${binaryAnswer}₂.`,
      "cs.base_convert", { value: String(binaryValue), from_base: "10", to_base: "2" }, "Python");

    const hexValue = [31, 45, 58, 77, 90, 255][k];
    const hexAnswer = hexValue.toString(16).toUpperCase();
    push("tin", year, "Hệ đếm", "co-ban",
      `Viết số ${hexValue} ở hệ thập phân sang hệ thập lục phân.`,
      hexAnswer, [(hexValue + 1).toString(16).toUpperCase(), hexValue.toString(2), (hexValue - 3).toString(16).toUpperCase()],
      hexAnswer, `${hexValue} = ${hexAnswer}₁₆.`,
      "cs.base_convert", { value: String(hexValue), from_base: "10", to_base: "16" }, "Python");

    const pCount = 2 + (k % 2);
    const htmlTags = `<section><h2>Đề ${year}</h2><p>Toán</p><p>Lý</p>${k % 2 ? "<p>Tin</p>" : ""}</section>`;
    push("tin", year, "HTML & Web", "co-ban",
      `Trong đoạn HTML sau có bao nhiêu thẻ p?\n${htmlTags}`,
      String(pCount), [String(pCount + 1), String(pCount - 1), "1"],
      String(pCount), `Đếm thẻ mở <p>, không đếm thẻ đóng </p>: có ${pCount} thẻ.`,
      "cs.html_tag_count", { html: htmlTags, tag: "p" }, "Python");

    const classCount = 2 + (k > 2 ? 1 : 0);
    const htmlAttrs = `<div class="khung"><p class="dau">A</p><span>B</span>${k > 2 ? '<p class="cuoi">C</p>' : ""}</div>`;
    push("tin", year, "HTML & Web", "co-ban",
      `Thuộc tính class xuất hiện bao nhiêu lần trong đoạn HTML sau?\n${htmlAttrs}`,
      String(classCount), [String(classCount + 1), String(classCount - 1), "1"],
      String(classCount), `Chỉ xét bên trong thẻ mở: class xuất hiện ${classCount} lần.`,
      "cs.html_attr_count", { html: htmlAttrs, attribute: "class" }, "Python");

    const boxWidth = [200, 180, 240, 160, 220, 260][k];
    const boxPadding = [10, 12, 8, 15, 10, 20][k];
    const boxBorder = [2, 1, 3, 2, 4, 1][k];
    const borderBox = k % 2 === 0;
    const boxTotal = borderBox ? boxWidth : boxWidth + 2 * boxPadding + 2 * boxBorder;
    const cssBox = `.hop { width: ${boxWidth}px; padding: ${boxPadding}px; border: ${boxBorder}px solid; box-sizing: ${borderBox ? "border-box" : "content-box"}; }`;
    push("tin", year, "CSS & Web", "nang-cao",
      `Tính tổng chiều rộng của phần tử .hop theo CSS sau (đơn vị px).\n${cssBox}`,
      String(boxTotal), [String(boxWidth), String(boxTotal + 2 * boxPadding), String(boxTotal - 2 * boxBorder)],
      String(boxTotal), borderBox ? `border-box nên width đã gồm padding và border: ${boxTotal}px.` : `content-box: ${boxWidth} + 2·${boxPadding} + 2·${boxBorder} = ${boxTotal}px.`,
      "cs.css_box_width", {
        width: String(boxWidth), padding_left: String(boxPadding), padding_right: String(boxPadding),
        border_left: String(boxBorder), border_right: String(boxBorder),
        box_sizing: borderBox ? "border-box" : "content-box",
      }, "Python");

    const selectorCount = 1 + (k % 2) + (k > 3 ? 1 : 0);
    const cssRules = `.box { color: red; }\n${k % 2 ? ".box { padding: 4px; }\n" : ""}h1 { font-size: 20px; }${k > 3 ? "\n.box { margin: 0; }" : ""}`;
    push("tin", year, "CSS & Web", "nang-cao",
      `Trong đoạn CSS sau, bộ chọn .box xuất hiện trong bao nhiêu quy tắc?\n${cssRules}`,
      String(selectorCount), [String(selectorCount + 1), String(selectorCount - 1), "1"],
      String(selectorCount), `Đếm các quy tắc có bộ chọn .box: ${selectorCount}.`,
      "cs.css_selector_count", { css: cssRules, selector: ".box" }, "Python");

    const searchArray = [1, 3, 5, 7, 9, 11, 13];
    const searchTarget = [9, 1, 13, 5, 7, 3][k];
    const searchCount = binaryComparisons(searchArray, searchTarget);
    push("tin", year, "Thuật toán", "nang-cao",
      `Dùng tìm kiếm nhị phân trên dãy [1, 3, 5, 7, 9, 11, 13] để tìm ${searchTarget}. Cần bao nhiêu lần so sánh?`,
      String(searchCount), [String(searchCount + 1), String(searchCount - 1), String(searchArray.length)],
      String(searchCount), `Mỗi lần lấy phần tử giữa; tổng ${searchCount} lần so sánh.`,
      "cs.binary_search", { array: `[${searchArray.join(", ")}]`, target: String(searchTarget), quantity: "comparisons" }, "Python");

    const traceN = 4 + (k % 4);
    const traceSum = traceN * (traceN + 1) / 2;
    push("tin", year, "Python gần đây", "co-ban",
      `Đoạn chương trình sau in ra số nào?\ns = 0\nfor i in range(1, ${traceN + 1}):\n    s = s + i\nprint(s)`,
      String(traceSum), [String(traceSum + traceN), String(traceSum - 1), String(traceN)],
      String(traceSum), `range(1, ${traceN + 1}) chạy i = 1..${traceN} nên s = ${traceSum}.`,
      "cs.python_trace", { code: `s = 0\nfor i in range(1, ${traceN + 1}):\n    s = s + i\nprint(s)` }, "Python sandbox");
  }

  return output;
}

// ---------------------------------------------------------------------------
// Đề thi tốt nghiệp THPT theo cấu trúc 3 phần (từ 2025):
//   Phần I  — trắc nghiệm nhiều lựa chọn (A–D, chọn một đáp án)
//   Phần II — trắc nghiệm đúng/sai (một chùm 4 ý a–d)
//   Phần III — trắc nghiệm trả lời ngắn (điền đáp án)
// ---------------------------------------------------------------------------

interface Part1Item {
  topic: string;
  difficulty: Problem["difficulty"];
  statement: string;
  options: string[];
  correct: number;
  official: string;
  solution: string;
  kind: string;
  data: Record<string, unknown>;
  engine: string;
}

interface Part2Item {
  topic: string;
  difficulty: Problem["difficulty"];
  statement: string;
  ideas: string[];
  answers: Array<"Đúng" | "Sai">;
  solution: string;
}

interface Part3Item {
  topic: string;
  difficulty: Problem["difficulty"];
  statement: string;
  official: string;
  solution: string;
  kind: string;
  data: Record<string, unknown>;
  engine: string;
}

function makeThreePartExam(
  subject: Subject,
  year: number,
  base: number,
  items: { part1: Part1Item[]; part2: Part2Item[]; part3: Part3Item[] },
  options: { tag?: string; source?: string; sourceUrl?: string } = {},
): SeedProblem[] {
  const names: Record<Subject, string> = { toan: "Toán", ly: "Lý", tin: "Tin học" };
  // Mỗi đề có một tag riêng để ngân hàng gộp câu thành đề (mặc định "toan-2026", ...).
  const examTag = options.tag ?? `${subject}-${year}`;
  const sourceLine = options.source;
  const sourceUrlLine = options.sourceUrl;
  const output: SeedProblem[] = [];
  let serial = base;
  const nextCode = () => `${subject.toUpperCase()}-${String(serial++).padStart(3, "0")}`;

  for (const item of items.part1) {
    // `correct` là ghi chú soạn đề: phương án đó phải trùng đáp án chính thức
    // (cho phép dạng "số + đơn vị" như "2 Hz" với đáp án "2").
    // Dấu trừ "−" (typographic) trong phương án quy về "-" như solver vẫn xuất.
    const dash = (value: string) => value.replace(/−/g, "-");
    const chosen = item.options[item.correct];
    const matches =
      chosen !== undefined &&
      (dash(chosen) === dash(item.official) ||
        (dash(chosen).startsWith(dash(item.official)) &&
          !/\d/.test(dash(chosen).slice(dash(item.official).length))));
    if (!matches) {
      throw new Error(
        `makeThreePartExam: phương án đúng không khớp đáp án (official=${item.official}, correct=${item.correct}: ${chosen})`,
      );
    }
    output.push({
      code: nextCode(),
      subject,
      topic: item.topic,
      difficulty: item.difficulty,
      statement: item.statement,
      choices: item.options.map((value, index) => `${"ABCD"[index]}. ${value}`),
      official_answer: item.official,
      solution: item.solution,
      source: sourceLine ?? threePartSource(year, names[subject], item.engine),
      source_url: sourceUrlLine ?? "",
      verified: true,
      year,
      part: 1,
      exam_tag: examTag,
      kind: item.kind,
      data: item.data,
    });
  }

  for (const item of items.part2) {
    output.push({
      code: nextCode(),
      subject,
      topic: item.topic,
      difficulty: item.difficulty,
      statement: item.statement,
      choices: item.ideas.map((value, index) => `${"abcd"[index]}. ${value}`),
      official_answer: item.answers.map((value, index) => `${"abcd"[index]}. ${value}`).join(", "),
      solution: item.solution,
      source: sourceLine ?? threePartSource(year, names[subject], "kiểm tra thủ công theo SGK"),
      source_url: sourceUrlLine ?? "",
      verified: true,
      year,
      part: 2,
      exam_tag: examTag,
      kind: "tracnghiem.dung-sai",
      data: { ideas: item.ideas, answers: item.answers },
    });
  }

  for (const item of items.part3) {
    output.push({
      code: nextCode(),
      subject,
      topic: item.topic,
      difficulty: item.difficulty,
      statement: item.statement,
      choices: null,
      official_answer: item.official,
      solution: item.solution,
      source: sourceLine ?? threePartSource(year, names[subject], item.engine),
      source_url: sourceUrlLine ?? "",
      verified: true,
      year,
      part: 3,
      exam_tag: examTag,
      kind: item.kind,
      data: item.data,
    });
  }

  return output;
}

function buildThreePartExams(): SeedProblem[] {
  return [
    ...makeThreePartExam("toan", 2025, 300, {
      part1: [
        {
          topic: "Logarit", difficulty: "co-ban",
          statement: "Giải phương trình log₂x + log₂(x − 2) = 3.",
          options: ["x = 4", "x = 8", "x = −2", "x = 2"],
          correct: 0, official: "x = 4",
          solution: "Điều kiện x > 2. Gom logarit: log₂[x(x − 2)] = 3 nên x² − 2x = 8 → x = 4 hoặc x = −2; loại x = −2.",
          kind: "algebra.solve_equation",
          data: { equation: "log(x, 2) + log(x - 2, 2) = 3", variable: "x", constraints: ["x > 2"] },
          engine: "SymPy",
        },
        {
          topic: "Bất phương trình", difficulty: "nang-cao",
          statement: "Giải bất phương trình (x − 1)(x − 4) < 0.",
          options: ["x < 1 hoặc x > 4", "1 < x < 4", "1 ≤ x ≤ 4", "x > 4"],
          correct: 1, official: "1 < x < 4",
          solution: "Hai nhân tử trái dấu khi x nằm trong đoạn (1; 4) nên nghiệm là 1 < x < 4.",
          kind: "algebra.solve_inequality",
          data: { expression: "(x - 1)*(x - 4)", operator: "<", variable: "x" },
          engine: "SymPy",
        },
        {
          topic: "Đạo hàm", difficulty: "co-ban",
          statement: "Cho hàm số y = 3x⁴ − 2x³ + x². Tính y′(1).",
          options: ["4", "6", "8", "10"],
          correct: 2, official: "8",
          solution: "y′ = 12x³ − 6x² + 2x nên y′(1) = 12 − 6 + 2 = 8.",
          kind: "calculus.derivative_at",
          data: { expression: "3*x**4 - 2*x**3 + x**2", variable: "x", point: "1" },
          engine: "SymPy",
        },
        {
          topic: "Cực trị", difficulty: "nang-cao",
          statement: "Cho hàm số f(x) = x³ − 12x + 2. Tìm hoành độ điểm cực tiểu của đồ thị hàm số.",
          options: ["x = −2", "x = 0", "x = 2", "x = 4"],
          correct: 2, official: "x = 2",
          solution: "f′(x) = 3x² − 12 = 3(x − 2)(x + 2). f′ đổi từ âm sang dương tại x = 2 nên đó là cực tiểu.",
          kind: "calculus.extremum",
          data: { expression: "x**3 - 12*x + 2", variable: "x", mode: "min" },
          engine: "SymPy",
        },
        {
          topic: "Tích phân", difficulty: "co-ban",
          statement: "Tính tích phân xác định ∫₀¹ (2x + 3) dx.",
          options: ["3", "4", "5", "7"],
          correct: 1, official: "4",
          solution: "Nguyên hàm F(x) = x² + 3x nên F(1) − F(0) = 1 + 3 = 4.",
          kind: "calculus.definite_integral",
          data: { expression: "2*x + 3", variable: "x", lower: "0", upper: "1" },
          engine: "SymPy",
        },
        {
          topic: "Tích phân", difficulty: "co-ban",
          statement: "Tính tích phân xác định ∫₁² 6x² dx.",
          options: ["11", "12", "13", "14"],
          correct: 3, official: "14",
          solution: "Nguyên hàm F(x) = 2x³ nên F(2) − F(1) = 16 − 2 = 14.",
          kind: "calculus.definite_integral",
          data: { expression: "6*x**2", variable: "x", lower: "1", upper: "2" },
          engine: "SymPy",
        },
        {
          topic: "Dãy số", difficulty: "co-ban",
          statement: "Cấp số nhân có a₁ = 3, công bội q = 2. Tính tổng 4 số hạng đầu tiên.",
          options: ["45", "48", "63", "93"],
          correct: 0, official: "45",
          solution: "S₄ = a₁(q⁴ − 1)/(q − 1) = 3(16 − 1) = 45.",
          kind: "sequence.geometric_sum",
          data: { a1: "3", ratio: "2", n: "4" },
          engine: "SymPy",
        },
        {
          topic: "Xác suất", difficulty: "co-ban",
          statement: "Tung một đồng xu cân đối 6 lần. Tính xác suất được đúng 2 mặt ngửa.",
          options: ["15/64", "5/16", "15/32", "1/2"],
          correct: 0, official: "15/64",
          solution: "P = C(6,2)·(1/2)⁶ = 15/64.",
          kind: "probability.binomial",
          data: { n: "6", k: "2", p: "1/2" },
          engine: "SymPy",
        },
        {
          topic: "Hệ phương trình", difficulty: "co-ban",
          statement: "Giải hệ phương trình: x + y = 7 và x − y = 1.",
          options: ["x = 3, y = 4", "x = 4, y = −3", "x = 4, y = 3", "x = 2, y = 5"],
          correct: 2, official: "x = 4, y = 3",
          solution: "Cộng hai phương trình: 2x = 8 nên x = 4, suy ra y = 3.",
          kind: "algebra.solve_system",
          data: { equations: ["x + y = 7", "x - y = 1"], variables: ["x", "y"] },
          engine: "SymPy",
        },
        {
          topic: "Giới hạn", difficulty: "nang-cao",
          statement: "Tính giới hạn lim(x→2) (x² − 4)/(x − 2).",
          options: ["0", "1", "2", "4"],
          correct: 3, official: "4",
          solution: "Với x ≠ 2 thì (x² − 4)/(x − 2) = x + 2, suy ra giới hạn bằng 4.",
          kind: "calculus.limit",
          data: { expression: "(x**2 - 4)/(x - 2)", variable: "x", point: "2" },
          engine: "SymPy",
        },
        {
          topic: "Phương trình mũ", difficulty: "co-ban",
          statement: "Giải phương trình 2ˣ = 128.",
          options: ["x = 5", "x = 6", "x = 7", "x = 8"],
          correct: 2, official: "x = 7",
          solution: "128 = 2⁷ nên x = 7.",
          kind: "algebra.solve_equation",
          data: { equation: "2**x = 128", variable: "x", constraints: [] },
          engine: "SymPy",
        },
        {
          topic: "Phương trình mũ", difficulty: "co-ban",
          statement: "Giải phương trình 5ˣ = 625.",
          options: ["x = 1", "x = 2", "x = 3", "x = 4"],
          correct: 3, official: "x = 4",
          solution: "625 = 5⁴ nên x = 4.",
          kind: "algebra.solve_equation",
          data: { equation: "5**x = 625", variable: "x", constraints: [] },
          engine: "SymPy",
        },
      ],
      part2: [
        {
          topic: "Hàm số & đạo hàm", difficulty: "nang-cao",
          statement: "Xét hàm số y = x³ − 3x được xác định trên ℝ.",
          ideas: [
            "Đạo hàm của hàm số là y′ = 3x² − 3.",
            "Hàm số nghịch biến trên khoảng (−1; 1).",
            "Hàm số có cực đại tại x = 1.",
            "Hàm số nhận giá trị nhỏ nhất bằng −2 trên ℝ.",
          ],
          answers: ["Đúng", "Đúng", "Sai", "Sai"],
          solution: "y′ = 3x² − 3 = 3(x − 1)(x + 1); y′ < 0 trên (−1; 1) nên hàm nghịch biến; y′ đổi từ âm sang dương tại x = 1 nên x = 1 là cực tiểu; với x → −∞ thì y → −∞ nên không có giá trị nhỏ nhất.",
        },
        {
          topic: "Dãy số", difficulty: "co-ban",
          statement: "Xét cấp số nhân có u₁ = 2 và công bội q = 3.",
          ideas: [
            "Công thức tổng quát của dãy là uₙ = 2·3ⁿ⁻¹.",
            "Số hạng thứ ba của dãy bằng 12.",
            "Dãy số đồng biến vì công bội q = 3 > 1.",
            "Tổng ba số hạng đầu của dãy bằng 26.",
          ],
          answers: ["Đúng", "Sai", "Đúng", "Đúng"],
          solution: "uₙ = 2·3ⁿ⁻¹ nên u₃ = 2·9 = 18; dãy đồng biến; S₃ = 2 + 6 + 18 = 26.",
        },
        {
          topic: "Tích phân", difficulty: "nang-cao",
          statement: "Xét những khẳng định sau về tích phân xác định.",
          ideas: [
            "Tích phân xác định ∫₀¹ 2x dx bằng 2.",
            "Nếu F′(x) = f(x) trên [a; b] thì ∫ₐᵇ f(x) dx = F(b) − F(a).",
            "Tích phân xác định ∫₀² 4 dx bằng 4.",
            "Giá trị của tích phân xác định không phụ thuộc cách chọn nguyên hàm.",
          ],
          answers: ["Sai", "Đúng", "Sai", "Đúng"],
          solution: "∫₀¹ 2x dx = [x²]₀¹ = 1; ∫₀² 4 dx = 4·2 = 8; nguyên hàm khác nhau chỉ chênh nhau một hằng số nên giá trị tích phân không đổi.",
        },
        {
          topic: "Xác suất", difficulty: "co-ban",
          statement: "Tung một đồng xu cân đối hai lần, xét các khẳng định sau.",
          ideas: [
            "Không gian mẫu có 4 kết quả bằng nhau.",
            "Xác suất được đúng 2 mặt ngửa bằng 1/4.",
            "Xác suất được ít nhất 1 mặt ngửa bằng 1/2.",
            "Hai biến cố “được đúng 1 mặt ngửa” và “được 2 mặt ngửa” là hai biến cố xung khắc.",
          ],
          answers: ["Đúng", "Đúng", "Sai", "Đúng"],
          solution: "Không gian mẫu {HH, HT, TH, TT} gồm 4 kết quả; P(được 2 mặt ngửa) = 1/4; P(được ít nhất 1 mặt ngửa) = 3/4; hai biến cố không thể cùng xảy ra nên xung khắc.",
        },
      ],
      part3: [
        {
          topic: "Đạo hàm", difficulty: "co-ban",
          statement: "Cho hàm số f(x) = x³ − 3x² + 8x. Tính f′(2)………",
          official: "8",
          solution: "f′(x) = 3x² − 6x + 8 nên f′(2) = 12 − 12 + 8 = 8.",
          kind: "calculus.derivative_at",
          data: { expression: "x**3 - 3*x**2 + 8*x", variable: "x", point: "2" },
          engine: "SymPy",
        },
        {
          topic: "Tích phân", difficulty: "co-ban",
          statement: "Tính tích phân xác định ∫₀³ 2x dx………",
          official: "9",
          solution: "Nguyên hàm F(x) = x² nên F(3) − F(0) = 9.",
          kind: "calculus.definite_integral",
          data: { expression: "2*x", variable: "x", lower: "0", upper: "3" },
          engine: "SymPy",
        },
        {
          topic: "Dãy số", difficulty: "co-ban",
          statement: "Cấp số nhân có a₁ = 4, công bội q = 2. Tính tổng 5 số hạng đầu………",
          official: "124",
          solution: "S₅ = 4(2⁵ − 1)/(2 − 1) = 4·31 = 124.",
          kind: "sequence.geometric_sum",
          data: { a1: "4", ratio: "2", n: "5" },
          engine: "SymPy",
        },
        {
          topic: "Xác suất", difficulty: "co-ban",
          statement: "Tung một đồng xu cân đối 5 lần. Tính xác suất được đúng 3 mặt ngửa………",
          official: "5/16",
          solution: "P = C(5,3)·(1/2)⁵ = 10/32 = 5/16.",
          kind: "probability.binomial",
          data: { n: "5", k: "3", p: "1/2" },
          engine: "SymPy",
        },
        {
          topic: "Giới hạn", difficulty: "nang-cao",
          statement: "Tính giới hạn lim(x→2) (x² − 4)/(x − 2)………",
          official: "4",
          solution: "(x² − 4)/(x − 2) = x + 2 với x ≠ 2 nên giới hạn bằng 4.",
          kind: "calculus.limit",
          data: { expression: "(x**2 - 4)/(x - 2)", variable: "x", point: "2" },
          engine: "SymPy",
        },
        {
          topic: "Cực trị", difficulty: "nang-cao",
          statement: "Cho hàm số f(x) = x² − 8x + 5. Tìm hoành độ điểm cực tiểu………",
          official: "x = 4",
          solution: "f′(x) = 2x − 8 = 0 ⇔ x = 4; f′ đổi từ âm sang dương nên x = 4 là cực tiểu.",
          kind: "calculus.extremum",
          data: { expression: "x**2 - 8*x + 5", variable: "x", mode: "min" },
          engine: "SymPy",
        },
      ],
    }),
    ...makeThreePartExam("toan", 2026, 400, {
      part1: [
        {
          topic: "Logarit", difficulty: "co-ban",
          statement: "Giải phương trình log₂x + log₂(x − 4) = 5.",
          options: ["x = 4", "x = 6", "x = 8", "x = 16"],
          correct: 2, official: "x = 8",
          solution: "Điều kiện x > 4. Gom logarit: log₂[x(x − 4)] = 5 nên x² − 4x = 32 → x = 8 hoặc x = −4; loại x = −4.",
          kind: "algebra.solve_equation",
          data: { equation: "log(x, 2) + log(x - 4, 2) = 5", variable: "x", constraints: ["x > 4"] },
          engine: "SymPy",
        },
        {
          topic: "Bất phương trình", difficulty: "nang-cao",
          statement: "Giải bất phương trình (x + 2)(x − 5) > 0.",
          options: ["x < −2 hoặc x > 5", "−2 < x < 5", "x ≥ −2 và x ≤ 5", "x > 5"],
          correct: 0, official: "x < -2 hoặc x > 5",
          solution: "Hai nhân tử cùng dấu khi x < −2 hoặc x > 5 nên đó là tập nghiệm.",
          kind: "algebra.solve_inequality",
          data: { expression: "(x + 2)*(x - 5)", operator: ">", variable: "x" },
          engine: "SymPy",
        },
        {
          topic: "Đạo hàm", difficulty: "co-ban",
          statement: "Cho hàm số y = 2x⁴ + x³ − 6x. Tính y′(1).",
          options: ["2", "3", "4", "5"],
          correct: 3, official: "5",
          solution: "y′ = 8x³ + 3x² − 6 nên y′(1) = 8 + 3 − 6 = 5.",
          kind: "calculus.derivative_at",
          data: { expression: "2*x**4 + x**3 - 6*x", variable: "x", point: "1" },
          engine: "SymPy",
        },
        {
          topic: "Cực trị", difficulty: "nang-cao",
          statement: "Cho hàm số f(x) = −x² + 6x + 1. Tìm hoành độ điểm cực đại của đồ thị hàm số.",
          options: ["x = −3", "x = 0", "x = 3", "x = 6"],
          correct: 2, official: "x = 3",
          solution: "f′(x) = −2x + 6 = 0 ⇔ x = 3; f′ đổi từ dương sang âm tại x = 3 nên đó là cực đại.",
          kind: "calculus.extremum",
          data: { expression: "-x**2 + 6*x + 1", variable: "x", mode: "max" },
          engine: "SymPy",
        },
        {
          topic: "Tích phân", difficulty: "co-ban",
          statement: "Tính tích phân xác định ∫₀² (4x + 1) dx.",
          options: ["8", "9", "10", "12"],
          correct: 2, official: "10",
          solution: "Nguyên hàm F(x) = 2x² + x nên F(2) − F(0) = 8 + 2 = 10.",
          kind: "calculus.definite_integral",
          data: { expression: "4*x + 1", variable: "x", lower: "0", upper: "2" },
          engine: "SymPy",
        },
        {
          topic: "Tích phân", difficulty: "co-ban",
          statement: "Tính tích phân xác định ∫₀² 3x dx.",
          options: ["6", "7", "8", "9"],
          correct: 0, official: "6",
          solution: "Nguyên hàm F(x) = 3x²/2 nên F(2) − F(0) = 6.",
          kind: "calculus.definite_integral",
          data: { expression: "3*x", variable: "x", lower: "0", upper: "2" },
          engine: "SymPy",
        },
        {
          topic: "Dãy số", difficulty: "co-ban",
          statement: "Cấp số nhân có a₁ = 5, công bội q = 3. Tính tổng 4 số hạng đầu tiên.",
          options: ["180", "200", "210", "245"],
          correct: 1, official: "200",
          solution: "S₄ = 5(3⁴ − 1)/(3 − 1) = 5·80/2 = 200.",
          kind: "sequence.geometric_sum",
          data: { a1: "5", ratio: "3", n: "4" },
          engine: "SymPy",
        },
        {
          topic: "Xác suất", difficulty: "co-ban",
          statement: "Tung một đồng xu cân đối 5 lần. Tính xác suất được đúng 2 mặt ngửa.",
          options: ["1/4", "5/16", "3/8", "1/2"],
          correct: 1, official: "5/16",
          solution: "P = C(5,2)·(1/2)⁵ = 10/32 = 5/16.",
          kind: "probability.binomial",
          data: { n: "5", k: "2", p: "1/2" },
          engine: "SymPy",
        },
        {
          topic: "Hệ phương trình", difficulty: "co-ban",
          statement: "Giải hệ phương trình: 2x + y = 10 và x − y = 2.",
          options: ["x = 2, y = 4", "x = 4, y = −2", "x = 4, y = 2", "x = 3, y = 4"],
          correct: 2, official: "x = 4, y = 2",
          solution: "Cộng hai phương trình: 3x = 12 nên x = 4, suy ra y = 2.",
          kind: "algebra.solve_system",
          data: { equations: ["2*x + y = 10", "x - y = 2"], variables: ["x", "y"] },
          engine: "SymPy",
        },
        {
          topic: "Giới hạn", difficulty: "nang-cao",
          statement: "Tính giới hạn lim(n→+∞) (1 + 1/n)ⁿ.",
          options: ["0", "1", "E", "+∞"],
          correct: 2, official: "E",
          solution: "Theo định nghĩa số e: lim(n→+∞) (1 + 1/n)ⁿ = e.",
          kind: "calculus.limit",
          data: { expression: "(1 + 1/n)**n", variable: "n", point: "oo" },
          engine: "SymPy",
        },
        {
          topic: "Phương trình mũ", difficulty: "co-ban",
          statement: "Giải phương trình 3ˣ = 81.",
          options: ["x = 3", "x = 4", "x = 5", "x = 9"],
          correct: 1, official: "x = 4",
          solution: "81 = 3⁴ nên x = 4.",
          kind: "algebra.solve_equation",
          data: { equation: "3**x = 81", variable: "x", constraints: [] },
          engine: "SymPy",
        },
        {
          topic: "Phương trình mũ", difficulty: "co-ban",
          statement: "Giải phương trình 10ˣ = 10000.",
          options: ["x = 1", "x = 2", "x = 3", "x = 4"],
          correct: 3, official: "x = 4",
          solution: "10000 = 10⁴ nên x = 4.",
          kind: "algebra.solve_equation",
          data: { equation: "10**x = 10000", variable: "x", constraints: [] },
          engine: "SymPy",
        },
      ],
      part2: [
        {
          topic: "Hàm số mũ & logarit", difficulty: "co-ban",
          statement: "Xét hàm số y = 2ˣ và các khẳng định sau.",
          ideas: [
            "Hàm số đồng biến trên ℝ.",
            "Đồ thị hàm số đi qua điểm (2; 8).",
            "Phương trình 2ˣ = −4 không có nghiệm.",
            "log₂8 = 3.",
          ],
          answers: ["Đúng", "Sai", "Đúng", "Đúng"],
          solution: "2ˣ luôn dương và đồng biến; 2² = 4 ≠ 8 nên đồ thị đi qua (2; 4); 2ˣ > 0 nên phương trình vô nghiệm; 2³ = 8 nên log₂8 = 3.",
        },
        {
          topic: "Hệ phương trình", difficulty: "co-ban",
          statement: "Xét hệ phương trình: x + y = 5 và x − y = 1.",
          ideas: [
            "Nghiệm của hệ là x = 3, y = 2.",
            "Tích hai nghiệm của hệ bằng 12.",
            "Hệ phương trình có vô số nghiệm.",
            "Thay x = 3, y = 2 vào cả hai phương trình đều thỏa mãn.",
          ],
          answers: ["Đúng", "Sai", "Sai", "Đúng"],
          solution: "Cộng hai phương trình: 2x = 6 nên x = 3, y = 2; tích hai nghiệm bằng 6; hệ có đúng một nghiệm duy nhất.",
        },
        {
          topic: "Tích phân", difficulty: "nang-cao",
          statement: "Xét những khẳng định sau về tích phân xác định.",
          ideas: [
            "Tích phân xác định ∫₁² (2x + 1) dx bằng 4.",
            "Tích phân xác định ∫₀³ 6 dx bằng 18.",
            "Tích phân xác định ∫₀¹ x² dx bằng 1/3.",
            "Tích phân xác định ∫₋₁¹ x dx bằng 1.",
          ],
          answers: ["Đúng", "Đúng", "Đúng", "Sai"],
          solution: "[x² + x]₁² = 6 − 2 = 4; 6·3 = 18; [x³/3]₀¹ = 1/3; hàm x là hàm lẻ nên ∫₋₁¹ x dx = 0.",
        },
        {
          topic: "Xác suất", difficulty: "co-ban",
          statement: "Tung một viên xúc xắc cân đối một lần, xét các khẳng định sau.",
          ideas: [
            "Xác suất ra mặt 5 bằng 1/6.",
            "Xác suất ra số chẵn bằng 1/2.",
            "Xác suất ra số lẻ lớn hơn 1/2.",
            "Hai biến cố “ra mặt 2” và “ra mặt 4” là hai biến cố xung khắc.",
          ],
          answers: ["Đúng", "Đúng", "Sai", "Đúng"],
          solution: "Có 6 mặt bằng nhau nên P(mặt 5) = 1/6; {2, 4, 6} cho P = 3/6 = 1/2; số lẻ cũng có xác suất 1/2 bằng nhau; hai biến cố không thể cùng xảy ra.",
        },
      ],
      part3: [
        {
          topic: "Đạo hàm", difficulty: "co-ban",
          statement: "Cho hàm số f(x) = x⁴ − 4x². Tính f′(2)………",
          official: "16",
          solution: "f′(x) = 4x³ − 8x nên f′(2) = 32 − 16 = 16.",
          kind: "calculus.derivative_at",
          data: { expression: "x**4 - 4*x**2", variable: "x", point: "2" },
          engine: "SymPy",
        },
        {
          topic: "Tích phân", difficulty: "co-ban",
          statement: "Tính tích phân xác định ∫₁⁴ 3x² dx………",
          official: "63",
          solution: "Nguyên hàm F(x) = x³ nên F(4) − F(1) = 64 − 1 = 63.",
          kind: "calculus.definite_integral",
          data: { expression: "3*x**2", variable: "x", lower: "1", upper: "4" },
          engine: "SymPy",
        },
        {
          topic: "Dãy số", difficulty: "nang-cao",
          statement: "Cấp số nhân có a₁ = 3, công bội q = −2. Tính tổng 5 số hạng đầu………",
          official: "33",
          solution: "S₅ = 3·(1 − (−2)⁵)/(1 − (−2)) = 3·33/3 = 33.",
          kind: "sequence.geometric_sum",
          data: { a1: "3", ratio: "-2", n: "5" },
          engine: "SymPy",
        },
        {
          topic: "Xác suất", difficulty: "co-ban",
          statement: "Tung một đồng xu cân đối 4 lần. Tính xác suất được đúng 3 mặt ngửa………",
          official: "1/4",
          solution: "P = C(4,3)·(1/2)⁴ = 4/16 = 1/4.",
          kind: "probability.binomial",
          data: { n: "4", k: "3", p: "1/2" },
          engine: "SymPy",
        },
        {
          topic: "Giới hạn", difficulty: "nang-cao",
          statement: "Tính giới hạn lim(x→1) (x² − 1)/(x − 1)………",
          official: "2",
          solution: "(x² − 1)/(x − 1) = x + 1 với x ≠ 1 nên giới hạn bằng 2.",
          kind: "calculus.limit",
          data: { expression: "(x**2 - 1)/(x - 1)", variable: "x", point: "1" },
          engine: "SymPy",
        },
        {
          topic: "Cực trị", difficulty: "nang-cao",
          statement: "Cho hàm số f(x) = −x² + 10x − 3. Tìm hoành độ điểm cực đại………",
          official: "x = 5",
          solution: "f′(x) = −2x + 10 = 0 ⇔ x = 5; f′ đổi từ dương sang âm nên x = 5 là cực đại.",
          kind: "calculus.extremum",
          data: { expression: "-x**2 + 10*x - 3", variable: "x", mode: "max" },
          engine: "SymPy",
        },
      ],
    }),
    ...makeThreePartExam("tin", 2025, 300, {
      part1: [
        {
          topic: "Hệ đếm", difficulty: "co-ban",
          statement: "Viết số 173 ở hệ thập phân sang hệ thập lục phân.",
          options: ["A3", "AD", "B3", "DA"],
          correct: 1, official: "AD",
          solution: "173 = 10·16 + 13 nên 173₁₀ = AD₁₆.",
          kind: "cs.base_convert",
          data: { value: "173", from_base: "10", to_base: "16" },
          engine: "Python",
        },
        {
          topic: "Hệ đếm", difficulty: "co-ban",
          statement: "Viết số 101101 ở hệ nhị phân sang hệ thập phân.",
          options: ["43", "47", "53", "45"],
          correct: 3, official: "45",
          solution: "101101₂ = 32 + 8 + 4 + 1 = 45₁₀.",
          kind: "cs.base_convert",
          data: { value: "101101", from_base: "2", to_base: "10" },
          engine: "Python",
        },
        {
          topic: "Hệ đếm", difficulty: "co-ban",
          statement: "Viết số 64 ở hệ thập phân sang hệ nhị phân.",
          options: ["1000000", "100000", "1100000", "1000001"],
          correct: 0, official: "1000000",
          solution: "64 = 2⁶ nên 64₁₀ = 1000000₂.",
          kind: "cs.base_convert",
          data: { value: "64", from_base: "10", to_base: "2" },
          engine: "Python",
        },
        {
          topic: "HTML & Web", difficulty: "co-ban",
          statement: "Trong đoạn HTML sau có bao nhiêu thẻ p?\n<div><p>Toán</p><p>Lý</p><p>Tin</p></div>",
          options: ["1", "2", "3", "4"],
          correct: 2, official: "3",
          solution: "Đếm thẻ mở <p>: có 3; không đếm thẻ đóng </p>.",
          kind: "cs.html_tag_count",
          data: { html: "<div><p>Toán</p><p>Lý</p><p>Tin</p></div>", tag: "p" },
          engine: "Python",
        },
        {
          topic: "HTML & Web", difficulty: "co-ban",
          statement: "Thuộc tính class xuất hiện bao nhiêu lần trong đoạn HTML sau?\n<div class=\"khung\"><p class=\"dau\">A</p><span>B</span></div>",
          options: ["1", "2", "3", "4"],
          correct: 1, official: "2",
          solution: "Chỉ xét trong thẻ mở: class xuất hiện ở div và p, tổng 2 lần.",
          kind: "cs.html_attr_count",
          data: { html: "<div class=\"khung\"><p class=\"dau\">A</p><span>B</span></div>", attribute: "class" },
          engine: "Python",
        },
        {
          topic: "CSS & Web", difficulty: "nang-cao",
          statement: "Tính tổng chiều rộng của phần tử .hop theo CSS sau (đơn vị px).\n.hop { width: 180px; padding: 10px; border: 2px solid; box-sizing: content-box; }",
          options: ["180", "200", "204", "224"],
          correct: 2, official: "204",
          solution: "content-box: 180 + 2·10 + 2·2 = 204px.",
          kind: "cs.css_box_width",
          data: {
            width: "180", padding_left: "10", padding_right: "10",
            border_left: "2", border_right: "2", box_sizing: "content-box",
          },
          engine: "Python",
        },
        {
          topic: "CSS & Web", difficulty: "nang-cao",
          statement: "Trong đoạn CSS sau, bộ chọn .box xuất hiện trong bao nhiêu quy tắc?\n.box { color: red; }\nh1 { font-size: 20px; }\n.box { padding: 4px; }",
          options: ["1", "2", "3", "4"],
          correct: 1, official: "2",
          solution: "Có hai quy tắc dùng bộ chọn .box; quy tắc h1 không được tính.",
          kind: "cs.css_selector_count",
          data: { css: ".box { color: red; }\nh1 { font-size: 20px; }\n.box { padding: 4px; }", selector: ".box" },
          engine: "Python",
        },
        {
          topic: "CSS & Web", difficulty: "nang-cao",
          statement: "Tính tổng chiều rộng của phần tử .hop theo CSS sau (đơn vị px).\n.hop { width: 200px; padding: 10px; border: 2px solid; box-sizing: border-box; }",
          options: ["200", "224", "204", "220"],
          correct: 0, official: "200",
          solution: "border-box nên width = 200px đã gồm padding và border.",
          kind: "cs.css_box_width",
          data: {
            width: "200", padding_left: "10", padding_right: "10",
            border_left: "2", border_right: "2", box_sizing: "border-box",
          },
          engine: "Python",
        },
        {
          topic: "Thuật toán", difficulty: "nang-cao",
          statement: "Dùng tìm kiếm nhị phân trên dãy [2, 5, 8, 11, 14, 17, 20, 23, 26, 29] để tìm 29. Cần bao nhiêu lần so sánh?",
          options: ["2", "3", "4", "5"],
          correct: 2, official: "4",
          solution: "Các lần lấy phần tử giữa: 14 → 23 → 26 → 29 nên cần 4 lần so sánh.",
          kind: "cs.binary_search",
          data: { array: "[2, 5, 8, 11, 14, 17, 20, 23, 26, 29]", target: "29", quantity: "comparisons" },
          engine: "Python",
        },
        {
          topic: "Thuật toán", difficulty: "nang-cao",
          statement: "Sắp xếp dãy [7, 3, 9, 1, 5] bằng thuật toán bọt bóng. Cần bao nhiêu lần đổi chỗ?",
          options: ["5", "6", "7", "8"],
          correct: 1, official: "6",
          solution: "Số lần đổi chỗ bằng số nghịch thế của dãy: 6.",
          kind: "cs.bubble_sort",
          data: { array: "[7, 3, 9, 1, 5]", quantity: "swaps" },
          engine: "Python",
        },
        {
          topic: "CSS & Web", difficulty: "nang-cao",
          statement: "Tính tổng chiều rộng của phần tử .hop theo CSS sau (đơn vị px).\n.hop { width: 240px; padding: 8px; border: 3px solid; box-sizing: content-box; }",
          options: ["240", "248", "262", "256"],
          correct: 2, official: "262",
          solution: "content-box: 240 + 2·8 + 2·3 = 262px.",
          kind: "cs.css_box_width",
          data: {
            width: "240", padding_left: "8", padding_right: "8",
            border_left: "3", border_right: "3", box_sizing: "content-box",
          },
          engine: "Python",
        },
        {
          topic: "Bảng chân giá trị", difficulty: "nang-cao",
          statement: "Số dòng có giá trị True trong bảng chân giá trị của biểu thức (A and B) or not C (với các biến A, B, C) là bao nhiêu?",
          options: ["4", "5", "6", "7"],
          correct: 1, official: "5",
          solution: "Khi C sai thì biểu thức đúng (4 dòng); khi C đúng cần A và B cùng đúng (1 dòng); tổng cộng 5 dòng.",
          kind: "cs.boolean_count",
          data: { expression: "(A and B) or not C", variables: ["A", "B", "C"] },
          engine: "Python",
        },
      ],
      part2: [
        {
          topic: "Hệ đếm", difficulty: "co-ban",
          statement: "Xét các khẳng định về hệ đếm.",
          ideas: [
            "Số 13 ở hệ thập phân viết ở hệ nhị phân là 1101.",
            "Cơ số 16 còn gọi là hệ thập lục phân.",
            "Trong hệ nhị phân chỉ có hai chữ số 0 và 1.",
            "Số 101 ở hệ nhị phân bằng 7 ở hệ thập phân.",
          ],
          answers: ["Đúng", "Đúng", "Đúng", "Sai"],
          solution: "13 = 8 + 4 + 1 = 1101₂; cơ số 16 là hệ thập lục phân; hệ nhị phân chỉ có 0 và 1; 101₂ = 4 + 1 = 5₁₀.",
        },
        {
          topic: "HTML & Web", difficulty: "co-ban",
          statement: "Xét các khẳng định về HTML và CSS.",
          ideas: [
            "Thuộc tính id phải là duy nhất trong một trang HTML.",
            "Thẻ <img> là thẻ rỗng, không cần thẻ đóng.",
            "CSS dùng để xác định nội dung văn bản của trang web.",
            "Với box-sizing: border-box, chiều rộng khai báo đã gồm padding và border.",
          ],
          answers: ["Đúng", "Đúng", "Sai", "Đúng"],
          solution: "id là định danh duy nhất; img là thẻ rỗng; HTML mô tả nội dung còn CSS mô tả trình bày; border-box gồm cả padding và border trong width.",
        },
        {
          topic: "Logic", difficulty: "nang-cao",
          statement: "Xét các khẳng định về logic luận lý.",
          ideas: [
            "Phép toán OR cho kết quả True khi cả hai vế đều là False.",
            "Phép toán NOT đảo ngược giá trị logic của vế mà nó tác dụng.",
            "Hai biến cố xung khắc là hai biến cố có thể cùng xảy ra trong một phép thử.",
            "Biểu thức (A or B) and not A tương đương với B and not A.",
          ],
          answers: ["Sai", "Đúng", "Sai", "Đúng"],
          solution: "OR chỉ cho False khi cả hai vế đều False; NOT đảo giá trị; hai biến cố xung khắc không thể cùng xảy ra; (A ∨ B) ∧ ¬A = ¬A ∧ B.",
        },
        {
          topic: "Thuật toán", difficulty: "nang-cao",
          statement: "Xét các khẳng định về thuật toán tìm kiếm và sắp xếp.",
          ideas: [
            "Thuật toán tìm kiếm nhị phân chỉ áp dụng được cho dãy đã sắp xếp.",
            "Thuật toán bọt bóng đổi chỗ các phần tử bất kỳ trong dãy, không theo thứ tự.",
            "Số lần đổi chỗ của thuật toán bọt bóng bằng số nghịch thế của dãy ban đầu.",
            "Độ phức tạp của thuật toán tìm kiếm nhị phân là O(log n).",
          ],
          answers: ["Đúng", "Sai", "Đúng", "Đúng"],
          solution: "Nhị phân yêu cầu dãy có thứ tự; bọt bóng chỉ đổi chỗ hai phần tử kề nhau; số đổi chỗ = số nghịch thế; mỗi bước loại khoảng một nửa số phần tử nên O(log n).",
        },
      ],
      part3: [
        {
          topic: "Hệ đếm", difficulty: "co-ban",
          statement: "Viết số 100 ở hệ thập phân sang hệ nhị phân………",
          official: "1100100",
          solution: "100 = 64 + 32 + 4 nên 100₁₀ = 1100100₂.",
          kind: "cs.base_convert",
          data: { value: "100", from_base: "10", to_base: "2" },
          engine: "Python",
        },
        {
          topic: "Hệ đếm", difficulty: "co-ban",
          statement: "Viết số 110000 ở hệ nhị phân sang hệ thập phân………",
          official: "48",
          solution: "110000₂ = 32 + 16 = 48₁₀.",
          kind: "cs.base_convert",
          data: { value: "110000", from_base: "2", to_base: "10" },
          engine: "Python",
        },
        {
          topic: "Bitwise", difficulty: "co-ban",
          statement: "Tính giá trị thập phân của biểu thức 50 XOR 17………",
          official: "35",
          solution: "50 = 110010₂, 17 = 010001₂; XOR được 100011₂ = 35.",
          kind: "cs.bitwise",
          data: { a: "50", b: "17", op: "xor" },
          engine: "Python",
        },
        {
          topic: "CSS & Web", difficulty: "nang-cao",
          statement: "Tính tổng chiều rộng của phần tử .hop theo CSS sau (đơn vị px).………\n.hop { width: 220px; padding: 12px; border: 1px solid; box-sizing: content-box; }",
          official: "246",
          solution: "content-box: 220 + 2·12 + 2·1 = 246px.",
          kind: "cs.css_box_width",
          data: {
            width: "220", padding_left: "12", padding_right: "12",
            border_left: "1", border_right: "1", box_sizing: "content-box",
          },
          engine: "Python",
        },
        {
          topic: "Bảng chân giá trị", difficulty: "nang-cao",
          statement: "Số dòng có giá trị True trong bảng chân giá trị của biểu thức (A and not B) or (not A and B) (với các biến A, B) là bao nhiêu?………",
          official: "2",
          solution: "Biểu thức đúng khi A và B khác giá trị: (A, B) = (0, 1) và (1, 0) nên có 2 dòng.",
          kind: "cs.boolean_count",
          data: { expression: "(A and not B) or (not A and B)", variables: ["A", "B"] },
          engine: "Python",
        },
        {
          topic: "Thuật toán", difficulty: "nang-cao",
          statement: "Dùng tìm kiếm nhị phân trên dãy [1, 4, 7, 10, 13, 16, 19] để tìm 19. Cần bao nhiêu lần so sánh?………",
          official: "3",
          solution: "Các bước so sánh: 10 < 19, 16 < 19, 19 = 19 nên cần 3 lần so sánh.",
          kind: "cs.binary_search",
          data: { array: "[1, 4, 7, 10, 13, 16, 19]", target: "19", quantity: "comparisons" },
          engine: "Python",
        },
      ],
    }),
    ...makeThreePartExam("tin", 2026, 400, {
      part1: [
        {
          topic: "Hệ đếm", difficulty: "co-ban",
          statement: "Viết số 85 ở hệ thập phân sang hệ thập lục phân.",
          options: ["55", "45", "54", "65"],
          correct: 0, official: "55",
          solution: "85 = 5·16 + 5 nên 85₁₀ = 55₁₆.",
          kind: "cs.base_convert",
          data: { value: "85", from_base: "10", to_base: "16" },
          engine: "Python",
        },
        {
          topic: "Hệ đếm", difficulty: "co-ban",
          statement: "Viết số 11111111 ở hệ nhị phân sang hệ thập phân.",
          options: ["254", "256", "255", "127"],
          correct: 2, official: "255",
          solution: "11111111₂ = 2⁸ − 1 = 255₁₀.",
          kind: "cs.base_convert",
          data: { value: "11111111", from_base: "2", to_base: "10" },
          engine: "Python",
        },
        {
          topic: "Hệ đếm", difficulty: "co-ban",
          statement: "Viết số 1000 ở hệ thập phân sang hệ bát phân.",
          options: ["1740", "1700", "1560", "1750"],
          correct: 3, official: "1750",
          solution: "1000 = 1·8³ + 7·8² + 5·8 + 0 nên 1000₁₀ = 1750₈.",
          kind: "cs.base_convert",
          data: { value: "1000", from_base: "10", to_base: "8" },
          engine: "Python",
        },
        {
          topic: "HTML & Web", difficulty: "co-ban",
          statement: "Trong đoạn HTML sau có bao nhiêu thẻ li?\n<ul><li>Toán</li><li>Lý</li><li>Tin</li><li>Đọc thêm</li></ul>",
          options: ["2", "3", "4", "5"],
          correct: 2, official: "4",
          solution: "Đếm thẻ mở <li>: có 4; thẻ đóng </li> không được tính.",
          kind: "cs.html_tag_count",
          data: { html: "<ul><li>Toán</li><li>Lý</li><li>Tin</li><li>Đọc thêm</li></ul>", tag: "li" },
          engine: "Python",
        },
        {
          topic: "HTML & Web", difficulty: "co-ban",
          statement: "Thuộc tính class xuất hiện bao nhiêu lần trong đoạn HTML sau?\n<header class=\"top\"><nav class=\"menu\">Home</nav></header><p class=\"note\">Ghi chú</p>",
          options: ["1", "2", "3", "4"],
          correct: 2, official: "3",
          solution: "Lần lượt ở header, nav và p: tổng 3 lần; chuỗi bên trong nội dung không được tính.",
          kind: "cs.html_attr_count",
          data: { html: "<header class=\"top\"><nav class=\"menu\">Home</nav></header><p class=\"note\">Ghi chú</p>", attribute: "class" },
          engine: "Python",
        },
        {
          topic: "Python", difficulty: "co-ban",
          statement: "Đoạn chương trình Python sau in ra giá trị nào?\nprint(7 * 3 % 4)",
          options: ["0", "2", "1", "4"],
          correct: 2, official: "1",
          solution: "7 × 3 = 21; 21 chia 4 dư 1 nên chương trình in ra 1.",
          kind: "cs.python_trace",
          data: { code: "print(7 * 3 % 4)" },
          engine: "Python sandbox",
        },
        {
          topic: "CSS & Web", difficulty: "nang-cao",
          statement: "Trong đoạn CSS sau, bộ chọn .item xuất hiện trong bao nhiêu quy tắc?\n.item { color: blue; }\np { margin: 0; }\n.item, .note { padding: 4px; }\n.item { border: 1px solid; }",
          options: ["1", "2", "3", "4"],
          correct: 2, official: "3",
          solution: "Quy tắc thứ nhất, quy tắc có nhiều bộ chọn và quy tắc cuối đều dùng .item, tổng 3.",
          kind: "cs.css_selector_count",
          data: { css: ".item { color: blue; }\np { margin: 0; }\n.item, .note { padding: 4px; }\n.item { border: 1px solid; }", selector: ".item" },
          engine: "Python",
        },
        {
          topic: "CSS & Web", difficulty: "nang-cao",
          statement: "Tính tổng chiều rộng của phần tử .hop theo CSS sau (đơn vị px).\n.hop { width: 180px; padding: 12px; border: 3px solid; box-sizing: content-box; }",
          options: ["180", "192", "210", "204"],
          correct: 2, official: "210",
          solution: "content-box: 180 + 2·12 + 2·3 = 210px.",
          kind: "cs.css_box_width",
          data: {
            width: "180", padding_left: "12", padding_right: "12",
            border_left: "3", border_right: "3", box_sizing: "content-box",
          },
          engine: "Python",
        },
        {
          topic: "Thuật toán", difficulty: "nang-cao",
          statement: "Dùng tìm kiếm nhị phân trên dãy [4, 8, 12, 16, 20, 24, 28] để tìm 28. Cần bao nhiêu lần so sánh?",
          options: ["3", "2", "4", "5"],
          correct: 0, official: "3",
          solution: "Các lần lấy phần tử giữa: 16 → 24 → 28 nên cần 3 lần so sánh.",
          kind: "cs.binary_search",
          data: { array: "[4, 8, 12, 16, 20, 24, 28]", target: "28", quantity: "comparisons" },
          engine: "Python",
        },
        {
          topic: "Thuật toán", difficulty: "nang-cao",
          statement: "Sắp xếp dãy [6, 5, 4, 3, 2, 1] bằng thuật toán bọt bóng. Cần bao nhiêu lần đổi chỗ?",
          options: ["10", "12", "14", "15"],
          correct: 3, official: "15",
          solution: "Dãy ngược hoàn toàn nên số nghịch thế = 6·5/2 = 15.",
          kind: "cs.bubble_sort",
          data: { array: "[6, 5, 4, 3, 2, 1]", quantity: "swaps" },
          engine: "Python",
        },
        {
          topic: "CSS & Web", difficulty: "nang-cao",
          statement: "Trong đoạn CSS sau, bộ chọn .card xuất hiện trong bao nhiêu quy tắc?\n.card { width: 200px; }\nh2 { color: red; }\n.card { padding: 8px; }\n.card, .title { margin: 0; }",
          options: ["1", "2", "3", "4"],
          correct: 2, official: "3",
          solution: "Có 3 quy tắc chứa bộ chọn .card (quy tắc cuối liệt kê cả .title).",
          kind: "cs.css_selector_count",
          data: { css: ".card { width: 200px; }\nh2 { color: red; }\n.card { padding: 8px; }\n.card, .title { margin: 0; }", selector: ".card" },
          engine: "Python",
        },
        {
          topic: "Bảng chân giá trị", difficulty: "nang-cao",
          statement: "Số dòng có giá trị True trong bảng chân giá trị của biểu thức not (A and B) (với các biến A, B) là bao nhiêu?",
          options: ["2", "3", "4", "1"],
          correct: 1, official: "3",
          solution: "Chỉ dòng A = B = True cho kết quả False; ba dòng còn lại cho True nên có 3 dòng.",
          kind: "cs.boolean_count",
          data: { expression: "not (A and B)", variables: ["A", "B"] },
          engine: "Python",
        },
      ],
      part2: [
        {
          topic: "Hệ đếm", difficulty: "co-ban",
          statement: "Xét các khẳng định về hệ đếm.",
          ideas: [
            "Số 64 ở hệ thập phân bằng 2⁶ nên ở hệ nhị phân là 1000000.",
            "Để đổi từ nhị phân sang thập phân, ta nhân từng bit với lũy thừa của 2 rồi cộng lại.",
            "Số FF ở hệ cơ số 16 bằng 255 ở hệ thập phân.",
            "Hệ cơ số 8 gọi là hệ bát phân, sử dụng các chữ số từ 0 đến 9.",
          ],
          answers: ["Đúng", "Đúng", "Đúng", "Sai"],
          solution: "64 = 2⁶ = 1000000₂; đổi cơ số 2 → 10 nhân với lũy thừa của 2; FF₁₆ = 15·16 + 15 = 255₁₀; hệ bát phân chỉ dùng chữ số 0–7.",
        },
        {
          topic: "HTML & Web", difficulty: "co-ban",
          statement: "Xét các khẳng định về HTML và CSS.",
          ideas: [
            "Thẻ <a href=\"...\"> được dùng để tạo liên kết đến trang khác.",
            "Thuộc tính class có thể được dùng cho nhiều phần tử trong cùng một trang.",
            "Trong CSS, bộ chọn #id dùng để chọn phần tử có thuộc tính id tương ứng.",
            "Thuộc tính padding dùng để tạo khoảng cách bên ngoài viền của phần tử.",
          ],
          answers: ["Đúng", "Đúng", "Đúng", "Sai"],
          solution: "a href tạo liên kết; class dùng được cho nhiều phần tử; #id chọn theo id; padding nằm bên trong viền, margin mới nằm ngoài viền.",
        },
        {
          topic: "Logic", difficulty: "nang-cao",
          statement: "Xét các khẳng định về logic luận lý và xác suất.",
          ideas: [
            "Biểu thức A xor A luôn cho kết quả False với mọi giá trị của A.",
            "Hai biểu thức logic tương đương khi có cùng bảng chân giá trị.",
            "Nếu P ⇒ Q đúng thì Q ⇒ P cũng luôn đúng.",
            "Nếu hai biến cố A, B xung khắc thì P(A ∪ B) = P(A) + P(B).",
          ],
          answers: ["Đúng", "Đúng", "Sai", "Đúng"],
          solution: "A xor A luôn bằng 0; tương đương logic nghĩa là trùng bảng chân giá trị; đảo của một mệnh đề đúng không luôn đúng; với hai biến cố xung khắc thì xác suất của tổng bằng tổng xác suất.",
        },
        {
          topic: "Thuật toán", difficulty: "nang-cao",
          statement: "Xét các khẳng định về thuật toán và cấu trúc dữ liệu.",
          ideas: [
            "Giai thừa của 0 được định nghĩa bằng 1 (0! = 1).",
            "Đệ quy Fibonacci naïve thỏa mãn T(n) = T(n−1) + T(n−2) + 1 với T(0) = T(1) = 1.",
            "Độ phức tạp xấu nhất của thuật toán bọt bóng là O(n²).",
            "Tìm kiếm nhị phân hoạt động hiệu quả trên dãy bất kỳ, không cần sắp xếp.",
          ],
          answers: ["Đúng", "Đúng", "Đúng", "Sai"],
          solution: "0! = 1 là quy ước; mỗi lời gọi Fibonacci gọi hai lời gọi con + 1 phép tính; bọt bóng xấu nhất đổi chỗ O(n²) lần; tìm kiếm nhị phân yêu cầu dãy đã sắp xếp.",
        },
      ],
      part3: [
        {
          topic: "Hệ đếm", difficulty: "co-ban",
          statement: "Viết số 250 ở hệ thập phân sang hệ thập lục phân………",
          official: "FA",
          solution: "250 = 15·16 + 10 nên 250₁₀ = FA₁₆.",
          kind: "cs.base_convert",
          data: { value: "250", from_base: "10", to_base: "16" },
          engine: "Python",
        },
        {
          topic: "Hệ đếm", difficulty: "co-ban",
          statement: "Viết số 10101001 ở hệ nhị phân sang hệ thập phân………",
          official: "169",
          solution: "10101001₂ = 128 + 32 + 8 + 1 = 169₁₀.",
          kind: "cs.base_convert",
          data: { value: "10101001", from_base: "2", to_base: "10" },
          engine: "Python",
        },
        {
          topic: "Bitwise", difficulty: "co-ban",
          statement: "Tính giá trị thập phân của biểu thức 102 OR 15………",
          official: "111",
          solution: "102 = 1100110₂, 15 = 0000111₂; OR được 1101111₂ = 111.",
          kind: "cs.bitwise",
          data: { a: "102", b: "15", op: "or" },
          engine: "Python",
        },
        {
          topic: "CSS & Web", difficulty: "nang-cao",
          statement: "Tính tổng chiều rộng của phần tử .hop theo CSS sau (đơn vị px).………\n.hop { width: 260px; padding: 10px; border: 2px solid; box-sizing: border-box; }",
          official: "260",
          solution: "border-box nên width đã gồm padding và border, tổng chiều rộng là 260px.",
          kind: "cs.css_box_width",
          data: {
            width: "260", padding_left: "10", padding_right: "10",
            border_left: "2", border_right: "2", box_sizing: "border-box",
          },
          engine: "Python",
        },
        {
          topic: "Bảng chân giá trị", difficulty: "nang-cao",
          statement: "Số dòng có giá trị True trong bảng chân giá trị của biểu thức A and (B or C) (với các biến A, B, C) là bao nhiêu?………",
          official: "3",
          solution: "Chỉ khi A đúng: có 3 trong 4 cặp (B, C) làm B or C đúng nên tổng cộng 3 dòng.",
          kind: "cs.boolean_count",
          data: { expression: "A and (B or C)", variables: ["A", "B", "C"] },
          engine: "Python",
        },
        {
          topic: "HTML & Web", difficulty: "co-ban",
          statement: "Trong đoạn HTML sau có bao nhiêu thẻ p?………\n<main><p>A</p><p>B</p><section><p>C</p></section></main>",
          official: "3",
          solution: "Đếm thẻ mở <p>: ở main có 2 thẻ và trong section có 1 thẻ, tổng 3.",
          kind: "cs.html_tag_count",
          data: { html: "<main><p>A</p><p>B</p><section><p>C</p></section></main>", tag: "p" },
          engine: "Python",
        },
      ],
    }),
    // Đề sưu tầm: Đề thi tốt nghiệp THPT năm 2026 (Toán, mã đề 0101) theo Format mới,
    // nội dung và lời giải lấy từ Ban chuyên môn Loigiaihay.com, hiệu đính lại đáp án.
    ...makeThreePartExam("toan", 2026, 500, {
      part1: [
        {
          topic: "Dãy số – Cấp số cộng", difficulty: "co-ban",
          statement: "Cho cấp số cộng (uₙ) có u₁ = 5 và công sai d = −1. Giá trị của u₂ bằng",
          options: ["4", "−5", "5", "−4"],
          correct: 0, official: "4",
          solution: "Phương pháp: Áp dụng công thức số hạng tổng quát của cấp số cộng. Cách giải: uₙ = u₁ + (n − 1)d nên u₂ = u₁ + d = 5 + (−1) = 4.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hàm số & đạo hàm", difficulty: "co-ban",
          statement: "Cho các hàm số y = f(x) và y = g(x) có đạo hàm trên tập số thực ℝ thỏa mãn f′(x) = x và g′(x) = x². Đạo hàm của hàm số y = f(x) + g(x) là",
          options: ["3x", "1 + x²", "x + x²", "1 + 2x"],
          correct: 2, official: "x + x²",
          solution: "Phương pháp: Tính chất đạo hàm của tổng hai hàm số. Cách giải: y′ = f′(x) + g′(x) = x + x².",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Tích phân", difficulty: "co-ban",
          statement: "Cho ∫f(x)dx = sin x + C. Phát biểu nào sau đây là đúng?",
          options: ["3x + cos x + C", "3x + sin x + C", "3x − cos x + C", "3x − sin x + C"],
          correct: 1, official: "3x + sin x + C",
          solution: "Phương pháp: Tính chất của tích phân. Cách giải: ∫(3 + f(x))dx = ∫3dx + ∫f(x)dx = 3x + sin x + C.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Logarit", difficulty: "co-ban",
          statement: "Nghiệm của phương trình log₃(x − 1) = 1 là",
          options: ["x = 2", "x = 3", "x = 5", "x = 4"],
          correct: 3, official: "x = 4",
          solution: "Phương pháp: Biến đổi logarit về dạng đồng dạng. Cách giải: log₃(x − 1) = 1 ⟺ x − 1 = 3¹ với điều kiện x − 1 > 0, suy ra x = 4.",
          kind: "algebra.solve_equation",
          data: { equation: "log(x - 1, 3) = 1", variable: "x", constraints: ["x > 1"] },
          engine: "SymPy",
        },
        {
          topic: "Hình học không gian – vectơ", difficulty: "co-ban",
          statement: "Trong không gian với hệ tọa độ Oxyz, cho hai điểm A(1; 5; 1) và B(3; 3; 1). Vectơ $\\overrightarrow{AB}$ có tọa độ là",
          options: ["(2; −2; 0)", "(−2; 2; 0)", "(4; 8; 2)", "(2; 4; 1)"],
          correct: 0, official: "(2; −2; 0)",
          solution: "Phương pháp: Công thức tọa độ vectơ. Cách giải: $\\overrightarrow{AB}$ = (3 − 1; 3 − 5; 1 − 1) = (2; −2; 0).",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Xác suất – biến cố độc lập", difficulty: "co-ban",
          statement: "Cho hai biến cố độc lập A và B có xác suất thỏa mãn P(A) = 0.5 và P(B) = 0.4. Giá trị của P(AB) bằng",
          options: ["0.8", "0.1", "0.9", "0.2"],
          correct: 3, official: "0.2",
          solution: "Phương pháp: Xác suất của tích hai biến cố độc lập. Cách giải: P(AB) = P(A) × P(B) = 0.5 × 0.4 = 0.2.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hình học không gian – vectơ", difficulty: "co-ban",
          statement: "Cho hình lập phương ABCD.A′B′C′D′. Vectơ nào sau đây bằng vectơ $\\overrightarrow{AB}$?",
          options: ["$\\overrightarrow{AA′}$", "$\\overrightarrow{D′C′}$", "$\\overrightarrow{CD}$", "$\\overrightarrow{AD}$"],
          correct: 1, official: "$\\overrightarrow{D′C′}$",
          solution: "Phương pháp: Hai vectơ bằng nhau khi cùng độ dài và cùng hướng. Cách giải: Trong hình lập phương, AB song song với D′C′ và cùng chiều nên $\\overrightarrow{AB}$ = $\\overrightarrow{D′C′}$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Bất phương trình", difficulty: "co-ban",
          statement: "Cặp số nào sau đây là nghiệm của hệ bất phương trình $\\begin{cases}x + y - 3 < 0 \\\\ x - y + 1 > 0\\end{cases}$?",
          options: ["(1; 0)", "(0; 2)", "(−1; 1)", "(1; 2)"],
          correct: 0, official: "(1; 0)",
          solution: "Phương pháp: Thay từng cặp số vào hệ, nếu thỏa mãn cả hai bất phương trình thì là nghiệm. Cách giải: Thay x = 1, y = 0: 1 + 0 − 3 = −2 < 0 và 1 − 0 + 1 = 2 > 0 nên (1; 0) là nghiệm; ba cặp còn lại không thỏa.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Nguyên hàm", difficulty: "co-ban",
          statement: "Hàm số F(x) = 4x³ là một nguyên hàm của hàm số nào sau đây?",
          options: ["3x³", "12x²", "x³", "4x⁴"],
          correct: 1, official: "12x²",
          solution: "Phương pháp: Quan hệ giữa hàm số và nguyên hàm. Cách giải: F′(x) = 12x² nên F(x) = 4x³ là nguyên hàm của hàm số f(x) = 12x².",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hàm số phân tuyến", difficulty: "nang-cao",
          statement: "Cho hàm số y = (ax + b)/(cx + d) (c ≠ 0, ad − bc ≠ 0) có đồ thị là đường cong có tiệm cận dọc x = 1 và có giới hạn của y khi x tiến tới ±∞ bằng −2 (như bảng biến thiên cho trước). Đường tiệm cận ngang của đồ thị hàm số đã cho có phương trình là",
          options: ["y = −2", "x = −2", "x = 1", "y = 1"],
          correct: 0, official: "y = −2",
          solution: "Phương pháp: Đường tiệm cận ngang y = y₀ của đồ thị y = f(x) khi lim f(x) = y₀ (x → ±∞). Cách giải: Theo bảng biến thiên, khi x tiến tới ±∞ thì y tiến tới −2 nên đường tiệm cận ngang có phương trình y = −2.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Dãy số – Cấp số nhân", difficulty: "co-ban",
          statement: "Cho cấp số nhân (uₙ) có số hạng đầu u₁ và công bội q với u₁ ≠ 0, q > 1. Số hạng uₙ là",
          options: ["uₙ = u₁·qⁿ", "uₙ = u₁·qⁿ⁻¹", "uₙ = u₁ + 3q", "uₙ = u₁ + 4q"],
          correct: 1, official: "uₙ = u₁·qⁿ⁻¹",
          solution: "Phương pháp: Công thức số hạng tổng quát của cấp số nhân. Cách giải: uₙ = u₁·qⁿ⁻¹.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Thống kê – Trung vị", difficulty: "co-ban",
          statement: "Khảo sát thời gian (đơn vị: phút) học trực tuyến trong một ngày của 42 học sinh, người ta thu được mẫu số liệu ghép nhóm như sau:\nNhóm: [10; 20) | [20; 30) | [30; 40) | [40; 50) | [50; 60) | [60; 70)\nSố học sinh: 4 | 8 | 14 | 7 | 4 | 5\nTrung vị của mẫu số liệu trên thuộc nhóm nào sau đây?",
          options: ["[30; 40)", "[40; 50)", "[60; 70)", "[50; 60)"],
          correct: 0, official: "[30; 40)",
          solution: "Phương pháp: Trung vị của mẫu ghép nhóm thuộc nhóm có tần suất tích lũy lớn hơn hoặc bằng n/2. Cách giải: n = 42 nên n/2 = 21. Tần suất tích lũy: 4; 12; 26; ... Ta có 4 + 8 < 21 ≤ 4 + 8 + 14 nên trung vị thuộc nhóm [30; 40).",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
      ],
      part2: [
        {
          topic: "Xác suất – xác suất có điều kiện", difficulty: "nang-cao",
          statement: "Nhằm đưa ra cảnh báo sớm về tình trạng sức khỏe của dân cư, người ta sử dụng một ứng dụng trí tuệ nhân tạo để sàng lọc nguy cơ mắc bệnh dựa trên hồ sơ y tế được lưu trữ. Khi phát hiện nguy cơ mắc bệnh, ứng dụng sẽ gửi cảnh báo cho nhóm người dân có khả năng mắc kịp thời.\n\nKết quả thu được khi thử nghiệm trên 10000 người như sau: Có 1000 người nhận được cảnh báo và 9000 người còn lại không nhận được cảnh báo từ ứng dụng. Trong số 1000 người nhận được cảnh báo thì có 700 người có bệnh và 300 người không có bệnh. Trong số 9000 người không nhận được cảnh báo thì có 100 người có bệnh và 8900 người không có bệnh.\n\nChọn ngẫu nhiên một người trong số 10000 người nói trên.",
          ideas: [
            "Xác suất để người đó không nhận được cảnh báo từ ứng dụng bằng 0.9.",
            "Xác suất để người đó không có bệnh, biết rằng người đó không nhận được cảnh báo từ ứng dụng, lớn hơn 0.98.",
            "Xác suất để người đó không có bệnh bằng 0.9.",
            "Xác suất để người đó không nhận được cảnh báo từ ứng dụng, biết rằng người đó không có bệnh, nhỏ hơn 0.95.",
          ],
          answers: ["Đúng", "Đúng", "Sai", "Sai"],
          solution: "Phương pháp: Xác suất có điều kiện, xác suất toàn phần. Cách giải: Gọi A là “nhận được cảnh báo”, B là “có bệnh”. a) Đúng: P(Ā) = 9000/10000 = 0.9. b) Đúng: P(B̄ | Ā) = 8900/9000 ≈ 0.989 > 0.98. c) Sai: P(B̄) = (300 + 8900)/10000 = 0.92 ≠ 0.9. d) Sai: P(Ā | B̄) = 8900/9200 ≈ 0.967 > 0.95.",
        },
        {
          topic: "Hàm số & đạo hàm", difficulty: "nang-cao",
          statement: "Cho hàm số f(x) = (1/3)x³ − 5x² + 9x + 8.",
          ideas: [
            "Hàm số đã cho có đạo hàm là f′(x) = x² − 10x + 9.",
            "Phương trình f′(x) = 0 có tập nghiệm là S = {1; 9}.",
            "Hàm số đã cho nghịch biến trên khoảng (1; 9).",
            "Giá trị cực tiểu của hàm số đã cho bằng 37/3.",
          ],
          answers: ["Đúng", "Đúng", "Đúng", "Sai"],
          solution: "Phương pháp: Đạo hàm, bảng biến thiên. Cách giải: a) Đúng: f′(x) = x² − 10x + 9. b) Đúng: x² − 10x + 9 = 0 ⟺ x = 1 hoặc x = 9. c) Đúng: f′(x) < 0 với x ∈ (1; 9) nên hàm nghịch biến trên (1; 9). d) Sai: cực tiểu đạt tại x = 9 với f(9) = 243 − 405 + 81 + 8 = −73 ≠ 37/3.",
        },
        {
          topic: "Tích phân – bài toán thực tế", difficulty: "nang-cao",
          statement: "Một hệ thống pin năng lượng mặt trời gồm các tấm pin được kết nối với một bộ lưu trữ. Gọi F(t) là năng lượng (kWh) lưu trữ được tại thời điểm t, trong đó t là thời gian theo giờ (0 ≤ t ≤ 12) và thời điểm bắt đầu hoạt động ứng dụng với t = 0. Biết rằng F(0) = 0.\nTốc độ lưu trữ năng lượng (kW) của hệ thống này là hàm số f(t) = F′(t) với 0 ≤ t ≤ 12. Số liệu ghi nhận được cho thấy f(t) = −0.3t² + 3.6t với 0 ≤ t ≤ 12.",
          ideas: [
            "F(t) = −0.1t³ + 1.8t² với 0 ≤ t ≤ 12.",
            "Năng lượng (kWh) lưu trữ được từ thời điểm t = a đến thời điểm t = b (0 ≤ a ≤ b ≤ 12) là ∫ₐᵇ f(t)dt.",
            "Năng lượng lưu trữ được từ thời điểm t = 1 đến thời điểm t = 4 ít hơn 20.6 kWh.",
            "Năng lượng lưu trữ được từ thời điểm t = 1 đến thời điểm t = 7 gấp hai lần năng lượng lưu trữ được từ thời điểm t = 1 đến thời điểm t = 4.",
          ],
          answers: ["Đúng", "Đúng", "Sai", "Sai"],
          solution: "Phương pháp: Nguyên hàm, tích phân xác định. Cách giải: a) Đúng: F(t) = ∫(−0.3t² + 3.6t)dt = −0.1t³ + 1.8t² + C và F(0) = 0 nên C = 0. b) Đúng: năng lượng giữa hai thời điểm là tích phân của tốc độ. c) Sai: ΔF₁ = F(4) − F(1) = (−6.4 + 28.8) − (−0.1 + 1.8) = 20.7, không ít hơn 20.6. d) Sai: ΔF₂ = F(7) − F(1) = 53.9 − 1.7 = 52.2 ≠ 2 × 20.7.",
        },
        {
          topic: "Hình học không gian – vectơ", difficulty: "nang-cao",
          statement: "Trong không gian với hệ tọa độ Oxyz, lấy đơn vị dài tương ứng 10 mét. Một máy bay không người lái bay theo đường thẳng từ vị trí M(5; 10; 4) đến vị trí N(14; −2; 4). Xét khoảng cách từ máy bay đến trục Oz trong suốt hành trình bay.",
          ideas: [
            "Vectơ $\\overrightarrow{MN}$ bằng (9; −12; 0).",
            "Phương trình tham số của đường thẳng MN là x = 5 + 3t, y = 10 − 4t, z = 0 với t ∈ ℝ.",
            "Khoảng cách ngắn nhất từ máy bay đến trục Oz trong quá trình bay là 100 mét.",
            "Khoảng cách ngắn nhất đạt được khi máy bay ở vị trí có tọa độ (8; 6; 4).",
          ],
          answers: ["Đúng", "Sai", "Đúng", "Đúng"],
          solution: "Phương pháp: Vectơ, phương trình tham số, khoảng cách đến trục Oz. Cách giải: a) Đúng: $\\overrightarrow{MN}$ = (14 − 5; −2 − 10; 4 − 4) = (9; −12; 0). b) Sai: M thuộc MN nên tọa độ z luôn bằng 4, phương trình đúng phải có z = 4. c) Đúng: khoảng cách từ P(x; y; z) đến trục Oz là √(x² + y²) = √(25(t − 1)² + 100) ≥ 10, bằng 10 khi t = 1, tức 100 mét. d) Đúng: tại t = 1 ta được P(8; 6; 4).",
        },
      ],
      part3: [
        {
          topic: "Hình học không gian – khoảng cách", difficulty: "nang-cao",
          statement: "Cho hình lập phương ABCD.MNPQ có cạnh bằng 6, đặt hệ tọa độ Oxyz sao cho A trùng với gốc tọa độ O, B thuộc trục Ox, D thuộc trục Oy và M thuộc trục Oz. Gọi E là trung điểm của đoạn AB. Khoảng cách từ điểm P đến mặt phẳng (MED) bằng bao nhiêu? (Làm tròn kết quả cuối cùng đến hàng phần trăm.)………",
          official: "7.35",
          solution: "Phương pháp: Phương trình mặt phẳng, khoảng cách điểm – mặt phẳng. Cách giải: A(0; 0; 0), B(6; 0; 0), D(0; 6; 0), M(0; 0; 6), E(3; 0; 0), P(6; 6; 6). Mặt phẳng (MED) có phương trình x/3 + y/6 + z/6 = 1 ⟺ 2x + y + z − 6 = 0. Vậy d = |2×6 + 6 + 6 − 6|/√(4 + 1 + 1) = 18/√6 = 3√6 ≈ 7.35.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Tổng hợp – quy tắc nhân", difficulty: "olympiad",
          statement: "Bình cần điền 15 số nguyên dương khác nhau vào 15 ô trống xếp thành 5 hàng: hàng 1 có 5 ô, hàng 2 có 4 ô, hàng 3 có 3 ô, hàng 4 có 2 ô và hàng 5 có 1 ô. Yêu cầu: mọi số trong cùng một hàng đều chia cho 5 cho cùng một số dư, và mỗi số chỉ dùng đúng một lần. Với 15 số đã chọn trước được chia thành 5 nhóm theo số dư chia cho 5 có kích thước lần lượt là 5, 4, 3, 2, 1, gọi H là số cách điền thỏa mãn yêu cầu. Tính H/30.………",
          official: "1152",
          solution: "Phương pháp: Quy tắc nhân trong tổ hợp. Cách giải: Sắp xếp 5 số của nhóm dư 1 vào 5 ô: 5! cách; tương tự 4!, 3!, 2!, 1! cho các nhóm còn lại. Vậy H = 5! × 4! × 3! × 2! × 1! = 120 × 24 × 6 × 2 × 1 = 34560. Suy ra H/30 = 34560/30 = 1152.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Tích phân – thể tích tròn xoay", difficulty: "nang-cao",
          statement: "Để chế tạo một vòng bi, người ta tạo một khối vật thể bằng cách quay vùng phẳng giới hạn bởi đồ thị hàm số y = √(1 − x²/2.25) (y ≥ 0) và trục hoành quanh trục Ox, rồi khoan một lỗ hình trụ tâm trùng với trục Ox có bán kính 0.2 cm. Tính thể tích vật thể thu được (đơn vị cm³), làm tròn kết quả cuối cùng đến hàng phần trăm.………",
          official: "5.91",
          solution: "Phương pháp: Thể tích tròn xoay, nguyên hàm. Cách giải: Lỗ khoan chạm tới vật thể khi 1 − x²/2.25 = 0.04, suy ra x = 1.47. Thể tích thu được V = 2π∫₀¹·⁴⁷ (1 − x²/2.25 − 0.04)dx = 2π(0.96 × 1.47 − 1.47³/6.75) ≈ 5.91 (cm³).",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Tổng hợp – xác suất", difficulty: "olympiad",
          statement: "Một vòng đèn trang trí có dạng đường tròn12 đỉnh A₁, A₂, …, A₁₂. Nam lắp 12 bông đèn khác nhau về công suất (4 đèn màu đỏ và 8 đèn màu xanh) vào 12 đỉnh, mỗi đỉnh đúng một bông đèn. Gọi P là xác suất để mỗi hình vuông có bốn đỉnh là các đỉnh của đường tròn trên (A₁A₄A₇A₁₀, A₂A₅A₈A₁₁, A₃A₆A₉A₁₂) đều có ít nhất một đèn màu đỏ. Tính 3190P.………",
          official: "1856",
          solution: "Phương pháp: Bổ đề xác suất, nguyên tắc tổ hợp. Cách giải: Cách lắp đèn tương ứng chọn 4 trong 12 đỉnh gắn đèn đỏ: C(12; 4) = 495. Ba hình vuông chia đều 12 đỉnh; số cách chọn sao cho cả ba hình vuông đều có ít nhất một đèn đỏ là 495 − [3 × C(8; 4) − 3 × C(4; 4)] = 495 − (210 − 3) = 288. Vậy P = 288/495 = 32/55 và 3190P = 3190 × 32/55 = 1856.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hệ phương trình – bài toán thực tế", difficulty: "nang-cao",
          statement: "Một nông trại cung cấp rau quả cho siêu thị A với số liệu bán hàng của bốn ngày trong tuần như sau:\nNgày | Rau muống | Bì xanh | Cà chua | Tổng số tiền (nghìn đồng)\nThứ Tư | 19 | 14 | 10 | 600\nThứ Năm | 20 | 12 | 8 | 540\nThứ Sáu | 25 | 12 | 7 | 570\nThứ Bảy | 50 | 25 | 20 | ?\nĐơn giá theo ki-lô-gam của mỗi loại rau quả là không đổi. Tổng số tiền nông trại thu được vào ngày Thứ Bảy là bao nhiêu nghìn đồng?………",
          official: "1275",
          solution: "Phương pháp: Giải hệ phương trình bậc nhất ba ẩn. Cách giải: Gọi đơn giá rau muống, bì xanh, cà chua lần lượt là x, y, z: 19x + 14y + 10z = 600; 20x + 12y + 8z = 540; 25x + 12y + 7z = 570. Giải hệ được x = 10, y = 15, z = 20. Tổng tiền ngày Thứ Bảy = 50 × 10 + 25 × 15 + 20 × 20 = 1275 (nghìn đồng).",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Cực trị – bài toán thực tế", difficulty: "nang-cao",
          statement: "Một công ty có công suất chế biến không quá 200 tấn nguyên liệu mỗi tháng. Nếu công ty chế biến x tấn nguyên liệu trong một tháng (1 ≤ x ≤ 200) thì chi phí sản xuất và doanh thu lần lượt là C(x) = 0.001x³ + 30x + 10 (triệu đồng) và R(x) = 60x (triệu đồng). Lợi nhuận lớn nhất mà công ty đạt được trong một tháng là bao nhiêu triệu đồng?………",
          official: "1990",
          solution: "Phương pháp: Lợi nhuận = Doanh thu − Chi phí, xét cực trị. Cách giải: P(x) = R(x) − C(x) = −0.001x³ + 30x − 10. P′(x) = −0.003x² + 30 = 0 ⟺ x = 100. P(100) = −1000 + 3000 − 10 = 1990; kiểm tra biên P(1) ≈ 20 và P(200) = −2010 nên lợi nhuận lớn nhất bằng 1990 (triệu đồng).",
          kind: "calculus.extremum",
          data: { expression: "-0.001*x**3 + 30*x - 10", variable: "x", mode: "max", quantity: "value", lower: "1", upper: "200" },
          engine: "SymPy",
        },
      ],
    }, {
      tag: "0101",
      source: "Đề sưu tầm từ Ban chuyên môn Loigiaihay.com — Đề thi tốt nghiệp THPT năm 2026 (Toán, mã đề 0101); đáp án và lời giải được hiệu đính lại theo toán học.",
    }),
    ...makeThreePartExam("toan", 2025, 600, {
      part1: [
        {
          topic: "Lượng giác – Phương trình sin", difficulty: "co-ban",
          statement: "Giải phương trình $\\sin x = \\dfrac{1}{2}$.",
          options: [
            "$x = \\dfrac{\\pi}{6} + 2k\\pi; x = \\dfrac{5\\pi}{6} + 2k\\pi\\ (k \\in \\mathbb{Z})$",
            "$x = \\dfrac{\\pi}{3} + 2k\\pi; x = \\dfrac{2\\pi}{3} + 2k\\pi\\ (k \\in \\mathbb{Z})$",
            "$x = \\dfrac{\\pi}{6} + k\\pi; x = \\dfrac{5\\pi}{6} + k\\pi\\ (k \\in \\mathbb{Z})$",
            "$x = \\pm\\dfrac{\\pi}{6} + 2k\\pi\\ (k \\in \\mathbb{Z})$",
          ],
          correct: 0,
          official: "$x = \\dfrac{\\pi}{6} + 2k\\pi; x = \\dfrac{5\\pi}{6} + 2k\\pi\\ (k \\in \\mathbb{Z})$",
          solution: "Phương pháp: Giải phương trình lượng giác cơ bản. Cách giải: $\\sin x = \\frac{1}{2}$ có nghiệm đầu tiên $x_1 = \\frac{\\pi}{6}$ và $x_2 = \\pi - \\frac{\\pi}{6} = \\frac{5\\pi}{6}$; hàm sin có chu kỳ $2\\pi$ nên tập nghiệm là $x = \\frac{\\pi}{6} + 2k\\pi$ và $x = \\frac{5\\pi}{6} + 2k\\pi$ ($k \\in \\mathbb{Z}$).",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Logarit", difficulty: "co-ban",
          statement: "Nghiệm của phương trình $\\log_3(2x - 1) = 3$ là",
          options: ["x = 5", "x = 14", "x = 4", "x = 13"],
          correct: 1, official: "x = 14",
          solution: "Phương pháp: Biến đổi logarit về dạng đồng dạng. Cách giải: $\\log_3(2x - 1) = 3 \\Leftrightarrow 2x - 1 = 3^3 = 27$ (điều kiện $2x - 1 > 0$) nên $x = 14$.",
          kind: "algebra.solve_equation",
          data: { equation: "log(2*x - 1, 3) = 3", variable: "x", constraints: [] },
          engine: "SymPy",
        },
        {
          topic: "Dãy số – Cấp số cộng", difficulty: "co-ban",
          statement: "Cho cấp số cộng $(u_n)$ có số hạng đầu $u_1 = 3$ và công sai $d = 4$. Giá trị của $u_5$ bằng",
          options: ["15", "19", "23", "12"],
          correct: 1, official: "19",
          solution: "Phương pháp: Công thức số hạng tổng quát của cấp số cộng. Cách giải: $u_5 = u_1 + 4d = 3 + 4 \\times 4 = 19$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hình học không gian – Thể tích", difficulty: "co-ban",
          statement: "Cho khối chóp có diện tích đáy $B = 9$ và chiều cao $h = 4$. Thể tích $V$ của khối chóp đã cho bằng",
          options: ["36", "12", "18", "24"],
          correct: 1, official: "12",
          solution: "Phương pháp: Công thức thể tích khối chóp. Cách giải: $V = \\dfrac{1}{3}Bh = \\dfrac{1}{3} \\times 9 \\times 4 = 12$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hàm số & đạo hàm", difficulty: "nang-cao",
          statement: "Cho hàm số $y = f(x)$ có đạo hàm $f'(x)$ đổi dấu từ dương sang âm tại $x = -2$ và từ âm sang dương tại $x = 3$. Hàm số đã cho đồng biến trên khoảng nào dưới đây?",
          options: ["(-2; 3)", "$(-\\infty; 4)$", "$(3; +\\infty)$", "$(-1; +\\infty)$"],
          correct: 2, official: "$(3; +\\infty)$",
          solution: "Phương pháp: Quan hệ giữa dấu đạo hàm và tính đơn điệu. Cách giải: Hàm đồng biến khi $f'(x) > 0$, tức $x < -2$ hoặc $x > 3$; trong các khoảng nêu trên chỉ có $(3; +\\infty)$ nằm hoàn toàn trong miền đồng biến.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Cực trị", difficulty: "co-ban",
          statement: "Cho hàm số $y = x^3 - 3x^2 + 2$. Điểm cực đại của đồ thị hàm số là",
          options: ["(2; -2)", "(0; 2)", "$x = 0$", "$y = 2$"],
          correct: 1, official: "(0; 2)",
          solution: "Phương pháp: Khảo sát bằng đạo hàm. Cách giải: $y' = 3x^2 - 6x = 3x(x - 2)$; $y' > 0$ khi $x < 0$ hoặc $x > 2$ và $y' < 0$ khi $0 < x < 2$ nên đồ thị đạt cực đại tại $x = 0$, tức điểm $(0; 2)$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Cực trị", difficulty: "nang-cao",
          statement: "Giá trị lớn nhất của hàm số $f(x) = x^4 - 2x^2 + 3$ trên đoạn $[0; 2]$ bằng",
          options: ["3", "2", "11", "19"],
          correct: 2, official: "11",
          solution: "Phương pháp: So sánh giá trị tại điểm cực trị và hai đầu đoạn. Cách giải: $f'(x) = 4x^3 - 4x = 0$ trên $[0; 2]$ cho $x = 0$ và $x = 1$; $f(0) = 3$, $f(1) = 2$, $f(2) = 16 - 8 + 3 = 11$ nên giá trị lớn nhất bằng 11.",
          kind: "calculus.extremum",
          data: { expression: "x**4 - 2*x**2 + 3", variable: "x", mode: "max", quantity: "value", lower: "0", upper: "2" },
          engine: "SymPy",
        },
        {
          topic: "Hàm phân thức – Tiệm cận", difficulty: "nang-cao",
          statement: "Đường tiệm cận ngang của đồ thị hàm số $y = \\dfrac{4x - 12}{2x + 3}$ là",
          options: ["y = 2", "$x = -\\dfrac{3}{2}$", "$y = -\\dfrac{1}{3}$", "y = -2"],
          correct: 0, official: "y = 2",
          solution: "Phương pháp: Tiệm cận ngang của hàm phân thức. Cách giải: Bậc tử bằng bậc mẫu nên tiệm cận ngang là $y = \\dfrac{4}{2} = 2$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Thống kê", difficulty: "co-ban",
          statement: "Một xưởng may đo chiều cao (cm) của 30 công nhân thu được mẫu số liệu ghép nhóm sau:\nChiều cao (cm) | [150; 155) | [155; 160) | [160; 165) | [165; 170)\nSố công nhân | 4 | 10 | 11 | 5\nKhoảng biến thiên của mẫu số liệu ghép nhóm này là:",
          options: ["20 cm", "15 cm", "25 cm", "10 cm"],
          correct: 0, official: "20 cm",
          solution: "Phương pháp: Khoảng biến thiên của mẫu số liệu ghép nhóm. Cách giải: Khoảng biến thiên bằng giới hạn trên trừ giới hạn dưới của mẫu: $I = 170 - 150 = 20$ (cm).",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hình học không gian – Vectơ", difficulty: "co-ban",
          statement: "Trong không gian cho hình hộp $ABCD.A'B'C'D'$. Vectơ tổng $\\overrightarrow{AB} + \\overrightarrow{AD} + \\overrightarrow{AA'}$ bằng",
          options: ["$\\overrightarrow{AC}$", "$\\overrightarrow{BD'}$", "$\\overrightarrow{AC'}$", "$\\overrightarrow{CA'}$"],
          correct: 2, official: "$\\overrightarrow{AC'}$",
          solution: "Phương pháp: Phép cộng vectơ theo quy tắc hình bình hành. Cách giải: $\\overrightarrow{AB} + \\overrightarrow{AD} = \\overrightarrow{AC}$, rồi $\\overrightarrow{AC} + \\overrightarrow{AA'} = \\overrightarrow{AC'}$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hình học không gian – Vectơ", difficulty: "co-ban",
          statement: "Trong không gian Oxyz, cho $\\vec{a} = (2; -1; 3)$ và $\\vec{b} = (1; 4; -2)$. Tọa độ của vectơ $\\vec{u} = 2\\vec{a} - \\vec{b}$ là",
          options: ["(3; -6; 8)", "(3; 2; 1)", "(5; -6; 4)", "(3; -6; 4)"],
          correct: 0, official: "(3; -6; 8)",
          solution: "Phương pháp: Phép cộng và nhân vectơ theo tọa độ. Cách giải: $2\\vec{a} = (4; -2; 6)$ nên $\\vec{u} = (4 - 1; -2 - 4; 6 - (-2)) = (3; -6; 8)$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hình học không gian – Hình chiếu", difficulty: "co-ban",
          statement: "Trong không gian Oxyz, cho điểm $M(3; -5; 4)$. Hình chiếu vuông góc của $M$ lên trục $Ox$ có tọa độ là",
          options: ["(3; 0; 0)", "(0; -5; 4)", "(3; -5; 0)", "(0; 0; 4)"],
          correct: 0, official: "(3; 0; 0)",
          solution: "Phương pháp: Hình chiếu vuông góc lên trục tọa độ. Cách giải: Hình chiếu lên trục $Ox$ giữ tọa độ $x$ và đưa tọa độ $y, z$ về 0, tức $(3; 0; 0)$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
      ],
      part2: [
        {
          topic: "Hàm số & đạo hàm", difficulty: "nang-cao",
          statement: "Cho hàm số đa thức bậc ba $y = f(x) = \\dfrac{1}{3}x^3 - x^2 - 3x + 1$.",
          ideas: [
            "Đạo hàm của hàm số là $f'(x) = x^2 - 2x - 3$.",
            "Hàm số nghịch biến trên khoảng $(-1; 3)$.",
            "Điểm cực tiểu của hàm số là $x = -1$.",
            "Giá trị lớn nhất của hàm số trên đoạn $[0; 4]$ bằng 1.",
          ],
          answers: ["Đúng", "Đúng", "Sai", "Đúng"],
          solution: "Phương pháp: Khảo sát biến thiên bằng đạo hàm. Cách giải: a) Đúng: $f'(x) = x^2 - 2x - 3$. b) Đúng: $f'(x) = (x + 1)(x - 3) < 0$ khi $-1 < x < 3$. c) Sai: tại $x = -1$ đạo hàm đổi từ dương sang âm nên là điểm cực đại; điểm cực tiểu là $x = 3$. d) Đúng: $f$ nghịch biến trên $[0; 3]$ và đồng biến trên $[3; 4]$ nên lớn nhất tại đầu đoạn; $f(0) = 1$ và $f(4) = \\dfrac{64}{3} - 27 = -\\dfrac{17}{3} < 1$.",
        },
        {
          topic: "Hàm phân thức", difficulty: "nang-cao",
          statement: "Cho hàm số phân thức $y = \\dfrac{2x^2 - 3x + 5}{x - 1}$.",
          ideas: [
            "Tập xác định của hàm số là $D = \\mathbb{R} \\setminus \\{1\\}$.",
            "Đạo hàm của hàm số là $y' = \\dfrac{2x^2 - 4x - 2}{(x - 1)^2}$.",
            "Đường thẳng $x = 1$ là tiệm cận đứng của đồ thị hàm số.",
            "Đồ thị hàm số có đường tiệm cận xiên là $y = 2x - 1$.",
          ],
          answers: ["Đúng", "Đúng", "Đúng", "Đúng"],
          solution: "Phương pháp: Khảo sát hàm phân thức (tập xác định, đạo hàm, tiệm cận). Cách giải: a) Đúng: mẫu số khác 0 nên $x \\ne 1$. b) Đúng: với $u = 2x^2 - 3x + 5$, $v = x - 1$ thì $y' = \\dfrac{(4x - 3)(x - 1) - (2x^2 - 3x + 5)}{(x - 1)^2} = \\dfrac{2x^2 - 4x - 2}{(x - 1)^2}$. c) Đúng: $x = 1$ là nghiệm cội đơn của mẫu số. d) Đúng: chia thực $\\dfrac{2x^2 - 3x + 5}{x - 1} = 2x - 1 + \\dfrac{4}{x - 1}$ nên tiệm cận xiên là $y = 2x - 1$.",
        },
        {
          topic: "Thống kê", difficulty: "nang-cao",
          statement: "Thống kê thời gian tự học mỗi ngày (phút) của 40 học sinh thu được bảng sau:\nThời gian (phút) | [30; 60) | [60; 90) | [90; 120) | [120; 150) | [150; 180)\nSố học sinh | 5 | 12 | 15 | 6 | 2",
          ideas: [
            "Khoảng biến thiên của mẫu số liệu ghép nhóm bằng 150 phút.",
            "Số trung bình của mẫu số liệu ghép nhóm là 97,25 phút.",
            "Nhóm chứa tứ phân vị thứ nhất $Q_1$ là nhóm $[60; 90)$.",
            "Khoảng tứ phân vị của mẫu số liệu ghép nhóm là $\\Delta Q = 37,5$ phút.",
          ],
          answers: ["Đúng", "Sai", "Đúng", "Sai"],
          solution: "Phương pháp: Thống kê mẫu số liệu ghép nhóm. Cách giải: a) Đúng: $I = 180 - 30 = 150$ (phút). b) Sai: $\\bar{x} = \\dfrac{45 \\times 5 + 75 \\times 12 + 105 \\times 15 + 135 \\times 6 + 165 \\times 2}{40} = \\dfrac{3840}{40} = 96$ (phút), không phải 97,25. c) Đúng: vị trí $Q_1$ là số hạng thứ $40 : 4 = 10$; nhóm tích lũy đầu tiên đạt 10 là $[60; 90)$ (tích lũy 5 rồi 17). d) Sai: $Q_1 = 60 + \\dfrac{10 - 5}{12} \\times 30 = 72,5$ và $Q_3 = 90 + \\dfrac{30 - 17}{15} \\times 30 = 116$ nên $\\Delta Q = 43,5 \\ne 37,5$.",
        },
        {
          topic: "Hình học không gian – Vectơ", difficulty: "nang-cao",
          statement: "Trong không gian Oxyz, một sân bay quy định hệ tọa độ lấy đài kiểm soát làm gốc $O(0; 0; 0)$ (đơn vị: km). Máy bay A ở $(10; 20; 4)$ và máy bay B ở $(14; 23; 4)$.",
          ideas: [
            "Máy bay A và máy bay B đang ở cùng độ cao 4 km so với mặt phẳng $Oxy$.",
            "Khoảng cách giữa hai máy bay A và B bằng 5 km.",
            "Nếu máy bay A bay theo hướng $\\vec{v} = (2; 1; 0)$ thì khoảng cách từ A đến O luôn không đổi.",
            "Điểm M thuộc đoạn thẳng AB sao cho $AM = 2MB$ có tọa độ là $\\left(\\dfrac{38}{3}; 22; 4\\right)$.",
          ],
          answers: ["Đúng", "Đúng", "Sai", "Đúng"],
          solution: "Phương pháp: Tọa độ điểm, khoảng cách, trọng điểm đoạn thẳng. Cách giải: a) Đúng: cả hai máy bay đều có tọa độ z bằng 4. b) Đúng: $AB = \\sqrt{(14 - 10)^2 + (23 - 20)^2} = \\sqrt{16 + 9} = 5$ (km). c) Sai: bay theo hướng $(2; 1; 0)$ thì tọa độ A thay đổi theo thời gian nên khoảng cách OA không giữ nguyên. d) Đúng: $M = \\dfrac{A + 2B}{3} = \\left(\\dfrac{10 + 28}{3}; \\dfrac{20 + 46}{3}; \\dfrac{4 + 8}{3}\\right) = \\left(\\dfrac{38}{3}; 22; 4\\right)$.",
        },
      ],
      part3: [
        {
          topic: "Cực trị", difficulty: "nang-cao",
          statement: "Cho hàm số $y = x^3 - 3x + 1$ có đồ thị C. Tính khoảng cách giữa hai điểm cực trị của đồ thị C (làm tròn kết quả đến hàng phần mười).………",
          official: "4.5",
          solution: "Phương pháp: Tìm điểm cực trị bằng đạo hàm rồi tính khoảng cách hai điểm. Cách giải: $y' = 3x^2 - 3 = 0$ cho $x = -1$ và $x = 1$; hai điểm cực trị là $A(-1; 3)$ và $B(1; -1)$. Vậy $AB = \\sqrt{(1 - (-1))^2 + (-1 - 3)^2} = \\sqrt{4 + 16} = \\sqrt{20} \\approx 4,47 \\approx 4,5$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Quy hoạch tuyến tính", difficulty: "nang-cao",
          statement: "Bác Ba dự định trồng cam và bưởi trên mảnh đất tối đa 25 sào. Mỗi sào cam cần 2 giờ công, cho lãi 3 triệu đồng; mỗi sào bưởi cần 1 giờ công, cho lãi 2 triệu đồng. Bác Ba chỉ có tối đa 40 giờ công. Hỏi số tiền lãi lớn nhất bác Ba có thể thu được là bao nhiêu triệu đồng?………",
          official: "65",
          solution: "Phương pháp: Bài toán quy hoạch tuyến tính. Cách giải: Gọi x, y là số sào cam, bưởi thì $x + y \\le 25$, $2x + y \\le 40$, $x, y \\ge 0$; mục tiêu $S = 3x + 2y$. So sánh tại các đỉnh: $(0; 0) \\to 0$, $(0; 25) \\to 50$, $(15; 10) \\to 65$, $(20; 0) \\to 60$. Vậy lãi lớn nhất bằng 65 triệu đồng (trồng 15 sào cam và 10 sào bưởi).",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Đạo hàm – Vận tốc", difficulty: "co-ban",
          statement: "Một vật phóng thẳng đứng lên trên với độ cao $h(t) = 30t - 5t^2$ (h tính bằng mét, t tính bằng giây). Vận tốc của vật tại thời điểm đạt độ cao cực đại bằng bao nhiêu m/s?………",
          official: "0",
          solution: "Phương pháp: Đạo hàm của hàm độ cao chính là vận tốc. Cách giải: $v(t) = h'(t) = 30 - 10t$; độ cao cực đại đạt được khi $v(t) = 0$, tức $t = 3$ (giây), khi đó vận tốc bằng 0 m/s.",
          kind: "calculus.derivative_at",
          data: { expression: "30*t - 5*t**2", variable: "t", point: "3" },
          engine: "SymPy",
        },
        {
          topic: "Đại số – Đường ngắn nhất", difficulty: "nang-cao",
          statement: "Một trạm bơm A cách bờ sông 3 km, nhà máy C cách bờ sông 6 km, hình chiếu vuông góc của A và C trên bờ sông cách nhau 12 km. Đặt trạm bơm trung chuyển P trên bờ sông. Khoảng cách từ P đến hình chiếu của A trên bờ sông bằng bao nhiêu km để tổng đường ống AP + PC ngắn nhất?………",
          official: "4",
          solution: "Phương pháp: Phép phản chiếu để rút gọn tổng hai đoạn thẳng. Cách giải: Phản chiếu A qua bờ sông được A′ (cùng khoảng cách 3 km ở phía đối diện); P là giao của A′C với bờ sông. Gọi $A_1$ là hình chiếu của A, đặt $PA_1 = x$ thì từ tam giác đồng dạng $\\dfrac{x}{3} = \\dfrac{12 - x}{6}$ nên $2x = 12 - x$, suy ra $x = 4$ (km).",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Xác suất", difficulty: "co-ban",
          statement: "Một hộp chứa 20 tấm thẻ được đánh số từ 1 đến 20. Chọn ngẫu nhiên đồng thời 2 tấm thẻ. Tính xác suất để tổng hai số ghi trên hai thẻ rút được là một số chia hết cho 2 (kết quả viết dưới dạng số thập phân).………",
          official: "0.47",
          solution: "Phương pháp: Xác suất cổ điển. Cách giải: Tổng chia hết cho 2 khi hai thẻ cùng chẵn hoặc cùng lẻ. Số cách chọn 2 từ 20: $C_{20}^2 = 190$; cùng chẵn: $C_{10}^2 = 45$, cùng lẻ: $C_{10}^2 = 45$. Vậy $P = \\dfrac{45 + 45}{190} = \\dfrac{9}{19} \\approx 0,47$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hình học không gian – Chuyển động", difficulty: "nang-cao",
          statement: "Trong không gian Oxyz (đơn vị: km), một thiết bị thám hiểm chuyển động thẳng đều từ $A(10; 20; -5)$ đến $B(16; 28; -11)$ trong 2 giờ. Nếu thiết bị giữ nguyên vận tốc đi tiếp 1 giờ nữa đến $C(x_0; y_0; z_0)$. Tính $T = x_0 + y_0 + z_0$.………",
          official: "37",
          solution: "Phương pháp: Vận tốc của chuyển động thẳng đều. Cách giải: $\\vec{v} = \\dfrac{\\overrightarrow{AB}}{2} = \\left(\\dfrac{6}{2}; \\dfrac{8}{2}; \\dfrac{-6}{2}\\right) = (3; 4; -3)$ (km/h). Sau 1 giờ nữa: $C = B + \\vec{v} = (16 + 3; 28 + 4; -11 - 3) = (19; 32; -14)$ nên $T = 19 + 32 - 14 = 37$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
      ],
    }, {
      tag: "0201",
      source: "Đề minh họa Toán 12 – Đề số 01 (bộ 4 đề minh họa tốt nghiệp THPT 2025); sưu tầm từ file Word của giáo viên, đáp án và lời giải được hiệu đính lại theo toán học.",
    }),
    ...makeThreePartExam("toan", 2025, 622, {
      part1: [
        {
          topic: "Lượng giác – Phương trình cos", difficulty: "co-ban",
          statement: "Giải phương trình $\\cos x = -\\dfrac{\\sqrt{3}}{2}$.",
          options: [
            "$x = \\pm\\dfrac{5\\pi}{6} + 2k\\pi\\ (k \\in \\mathbb{Z})$",
            "$x = \\pm\\dfrac{\\pi}{6} + 2k\\pi\\ (k \\in \\mathbb{Z})$",
            "$x = \\dfrac{5\\pi}{6} + k\\pi\\ (k \\in \\mathbb{Z})$",
            "$x = \\pm\\dfrac{2\\pi}{3} + 2k\\pi\\ (k \\in \\mathbb{Z})$",
          ],
          correct: 0,
          official: "$x = \\pm\\dfrac{5\\pi}{6} + 2k\\pi\\ (k \\in \\mathbb{Z})$",
          solution: "Phương pháp: Giải phương trình lượng giác cơ bản. Cách giải: $\\cos x = -\\dfrac{\\sqrt{3}}{2}$ có nghiệm đầu tiên $x = \\pm\\dfrac{5\\pi}{6}$ (vì $\\cos\\dfrac{5\\pi}{6} = -\\dfrac{\\sqrt{3}}{2}$) và hàm cos có chu kỳ $2\\pi$ nên $x = \\pm\\dfrac{5\\pi}{6} + 2k\\pi$ ($k \\in \\mathbb{Z}$).",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Phương trình mũ", difficulty: "co-ban",
          statement: "Nghiệm của phương trình $3^{2x - 1} = 27$ là",
          options: ["x = 1", "x = 2", "x = 3", "x = 4"],
          correct: 1, official: "x = 2",
          solution: "Phương pháp: Về cùng cơ số. Cách giải: $27 = 3^3$ nên $2x - 1 = 3$, suy ra $x = 2$.",
          kind: "algebra.solve_equation",
          data: { equation: "3**(2*x - 1) = 27", variable: "x", constraints: ["x > 0"] },
          engine: "SymPy",
        },
        {
          topic: "Dãy số – Cấp số nhân", difficulty: "co-ban",
          statement: "Cho cấp số nhân $(u_n)$ có $u_1 = 2$ và công bội $q = 3$. Giá trị của $u_4$ bằng",
          options: ["54", "162", "18", "24"],
          correct: 0, official: "54",
          solution: "Phương pháp: Công thức số hạng của cấp số nhân. Cách giải: $u_4 = u_1 \\cdot q^3 = 2 \\times 3^3 = 2 \\times 27 = 54$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hình học không gian – Thể tích", difficulty: "co-ban",
          statement: "Cho khối lăng trụ có diện tích đáy $B = 12$ và chiều cao $h = 5$. Thể tích $V$ của khối lăng trụ đã cho bằng",
          options: ["20", "60", "30", "40"],
          correct: 1, official: "60",
          solution: "Phương pháp: Công thức thể tích khối lăng trụ. Cách giải: $V = Bh = 12 \\times 5 = 60$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hàm số & đạo hàm", difficulty: "co-ban",
          statement: "Cho hàm số $y = f(x)$ có $f'(x)$ mang dấu âm trên $(-\\infty; -1)$, dấu dương trên $(-1; 2)$ và dấu âm trên $(2; +\\infty)$. Hàm số đồng biến trên khoảng nào?",
          options: ["$(-\\infty; -1)$", "$(2; +\\infty)$", "(-1; 2)", "$(-1; +\\infty)$"],
          correct: 2, official: "(-1; 2)",
          solution: "Phương pháp: Quan hệ giữa dấu đạo hàm và tính đơn điệu. Cách giải: Hàm số đồng biến khi $f'(x) > 0$, tức trên khoảng $(-1; 2)$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Cực trị", difficulty: "co-ban",
          statement: "Cho hàm số $y = -x^3 + 3x - 2$. Điểm cực tiểu của đồ thị hàm số là",
          options: ["(-1; -4)", "(1; 0)", "$x = -1$", "$y = -4$"],
          correct: 0, official: "(-1; -4)",
          solution: "Phương pháp: Khảo sát bằng đạo hàm. Cách giải: $y' = -3x^2 + 3 = -3(x - 1)(x + 1)$; $y' < 0$ khi $x < -1$ và $y' > 0$ khi $-1 < x < 1$ nên cực tiểu tại $x = -1$ với $y(-1) = 1 - 3 - 2 = -4$, tức điểm $(-1; -4)$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Cực trị", difficulty: "nang-cao",
          statement: "Giá trị nhỏ nhất của hàm số $f(x) = x^3 - 3x^2 + 5$ trên đoạn $[0; 3]$ bằng",
          options: ["5", "1", "-1", "2"],
          correct: 1, official: "1",
          solution: "Phương pháp: So sánh giá trị tại điểm cực trị và hai đầu đoạn. Cách giải: $f'(x) = 3x^2 - 6x = 0$ cho $x = 0$ và $x = 2$; $f(0) = 5$, $f(2) = 8 - 12 + 5 = 1$, $f(3) = 27 - 27 + 5 = 5$ nên giá trị nhỏ nhất bằng 1.",
          kind: "calculus.extremum",
          data: { expression: "x**3 - 3*x**2 + 5", variable: "x", mode: "min", quantity: "value", lower: "0", upper: "3" },
          engine: "SymPy",
        },
        {
          topic: "Hàm phân thức – Tiệm cận", difficulty: "co-ban",
          statement: "Đường tiệm cận đứng của đồ thị hàm số $y = \\dfrac{3x + 2}{x - 2}$ là",
          options: ["x = 2", "y = 3", "x = -2", "y = -1"],
          correct: 0, official: "x = 2",
          solution: "Phương pháp: Tiệm cận đứng của hàm phân thức. Cách giải: $x = 2$ là nghiệm cội đơn của mẫu số (tử số tại đó bằng $3 \\times 2 + 2 = 8 \\ne 0$) nên là tiệm cận đứng.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Thống kê", difficulty: "co-ban",
          statement: "Điểm kiểm tra của 25 học sinh được cho bởi bảng sau. Độ dài mỗi nhóm bằng:\nĐiểm | [5; 6) | [6; 7) | [7; 8) | [8; 9) | [9; 10)\nSố học sinh | 3 | 7 | 9 | 4 | 2",
          options: ["5", "1", "0,5", "2"],
          correct: 1, official: "1",
          solution: "Phương pháp: Đặc trưng của mẫu số liệu ghép nhóm. Cách giải: Độ dài nhóm bằng hiệu giới hạn trên và giới hạn dưới của nhóm: $6 - 5 = 1$ (điểm).",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hình học không gian – Vectơ", difficulty: "co-ban",
          statement: "Cho tứ diện ABCD. Tổng vectơ $\\overrightarrow{AB} + \\overrightarrow{BC} + \\overrightarrow{CD}$ bằng",
          options: ["$\\overrightarrow{AC}$", "$\\overrightarrow{AD}$", "$\\overrightarrow{BD}$", "$\\vec{0}$"],
          correct: 1, official: "$\\overrightarrow{AD}$",
          solution: "Phương pháp: Phép cộng vectơ kiểu dây chuyền. Cách giải: $\\overrightarrow{AB} + \\overrightarrow{BC} = \\overrightarrow{AC}$, rồi $\\overrightarrow{AC} + \\overrightarrow{CD} = \\overrightarrow{AD}$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hình học không gian – Vectơ", difficulty: "co-ban",
          statement: "Trong không gian Oxyz, cho $A(1; 2; -3)$ và $B(3; 0; 1)$. Tọa độ trung điểm M của đoạn AB là",
          options: ["(2; 1; -1)", "(4; 2; -2)", "(2; -2; 4)", "(1; -1; 2)"],
          correct: 0, official: "(2; 1; -1)",
          solution: "Phương pháp: Công thức tọa độ trung điểm. Cách giải: $M = \\left(\\dfrac{1 + 3}{2}; \\dfrac{2 + 0}{2}; \\dfrac{-3 + 1}{2}\\right) = (2; 1; -1)$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hình học không gian – Hình chiếu", difficulty: "co-ban",
          statement: "Trong không gian Oxyz, hình chiếu vuông góc của điểm $A(2; -3; 5)$ lên mặt phẳng $Oxy$ có tọa độ là",
          options: ["(2; -3; 0)", "(2; 0; 5)", "(0; -3; 5)", "(0; 0; 5)"],
          correct: 0, official: "(2; -3; 0)",
          solution: "Phương pháp: Hình chiếu vuông góc lên mặt phẳng tọa độ. Cách giải: Lên mặt phẳng $Oxy$ thì giữ tọa độ $x, y$ và đưa tọa độ $z$ về 0, tức $(2; -3; 0)$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
      ],
      part2: [
        {
          topic: "Hàm số & đạo hàm", difficulty: "nang-cao",
          statement: "Cho hàm số $y = f(x) = -x^3 + 3x^2 + 9x - 2$.",
          ideas: [
            "Đạo hàm của hàm số là $f'(x) = -3x^2 + 6x + 9$.",
            "Phương trình $f'(x) = 0$ có hai nghiệm là $x = -1$ và $x = 3$.",
            "Hàm số đạt cực đại tại điểm $x = -1$.",
            "Trên đoạn $[0; 4]$, giá trị lớn nhất của hàm số bằng 25.",
          ],
          answers: ["Đúng", "Đúng", "Sai", "Đúng"],
          solution: "Phương pháp: Khảo sát biến thiên bằng đạo hàm. Cách giải: a) Đúng: $f'(x) = -3x^2 + 6x + 9$. b) Đúng: $f'(x) = -3(x + 1)(x - 3) = 0$ cho $x = -1$ và $x = 3$. c) Sai: tại $x = -1$ đạo hàm đổi từ âm sang dương nên đó là điểm cực tiểu; điểm cực đại là $x = 3$. d) Đúng: $f$ đồng biến trên $[0; 3]$ và nghịch biến trên $[3; 4]$; $f(3) = -27 + 27 + 27 - 2 = 25$ lớn hơn $f(0) = -2$ và $f(4) = -64 + 48 + 36 - 2 = 18$.",
        },
        {
          topic: "Hàm phân thức", difficulty: "nang-cao",
          statement: "Cho hàm số phân thức $y = \\dfrac{x^2 - x + 1}{x + 1}$.",
          ideas: [
            "Tập xác định của hàm số là $D = \\mathbb{R} \\setminus \\{-1\\}$.",
            "Đồ thị hàm số có tiệm cận đứng là đường thẳng $x = -1$.",
            "Tiệm cận xiên của đồ thị hàm số là đường thẳng $y = x - 2$.",
            "Giao điểm của hai đường tiệm cận của đồ thị hàm số có tọa độ là $I(-1; -3)$.",
          ],
          answers: ["Đúng", "Đúng", "Đúng", "Đúng"],
          solution: "Phương pháp: Khảo sát hàm phân thức. Cách giải: a) Đúng: mẫu số khác 0 nên $x \\ne -1$. b) Đúng: $x = -1$ là nghiệm cội đơn của mẫu số. c) Đúng: chia thực $\\dfrac{x^2 - x + 1}{x + 1} = x - 2 + \\dfrac{3}{x + 1}$ nên tiệm cận xiên là $y = x - 2$. d) Đúng: giao của $x = -1$ và $y = x - 2$ là điểm $I(-1; -3)$.",
        },
        {
          topic: "Thống kê", difficulty: "nang-cao",
          statement: "Mức tiêu hao nhiên liệu (lít/100 km) của 50 xe ô tô được cho bởi bảng sau:\nMức tiêu hao (lít/100 km) | [5,5; 6,0) | [6,0; 6,5) | [6,5; 7,0) | [7,0; 7,5)\nSố xe | 8 | 20 | 16 | 6",
          ideas: [
            "Số trung bình của mẫu số liệu ghép nhóm là 6,4 lít/100 km.",
            "Nhóm chứa trung vị là nhóm $[6,0; 6,5)$.",
            "Nhóm chứa mốt của mẫu số liệu là nhóm $[6,0; 6,5)$.",
            "Độ lệch chuẩn của mẫu số liệu ghép nhóm lớn hơn 0,5.",
          ],
          answers: ["Sai", "Đúng", "Đúng", "Sai"],
          solution: "Phương pháp: Thống kê mẫu số liệu ghép nhóm. Cách giải: a) Sai: $\\bar{x} = \\dfrac{5,75 \\times 8 + 6,25 \\times 20 + 6,75 \\times 16 + 7,25 \\times 6}{50} = \\dfrac{322,5}{50} = 6,45$ (lít/100 km). b) Đúng: trung vị liên quan số hạng thứ 25 và 26; nhóm tích lũy đầu tiên đạt 25 là $[6,0; 6,5)$ (8 rồi 28). c) Đúng: nhóm có tần số lớn nhất (20 xe) là $[6,0; 6,5)$. d) Sai: phương sai $s^2 = \\dfrac{8 \\times 0,49 + 20 \\times 0,04 + 16 \\times 0,09 + 6 \\times 0,64}{50} = \\dfrac{10}{50} = 0,2$ nên độ lệch chuẩn $\\approx 0,45 < 0,5$.",
        },
        {
          topic: "Hình học không gian – Vectơ", difficulty: "co-ban",
          statement: "Trong không gian Oxyz, một tháp truyền hình có chân tháp tại $A(2; 3; 1)$ và đỉnh tháp tại $B(2; 3; 6)$ (đơn vị: trăm mét).",
          ideas: [
            "Chiều cao của tháp truyền hình bằng 500 m.",
            "Vectơ $\\overrightarrow{AB} = (0; 0; 5)$ cùng hướng với vectơ đơn vị $\\vec{k} = (0; 0; 1)$.",
            "Một khinh khí cầu ở vị trí $C(6; 6; 6)$ cách đỉnh tháp B một khoảng bằng 500 m.",
            "Điểm M nằm giữa A và B có độ cao 300 m so với mặt phẳng $Oxy$ có tọa độ là $(2; 3; 3)$.",
          ],
          answers: ["Đúng", "Đúng", "Đúng", "Sai"],
          solution: "Phương pháp: Tọa độ vectơ, khoảng cách, trung điểm. Cách giải: a) Đúng: $AB = 6 - 1 = 5$ (trăm mét) = 500 m. b) Đúng: $\\overrightarrow{AB} = (0; 0; 5) = 5\\vec{k}$. c) Đúng: $CB = \\sqrt{(6 - 2)^2 + (6 - 3)^2} = \\sqrt{16 + 9} = 5$ (trăm mét) = 500 m. d) Sai: trung điểm của AB là $(2; 3; 3,5)$, độ cao 350 m chứ không phải 300 m.",
        },
      ],
      part3: [
        {
          topic: "Cực trị – Đường thẳng", difficulty: "nang-cao",
          statement: "Cho hàm số $y = \\dfrac{1}{3}x^3 - 2x^2 + 3x - 1$. Gọi $A(x_1; y_1)$ và $B(x_2; y_2)$ là hai điểm cực trị của đồ thị hàm số. Tính hệ số góc k của đường thẳng đi qua hai điểm cực trị A và B (kết quả viết dưới dạng phân số).………",
          official: "-2/3",
          solution: "Phương pháp: Tìm điểm cực trị rồi tính hệ số góc. Cách giải: $y' = x^2 - 4x + 3 = 0$ cho $x_1 = 1$, $x_2 = 3$; $y(1) = \\dfrac{1}{3} - 2 + 3 - 1 = \\dfrac{1}{3}$ và $y(3) = 9 - 18 + 9 - 1 = -1$. Vậy $k = \\dfrac{-1 - \\frac{1}{3}}{3 - 1} = \\dfrac{-\\frac{4}{3}}{2} = -\\dfrac{2}{3}$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Quy hoạch tuyến tính", difficulty: "nang-cao",
          statement: "Một xí nghiệp sản xuất hai loại sản phẩm A và B. Mỗi tấn sản phẩm A cần 2 tấn nguyên liệu và 3 giờ máy, lãi 4 triệu đồng. Mỗi tấn sản phẩm B cần 1 tấn nguyên liệu và 3 giờ máy, lãi 3 triệu đồng. Doanh nghiệp có tối đa 8 tấn nguyên liệu và 18 giờ máy. Lợi nhuận lớn nhất thu được là bao nhiêu triệu đồng?………",
          official: "20",
          solution: "Phương pháp: Bài toán quy hoạch tuyến tính. Cách giải: Gọi x, y là số tấn sản phẩm A, B thì $2x + y \\le 8$, $3x + 3y \\le 18$ (tức $x + y \\le 6$), $x, y \\ge 0$; mục tiêu $S = 4x + 3y$. So sánh tại các đỉnh: $(0; 0) \\to 0$, $(0; 6) \\to 18$, $(2; 4) \\to 20$, $(4; 0) \\to 16$. Vậy lợi nhuận lớn nhất bằng 20 triệu đồng.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Cực trị – Bài toán thực tế", difficulty: "co-ban",
          statement: "Một quả bóng được ném lên trời với độ cao $h(t) = -4,9t^2 + 19,6t + 1,5$ (h tính bằng mét, t tính bằng giây). Độ cao cực đại mà quả bóng đạt được là bao nhiêu mét?………",
          official: "21.1",
          solution: "Phương pháp: Cực đại của hàm số bậc hai. Cách giải: $h'(t) = -9,8t + 19,6 = 0$ cho $t = 2$ (giây); độ cao cực đại $h(2) = -4,9 \\times 4 + 19,6 \\times 2 + 1,5 = -19,6 + 39,2 + 1,5 = 21,1$ (m).",
          kind: "calculus.extremum",
          data: { expression: "-4.9*t**2 + 19.6*t + 1.5", variable: "t", mode: "max", quantity: "value" },
          engine: "SymPy",
        },
        {
          topic: "Cực trị – Bài toán thực tế", difficulty: "nang-cao",
          statement: "Người ta muốn rào một khu đất hình chữ nhật giáp bờ sông thẳng (bờ sông không phải rào). Chiều dài lưới thép có sẵn làm 3 cạnh là 120 m. Diện tích lớn nhất của khu đất có thể rào được là bao nhiêu m²?………",
          official: "1800",
          solution: "Phương pháp: Cực trị hàm số trong bài toán thực tế. Cách giải: Gọi hai chiều vuông góc với bờ sông là x (m) thì chiều còn lại là $120 - 2x$; diện tích $S = x(120 - 2x) = -2x^2 + 120x$. Suy ra $S' = -4x + 120 = 0$ cho $x = 30$, khi đó chiều kia bằng 60 và $S_{max} = 30 \\times 60 = 1800$ (m²).",
          kind: "calculus.extremum",
          data: { expression: "x*(120 - 2*x)", variable: "x", mode: "max", quantity: "value" },
          engine: "SymPy",
        },
        {
          topic: "Xác suất", difficulty: "co-ban",
          statement: "Một tổ học sinh có 6 bạn nam và 4 bạn nữ. Chọn ngẫu nhiên đồng thời 3 bạn đi làm nhiệm vụ. Tính xác suất để trong 3 bạn được chọn có ít nhất 1 bạn nữ (làm tròn kết quả đến hàng phần trăm).………",
          official: "83%",
          solution: "Phương pháp: Xác suất của biến cố hợp, dùng phép bù. Cách giải: Bổ đề: $P = 1 - \\dfrac{C_6^3}{C_{10}^3} = 1 - \\dfrac{20}{120} = \\dfrac{5}{6} \\approx 0,8333$, tức khoảng 83%.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hình học không gian – Chuyển động", difficulty: "co-ban",
          statement: "Trong không gian Oxyz (đơn vị: km), một tàu ngầm di chuyển thẳng đều từ $P(1; 2; -1)$ đến $Q(5; 6; -3)$ hết 30 phút. Tính vận tốc chuyển động của tàu ngầm theo đơn vị km/h (làm tròn kết quả đến hàng phần mười).………",
          official: "12",
          solution: "Phương pháp: Vận tốc bằng quãng đường chia thời gian. Cách giải: $PQ = \\sqrt{(5 - 1)^2 + (6 - 2)^2 + (-3 + 1)^2} = \\sqrt{16 + 16 + 4} = 6$ (km) trong 0,5 giờ nên vận tốc $= 6 : 0,5 = 12$ (km/h).",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
      ],
    }, {
      tag: "0202",
      source: "Đề minh họa Toán 12 – Đề số 02 (bộ 4 đề minh họa tốt nghiệp THPT 2025); sưu tầm từ file Word của giáo viên, đáp án và lời giải được hiệu đính lại theo toán học.",
    }),
    ...makeThreePartExam("toan", 2025, 644, {
      part1: [
        {
          topic: "Lượng giác – Phương trình tan", difficulty: "co-ban",
          statement: "Phương trình $\\tan x = \\sqrt{3}$ có họ nghiệm là",
          options: [
            "$x = \\dfrac{\\pi}{3} + k\\pi\\ (k \\in \\mathbb{Z})$",
            "$x = \\dfrac{\\pi}{6} + k\\pi\\ (k \\in \\mathbb{Z})$",
            "$x = \\dfrac{\\pi}{3} + 2k\\pi\\ (k \\in \\mathbb{Z})$",
            "$x = -\\dfrac{\\pi}{3} + k\\pi\\ (k \\in \\mathbb{Z})$",
          ],
          correct: 0,
          official: "$x = \\dfrac{\\pi}{3} + k\\pi\\ (k \\in \\mathbb{Z})$",
          solution: "Phương pháp: Giải phương trình lượng giác cơ bản. Cách giải: $\\tan x = \\sqrt{3}$ có nghiệm đầu tiên $x = \\dfrac{\\pi}{3}$ và hàm tan có chu kỳ $\\pi$ nên $x = \\dfrac{\\pi}{3} + k\\pi$ ($k \\in \\mathbb{Z}$).",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Logarit", difficulty: "co-ban",
          statement: "Nghiệm của phương trình $\\log_2(x^2 - 1) = 3$ là",
          options: ["x = 3", "$x = \\pm3$", "$x = \\pm7$", "x = 4"],
          correct: 1, official: "$x = \\pm3$",
          solution: "Phương pháp: Biến đổi logarit về dạng đồng dạng. Cách giải: $x^2 - 1 = 2^3 = 8$ (điều kiện $x^2 - 1 > 0$) nên $x^2 = 9$, tức $x = \\pm 3$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Dãy số – Cấp số cộng", difficulty: "co-ban",
          statement: "Cho cấp số cộng $(u_n)$ có $u_1 = -2$ và $u_2 = 3$. Công sai d của cấp số cộng bằng",
          options: ["1", "5", "-5", "-6"],
          correct: 1, official: "5",
          solution: "Phương pháp: Công sai là hiệu hai số hạng kề nhau. Cách giải: $d = u_2 - u_1 = 3 - (-2) = 5$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hình học không gian – Thể tích", difficulty: "co-ban",
          statement: "Cho khối chóp tứ giác đều có cạnh đáy bằng 2 và chiều cao bằng 3. Thể tích khối chóp đã cho bằng",
          options: ["4", "12", "6", "8"],
          correct: 0, official: "4",
          solution: "Phương pháp: Công thức thể tích khối chóp. Cách giải: Đáy là hình vuông cạnh 2 nên $B = 4$; $V = \\dfrac{1}{3}Bh = \\dfrac{1}{3} \\times 4 \\times 3 = 4$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hàm số & đạo hàm", difficulty: "nang-cao",
          statement: "Cho hàm số $y = f(x)$ có hai điểm cực trị là $(-1; 2)$ và $(1; -2)$. Hàm số nghịch biến trên khoảng nào sau đây?",
          options: ["$(-\\infty; -1)$", "(-1; 1)", "$(1; +\\infty)$", "(-2; 2)"],
          correct: 1, official: "(-1; 1)",
          solution: "Phương pháp: Quan hệ giữa cực trị và tính đơn điệu. Cách giải: Vì $f(-1) = 2$ là cực đại và $f(1) = -2$ là cực tiểu nên hàm số nghịch biến trên khoảng giữa hai điểm cực trị, tức $(-1; 1)$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Cực trị", difficulty: "co-ban",
          statement: "Điểm cực tiểu của hàm số $y = x^4 - 2x^2 + 3$ là",
          options: ["x = 0", "$x = \\pm1$", "y = 2", "(1; 2)"],
          correct: 1, official: "$x = \\pm1$",
          solution: "Phương pháp: Khảo sát bằng đạo hàm. Cách giải: $y' = 4x^3 - 4x = 4x(x - 1)(x + 1) = 0$ ở $x = 0, \\pm 1$; $y'' = 12x^2 - 4$ nên $y''(\\pm 1) = 8 > 0$ (cực tiểu) và $y''(0) = -4 < 0$ (cực đại). Vậy cực tiểu tại $x = \\pm 1$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Cực trị", difficulty: "nang-cao",
          statement: "Giá trị lớn nhất của hàm số $f(x) = \\dfrac{2x - 1}{x + 1}$ trên đoạn $[0; 2]$ bằng",
          options: ["-1", "1", "$\\dfrac{1}{2}$", "2"],
          correct: 1, official: "1",
          solution: "Phương pháp: Đạo hàm và xét đơn điệu. Cách giải: $f'(x) = \\dfrac{2(x + 1) - (2x - 1)}{(x + 1)^2} = \\dfrac{3}{(x + 1)^2} > 0$ nên hàm đồng biến trên $[0; 2]$; giá trị lớn nhất là $f(2) = \\dfrac{3}{3} = 1$.",
          kind: "calculus.extremum",
          data: { expression: "(2*x - 1)/(x + 1)", variable: "x", mode: "max", quantity: "value", lower: "0", upper: "2" },
          engine: "SymPy",
        },
        {
          topic: "Hàm phân thức – Tiệm cận", difficulty: "co-ban",
          statement: "Tiệm cận ngang của đồ thị hàm số $y = \\dfrac{1 - 3x}{x + 2}$ là",
          options: ["y = -3", "y = 1", "x = -2", "y = 3"],
          correct: 0, official: "y = -3",
          solution: "Phương pháp: Tiệm cận ngang của hàm phân thức. Cách giải: Bậc tử bằng bậc mẫu nên tiệm cận ngang là $y = \\dfrac{-3}{1} = -3$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Thống kê", difficulty: "co-ban",
          statement: "Mẫu số liệu ghép nhóm có $Q_1 = 12$ phút và $Q_3 = 18$ phút. Khoảng tứ phân vị của mẫu số liệu là",
          options: ["30 phút", "6 phút", "15 phút", "3 phút"],
          correct: 1, official: "6 phút",
          solution: "Phương pháp: Khoảng tứ phân vị. Cách giải: $\\Delta Q = Q_3 - Q_1 = 18 - 12 = 6$ (phút).",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hình học không gian – Vectơ", difficulty: "co-ban",
          statement: "Cho hình bình hành ABCD. Đẳng thức vectơ nào sau đây đúng?",
          options: [
            "$\\overrightarrow{AB} + \\overrightarrow{AD} = \\overrightarrow{AC}$",
            "$\\overrightarrow{AB} + \\overrightarrow{AC} = \\overrightarrow{AD}$",
            "$\\overrightarrow{BA} + \\overrightarrow{BC} = \\overrightarrow{CA}$",
            "$\\overrightarrow{AB} - \\overrightarrow{AD} = \\overrightarrow{AC}$",
          ],
          correct: 0,
          official: "$\\overrightarrow{AB} + \\overrightarrow{AD} = \\overrightarrow{AC}$",
          solution: "Phương pháp: Quy tắc hình bình hành. Cách giải: Trong hình bình hành, tổng hai vectơ hai cạnh kề xuất phát từ A bằng vectơ đường chéo: $\\overrightarrow{AB} + \\overrightarrow{AD} = \\overrightarrow{AC}$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hình học không gian – Vectơ", difficulty: "co-ban",
          statement: "Trong không gian Oxyz, cho $\\vec{a} = 2\\vec{i} - 3\\vec{j} + \\vec{k}$. Tọa độ của vectơ $\\vec{a}$ là",
          options: ["(2; -3; 1)", "(2; 3; 1)", "(-2; 3; -1)", "(2; 1; -3)"],
          correct: 0, official: "(2; -3; 1)",
          solution: "Phương pháp: Tọa độ vectơ theo bộ cơ sở. Cách giải: Hệ số của $\\vec{i}, \\vec{j}, \\vec{k}$ lần lượt là $2, -3, 1$ nên tọa độ vectơ là $(2; -3; 1)$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hình học không gian – Khoảng cách", difficulty: "co-ban",
          statement: "Trong không gian Oxyz, khoảng cách từ điểm $M(3; -4; 0)$ đến gốc tọa độ O bằng",
          options: ["7", "5", "1", "25"],
          correct: 1, official: "5",
          solution: "Phương pháp: Khoảng cách từ điểm đến gốc tọa độ. Cách giải: $OM = \\sqrt{3^2 + (-4)^2 + 0^2} = \\sqrt{9 + 16} = 5$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
      ],
      part2: [
        {
          topic: "Hàm số & đạo hàm", difficulty: "nang-cao",
          statement: "Cho hàm số bậc ba $y = f(x) = 2x^3 - 3x^2 - 12x + 5$.",
          ideas: [
            "Đạo hàm của hàm số là $f'(x) = 6x^2 - 6x - 12$.",
            "Hàm số đồng biến trên mỗi khoảng $(-\\infty; -1)$ và $(2; +\\infty)$.",
            "Điểm cực đại của hàm số là $x = 2$.",
            "Giá trị nhỏ nhất của hàm số trên đoạn $[-2; 3]$ bằng -15.",
          ],
          answers: ["Đúng", "Đúng", "Sai", "Sai"],
          solution: "Phương pháp: Khảo sát biến thiên bằng đạo hàm. Cách giải: a) Đúng: $f'(x) = 6x^2 - 6x - 12$. b) Đúng: $f'(x) = 6(x + 1)(x - 2) > 0$ khi $x < -1$ hoặc $x > 2$. c) Sai: tại $x = 2$ đạo hàm đổi từ âm sang dương nên đó là cực tiểu; điểm cực đại là $x = -1$. d) Sai: $f$ nghịch biến trên $[-2; 2]$ và đồng biến trên $[2; 3]$; $f(2) = 8 - 12 - 24 + 5 = -23 < -15$ (cũng có $f(-2) = 1$ và $f(3) = -4$).",
        },
        {
          topic: "Hàm phân thức", difficulty: "nang-cao",
          statement: "Cho hàm số $y = \\dfrac{-x^2 + 2x + 3}{x - 1}$.",
          ideas: [
            "Tập xác định của hàm số là $D = \\mathbb{R} \\setminus \\{1\\}$.",
            "Ta có thể viết $y = -x + 1 + \\dfrac{4}{x - 1}$.",
            "Đồ thị hàm số có đường tiệm cận xiên là đường thẳng $y = -x + 1$.",
            "Điểm $I(1; 0)$ là giao điểm của hai đường tiệm cận của đồ thị hàm số.",
          ],
          answers: ["Đúng", "Đúng", "Đúng", "Đúng"],
          solution: "Phương pháp: Khảo sát hàm phân thức. Cách giải: a) Đúng: mẫu số khác 0 nên $x \\ne 1$. b) Đúng: $-x^2 + 2x + 3 = -(x - 1)(x + 1) + 4$ nên $y = -x + 1 + \\dfrac{4}{x - 1}$. c) Đúng: tiệm cận xiên là $y = -x + 1$. d) Đúng: giao của tiệm cận đứng $x = 1$ và tiệm cận xiên $y = -x + 1$ là điểm $(1; 0)$.",
        },
        {
          topic: "Thống kê", difficulty: "nang-cao",
          statement: "Đường kính thân (cm) của 40 cây bạch đàn được cho bởi bảng sau:\nĐường kính (cm) | [10; 15) | [15; 20) | [20; 25) | [25; 30)\nSố cây | 6 | 14 | 15 | 5",
          ideas: [
            "Cỡ mẫu của số liệu ghép nhóm là n = 40.",
            "Giá trị đại diện của nhóm $[15; 20)$ là 17,5.",
            "Số cây có đường kính dưới 20 cm chiếm 50% tổng số cây.",
            "Phương sai của mẫu số liệu ghép nhóm nhỏ hơn 15.",
          ],
          answers: ["Đúng", "Đúng", "Đúng", "Sai"],
          solution: "Phương pháp: Thống kê mẫu số liệu ghép nhóm. Cách giải: a) Đúng: tổng tần số $6 + 14 + 15 + 5 = 40$. b) Đúng: giá trị đại diện là trung điểm $\\dfrac{15 + 20}{2} = 17,5$. c) Đúng: số cây dưới 20 cm là $6 + 14 = 20$, chiếm $20 : 40 = 50\\%$. d) Sai: số trung bình $\\bar{x} = \\dfrac{12,5 \\times 6 + 17,5 \\times 14 + 22,5 \\times 15 + 27,5 \\times 5}{40} = \\dfrac{795}{40} = 19,875$; phương sai $s^2 = \\dfrac{6 \\times 54,39 + 14 \\times 5,64 + 15 \\times 6,89 + 5 \\times 58,14}{40} \\approx 20 > 15$.",
        },
        {
          topic: "Hình học không gian – Vectơ", difficulty: "nang-cao",
          statement: "Mái che sân vận động hình tam giác có ba đỉnh trụ đỡ $A(0; 0; 10)$, $B(20; 0; 8)$, $C(10; 30; 9)$ (đơn vị: mét).",
          ideas: [
            "Chiều cao của trụ đỡ tại vị trí A là 10 m.",
            "Trọng tâm G của mái che tam giác ABC có tọa độ là $(10; 10; 9)$.",
            "Độ dài cạnh AB của mái che bằng 20 m.",
            "Mái che dốc dần từ phía trục Oy sang phía đối diện.",
          ],
          answers: ["Đúng", "Đúng", "Sai", "Sai"],
          solution: "Phương pháp: Tọa độ điểm, trọng điểm tam giác, khoảng cách. Cách giải: a) Đúng: tọa độ z của A bằng 10. b) Đúng: $G = \\left(\\dfrac{0 + 20 + 10}{3}; \\dfrac{0 + 0 + 30}{3}; \\dfrac{10 + 8 + 9}{3}\\right) = (10; 10; 9)$. c) Sai: $AB = \\sqrt{20^2 + 0 + (8 - 10)^2} = \\sqrt{404} \\approx 20,1$ (m), không bằng 20 m. d) Sai: mặt phẳng đi qua A, B, C có phương trình $z = 10 - 0,1x$ (không phụ thuộc y) nên mái che không dốc theo chiều từ trục Oy sang phía đối diện.",
        },
      ],
      part3: [
        {
          topic: "Cực trị – Tham số", difficulty: "olympiad",
          statement: "Tìm giá trị thực của tham số m để đồ thị hàm số $y = x^3 - 3mx + 1$ có hai điểm cực trị cách nhau một khoảng bằng 20 (làm tròn kết quả đến hàng phần mười).………",
          official: "2.9",
          solution: "Phương pháp: Tìm điểm cực trị rồi áp dụng công thức khoảng cách. Cách giải: $y' = 3x^2 - 3m = 0$ với $m > 0$ cho $x = \\pm\\sqrt{m}$; hai điểm cực trị là $(-\\sqrt{m}; 2m\\sqrt{m} + 1)$ và $(\\sqrt{m}; -2m\\sqrt{m} + 1)$. Khoảng cách bình phương: $(2\\sqrt{m})^2 + (4m\\sqrt{m})^2 = 4m + 16m^3 = 400$, tức $4m^3 + m = 100$. Phương trình này cho $m \\approx 2,896$, làm tròn đến hàng phần mười được $m \\approx 2,9$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Quy hoạch tuyến tính", difficulty: "nang-cao",
          statement: "Một cửa hàng bán hai loại trà sữa: Loại I (lãi 6 nghìn/ly) và Loại II (lãi 5 nghìn/ly). Mỗi ngày pha tối đa 200 ly, số ly Loại I không quá 3 lần số ly Loại II. Hỏi lợi nhuận cao nhất trong ngày là bao nhiêu triệu đồng?………",
          official: "1.15",
          solution: "Phương pháp: Bài toán quy hoạch tuyến tính. Cách giải: Gọi x, y là số ly loại I, II thì $x + y \\le 200$, $x \\le 3y$, $x, y \\ge 0$; mục tiêu $S = 6x + 5y$ (nghìn đồng). Đỉnh giao của $x + y = 200$ và $x = 3y$ là $(150; 50)$: $S = 6 \\times 150 + 5 \\times 50 = 1150$ (nghìn) = 1,15 triệu; so với $(0; 200) \\to 1000$ và $(200; 0) \\to 1200$ nhưng $(200; 0)$ không thỏa $x \\le 3y$. Vậy lợi nhuận lớn nhất là 1,15 triệu đồng.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Đạo hàm – Gia tốc", difficulty: "nang-cao",
          statement: "Một vật chuyển động có phương trình quãng đường $s(t) = t^3 - 6t^2 + 9t + 2$ (t tính bằng giây, $0 \\le t \\le 5$). Gia tốc của vật tại thời điểm vận tốc đạt giá trị nhỏ nhất bằng bao nhiêu m/s²?………",
          official: "0",
          solution: "Phương pháp: Vận tốc là đạo hàm cấp một, gia tốc là đạo hàm cấp hai. Cách giải: $v(t) = s'(t) = 3t^2 - 12t + 9$; trên đoạn $[0; 5]$ thì $v$ đạt nhỏ nhất tại đỉnh của parabol $v$, tức $t = 2$ (giây) với $v(2) = -3$. Gia tốc $a(t) = s''(t) = 6t - 12$ nên $a(2) = 0$ (m/s²).",
          kind: "calculus.derivative_at",
          data: { expression: "3*t**2 - 12*t + 9", variable: "t", point: "2" },
          engine: "SymPy",
        },
        {
          topic: "Cực trị – Bài toán thực tế", difficulty: "nang-cao",
          statement: "Một tấm tôn hình chữ nhật kích thước 30 cm × 80 cm. Người ta cắt bỏ 4 góc 4 hình vuông cạnh x rồi gập thành hộp không nắp. Cạnh x bằng bao nhiêu cm để thể tích hộp lớn nhất (làm tròn kết quả đến hàng phần mười)?………",
          official: "6.7",
          solution: "Phương pháp: Cực trị hàm số. Cách giải: Thể tích hộp $V(x) = x(30 - 2x)(80 - 2x) = 4x^3 - 220x^2 + 2400x$ với $0 < x < 15$. Suy ra $V'(x) = 12x^2 - 440x + 2400 = 0 \\Leftrightarrow 3x^2 - 110x + 600 = 0$ cho $x = \\dfrac{40}{6} \\approx 6,67$ (nghiệm $x = 30$ loại vì vượt đoạn). Vậy x ≈ 6,7 cm.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Xác suất", difficulty: "co-ban",
          statement: "Từ tập hợp $\\{1; 2; 3; 4; 5; 6\\}$, lập ngẫu nhiên một số tự nhiên có 3 chữ số đôi một khác nhau. Tính xác suất để số lập được là một số chẵn.………",
          official: "0.5",
          solution: "Phương pháp: Xác suất cổ điển. Cách giải: Số cách lập số 3 chữ số khác nhau: $6 \\times 5 \\times 4 = 120$. Số chẵn thì chữ số hàng đơn vị phải chẵn (2, 4, 6): 3 cách chọn; hai chữ số còn lại chọn từ 5 chữ số chưa dùng: $5 \\times 4 = 20$; tổng cộng $3 \\times 20 = 60$ số chẵn. Vậy $P = \\dfrac{60}{120} = \\dfrac{1}{2} = 0,5$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hình học không gian – Tỉ số đoạn", difficulty: "nang-cao",
          statement: "Trong không gian Oxyz, máy bay trinh sát từ $M(20; 40; 8)$ bay thẳng đều về căn cứ $O(0; 0; 0)$. Khi đến vị trí N cách M một khoảng 30 km thì độ cao của máy bay lúc đó bằng bao nhiêu km? (Biết $MO = 45$ km, làm tròn kết quả đến hàng phần mười).………",
          official: "2.7",
          solution: "Phương pháp: Tỉ số đoạn trên vectơ. Cách giải: N nằm trên MO với $MN = 30$ nên $ON = MO - MN = 15$, tức $\\overrightarrow{ON} = \\dfrac{15}{45}\\overrightarrow{OM} = \\dfrac{1}{3}\\overrightarrow{OM}$. Vậy độ cao của N là $z_N = \\dfrac{1}{3} \\times 8 = \\dfrac{8}{3} \\approx 2,67 \\approx 2,7$ (km).",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
      ],
    }, {
      tag: "0203",
      source: "Đề minh họa Toán 12 – Đề số 03 (bộ 4 đề minh họa tốt nghiệp THPT 2025); sưu tầm từ file Word của giáo viên, đáp án và lời giải được hiệu đính lại theo toán học.",
    }),
    ...makeThreePartExam("toan", 2025, 666, {
      part1: [
        {
          topic: "Lượng giác – Phương trình sin", difficulty: "co-ban",
          statement: "Tập nghiệm của phương trình $\\sin\\left(x - \\dfrac{\\pi}{4}\\right) = 0$ là",
          options: [
            "$S = \\dfrac{\\pi}{4} + k\\pi\\ (k \\in \\mathbb{Z})$",
            "$S = \\dfrac{\\pi}{4} + 2k\\pi\\ (k \\in \\mathbb{Z})$",
            "$S = -\\dfrac{\\pi}{4} + k\\pi\\ (k \\in \\mathbb{Z})$",
            "$S = k\\pi\\ (k \\in \\mathbb{Z})$",
          ],
          correct: 0,
          official: "$S = \\dfrac{\\pi}{4} + k\\pi\\ (k \\in \\mathbb{Z})$",
          solution: "Phương pháp: Giải phương trình lượng giác cơ bản. Cách giải: $\\sin t = 0 \\Leftrightarrow t = k\\pi$ nên $x - \\dfrac{\\pi}{4} = k\\pi$, tức $x = \\dfrac{\\pi}{4} + k\\pi$ ($k \\in \\mathbb{Z}$).",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Bất phương trình mũ", difficulty: "co-ban",
          statement: "Tập nghiệm của bất phương trình $2^{x + 1} > 8$ là",
          options: ["$(2; +\\infty)$", "$(3; +\\infty)$", "$(-\\infty; 2)$", "$[2; +\\infty)$"],
          correct: 0, official: "$(2; +\\infty)$",
          solution: "Phương pháp: Về cùng cơ số. Cách giải: $8 = 2^3$ và hàm $y = 2^t$ đồng biến nên $2^{x + 1} > 2^3 \\Leftrightarrow x + 1 > 3 \\Leftrightarrow x > 2$, tức tập nghiệm là $(2; +\\infty)$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Dãy số – Cấp số nhân", difficulty: "co-ban",
          statement: "Cho cấp số nhân $(u_n)$ có $u_1 = 3$ và $u_2 = -6$. Số hạng $u_5$ bằng",
          options: ["48", "-48", "96", "-96"],
          correct: 0, official: "48",
          solution: "Phương pháp: Công bội và công thức số hạng. Cách giải: $q = \\dfrac{u_2}{u_1} = -2$ nên $u_5 = u_1 \\cdot q^4 = 3 \\times 16 = 48$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hình học không gian – Thể tích", difficulty: "co-ban",
          statement: "Cho khối lăng trụ tam giác đều có tất cả các cạnh bằng 2. Thể tích khối lăng trụ đó bằng",
          options: ["$2\\sqrt{3}$", "3", "6", "$4\\sqrt{3}$"],
          correct: 0, official: "$2\\sqrt{3}$",
          solution: "Phương pháp: Công thức thể tích khối lăng trụ. Cách giải: Đáy là tam giác đều cạnh 2 nên $B = \\dfrac{\\sqrt{3}}{4} \\times 2^2 = \\sqrt{3}$; $V = Bh = \\sqrt{3} \\times 2 = 2\\sqrt{3}$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hàm số & đạo hàm", difficulty: "co-ban",
          statement: "Cho hàm số $y = f(x)$ có đạo hàm đổi dấu từ dương sang âm tại $x = 0$ và từ âm sang dương tại $x = 2$. Hàm số nghịch biến trên khoảng nào?",
          options: ["$(-\\infty; 0)$", "(0; 2)", "$(2; +\\infty)$", "(-1; 3)"],
          correct: 1, official: "(0; 2)",
          solution: "Phương pháp: Quan hệ giữa dấu đạo hàm và tính đơn điệu. Cách giải: Nghịch biến khi $f'(x) < 0$, tức giữa hai điểm cực trị: $(0; 2)$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Cực trị", difficulty: "co-ban",
          statement: "Giá trị cực đại của hàm số $y = -x^3 + 3x + 1$ bằng",
          options: ["x = 1", "3", "-1", "1"],
          correct: 1, official: "3",
          solution: "Phương pháp: Tìm cực đại bằng đạo hàm. Cách giải: $y' = -3x^2 + 3 = 0$ cho $x = \\pm 1$; $y''(1) = -6 < 0$ nên cực đại tại $x = 1$ với giá trị $y(1) = -1 + 3 + 1 = 3$.",
          kind: "calculus.extremum",
          data: { expression: "-x**3 + 3*x + 1", variable: "x", mode: "max", quantity: "value" },
          engine: "SymPy",
        },
        {
          topic: "Cực trị", difficulty: "nang-cao",
          statement: "Gọi M và m lần lượt là giá trị lớn nhất và giá trị nhỏ nhất của hàm số $f(x) = x + \\dfrac{4}{x}$ trên đoạn $[1; 3]$. Tổng M + m bằng",
          options: ["9", "$\\dfrac{25}{3}$", "8", "$\\dfrac{26}{3}$"],
          correct: 0, official: "9",
          solution: "Phương pháp: Cực trị và so sánh giá trị tại biên. Cách giải: $f'(x) = 1 - \\dfrac{4}{x^2} = 0$ cho $x = 2$; $f(1) = 5$, $f(2) = 4$, $f(3) = 3 + \\dfrac{4}{3} = \\dfrac{13}{3}$. Vậy $M = 5$, $m = 4$ nên $M + m = 9$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hàm phân thức – Tiệm cận", difficulty: "nang-cao",
          statement: "Đồ thị hàm số $y = \\dfrac{2x - 3}{x + 1}$ có tâm đối xứng là điểm",
          options: ["$I(-1; 2)$", "$I(1; 2)$", "$I(-1; -3)$", "$I(2; -1)$"],
          correct: 0, official: "$I(-1; 2)$",
          solution: "Phương pháp: Tâm đối xứng là giao điểm hai tiệm cận. Cách giải: Tiệm cận đứng $x = -1$; tiệm cận ngang $y = \\dfrac{2}{1} = 2$ nên tâm đối xứng là điểm $I(-1; 2)$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Thống kê", difficulty: "co-ban",
          statement: "Khảo sát thời gian sử dụng Internet hàng ngày có $Q_1 = 1,5$ giờ và $Q_3 = 3,5$ giờ. Nhận xét nào sau đây đúng?",
          options: [
            "Khoảng tứ phân vị bằng 2 giờ",
            "Trung vị chắc chắn bằng 2,5 giờ",
            "Khoảng biến thiên bằng 2 giờ",
            "75% học sinh dùng dưới 1,5 giờ",
          ],
          correct: 0, official: "Khoảng tứ phân vị bằng 2 giờ",
          solution: "Phương pháp: Khoảng tứ phân vị. Cách giải: $\\Delta Q = Q_3 - Q_1 = 3,5 - 1,5 = 2$ (giờ) nên nhận xét đúng là khoảng tứ phân vị bằng 2 giờ; chỉ biết $Q_1, Q_3$ nên không xác định được trung vị hay khoảng biến thiên, và $Q_1 = 1,5$ nghĩa là 25% học sinh dùng dưới 1,5 giờ.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hình học không gian – Vectơ", difficulty: "co-ban",
          statement: "Trong không gian cho ba điểm A, B, C. Vectơ đối của vectơ $\\overrightarrow{AB} - \\overrightarrow{AC}$ là",
          options: ["$\\overrightarrow{CB}$", "$\\overrightarrow{BC}$", "$\\overrightarrow{BA}$", "$\\overrightarrow{CA}$"],
          correct: 1, official: "$\\overrightarrow{BC}$",
          solution: "Phương pháp: Phép trừ vectơ và vectơ đối. Cách giải: $\\overrightarrow{AB} - \\overrightarrow{AC} = \\overrightarrow{AB} + \\overrightarrow{CA} = \\overrightarrow{CB}$; vectơ đối của $\\overrightarrow{CB}$ là $\\overrightarrow{BC}$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hình học không gian – Vectơ", difficulty: "co-ban",
          statement: "Trong không gian Oxyz, cho hai điểm $A(2; 1; -1)$ và $B(0; 3; 1)$. Tọa độ vectơ $\\overrightarrow{AB}$ là",
          options: ["(-2; 2; 2)", "(2; -2; -2)", "(1; 2; 0)", "(-1; 1; 1)"],
          correct: 0, official: "(-2; 2; 2)",
          solution: "Phương pháp: Công thức tọa độ vectơ. Cách giải: $\\overrightarrow{AB} = (0 - 2; 3 - 1; 1 - (-1)) = (-2; 2; 2)$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hình học không gian – Hình chiếu", difficulty: "co-ban",
          statement: "Trong không gian Oxyz, tọa độ hình chiếu vuông góc của điểm $P(-2; 4; 7)$ trên mặt phẳng $Oyz$ là",
          options: ["(0; 4; 7)", "(-2; 0; 7)", "(-2; 4; 0)", "(0; 4; 0)"],
          correct: 0, official: "(0; 4; 7)",
          solution: "Phương pháp: Hình chiếu vuông góc lên mặt phẳng tọa độ. Cách giải: Lên mặt phẳng $Oyz$ thì đưa tọa độ $x$ về 0, giữ $y, z$: $(0; 4; 7)$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
      ],
      part2: [
        {
          topic: "Hàm số & đạo hàm", difficulty: "nang-cao",
          statement: "Cho hàm số bậc ba $y = f(x) = x^3 - 6x^2 + 9x$.",
          ideas: [
            "Hàm số đạt cực đại tại $x = 1$ và cực tiểu tại $x = 3$.",
            "Điểm cực đại của đồ thị hàm số là $A(1; 4)$.",
            "Hàm số nghịch biến trên khoảng $(1; 3)$.",
            "Trên đoạn $[2; 4]$, giá trị lớn nhất của hàm số bằng 4.",
          ],
          answers: ["Đúng", "Đúng", "Đúng", "Đúng"],
          solution: "Phương pháp: Khảo sát biến thiên bằng đạo hàm. Cách giải: $f'(x) = 3x^2 - 12x + 9 = 3(x - 1)(x - 3)$. a) Đúng: $f'$ đổi từ dương sang âm tại $x = 1$ (cực đại) và từ âm sang dương tại $x = 3$ (cực tiểu). b) Đúng: $f(1) = 1 - 6 + 9 = 4$. c) Đúng: $f' < 0$ trên $(1; 3)$. d) Đúng: $f$ nghịch biến trên $[2; 3]$ và đồng biến trên $[3; 4]$; so sánh $f(2) = 2$, $f(3) = 0$, $f(4) = 64 - 96 + 36 = 4$ nên lớn nhất bằng 4.",
        },
        {
          topic: "Hàm phân thức", difficulty: "nang-cao",
          statement: "Cho hàm số $y = \\dfrac{x^2 + x - 2}{x - 2}$.",
          ideas: [
            "Đồ thị hàm số có đường tiệm cận đứng là $x = 2$.",
            "Ta có phân tích: $y = x + 3 + \\dfrac{4}{x - 2}$.",
            "Đường thẳng $y = x + 3$ là tiệm cận xiên của đồ thị hàm số.",
            "Giao điểm của hai đường tiệm cận nằm trên trục tung.",
          ],
          answers: ["Đúng", "Đúng", "Đúng", "Sai"],
          solution: "Phương pháp: Khảo sát hàm phân thức. Cách giải: a) Đúng: $x = 2$ là nghiệm cội đơn của mẫu số. b) Đúng: $x^2 + x - 2 = (x - 2)(x + 3) + 4$ nên $y = x + 3 + \\dfrac{4}{x - 2}$. c) Đúng: tiệm cận xiên là $y = x + 3$. d) Sai: giao của $x = 2$ và $y = x + 3$ là điểm $(2; 5)$, không nằm trên trục tung vì có hoành độ khác 0.",
        },
        {
          topic: "Thống kê", difficulty: "co-ban",
          statement: "Điểm kiểm tra giữa kì môn Toán của 100 học sinh được cho bởi bảng sau:\nĐiểm | [4; 6) | [6; 7) | [7; 8) | [8; 10)\nSố học sinh | 15 | 35 | 30 | 20",
          ideas: [
            "Tỉ lệ học sinh đạt điểm từ 7 trở lên là 50%.",
            "Nhóm chứa trung vị là nhóm $[6; 7)$.",
            "Tứ phân vị thứ ba thuộc nhóm $[7; 8)$.",
            "Số trung bình của mẫu số liệu trên lớn hơn 7,0.",
          ],
          answers: ["Đúng", "Đúng", "Đúng", "Đúng"],
          solution: "Phương pháp: Thống kê mẫu số liệu ghép nhóm. Cách giải: a) Đúng: $(30 + 20) : 100 = 50\\%$. b) Đúng: trung vị liên quan số hạng thứ 50 và 51; nhóm tích lũy đầu tiên đạt 50 là $[6; 7)$. c) Đúng: vị trí $Q_3$ là số hạng thứ 75; tích lũy 15, 50, 80 nên thuộc $[7; 8)$. d) Đúng: $\\bar{x} = \\dfrac{5 \\times 15 + 6,5 \\times 35 + 7,5 \\times 30 + 9 \\times 20}{100} = \\dfrac{707,5}{100} = 7,075 > 7$.",
        },
        {
          topic: "Hình học không gian – Vectơ", difficulty: "nang-cao",
          statement: "Trong không gian Oxyz, một flycam bay từ điểm xuất phát $S(0; 0; 0)$ đến trạm quan trắc $A(30; 40; 50)$ (đơn vị: mét).",
          ideas: [
            "Khoảng cách từ vị trí xuất phát S đến trạm quan trắc A bằng $50\\sqrt{2}$ m.",
            "Độ cao của trạm quan trắc A so với mặt phẳng đáy Oxy là 50 m.",
            "Nếu flycam dừng lại ở trung điểm M của SA thì tọa độ của M là $(15; 20; 25)$.",
            "Vectơ chỉ hướng chuyển động của flycam tạo với mặt phẳng Oxy một góc lớn hơn $60^\\circ$.",
          ],
          answers: ["Đúng", "Đúng", "Đúng", "Sai"],
          solution: "Phương pháp: Khoảng cách, trung điểm, góc giữa vectơ và mặt phẳng. Cách giải: a) Đúng: $SA = \\sqrt{30^2 + 40^2 + 50^2} = \\sqrt{5000} = 50\\sqrt{2}$ (m). b) Đúng: tọa độ z của A bằng 50. c) Đúng: $M = \\left(\\dfrac{30}{2}; \\dfrac{40}{2}; \\dfrac{50}{2}\\right) = (15; 20; 25)$. d) Sai: góc $\\alpha$ giữa $\\overrightarrow{SA}$ và mặt phẳng Oxy thỏa $\\sin\\alpha = \\dfrac{50}{50\\sqrt{2}} = \\dfrac{\\sqrt{2}}{2}$ nên $\\alpha = 45^\\circ < 60^\\circ$.",
        },
      ],
      part3: [
        {
          topic: "Hàm số – Tiếp tuyến", difficulty: "nang-cao",
          statement: "Cho hàm số $y = x^3 - 3x^2 + 2$. Viết phương trình tiếp tuyến của đồ thị hàm số tại điểm uốn của nó. Tính khoảng cách từ gốc tọa độ O đến tiếp tuyến đó (làm tròn kết quả đến hàng phần mười).………",
          official: "0.9",
          solution: "Phương pháp: Điểm uốn, phương trình tiếp tuyến, khoảng cách điểm – đường thẳng. Cách giải: $y'' = 6x - 6 = 0$ cho $x = 1$ với $y(1) = 0$ nên điểm uốn là $(1; 0)$; $y'(1) = 3 - 6 = -3$. Tiếp tuyến: $y = -3(x - 1) \\Leftrightarrow 3x - y - 3 = 0$. Khoảng cách từ O: $d = \\dfrac{|-3|}{\\sqrt{3^2 + 1}} = \\dfrac{3}{\\sqrt{10}} \\approx 0,95 \\approx 0,9$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Quy hoạch tuyến tính", difficulty: "nang-cao",
          statement: "Một hộ gia đình sử dụng điện: x kWh thiết bị thiết yếu, y kWh thiết bị giải trí. Ràng buộc: $x \\ge 80$, $y \\le 120$ và tổng $x + y \\le 250$. Giá trị hữu dụng được mô hình hóa bởi $U = 3x + 4y$. Tìm giá trị lớn nhất của U.………",
          official: "870",
          solution: "Phương pháp: Bài toán quy hoạch tuyến tính. Cách giải: Hệ số của y (4) lớn hơn hệ số của x (3) nên lấy y càng lớn càng tốt: $y = 120$, khi đó $x \\le 130$ và $x \\ge 80$ nên lấy $x = 130$; $U = 3 \\times 130 + 4 \\times 120 = 390 + 480 = 870$. So với các đỉnh còn lại: $(80; 120) \\to 720$, $(80; 170)$ không thỏa $y \\le 120$, $(250; 0) \\to 750$. Vậy giá trị lớn nhất của U là 870.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Cực trị – Bài toán thực tế", difficulty: "nang-cao",
          statement: "Nồng độ một loại thuốc trong máu sau khi tiêm được biểu diễn theo thời gian t (giờ) bởi $C(t) = \\dfrac{0,4t}{t^2 + 4}$ ($t \\ge 0$). Sau khi tiêm bao nhiêu giờ thì nồng độ thuốc đạt giá trị cao nhất?………",
          official: "2",
          solution: "Phương pháp: Cực đại hàm số bằng đạo hàm. Cách giải: $C'(t) = \\dfrac{0,4(t^2 + 4) - 0,4t \\cdot 2t}{(t^2 + 4)^2} = \\dfrac{0,4(4 - t^2)}{(t^2 + 4)^2}$; với $t \\ge 0$ thì $C'(t) = 0$ cho $t = 2$ và đổi dấu từ dương sang âm nên nồng độ đạt cực đại sau 2 giờ.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Cực trị – Bài toán thực tế", difficulty: "nang-cao",
          statement: "Một xưởng sản xuất cần làm những chiếc thùng phi hình trụ bằng tôn có dung tích $V = 54\\pi$ dm³. Chiều cao h của thùng bằng bao nhiêu dm để diện tích tôn toàn phần là nhỏ nhất?………",
          official: "6",
          solution: "Phương pháp: Cực trị hàm số, đạo hàm. Cách giải: $\\pi r^2 h = 54\\pi$ nên $h = \\dfrac{54}{r^2}$; diện tích toàn phần $S = 2\\pi r^2 + 2\\pi r h = 2\\pi r^2 + \\dfrac{108\\pi}{r}$. Suy ra $S' = 4\\pi r - \\dfrac{108\\pi}{r^2} = 0 \\Leftrightarrow r^3 = 27 \\Leftrightarrow r = 3$, khi đó $h = \\dfrac{54}{3^2} = 6$ (dm).",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Xác suất", difficulty: "co-ban",
          statement: "Gieo một con xúc xắc cân đối và đồng chất liên tiếp 2 lần. Tính xác suất để tổng số chấm xuất hiện ở 2 lần gieo bằng 8 (làm tròn kết quả đến hàng phần trăm).………",
          official: "14%",
          solution: "Phương pháp: Xác suất cổ điển. Cách giải: Không gian mẫu có $6 \\times 6 = 36$ kết quả; tổng bằng 8 gồm các cặp $(2; 6), (3; 5), (4; 4), (5; 3), (6; 2)$, tức 5 kết quả. Vậy $P = \\dfrac{5}{36} \\approx 0,1389$, tức khoảng 14%.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
        {
          topic: "Hình học không gian – Tỉ số đoạn", difficulty: "nang-cao",
          statement: "Trong không gian Oxyz, một người đứng tại $A(2; 1; 0)$ quan sát ngọn hải đăng $B(8; 9; 10)$ (đơn vị: trăm mét). Người này đi thẳng từ A theo hướng B một đoạn 500 m rồi dừng ở K. Tính cao độ z của điểm K (đơn vị: trăm mét, làm tròn kết quả đến hàng phần mười).………",
          official: "3.5",
          solution: "Phương pháp: Vectơ chỉ phương và tỉ số đoạn. Cách giải: $\\overrightarrow{AB} = (6; 8; 10)$, $AB = \\sqrt{36 + 64 + 100} = \\sqrt{200} = 10\\sqrt{2} \\approx 14,14$ (trăm mét). Đoạn đi được 500 m = 5 (trăm mét) nên tỉ số $\\lambda = \\dfrac{5}{10\\sqrt{2}} = \\dfrac{\\sqrt{2}}{4} \\approx 0,3536$. Vậy $z_K = 0 + 10\\lambda \\approx 3,54 \\approx 3,5$.",
          kind: "", data: {}, engine: "hiệu đính thủ công",
        },
      ],
    }, {
      tag: "0204",
      source: "Đề minh họa Toán 12 – Đề số 04 (bộ 4 đề minh họa tốt nghiệp THPT 2025); sưu tầm từ file Word của giáo viên, đáp án và lời giải được hiệu đính lại theo toán học.",
    }),

    // Đề thi chính thức: Kỳ thi tốt nghiệp THPT năm 2026, môn Vật lí, mã đề 0214
    // (18 + 4 + 6 = 28 câu). Đề bài và hướng dẫn giải chi tiết trích từ physicsteam.vn,
    // đối chiếu với bản đề PDF chính thức; nội dung giữ nguyên, chỉ chuẩn hoá ký hiệu.
    ...makeThreePartExam("ly", 2026, 700, {
      part1: [
        {
          topic: "Hạt nhân", difficulty: "co-ban",
          statement: "Một nguồn phóng xạ dùng trong y tế được bảo quản trong bình chì. Khi cần sử dụng, người ta mở cửa bình cho tia phóng xạ phát ra ngoài để chiếu xạ. Thời gian mỗi lần chiếu xạ được coi là bằng thời gian mỗi lần mở cửa bình. Tổng thời gian mà nguồn phóng xạ này còn có thể phát tia phóng xạ đủ để sử dụng",
          options: ["không phụ thuộc vào số lần mở cửa bình cũng như độ mạnh hay yếu của chùm tia phóng xạ trong mỗi lần chiếu.", "phụ thuộc vào số lần mở cửa bình cũng như độ mạnh hay yếu của chùm tia phóng xạ trong mỗi lần chiếu.", "chỉ phụ thuộc vào độ mạnh hay yếu của chùm tia phóng xạ trong mỗi lần chiếu.", "chỉ phụ thuộc vào số lần mở cửa bình."],
          correct: 0, official: "không phụ thuộc vào số lần mở cửa bình cũng như độ mạnh hay yếu của chùm tia phóng xạ trong mỗi lần chiếu.",
          solution: "Nguồn phóng xạ tự phân rã theo thời gian, không phụ thuộc vào việc có đang sử dụng hay không. Bình chì chỉ có tác dụng che chắn tia phóng xạ, không làm thay đổi tốc độ phân rã của hạt nhân.\nDo đó, tổng thời gian nguồn còn đủ hoạt độ để sử dụng không phụ thuộc vào số lần mở cửa bình hoặc cường độ chùm tia trong mỗi lần chiếu xạ.\n⇒ Chọn A.",
          kind: "", data: {}, engine: "hiệu đính theo PhysicsTeam",
        },
        {
          topic: "Vật lí nhiệt", difficulty: "co-ban",
          statement: "Quá trình chuyển thể từ thể rắn sang thể lỏng được gọi là",
          options: ["sự nóng chảy.", "sự đông đặc.", "sự sôi.", "sự hóa hơi."],
          correct: 0, official: "sự nóng chảy.",
          solution: "Quá trình chuyển từ thể rắn sang thể lỏng được gọi là sự nóng chảy.\n⇒ Chọn A.",
          kind: "", data: {}, engine: "hiệu đính theo PhysicsTeam",
        },
        {
          topic: "Vật lí nhiệt", difficulty: "co-ban",
          statement: "Một khối chất lỏng có đặc điểm nào sau đây?",
          options: ["Có hình dạng xác định nhưng không có thể tích xác định.", "Có thể tích xác định nhưng không có hình dạng xác định.", "Không có thể tích và hình dạng xác định.", "Có thể tích và hình dạng xác định."],
          correct: 1, official: "Có thể tích xác định nhưng không có hình dạng xác định.",
          solution: "Chất lỏng có thể tích xác định nhưng không có hình dạng xác định. Khi chứa trong bình, chất lỏng sẽ chảy và có hình dạng theo phần bình chứa.\n⇒ Chọn B.",
          kind: "", data: {}, engine: "hiệu đính theo PhysicsTeam",
        },
        {
          topic: "Vật lí nhiệt", difficulty: "co-ban",
          statement: "Khi một khối khí lí tưởng xác định giãn nở đẳng nhiệt thì",
          options: ["áp suất của khối khí không đổi.", "nội năng của khối khí giảm.", "nội năng của khối khí tăng.", "áp suất của khối khí giảm."],
          correct: 3, official: "áp suất của khối khí giảm.",
          solution: "Quá trình đẳng nhiệt là quá trình nhiệt độ của khối khí không đổi. Với một lượng khí lí tưởng xác định, pV = hằng số: khi khối khí giãn nở thì thể tích tăng nên áp suất giảm.\nNội năng của khí lí tưởng chỉ phụ thuộc vào nhiệt độ; nhiệt độ không đổi nên nội năng cũng không đổi.\n⇒ Chọn D.",
          kind: "", data: {}, engine: "hiệu đính theo PhysicsTeam",
        },
        {
          topic: "Từ trường", difficulty: "co-ban",
          statement: "Theo định luật Lenz, dòng điện cảm ứng sinh ra trong một mạch điện kín có chiều sao cho từ trường mà nó sinh ra có tác dụng",
          options: ["làm giảm từ thông qua mạch.", "làm từ thông qua mạch bằng không.", "chống lại sự biến thiên của từ thông qua mạch.", "làm tăng từ thông qua mạch."],
          correct: 2, official: "chống lại sự biến thiên của từ thông qua mạch.",
          solution: "Theo định luật Lenz, dòng điện cảm ứng có chiều sao cho từ trường do nó sinh ra chống lại sự biến thiên của từ thông qua mạch kín đã sinh ra nó.\nVì vậy, từ trường do dòng điện cảm ứng sinh ra không có tác dụng làm tăng, làm giảm hay triệt tiêu từ thông, mà luôn chống lại nguyên nhân gây ra sự biến thiên của từ thông.\n⇒ Chọn C.",
          kind: "", data: {}, engine: "hiệu đính theo PhysicsTeam",
        },
        {
          topic: "Vật lí nhiệt", difficulty: "co-ban",
          statement: "Các phân tử khí lí tưởng gây ra áp suất lên thành bình chứa là do chúng",
          options: ["va chạm vào thành bình.", "đẩy nhau khi chuyển động lại gần nhau.", "va chạm với nhau.", "hút nhau khi chuyển động lại gần nhau."],
          correct: 0, official: "va chạm vào thành bình.",
          solution: "Các phân tử khí luôn chuyển động nhiệt hỗn loạn và liên tục. Khi va chạm vào thành bình, các phân tử truyền động lượng cho thành bình, tạo nên lực tác dụng lên thành bình. Tổng hợp lực do vô số phân tử va chạm gây ra tạo thành áp suất của chất khí.\n⇒ Chọn A.",
          kind: "", data: {}, engine: "hiệu đính theo PhysicsTeam",
        },
        {
          topic: "Từ trường", difficulty: "nang-cao",
          statement: "Khi nói về dòng điện xoay chiều, phát biểu nào sau đây là đúng?",
          options: ["Công suất toả nhiệt ở điện trở R tỉ lệ thuận với cường độ hiệu dụng của dòng điện qua điện trở.", "Giá trị hiệu dụng của dòng điện bằng một nửa giá trị cực đại.", "Cường độ dòng điện biến thiên theo thời gian theo định luật dạng sin hoặc cosin.", "Giá trị hiệu dụng của điện áp bằng một nửa giá trị cực đại."],
          correct: 2, official: "Cường độ dòng điện biến thiên theo thời gian theo định luật dạng sin hoặc cosin.",
          solution: "Dòng điện xoay chiều có cường độ biến thiên điều hòa theo thời gian, được biểu diễn bởi:\ni = I₀cos(ωt + φ)\nhoặc\ni = I₀sin(ωt + φ).\nDo đó, phát biểu C là đúng.\nNgoài ra:\n• Công suất tỏa nhiệt trên điện trở:\nP = I²R\nnên tỉ lệ với bình phương cường độ hiệu dụng.\n• Giá trị hiệu dụng của dòng điện và điện áp là:\nI = I₀/√2; U = U₀/√2\nkhông phải bằng một nửa giá trị cực đại.\n⇒ Chọn C.",
          kind: "", data: {}, engine: "hiệu đính theo PhysicsTeam",
        },
        {
          topic: "Hạt nhân", difficulty: "nang-cao",
          statement: "Hai hạt nhân X và Y có năng lượng liên kết bằng nhau. Nếu số nucleon của hạt nhân X nhỏ hơn số nucleon của hạt nhân Y thì",
          options: ["độ hụt khối của hạt nhân X lớn hơn độ hụt khối của hạt nhân Y.", "độ hụt khối của hạt nhân Y lớn hơn độ hụt khối của hạt nhân X.", "hạt nhân X bền vững hơn hạt nhân Y.", "hạt nhân Y bền vững hơn hạt nhân X."],
          correct: 2, official: "hạt nhân X bền vững hơn hạt nhân Y.",
          solution: "Năng lượng liên kết của hạt nhân được xác định bởi:\nW = Δm·c².\nHai hạt nhân có năng lượng liên kết bằng nhau nên độ hụt khối cũng bằng nhau.\nMặt khác, năng lượng liên kết riêng là:\nε = W/A.\nVì hạt nhân X có số nucleon nhỏ hơn hạt nhân Y nhưng W bằng nhau nên:\nε(X) > ε(Y).\nHạt nhân có năng lượng liên kết riêng lớn hơn thì bền vững hơn.\n⇒ Chọn C.",
          kind: "", data: {}, engine: "hiệu đính theo PhysicsTeam",
        },
        {
          topic: "Khí lí tưởng", difficulty: "co-ban",
          statement: "Một khối khí lí tưởng xác định biến đổi theo quá trình thể tích không đổi từ trạng thái X sang trạng thái Y, phát biểu nào sau đây là đúng?",
          options: ["Mật độ phân tử của khối khí tăng lên.", "Công mà khối khí sinh ra bằng không.", "Nhiệt độ của khối khí không đổi.", "Khoảng cách trung bình giữa các phân tử tăng lên."],
          correct: 1, official: "Công mà khối khí sinh ra bằng không.",
          solution: "Quá trình biến đổi thể tích không đổi, hay quá trình đẳng tích, có:\nΔV = 0.\nVì thể tích không đổi nên khối khí không thực hiện công:\nA = 0.\nDo đó, công mà khối khí sinh ra bằng không.\n⇒ Chọn B.",
          kind: "", data: {}, engine: "hiệu đính theo PhysicsTeam",
        },
        {
          topic: "Từ trường", difficulty: "co-ban",
          statement: "Khi ở gần nhau,",
          options: ["hai điện tích trái dấu đẩy nhau.", "hai cực từ khác loại của hai nam châm hút nhau.", "hai dòng điện ngược chiều hút nhau.", "hai dòng điện cùng chiều đẩy nhau."],
          correct: 1, official: "hai cực từ khác loại của hai nam châm hút nhau.",
          solution: "Khi đặt gần nhau:\n• Hai điện tích trái dấu hút nhau.\n• Hai cực từ khác loại hút nhau.\n• Hai dòng điện cùng chiều hút nhau, ngược chiều đẩy nhau.\nDo đó, chỉ có phát biểu “Hai cực từ khác loại của hai nam châm hút nhau” là đúng.\n⇒ Chọn B.",
          kind: "", data: {}, engine: "hiệu đính theo PhysicsTeam",
        },
        {
          topic: "Vật lí nhiệt", difficulty: "nang-cao",
          statement: "Nén một khối khí lí tưởng trong xilanh kín. Nội năng của khối khí",
          options: ["không đổi, nếu xilanh cách nhiệt.", "giảm do khối khí nhận công.", "tăng, nếu xilanh cách nhiệt.", "tăng do khối khí nhận công."],
          correct: 2, official: "tăng, nếu xilanh cách nhiệt.",
          solution: "Khi nén khối khí, môi trường ngoài thực hiện công lên khối khí nên khối khí nhận công.\nNếu xilanh cách nhiệt thì khối khí không trao đổi nhiệt với môi trường, nên:\nQ = 0.\nTheo định luật I nhiệt động lực học:\nΔU = Q + A.\nDo Q = 0 và A > 0 (khối khí nhận công), nên:\nΔU > 0.\nVì vậy, nội năng của khối khí tăng.\n⇒ Chọn C.",
          kind: "", data: {}, engine: "hiệu đính theo PhysicsTeam",
        },
        {
          topic: "Từ trường", difficulty: "co-ban",
          statement: "Trong một từ trường đều, một proton chuyển động tròn đều chỉ do tác dụng của lực từ. Phát biểu nào sau đây là đúng?",
          options: ["Vận tốc của hạt không đổi.", "Lực từ không sinh công.", "Gia tốc của hạt không đổi.", "Động năng của hạt tăng."],
          correct: 1, official: "Lực từ không sinh công.",
          solution: "Khi proton chuyển động trong từ trường đều và chỉ chịu tác dụng của lực từ, lực từ luôn vuông góc với vectơ vận tốc của hạt.\nDo đó:\n• Lực từ chỉ làm thay đổi hướng của vectơ vận tốc, không làm thay đổi độ lớn của vận tốc.\n• Công của lực từ bằng 0, nên động năng của proton không đổi.\nVì vậy, phát biểu đúng là: Lực từ không sinh công.\n⇒ Chọn B.",
          kind: "", data: {}, engine: "hiệu đính theo PhysicsTeam",
        },
        {
          topic: "Vật lí nhiệt", difficulty: "nang-cao",
          statement: "Khi đun một ấm nước, lúc nước đang sôi, dù tiếp tục được cung cấp nhiệt lượng thì nhiệt độ vẫn ở 100 °C cho đến khi cạn nước. Phát biểu nào sau đây là đúng?",
          options: ["Việc đun với công suất nhiệt cao hơn sẽ làm nhiệt độ sôi của nước cao hơn 100 °C.", "Nhiệt lượng cung cấp cho nước đang sôi làm tăng tốc độ trung bình của các phân tử nước.", "Do nhiệt độ của nước không thay đổi nên nội năng của khối nước trong ấm không đổi.", "Nhiệt lượng cung cấp cho nước đang sôi dùng để phá vỡ liên kết giữa các phân tử nước."],
          correct: 3, official: "Nhiệt lượng cung cấp cho nước đang sôi dùng để phá vỡ liên kết giữa các phân tử nước.",
          solution: "Khi nước đang sôi ở áp suất khí quyển, nhiệt độ của nước không đổi và bằng 100 °C. Nhiệt lượng tiếp tục cung cấp không làm tăng nhiệt độ, mà được dùng để chuyển nước từ thể lỏng sang thể khí, tức là phá vỡ liên kết giữa các phân tử nước.\nDo đó, phát biểu đúng là:\nNhiệt lượng cung cấp cho nước đang sôi dùng để phá vỡ liên kết giữa các phân tử nước.\n⇒ Chọn D.",
          kind: "", data: {}, engine: "hiệu đính theo PhysicsTeam",
        },
        {
          topic: "Vật lí nhiệt", difficulty: "co-ban",
          statement: "Khi đặt vật 1 tiếp xúc nhiệt với vật 2 và có sự truyền nhiệt từ vật 1 sang vật 2, phát biểu nào sau đây là đúng?",
          options: ["Vật 1 chứa rất nhiều nhiệt lượng.", "Vật 1 và vật 2 đều không chứa nhiệt lượng.", "Vật 2 chứa rất ít nhiệt lượng.", "Vật 1 chứa nhiều nhiệt lượng hơn vật 2."],
          correct: 1, official: "Vật 1 và vật 2 đều không chứa nhiệt lượng.",
          solution: "Nhiệt lượng là phần năng lượng truyền từ vật này sang vật khác do có sự chênh lệch nhiệt độ. Vì vậy, nhiệt lượng không phải là đại lượng chứa sẵn trong một vật.\nKhi vật 1 truyền nhiệt cho vật 2, ta chỉ nói có sự truyền nhiệt lượng từ vật 1 sang vật 2, chứ không nói vật 1 hay vật 2 chứa nhiệt lượng.\nDo đó, phát biểu đúng là:\nVật 1 và vật 2 đều không chứa nhiệt lượng.\n⇒ Chọn B.",
          kind: "", data: {}, engine: "hiệu đính theo PhysicsTeam",
        },
        {
          topic: "Hạt nhân", difficulty: "nang-cao",
          statement: "Trong chẩn đoán bệnh, khi đưa một đồng vị phóng xạ vào cơ thể người bệnh, để đảm bảo an toàn, người ta dùng đồng vị có",
          options: ["năng lượng liên kết riêng nhỏ để dễ dàng phân rã trong mạch máu.", "chu kì bán rã dài để kéo dài thời gian tác dụng của chất phóng xạ trong cơ thể.", "khả năng phát ra tia alpha mạnh để dễ dàng xuyên qua cơ thể đến máy thu.", "chu kì bán rã ngắn để giảm thời gian tồn tại của chất phóng xạ trong cơ thể."],
          correct: 3, official: "chu kì bán rã ngắn để giảm thời gian tồn tại của chất phóng xạ trong cơ thể.",
          solution: "Trong chẩn đoán bệnh, đồng vị phóng xạ cần tồn tại đủ lâu để thực hiện việc ghi nhận tín hiệu, nhưng cũng phải nhanh chóng phân rã sau đó nhằm giảm liều chiếu xạ cho người bệnh.\nVì vậy, người ta ưu tiên sử dụng các đồng vị có chu kì bán rã ngắn để hạn chế thời gian chất phóng xạ tồn tại trong cơ thể.\n⇒ Chọn D.",
          kind: "", data: {}, engine: "hiệu đính theo PhysicsTeam",
        },
        {
          topic: "Từ trường", difficulty: "co-ban",
          statement: "Nếu một proton đứng yên, nó sẽ",
          options: ["tạo ra từ trường khi nó nằm gần một dây dẫn.", "không tạo ra điện trường.", "không tạo ra từ trường.", "tạo ra từ trường giống như một nam châm nhỏ."],
          correct: 2, official: "không tạo ra từ trường.",
          solution: "Proton là hạt mang điện dương nên luôn tạo ra điện trường, dù đứng yên hay chuyển động.\nTuy nhiên, từ trường chỉ xuất hiện khi điện tích chuyển động. Vì proton đang đứng yên nên không tạo ra từ trường.\n⇒ Chọn C.",
          kind: "", data: {}, engine: "hiệu đính theo PhysicsTeam",
        },
        {
          topic: "Khí lí tưởng", difficulty: "co-ban",
          statement: "Với một khối khí lí tưởng xác định, định luật Charles mô tả mối liên hệ giữa",
          options: ["áp suất và thể tích của khối khí khi nhiệt độ tuyệt đối không đổi.", "áp suất và nhiệt độ tuyệt đối của khối khí khi thể tích không đổi.", "thể tích và nhiệt độ tuyệt đối của khối khí khi áp suất không đổi.", "thể tích và khối lượng của khối khí khi nhiệt độ tuyệt đối không đổi."],
          correct: 2, official: "thể tích và nhiệt độ tuyệt đối của khối khí khi áp suất không đổi.",
          solution: "Định luật Charles phát biểu: Đối với một lượng khí lí tưởng xác định, khi áp suất không đổi thì thể tích tỉ lệ thuận với nhiệt độ tuyệt đối.\nBiểu thức:\nV/T = hằng số (p = hằng số)\nDo đó, định luật Charles mô tả mối liên hệ giữa thể tích và nhiệt độ tuyệt đối của khối khí khi áp suất không đổi.\n⇒ Chọn C.",
          kind: "", data: {}, engine: "hiệu đính theo PhysicsTeam",
        },
        {
          topic: "Vật lí nhiệt", difficulty: "nang-cao",
          statement: "Khi truyền cùng một nhiệt lượng cho hai vật có cùng khối lượng được làm từ hai chất khác nhau, trong điều kiện không xảy ra sự chuyển thể, phát biểu nào sau đây là đúng?",
          options: ["Hai vật không thay đổi nhiệt độ.", "Vật được làm từ chất có nhiệt dung riêng lớn hơn có độ biến thiên nhiệt độ lớn hơn.", "Vật được làm từ chất có nhiệt dung riêng lớn hơn có độ biến thiên nhiệt độ nhỏ hơn.", "Hai vật có độ biến thiên nhiệt độ bằng nhau."],
          correct: 2, official: "Vật được làm từ chất có nhiệt dung riêng lớn hơn có độ biến thiên nhiệt độ nhỏ hơn.",
          solution: "Nhiệt lượng truyền cho vật được xác định bởi:\nQ = mcΔT\nSuy ra:\nΔT = Q/(mc)\nVới hai vật có cùng khối lượng và được truyền cùng một nhiệt lượng, ta có:\nΔT ∝ 1/c\nVì vậy, vật được làm từ chất có nhiệt dung riêng lớn hơn sẽ có độ biến thiên nhiệt độ nhỏ hơn.\n⇒ Chọn C.",
          kind: "", data: {}, engine: "hiệu đính theo PhysicsTeam",
        }
      ],
      part2: [
        {
          topic: "Vật lí nhiệt", difficulty: "nang-cao",
          statement: "Một xilanh cách nhiệt nằm ngang được chia thành hai ngăn kín bởi một pít-tông cách nhiệt có thể dịch chuyển không ma sát. Trong mỗi ngăn có một lượng khí lí tưởng xác định. Ban đầu hệ ở trạng thái cân bằng. Giả sử làm dịch chuyển pít-tông để nén khí ở ngăn 1.",
          ideas: [
            "Nội năng của khối khí ở ngăn 1 không đổi do ngăn này được cách nhiệt.",
            "Khối khí ở ngăn 1 và khối khí ở ngăn 2 đều nhận công từ pít-tông.",
            "Nhiệt độ của khối khí ở ngăn 2 giảm.",
            "Khối khí ở ngăn 1 và khối khí ở ngăn 2 đều không nhận nhiệt lượng từ môi trường bên ngoài."
          ],
          answers: ["Sai", "Sai", "Đúng", "Đúng"],
          solution: "Khi dịch chuyển pít-tông sang phải để nén khí ở ngăn 1:\n• Khối khí ở ngăn 1 bị nén nên nhận công, nội năng tăng và nhiệt độ tăng.\n• Khối khí ở ngăn 2 giãn nở nên thực hiện công, nội năng giảm và nhiệt độ giảm.\n• Xilanh và pít-tông đều cách nhiệt nên hai khối khí không trao đổi nhiệt với môi trường.",
        },
        {
          topic: "Vật lí nhiệt", difficulty: "nang-cao",
          statement: "Nhiệt dung riêng của nước được xác định bằng công thức\nc = Q/(mΔT)\nTrong đó, Q là nhiệt lượng cần cung cấp, m là khối lượng của nước, ΔT là độ thay đổi nhiệt độ của nước.\nThảo luận về công thức này, một nhóm học sinh cho rằng: Nhiệt dung riêng của nước phụ thuộc vào khối lượng của nước.\nĐể kiểm tra giả thuyết, họ dùng nhiệt lượng kế có dây điện trở hoạt động với dòng điện có cường độ I và hiệu điện thế U không đổi, cân, nhiệt kế, đồng hồ và làm thí nghiệm theo các bước sau:\n<figure class=\"exam-figure\"><img src=\"/exam-assets/ly0214-nhiet-dung-rieng.png\" alt=\"Sơ đồ thí nghiệm xác định nhiệt dung riêng của nước\" loading=\"lazy\" /><figcaption>Sơ đồ thí nghiệm xác định nhiệt dung riêng của nước</figcaption></figure>\n(1) Cho một lượng nước có khối lượng m ở nhiệt độ T₁ (nhiệt độ phòng) vào bình nhiệt lượng kế. Sau khoảng thời gian Δt tính từ lúc cấp điện cho dây điện trở, nhiệt độ của nước trong bình là T₂.\n(2) Tính giá trị nhiệt dung riêng của nước.\n(3) Lặp lại bước (1) và bước (2) với các giá trị khối lượng m khác nhau.\nKết quả thí nghiệm cho thấy nhiệt dung riêng của nước không phụ thuộc vào khối lượng của nước.",
          ideas: [
            "Khoảng thời gian cấp điện Δt càng lớn thì nhiệt lượng do dây điện trở tỏa ra càng lớn.",
            "Tất cả nhiệt lượng do dây điện trở tỏa ra đều được dùng để làm tăng nhiệt độ của nước.",
            "Nhiệt độ T₂ càng lớn thì nhiệt lượng bị mất mát càng nhỏ.",
            "Kết quả thí nghiệm bác bỏ giả thuyết của nhóm học sinh."
          ],
          answers: ["Đúng", "Sai", "Sai", "Đúng"],
          solution: "Trong thí nghiệm, dây điện trở được cấp điện với hiệu điện thế U và cường độ dòng điện I không đổi.\nNhiệt lượng do dây điện trở tỏa ra sau thời gian Δt là:\nQ = UIΔt\nDo đó, khi Δt tăng thì nhiệt lượng tỏa ra cũng tăng.\nMục đích của thí nghiệm là thay đổi khối lượng nước m, sau đó tính nhiệt dung riêng theo công thức\nc = Q/(mΔT)\nvà kiểm tra xem giá trị c có thay đổi theo m hay không.\nKết quả cho thấy nhiệt dung riêng của nước luôn không đổi khi thay đổi khối lượng nước, nên giả thuyết “nhiệt dung riêng phụ thuộc vào khối lượng nước” bị bác bỏ.",
        },
        {
          topic: "Hạt nhân", difficulty: "nang-cao",
          statement: "Cuối thế kỷ XIX, quan điểm phổ biến cho rằng nguyên tử là một khối cầu trung hòa về điện. Tuy nhiên, cấu trúc bên trong của nguyên tử vẫn là một bí ẩn. Năm 1904, Thomson đã đề xuất mô hình nguyên tử gồm các electron nằm rải rác trong một khối cầu tích điện dương phân bố đều. Để kiểm tra tính đúng đắn của mô hình này, Rutherford cùng cộng sự đã thực hiện thí nghiệm bắn phá một lá vàng mỏng bằng chùm hạt alpha.",
          ideas: [
            "Kết quả thí nghiệm cho thấy phần lớn hạt alpha đi thẳng qua lá vàng, một số ít bị lệch hướng (tán xạ) với các góc khác nhau.",
            "Kết quả thí nghiệm này cho thấy nguyên tử không có cấu tạo như mô hình nguyên tử của Thomson.",
            "Các hạt alpha bị tán xạ với các góc khác nhau là do chúng tương tác điện với electron.",
            "Kết quả thí nghiệm này chứng minh các electron chuyển động theo quỹ đạo dừng quanh hạt nhân."
          ],
          answers: ["Đúng", "Đúng", "Sai", "Sai"],
          solution: "Trong thí nghiệm Rutherford, đa số hạt α đi xuyên qua lá vàng, chỉ một số rất ít bị lệch hướng hoặc bật ngược trở lại.\nKết quả này chứng tỏ:\n• Phần lớn thể tích nguyên tử là khoảng trống.\n• Khối lượng và điện tích dương của nguyên tử tập trung trong một vùng rất nhỏ gọi là hạt nhân.\nDo đó, mô hình nguyên tử của Thomson không còn phù hợp.",
        },
        {
          topic: "Từ trường", difficulty: "nang-cao",
          statement: "Ở một mặt phẳng nằm ngang cố định trong một từ trường đều có các đường sức từ nằm ngang, đặt một đoạn dây dẫn thẳng có dòng điện không đổi sao cho chiều của dòng điện hợp với chiều của đường sức một góc α. Khi thay đổi góc α, đoạn dây dẫn vẫn nằm trong mặt phẳng cố định nói trên.",
          ideas: [
            "Lực từ tác dụng lên đoạn dây có phương vuông góc với cả đoạn dây và đường sức từ.",
            "Khi đặt đoạn dây song song với các đường sức từ, không có lực từ tác dụng lên đoạn dây.",
            "Khi thay đổi góc α thì phương của lực từ tác dụng lên đoạn dây cũng thay đổi.",
            "Lực từ tác dụng lên đoạn dây có độ lớn cực đại khi đoạn dây vuông góc với đường sức từ."
          ],
          answers: ["Đúng", "Đúng", "Sai", "Đúng"],
          solution: "Lực từ tác dụng lên đoạn dây dẫn mang dòng điện trong từ trường đều có:\n• Độ lớn:\nF = BIl sin α\ntrong đó α là góc giữa chiều dòng điện và đường sức từ.\n• Phương: vuông góc với cả đoạn dây dẫn và đường sức từ.\n• Chiều: xác định theo quy tắc bàn tay trái.\nDo đó:\n• Khi α = 0° hoặc 180°, lực từ bằng 0.\n• Khi α = 90°, lực từ đạt giá trị lớn nhất.\nTrong bài toán này, đoạn dây luôn nằm trong mặt phẳng ngang, còn đường sức từ cũng nằm trong mặt phẳng đó, nên lực từ luôn vuông góc với mặt phẳng ngang. Vì vậy, khi thay đổi góc α, phương của lực từ không thay đổi, chỉ có độ lớn thay đổi.",
        }
      ],
      part3: [
        {
          topic: "Hạt nhân", difficulty: "co-ban",
          statement: "Nội dung câu 1 và 2: Một pin hạt nhân sử dụng đồng vị phóng xạ plutonium ²³⁸₉₄Pu với hằng số phóng xạ λ = 2,50 · 10⁻¹⁰ s⁻¹ để cung cấp năng lượng cho xe tự hành trên Hỏa Tinh. Tại thời điểm đưa vào sử dụng để phát điện (thời điểm ban đầu), pin hạt nhân này chứa 8,60 · 10²⁴ hạt nhân ²³⁸₉₄Pu. Biết mỗi phân rã hạt nhân ²³⁸₉₄Pu tỏa ra năng lượng là 8,97 · 10⁻¹³ J và toàn bộ năng lượng này biến thành nhiệt. Trong đó, chỉ có 6,20% năng lượng nhiệt chuyển thành năng lượng điện. Biết một năm có 365 ngày, một ngày có 86400 s.\nNăng lượng điện do pin cung cấp trong giây đầu tiên tính từ thời điểm ban đầu là bao nhiêu kilôjun (kJ) (làm tròn kết quả đến chữ số hàng phần trăm)?",
          official: "0.12",
          solution: "Số hạt nhân phân rã trong giây đầu tiên là:\nΔN = λN₀Δt\nΔN = 2,50 · 10⁻¹⁰ · 8,60 · 10²⁴ · 1 = 2,15 · 10¹⁵ hạt\nNăng lượng nhiệt tỏa ra trong giây đầu tiên là:\nQ = ΔN · 8,97 · 10⁻¹³\nQ = 2,15 · 10¹⁵ · 8,97 · 10⁻¹³ = 1928,55 J\nNăng lượng điện do pin cung cấp là:\nE = 6,20% · Q = 0,0620 · 1928,55 = 119,5701 J\nĐổi sang kilôjun:\nE = 0,1195701 kJ ≈ 0,12 kJ\nĐáp số: 0,12 kJ.",
          kind: "", data: {}, engine: "hiệu đính theo PhysicsTeam",
        },
        {
          topic: "Hạt nhân", difficulty: "nang-cao",
          statement: "Nội dung câu 1 và 2: Một pin hạt nhân sử dụng đồng vị phóng xạ plutonium ²³⁸₉₄Pu với hằng số phóng xạ λ = 2,50 · 10⁻¹⁰ s⁻¹ để cung cấp năng lượng cho xe tự hành trên Hỏa Tinh. Tại thời điểm đưa vào sử dụng để phát điện, pin chứa 8,60 · 10²⁴ hạt nhân ²³⁸₉₄Pu. Biết một năm có 365 ngày, một ngày có 86400 s.\nỞ thời điểm t = 25,0 năm kể từ thời điểm ban đầu, số lượng hạt nhân ²³⁸₉₄Pu chưa phân rã trong pin là x · 10²⁴ hạt nhân. Tìm x (làm tròn kết quả đến chữ số hàng phần trăm).",
          official: "7.06",
          solution: "Số hạt nhân chưa phân rã sau thời gian t là:\nN = N₀e^(−λt)\nVới:\nt = 25,0 · 365 · 86400 = 7,884 · 10⁸ s\nSuy ra:\nN = 8,60 · 10²⁴ · e^(−2,50·10⁻¹⁰·7,884·10⁸)\nN ≈ 7,0615 · 10²⁴ hạt\nTheo đề bài:\nN = x · 10²⁴\nx ≈ 7,06\nĐáp số: x = 7,06.",
          kind: "", data: {}, engine: "hiệu đính theo PhysicsTeam",
        },
        {
          topic: "Khí lí tưởng", difficulty: "co-ban",
          statement: "Nội dung câu 3 và 4: Trước khi khởi hành, người lái xe điều chỉnh áp suất khí trong lốp xe ô tô về giá trị khuyến nghị của nhà sản xuất. Khi đó, nhiệt độ của khí trong lốp xe là 14,5 °C. Sau khi lái xe được một quãng đường, cảm biến cho biết nhiệt độ của khí trong lốp là 48,5 °C. Coi khí trong lốp xe là khí lí tưởng và thể tích lốp xe không thay đổi. Lấy T(K) = t(°C) + 273.\nÁp suất khí trong lốp xe đã tăng thêm bao nhiêu phần trăm so với giá trị khuyến nghị (làm tròn kết quả đến chữ số hàng phần mười)?",
          official: "11.8",
          solution: "Vì thể tích lốp xe không đổi, lượng khí chưa đổi nên:\np₁/T₁ = p₂/T₂\nĐổi nhiệt độ sang kelvin:\nT₁ = 14,5 + 273 = 287,5 K\nT₂ = 48,5 + 273 = 321,5 K\nSuy ra:\np₂/p₁ = T₂/T₁ = 321,5/287,5 ≈ 1,1183\nPhần trăm áp suất tăng thêm là:\n(1,1183 − 1) · 100% ≈ 11,8%\nĐáp số: 11,8%.",
          kind: "", data: {}, engine: "hiệu đính theo PhysicsTeam",
        },
        {
          topic: "Khí lí tưởng", difficulty: "nang-cao",
          statement: "Nội dung câu 3 và 4: Trước khi khởi hành, người lái xe điều chỉnh áp suất khí trong lốp xe ô tô về giá trị khuyến nghị của nhà sản xuất. Khi đó, nhiệt độ của khí trong lốp xe là 14,5 °C. Sau khi lái xe được một quãng đường, cảm biến cho biết nhiệt độ của khí trong lốp là 48,5 °C. Coi khí trong lốp xe là khí lí tưởng và thể tích lốp xe không thay đổi. Lấy T(K) = t(°C) + 273.\nNgười lái xe giảm áp suất khí trong lốp về giá trị khuyến nghị bằng cách xả bớt một lượng khí qua van. Nhiệt độ của khí trong lốp xe vẫn giữ ở mức 48,5 °C. Khối lượng khí đã được xả ra ngoài bằng bao nhiêu phần trăm khối lượng khí trong lốp xe trước khi xả (làm tròn kết quả đến chữ số hàng phần mười)?",
          official: "10.6",
          solution: "Trước khi xả khí, nhiệt độ trong lốp là:\nT₂ = 48,5 + 273 = 321,5 K\nỞ cùng thể tích và cùng nhiệt độ, áp suất tỉ lệ với khối lượng khí trong lốp:\np ∼ m\nTừ câu 3:\np₂/p₁ = 321,5/287,5\nKhi xả khí về áp suất khuyến nghị p₁, phần trăm khối lượng khí bị xả ra so với khối lượng khí trước khi xả là:\n[(m₂ − m₁)/m₂] · 100% = [(p₂ − p₁)/p₂] · 100%\n= (1 − p₁/p₂) · 100%\n= (1 − 287,5/321,5) · 100% ≈ 10,6%\nĐáp số: 10,6%.",
          kind: "", data: {}, engine: "hiệu đính theo PhysicsTeam",
        },
        {
          topic: "Từ trường", difficulty: "co-ban",
          statement: "Nội dung câu 5 và 6: Một thanh kim loại có chiều dài ℓ = 25,0 cm chuyển động đều với tốc độ v = 55,0 cm/s dọc theo hai thanh ray kim loại song song, được nối với nhau bằng một dây dẫn ở một đầu. Hệ thống ở trong một từ trường đều có cảm ứng từ vuông góc, hướng ra khỏi mặt phẳng hình vẽ và có độ lớn B = 0,350 T. Khi đó, suất điện động cảm ứng xuất hiện trong thanh kim loại có độ lớn |ec| = Bℓv. Thanh kim loại có điện trở là 18,0 Ω, các thanh ray và dây nối có điện trở không đáng kể.\n<figure class=\"exam-figure\"><img src=\"/exam-assets/ly0214-tu-truong.png\" alt=\"Thanh kim loại chuyển động trên hai thanh ray trong từ trường đều\" loading=\"lazy\" /><figcaption>Thanh kim loại chuyển động trên hai thanh ray trong từ trường đều</figcaption></figure>\nCường độ dòng điện trong thanh kim loại là bao nhiêu miliampe (mA) (làm tròn kết quả đến chữ số hàng phần trăm)?",
          official: "2.67",
          solution: "Suất điện động cảm ứng trong thanh kim loại là:\n|ec| = Bℓv\nĐổi đơn vị:\nℓ = 25,0 cm = 0,250 m\nv = 55,0 cm/s = 0,550 m/s\nSuy ra:\n|ec| = 0,350 · 0,250 · 0,550 = 0,048125 V\nDo điện trở của thanh kim loại là R = 18,0 Ω, còn điện trở của thanh ray và dây nối không đáng kể nên:\nI = |ec|/R = 0,048125/18,0 = 2,6736 · 10⁻³ A\nĐổi sang miliampe:\nI = 2,6736 mA ≈ 2,67 mA\nĐáp số: 2,67 mA.",
          kind: "", data: {}, engine: "hiệu đính theo PhysicsTeam",
        },
        {
          topic: "Từ trường", difficulty: "co-ban",
          statement: "Nội dung câu 5 và 6: Một thanh kim loại có chiều dài ℓ = 25,0 cm chuyển động đều với tốc độ v = 55,0 cm/s dọc theo hai thanh ray kim loại song song, được nối với nhau bằng một dây dẫn ở một đầu. Hệ thống ở trong một từ trường đều có cảm ứng từ vuông góc, hướng ra khỏi mặt phẳng hình vẽ và có độ lớn B = 0,350 T. Thanh kim loại có điện trở là 18,0 Ω, các thanh ray và dây nối có điện trở không đáng kể.\nCông suất tỏa nhiệt ở thanh kim loại là bao nhiêu mili-oát (mW) (làm tròn kết quả đến chữ số hàng phần trăm)?",
          official: "0.13",
          solution: "Từ câu 5, cường độ dòng điện trong thanh kim loại là:\nI = 2,6736 · 10⁻³ A\nCông suất tỏa nhiệt của thanh kim loại được tính theo công thức:\nP = I²R\nThay số:\nP = (2,6736 · 10⁻³)² · 18,0 = 1,2867 · 10⁻⁴ W\nĐổi sang mili-oát:\nP = 0,12867 mW ≈ 0,13 mW\nĐáp số: 0,13 mW.",
          kind: "", data: {}, engine: "hiệu đính theo PhysicsTeam",
        }
      ],
    }, {
      tag: "0214",
      source: "Đề thi chính thức Kỳ thi tốt nghiệp THPT năm 2026, môn Vật lí, mã đề 0214; đề bài và hướng dẫn giải chi tiết trích từ physicsteam.vn, đối chiếu với bản đề PDF chính thức.",
      sourceUrl: "https://physicsteam.vn/2026/07/14/de-thi-thpt-nam-2026-mon-vat-li-ma-de-0214/",
    }),
  ];
}

// Ngân hàng đề cũ (đề tổng hợp/mô phỏng) đã bị thay thế theo yêu cầu bằng đề chính thức
// THPT 2026 lần 2 (mã đề 0110) nhập từ PDF của TOANMATH.com, cộng 6 đề 3 phần
// (toán/ly/tin 2025–2026), đề Loigiaihay mã 0101 và 4 đề minh họa Toán 12 (0201–0204).
import { seedProblems as officialSeedProblems } from "./exam-data";

export const seedProblems: SeedProblem[] = [...officialSeedProblems, ...buildThreePartExams()];

function factorial(n: number): number {
  return n <= 1 ? 1 : n * factorial(n - 1);
}

function binomial(n: number, k: number): number {
  return factorial(n) / (factorial(k) * factorial(n - k));
}

// Không còn tài liệu tổng hợp mẫu: thư viện chỉ giữ 28 bài lý thuyết KNTT
// và các tài liệu người dùng tự import (nếu có). Xem migration trong lib/db.ts.
