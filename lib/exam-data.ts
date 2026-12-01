import type { Problem } from "./types";
import { OFFICIAL_EXAM_TAG } from "./exam";

type SeedProblem = Omit<Problem, "id" | "created_at">;

const ARTICLE_URL =
  "https://toanmath.com/2026/08/de-chinh-thuc-ky-thi-tot-nghiep-thpt-nam-2026-lan-2-mon-toan.html";
const PDF_URL =
  "https://toanmath.com/toanmath-pdf/de-chinh-thuc-ky-thi-tot-nghiep-thpt-nam-2026-lan-2-mon-toan.pdf?v=1";

const SOURCE =
  "TOANMATH.com · Đề thi chính thức kỳ thi tốt nghiệp THPT năm 2026 lần 2 môn Toán, mã đề 0110. " +
  "Văn bản đề và hình minh họa trích trực tiếp từ PDF gốc. Đáp án/lời giải trích từ phần " +
  "HƯỚNG DẪN GIẢI do AI Gemini Pro thực hiện (bản nhập, cần kiểm chứng).";

const SOLUTION_PREFIX =
  "Trích từ phần HƯỚNG DẪN GIẢI · Được thực hiện bởi AI Gemini Pro trong PDF nguồn " +
  "(bản nhập, cần kiểm chứng; ký hiệu toán được trình bày lại bằng LaTeX để hiển thị đúng).\n\n";

function problemData(): Record<string, unknown> {
  return {
    exam_tag: OFFICIAL_EXAM_TAG,
    source_pdf_url: PDF_URL,
    answer_source: "AI Gemini Pro · bản nhập, cần kiểm chứng",
    reliability: "unverified",
    rich_text: true,
  };
}

function figure(file: string, alt: string): string {
  return `<figure class="exam-figure"><img src="/exam-assets/2026l2-0110/${file}.png" alt="${alt}" loading="lazy" /><figcaption>Hình minh họa · trích từ PDF gốc</figcaption></figure>`;
}

function makeProblem(
  code: string,
  part: 1 | 2 | 3,
  topic: string,
  statement: string,
  choices: string[] | null,
  official_answer: string,
  solution: string,
): SeedProblem {
  return {
    code,
    subject: "toan",
    topic,
    difficulty: "co-ban",
    statement,
    choices,
    official_answer,
    solution: SOLUTION_PREFIX + solution,
    source: SOURCE,
    source_url: ARTICLE_URL,
    verified: false,
    year: 2026,
    part,
    exam_tag: OFFICIAL_EXAM_TAG,
    kind: part === 2 ? "tracnghiem.dung-sai" : "",
    data: problemData(),
  };
}

const TOPIC_1 = "Phần I · Nhiều lựa chọn";
const TOPIC_2 = "Phần II · Đúng/Sai";
const TOPIC_3 = "Phần III · Trả lời ngắn";

/** 22 câu của đề chính thức THPT 2026 lần 2, mã đề 0110, trích từ PDF của TOANMATH.com. */
export const seedProblems: SeedProblem[] = [
  makeProblem(
    "TOAN-2026L2-0110-P1-01",
    1,
    TOPIC_1,
    String.raw`Phương trình $\sin x = 0$ có tập nghiệm là`,
    [
      String.raw`$S=\left\{-\dfrac{\pi}{2}+k2\pi \mid k\in\mathbb{Z}\right\}$.`,
      String.raw`$S=\{k\pi \mid k\in\mathbb{Z}\}$.`,
      String.raw`$S=\{k2\pi \mid k\in\mathbb{Z}\}$.`,
      String.raw`$S=\left\{\dfrac{\pi}{2}+k2\pi \mid k\in\mathbb{Z}\right\}$.`,
    ],
    String.raw`$S=\{k\pi \mid k\in\mathbb{Z}\}$.`,
    String.raw`Phương trình $\sin x=0 \iff x=k\pi$ ($k\in\mathbb{Z}$).
Tập nghiệm của phương trình là $S=\{k\pi \mid k\in\mathbb{Z}\}$.

→ **Chọn B.**`,
  ),
  makeProblem(
    "TOAN-2026L2-0110-P1-02",
    1,
    TOPIC_1,
    String.raw`Sau khi khảo sát về mức lương khởi điểm (đơn vị: triệu đồng) của $20$ công nhân, người ta thu được mẫu số liệu ghép nhóm như sau:
<table class="exam-data-table"><thead><tr><th>Mức lương</th><th>$[5;6)$</th><th>$[6;7)$</th><th>$[7;8)$</th><th>$[8;9)$</th><th>$[9;10)$</th><th>$[10;11)$</th></tr></thead><tbody><tr><th>Tần số</th><td>$4$</td><td>$5$</td><td>$5$</td><td>$3$</td><td>$2$</td><td>$1$</td></tr></tbody></table>
Khoảng biến thiên của mẫu số liệu ghép nhóm đó bằng`,
    [String.raw`$6$`, String.raw`$1$`, String.raw`$7{,}35$`, String.raw`$1{,}42$`],
    String.raw`$6$`,
    String.raw`Khoảng biến thiên của mẫu số liệu ghép nhóm là hiệu giữa đầu mút phải của nhóm cuối cùng và đầu mút trái của nhóm đầu tiên:
$R=11-5=6$.

→ **Chọn A.**`,
  ),
  makeProblem(
    "TOAN-2026L2-0110-P1-03",
    1,
    TOPIC_1,
    String.raw`Trong không gian với hệ tọa độ $Oxyz$, phương trình của đường thẳng đi qua điểm $A(1;3;-5)$ và có một vectơ chỉ phương $\vec{u}=(2;-1;3)$ là`,
    [
      String.raw`$\dfrac{x-1}{2}=\dfrac{y+3}{-1}=\dfrac{z-5}{3}$`,
      String.raw`$\dfrac{x-1}{2}=\dfrac{y+3}{-1}=\dfrac{z+5}{3}$`,
      String.raw`$\dfrac{x-1}{2}=\dfrac{y-3}{-1}=\dfrac{z+5}{3}$`,
      String.raw`$\dfrac{x-1}{2}=\dfrac{y-3}{-1}=\dfrac{z-5}{3}$`,
    ],
    String.raw`$\dfrac{x-1}{2}=\dfrac{y-3}{-1}=\dfrac{z+5}{3}$`,
    String.raw`Đường thẳng đi qua điểm $A(1;3;-5)$ và có vectơ chỉ phương $\vec{u}=(2;-1;3)$ có phương trình chính tắc là
$\dfrac{x-1}{2}=\dfrac{y-3}{-1}=\dfrac{z+5}{3}$.

→ **Chọn C.**`,
  ),
  makeProblem(
    "TOAN-2026L2-0110-P1-04",
    1,
    TOPIC_1,
    String.raw`Cho hàm số $f(x)$ liên tục trên $\mathbb{R}$ có một nguyên hàm là $F(x)$ thỏa mãn $F(1)=3$, $F(2)=9$. Phát biểu nào sau đây là đúng?`,
    [
      String.raw`$\displaystyle\int_1^2 f(x)\,dx=12$`,
      String.raw`$\displaystyle\int_1^2 f(x)\,dx=3$`,
      String.raw`$\displaystyle\int_1^2 f(x)\,dx=6$`,
      String.raw`$\displaystyle\int_1^2 f(x)\,dx=27$`,
    ],
    String.raw`$\displaystyle\int_1^2 f(x)\,dx=6$`,
    String.raw`Áp dụng định nghĩa tích phân xác định:
$\displaystyle\int_1^2 f(x)\,dx=F(2)-F(1)=9-3=6$.

→ **Chọn C.**`,
  ),
  makeProblem(
    "TOAN-2026L2-0110-P1-05",
    1,
    TOPIC_1,
    String.raw`Cho hàm số $y=f(x)=\dfrac{ax+4}{3x+1}$ (với $a>12$). Đạo hàm của hàm số đã cho là`,
    [
      String.raw`$y'=\dfrac{-a-12}{(3x+1)^2}$`,
      String.raw`$y'=\dfrac{a-12}{(3x+1)^2}$`,
      String.raw`$y'=\dfrac{a+12}{(3x+1)^2}$`,
      String.raw`$y'=\dfrac{12-a}{(3x+1)^2}$`,
    ],
    String.raw`$y'=\dfrac{a-12}{(3x+1)^2}$`,
    String.raw`Áp dụng công thức đạo hàm hàm phân thức bậc nhất trên bậc nhất:
$y'=\dfrac{a(3x+1)-3(ax+4)}{(3x+1)^2}=\dfrac{a-12}{(3x+1)^2}$.

→ **Chọn B.**`,
  ),
  makeProblem(
    "TOAN-2026L2-0110-P1-06",
    1,
    TOPIC_1,
    String.raw`Cho hàm số $f(x)=ax+b$ ($a,b\in\mathbb{R}$, $a\ne 0$). Phát biểu nào sau đây là đúng?`,
    [
      String.raw`$\displaystyle\int 7f(x)\,dx=7+\int f(x)\,dx$`,
      String.raw`$\displaystyle\int 7f(x)\,dx=7\int f(x)\,dx$`,
      String.raw`$\displaystyle\int 7f(x)\,dx=7-\int f(x)\,dx$`,
      String.raw`$\displaystyle\int 7f(x)\,dx=-7\int f(x)\,dx$`,
    ],
    String.raw`$\displaystyle\int 7f(x)\,dx=7\int f(x)\,dx$`,
    String.raw`Theo tính chất cơ bản của nguyên hàm, với hằng số $k\ne 0$:
$\displaystyle\int k f(x)\,dx=k\int f(x)\,dx$. Do đó $\displaystyle\int 7f(x)\,dx=7\int f(x)\,dx$.

→ **Chọn B.**`,
  ),
  makeProblem(
    "TOAN-2026L2-0110-P1-07",
    1,
    TOPIC_1,
    String.raw`Cho hàm số bậc ba $y=f(x)$ có bảng biến thiên trên đoạn $[-1;2]$ như sau:
<table class="exam-data-table exam-data-table--variation"><thead><tr><th>$x$</th><th>$-1$</th><th>$0$</th><th>$1$</th><th>$2$</th><th></th></tr></thead><tbody><tr><th>$f'(x)$</th><td>$+$</td><td>$0$</td><td>$-$</td><td>$0$</td><td>$+$</td></tr><tr><th>$f(x)$</th><td>$-4$</td><td>$1$</td><td>$0$</td><td>$5$</td><td></td></tr></tbody></table>
Giá trị lớn nhất của hàm số đã cho trên đoạn $[-1;2]$ bằng`,
    [String.raw`$1$`, String.raw`$5$`, String.raw`$0$`, String.raw`$-4$`],
    String.raw`$5$`,
    String.raw`Quan sát bảng biến thiên trên đoạn $[-1;2]$: $f(-1)=-4$, $f(0)=1$, $f(1)=0$, $f(2)=5$.
Giá trị lớn nhất của hàm số trên đoạn $[-1;2]$ là $5$ (đạt tại $x=2$).

→ **Chọn B.**`,
  ),
  makeProblem(
    "TOAN-2026L2-0110-P1-08",
    1,
    TOPIC_1,
    String.raw`Sau khi khảo sát tổng số giờ xem truyền hình (đơn vị: giờ) của $100$ gia đình trong hai ngày nghỉ cuối tuần, người ta thu được mẫu số liệu ghép nhóm như sau:
<table class="exam-data-table"><thead><tr><th>Số giờ xem truyền hình</th><th>$[0;2)$</th><th>$[2;4)$</th><th>$[4;6)$</th><th>$[6;8)$</th><th>$[8;10)$</th></tr></thead><tbody><tr><th>Tần số</th><td>$20$</td><td>$35$</td><td>$30$</td><td>$10$</td><td>$5$</td></tr></tbody></table>
Giá trị trung bình của mẫu số liệu ghép nhóm đó bằng (làm tròn kết quả đến hàng phần mười)`,
    [String.raw`$3{,}9$`, String.raw`$4{,}6$`, String.raw`$2{,}1$`, String.raw`$10$`],
    String.raw`$3{,}9$`,
    String.raw`Giá trị đại diện của các nhóm lần lượt là $c_1=1$, $c_2=3$, $c_3=5$, $c_4=7$, $c_5=9$.
$\bar{x}=\dfrac{1\cdot20+3\cdot35+5\cdot30+7\cdot10+9\cdot5}{100}=\dfrac{390}{100}=3{,}9$.

→ **Chọn A.**`,
  ),
  makeProblem(
    "TOAN-2026L2-0110-P1-09",
    1,
    TOPIC_1,
    String.raw`Cho hình hộp $ABCD.A'B'C'D'$ (xem hình minh họa bên dưới). Vectơ nào sau đây cùng phương với vectơ $\vec{A'D'}$?
` + figure("p1-09", "Hình hộp ABCD.A'B'C'D'"),
    [String.raw`$\vec{BD}$`, String.raw`$\vec{AB}$`, String.raw`$\vec{AC}$`, String.raw`$\vec{AD}$`],
    String.raw`$\vec{AD}$`,
    String.raw`Trong hình hộp $ABCD.A'B'C'D'$, cạnh $A'D'$ song song và bằng cạnh $AD$. Do đó vectơ $\vec{AD}$ cùng phương (và cùng hướng) với vectơ $\vec{A'D'}$.

→ **Chọn D.**`,
  ),
  makeProblem(
    "TOAN-2026L2-0110-P1-10",
    1,
    TOPIC_1,
    String.raw`Cho cấp số nhân $(u_n)$ có công bội $q$ với $u_1=m$ và $u_2=n$, trong đó $m>2$, $n>2m$. Phát biểu nào sau đây là đúng?`,
    [String.raw`$n=m\cdot q$`, String.raw`$m=n+q$`, String.raw`$m=n\cdot q$`, String.raw`$n=m+q$`],
    String.raw`$n=m\cdot q$`,
    String.raw`Theo định nghĩa cấp số nhân: $u_2=u_1\cdot q \Rightarrow n=m\cdot q$.

→ **Chọn A.**`,
  ),
  makeProblem(
    "TOAN-2026L2-0110-P1-11",
    1,
    TOPIC_1,
    String.raw`Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông và $SA$ vuông góc với $(ABCD)$. Đường thẳng $BC$ vuông góc với mặt phẳng nào trong các mặt phẳng sau đây?
` + figure("p1-11", "Hình chóp S.ABCD có đáy là hình vuông"),
    [String.raw`$(SCD)$`, String.raw`$(SAB)$`, String.raw`$(SBC)$`, String.raw`$(SBD)$`],
    String.raw`$(SAB)$`,
    String.raw`Do $ABCD$ là hình vuông nên $BC\perp AB$. Mặt khác, $SA\perp(ABCD)$ nên $SA\perp BC$.
Vì $BC\perp AB$ và $BC\perp SA$ (với $AB,SA\subset(SAB)$ cắt nhau tại $A$) nên $BC\perp(SAB)$.

→ **Chọn B.**`,
  ),
  makeProblem(
    "TOAN-2026L2-0110-P1-12",
    1,
    TOPIC_1,
    String.raw`Nguyên hàm của hàm số $f(x)=3x^2-\cos x$ là`,
    [String.raw`$x^3+\sin x+C$`, String.raw`$6x+\sin x+C$`, String.raw`$6x-\sin x+C$`, String.raw`$x^3-\sin x+C$`],
    String.raw`$x^3-\sin x+C$`,
    String.raw`Áp dụng bảng nguyên hàm cơ bản:
$\displaystyle\int(3x^2-\cos x)\,dx=x^3-\sin x+C$.

→ **Chọn D.**`,
  ),

  makeProblem(
    "TOAN-2026L2-0110-P2-01",
    2,
    TOPIC_2,
    String.raw`Cho hàm số $y=f(x)=x^3-6x^2+9x+2$.`,
    [
      String.raw`Đạo hàm của hàm số đã cho là $f'(x)=3x^2-12x+9$.`,
      String.raw`Phương trình $f'(x)=0$ có tập nghiệm là $S=\{1;3\}$.`,
      String.raw`Hàm số đã cho đạt giá trị lớn nhất trên đoạn $[2;4]$ tại $x=2$.`,
      String.raw`Gọi $x_1,x_2$ là hai điểm cực trị của hàm số $y=f(x)$. Khi đó, phương trình đường thẳng đi qua hai điểm $M_1(x_1;f(x_1))$ và $M_2(x_2;f(x_2))$ là $y=-2x+1$.`,
    ],
    `a. Đúng, b. Đúng, c. Sai, d. Sai`,
    String.raw`a) $f'(x)=3x^2-12x+9$. → **Đúng**.

b) $f'(x)=3(x^2-4x+3)=0 \iff x=1$ hoặc $x=3$. Tập nghiệm $S=\{1;3\}$. → **Đúng**.

c) Trên $[2;4]$: $f(2)=4$, $f(3)=2$, $f(4)=6$. Giá trị lớn nhất là $6$ tại $x=4$, không phải tại $x=2$. → **Sai**.

d) Hai điểm cực trị là $M_1(1;6)$ và $M_2(3;2)$. Hệ số góc $k=\dfrac{2-6}{3-1}=-2$; phương trình $y-6=-2(x-1)$, tức $y=-2x+8$. → **Sai**.`,
  ),
  makeProblem(
    "TOAN-2026L2-0110-P2-02",
    2,
    TOPIC_2,
    String.raw`Người ta dùng một thiết bị bơm nước vào một bể không có nước. Tính từ lúc thiết bị bắt đầu hoạt động, tại thời điểm $t$ giờ với $0\le t\le 8$, thiết bị đó có tốc độ bơm nước vào bể là $f(t)$ ($\mathrm{m^3}/$giờ). Biết rằng đồ thị của hàm số $y=f(t)$ là một phần đường parabol đi qua gốc tọa độ $O$ và hai điểm $A(2;3)$, $B(6;3)$ (xem hình minh họa bên dưới).
` + figure("p2-02", "Đồ thị tốc độ bơm nước y = f(t)"),
    [
      String.raw`Với $0\le t\le 8$ thì $f(t)=3t-\dfrac{t^2}{6}$ ($\mathrm{m^3}/$giờ).`,
      String.raw`Tại thời điểm $t$ giờ ($0\le t\le 8$) tính từ lúc thiết bị bắt đầu hoạt động, lượng nước trong bể là $V(t)=t^2-\dfrac{t^3}{12}$ ($\mathrm{m^3}$).`,
      String.raw`Tại thời điểm thiết bị có tốc độ bơm nước vào bể là lớn nhất, lượng nước trong bể lớn hơn $10{,}7$ mét khối.`,
      String.raw`Sau $\dfrac{a}{b}$ giờ tính từ lúc thiết bị bắt đầu hoạt động (trong đó $\dfrac{a}{b}$ là phân số tối giản và $b>0$), lượng nước trong bể là $13{,}824$ mét khối. Khi đó, giá trị của $a+b$ là $29$.`,
    ],
    `a. Sai, b. Đúng, c. Sai, d. Đúng`,
    String.raw`Giả sử parabol có dạng $f(t)=at^2+bt+c$. Đồ thị qua $O(0;0)$ nên $c=0$; qua $A(2;3)$ và $B(6;3)$ nên $4a+2b=3$, $36a+6b=3$. Suy ra $a=-\dfrac14$, $b=2$, tức $f(t)=2t-\dfrac{t^2}{4}$.

a) $f(t)\ne 3t-\dfrac{t^2}{6}$. → **Sai**.

b) $V(t)=\displaystyle\int_0^t\!\left(2u-\dfrac{u^2}{4}\right)du=t^2-\dfrac{t^3}{12}$. → **Đúng**.

c) $f(t)=-(t-4)^2+4$ đạt lớn nhất tại $t=4$; $V(4)=16-\dfrac{64}{12}=\dfrac{32}{3}\approx 10{,}67<10{,}7$. → **Sai**.

d) $t^2-\dfrac{t^3}{12}=13{,}824 \iff t=\dfrac{24}{5}$, nên $a+b=24+5=29$. → **Đúng**.`,
  ),
  makeProblem(
    "TOAN-2026L2-0110-P2-03",
    2,
    TOPIC_2,
    String.raw`Trong không gian với hệ tọa độ $Oxyz$, một trạm thu phát sóng điện thoại di động được đặt ở vị trí $I(2;1;12)$, trong đó một đơn vị độ dài trên mỗi trục tương ứng với $10$ mét trên thực tế. Trạm thu phát sóng đó có bán kính phủ sóng là $130$ mét. Vùng phủ sóng của trạm thu phát được quy ước là tập hợp tất cả các điểm $P$ trên mặt đất và trong không gian sao cho khoảng cách $IP$ không vượt quá $130$ mét. Mặt đất được coi là một phần của mặt phẳng $(Oxy)$ và mỗi người trên mặt đất được coi như một chất điểm.`,
    [
      String.raw`Vùng phủ sóng của trạm thu phát là một phần của hình cầu giới hạn bởi mặt cầu $(S)$ có phương trình $(x-2)^2+(y-1)^2+(z-12)^2=169$.`,
      String.raw`Giả sử một người cầm điện thoại đang ở vị trí điểm $M(3;1;0)$ và chuyển động thẳng đều trên mặt đất với tốc độ $3{,}6$ km/h. Khi đó, tại giây thứ $40$ tính từ lúc xuất phát ở vị trí điểm $M(3;1;0)$, người đó đã đi được ra ngoài vùng phủ sóng của trạm thu phát.`,
      String.raw`Khoảng cách ngắn nhất để một người cầm điện thoại đang ở vị trí có tọa độ $N(8;9;0)$ di chuyển trên mặt đất tới được vùng phủ sóng (theo đơn vị mét) là $100$ m.`,
      String.raw`Giả sử một người cầm điện thoại chuyển động thẳng đều trên mặt đất từ vị trí $A(6;9;0)$ đến vị trí $B(-4;b;0)$ với tốc độ $3{,}6$ km/h sao cho khoảng thời gian người đó thuộc vùng phủ sóng đúng bằng $60$ giây. Khi đó $b=\dfrac{3}{2}$.`,
    ],
    `a. Đúng, b. Sai, c. Sai, d. Đúng`,
    String.raw`Bán kính phủ sóng $130$ m tương ứng $13$ đơn vị độ dài.

a) Mặt cầu tâm $I(2;1;12)$, bán kính $13$: $(x-2)^2+(y-1)^2+(z-12)^2=169$. → **Đúng**.

b) Giao với mặt đất là đường tròn tâm $H(2;1;0)$, bán kính $\sqrt{13^2-12^2}=5$ đơn vị ($50$ m). $HM=1$ đơn vị ($10$ m), vận tốc $1$ m/s; sau $40$ s khoảng cách lớn nhất tới $H$ là $10+40=50$ m nên vẫn ở trong vùng phủ sóng. → **Sai**.

c) $HN=\sqrt{6^2+8^2}=10$ đơn vị ($100$ m); khoảng cách ngắn nhất tới vùng phủ sóng là $100-50=50$ m. → **Sai**.

d) Vận tốc $1$ m/s, thời gian $60$ s cho dây cung dài $6$ đơn vị. Khoảng cách từ $H$ đến $AB$ là $\sqrt{5^2-3^2}=4$. Từ $A(6;9)$, $B(-4;b)$ suy ra $b=\dfrac{3}{2}$. → **Đúng**.`,
  ),
  makeProblem(
    "TOAN-2026L2-0110-P2-04",
    2,
    TOPIC_2,
    String.raw`Một trường đại học trao hai loại học bổng $A$ và $B$ cho sinh viên trong trường, một sinh viên có thể được nhận cả hai loại học bổng $A$ và $B$. Trong số các sinh viên được trao học bổng loại $A$ có $12\%$ số bạn được trao học bổng loại $B$ và trong số các sinh viên không được trao học bổng loại $A$ có $10\%$ số bạn được trao học bổng loại $B$. Có $10{,}2\%$ số sinh viên toàn trường được trao học bổng loại $B$. Chọn ngẫu nhiên một sinh viên trong trường.`,
    [
      String.raw`Xác suất để sinh viên đó không được trao học bổng loại $B$ là $0{,}898$.`,
      String.raw`Xác suất để sinh viên đó không được trao học bổng loại $B$, biết sinh viên đó không được trao học bổng loại $A$, là $0{,}88$.`,
      String.raw`Xác suất để sinh viên đó không được trao học bổng loại $A$ là $0{,}89$.`,
      String.raw`Xác suất để sinh viên đó không được trao học bổng loại $A$, biết sinh viên đó không được trao học bổng loại $B$, lớn hơn $0{,}9$.`,
    ],
    `a. Đúng, b. Sai, c. Sai, d. Đúng`,
    String.raw`Gọi $P(A)=p$. Theo công thức xác suất toàn phần: $0{,}102=0{,}12p+0{,}10(1-p)$, suy ra $p=0{,}1$.

a) $P(\overline{B})=1-0{,}102=0{,}898$. → **Đúng**.

b) $P(\overline{B}\mid\overline{A})=1-0{,}10=0{,}90\ne 0{,}88$. → **Sai**.

c) $P(\overline{A})=1-0{,}1=0{,}90\ne 0{,}89$. → **Sai**.

d) $P(\overline{A}\mid\overline{B})=\dfrac{0{,}9\cdot0{,}9}{0{,}898}\approx 0{,}902>0{,}9$. → **Đúng**.`,
  ),

  makeProblem(
    "TOAN-2026L2-0110-P3-01",
    3,
    TOPIC_3,
    String.raw`Cho bảng $6\times 6$ gồm $36$ ô vuông đơn vị và cho $8$ quân cờ đôi một khác nhau. Người ta xếp ngẫu nhiên $8$ quân cờ đó vào $36$ ô trong bảng sao cho mỗi ô xếp nhiều nhất một quân cờ. Hai cách xếp được gọi là như nhau nếu vị trí của $8$ quân cờ tương ứng trên bảng là giống nhau sau khi xếp xong (không tính đến thứ tự xếp các quân cờ vào bảng). Chọn ngẫu nhiên một cách xếp như trên. Gọi $P$ là xác suất của biến cố: “Cách xếp được chọn thỏa mãn đồng thời ba điều kiện sau:
<ul class="exam-bullets"><li>Trên mỗi hàng có ít nhất một quân cờ;</li><li>Trên mỗi cột có ít nhất một quân cờ;</li><li>Mỗi quân cờ phải cùng hàng với đúng một quân cờ khác hoặc cùng cột với đúng một quân cờ khác.”</li></ul>
Giá trị của $9^4P$ bằng bao nhiêu (không làm tròn kết quả các phép tính trung gian, chỉ làm tròn kết quả phép tính cuối cùng đến hàng phần trăm)?`,
    null,
    `1,76`,
    String.raw`Phân bố số quân trên mỗi hàng và mỗi cột chỉ có thể là $(2;2;1;1;1;1)$.
Để mỗi quân cùng hàng hoặc cùng cột với đúng một quân khác: $4$ quân ở hàng đơn nằm trên $2$ cột đôi, $4$ quân ở hàng đôi nằm trên $4$ cột đơn.
Số cách chọn ô thỏa mãn: $N=\binom{6}{4}\binom{6}{4}\binom{4}{2}\binom{4}{2}=8100$.
Tổng số cách chọn $8$ ô: $\binom{36}{8}=30260340$.
$P=\dfrac{8100}{30260340}$, suy ra $9^4P\approx 1{,}76$.

**Đáp số: $1{,}76$**`,
  ),
  makeProblem(
    "TOAN-2026L2-0110-P3-02",
    3,
    TOPIC_3,
    String.raw`Công ty vận tải nhận một đơn hàng vận chuyển ít nhất $23$ tấn hàng loại $A$, ít nhất $59$ tấn hàng loại $B$ và không quá $139$ tấn hàng loại $C$. Công ty vận tải sử dụng hai loại xe $X$ và $Y$ để chở số hàng đó. Mỗi xe loại $X$ đều chở $12$ tấn hàng loại $A$, $6$ tấn hàng loại $B$ và $18$ tấn hàng loại $C$. Mỗi xe loại $Y$ đều chở $2$ tấn hàng loại $A$, $20$ tấn hàng loại $B$ và $22$ tấn hàng loại $C$. Chi phí cho $1$ xe loại $X$ là $37$ triệu đồng và cho $1$ xe loại $Y$ là $45$ triệu đồng. Gọi $T$ (triệu đồng) là chi phí nhỏ nhất để công ty hoàn thành đơn hàng. Giá trị của $10T$ bằng bao nhiêu?`,
    null,
    `2090`,
    String.raw`Gọi $x,y$ là số xe loại $X,Y$. Hệ ràng buộc: $12x+2y\ge 23$, $6x+20y\ge 59$, $18x+22y\le 139$.
Chi phí $T=37x+45y$. Khảo sát nghiệm nguyên không âm:
- $x=2$: $y\in\{3;4\}$; $T(2;3)=209$, $T(2;4)=254$.
- $x\in\{3;4;5\}$ cho chi phí lớn hơn $209$.
Vậy $T_{\min}=209$, suy ra $10T=2090$.

**Đáp số: $2090$**`,
  ),
  makeProblem(
    "TOAN-2026L2-0110-P3-03",
    3,
    TOPIC_3,
    String.raw`Người ta cần tính thể tích của một vật thể được chế tác như sau. Trên mặt phẳng với hệ tọa độ $Oxy$ (một đơn vị độ dài trên mỗi trục tương ứng với một xắc-ti-mét trong thực tế), gọi $(H)$ là hình phẳng được tô đậm, giới hạn bởi đường elip $\dfrac{x^2}{256}+\dfrac{y^2}{48}=1$ và đường tròn tâm $O$ có bán kính $10$ (xem hình minh họa bên dưới). Vật thể có dạng khối tròn xoay được tạo thành khi quay hình phẳng $(H)$ quanh trục hoành.
` + figure("p3-03", "Hình phẳng H giới hạn bởi elip và đường tròn") + String.raw`
Lưu ý: Các kích thước trong hình minh họa có thể không đúng tỉ lệ thực tế.
Thể tích của vật thể nói trên bằng bao nhiêu xăng-ti-mét khối (không làm tròn kết quả các phép tính trung gian, chỉ làm tròn kết quả phép tính cuối cùng đến hàng đơn vị)?`,
    null,
    `1743`,
    String.raw`Nửa trên elip: $y=\sqrt{48\left(1-\dfrac{x^2}{256}\right)}$; nửa trên đường tròn: $y=\sqrt{100-x^2}$.
Giao điểm: $100-x^2=48-\dfrac{3x^2}{16} \iff x^2=64 \iff x=\pm 8$.
$\displaystyle V=2\pi\int_0^8\!\left[(100-x^2)-\left(48-\dfrac{3x^2}{16}\right)\right]dx=\dfrac{1664\pi}{3}\approx 1742{,}54$.
Làm tròn đến hàng đơn vị: $1743$.

**Đáp số: $1743$**`,
  ),
  makeProblem(
    "TOAN-2026L2-0110-P3-04",
    3,
    TOPIC_3,
    String.raw`Cho bảng $5\times 5$ gồm $25$ ô vuông đơn vị và cho bốn màu. Người ta tô mỗi ô trong bảng bởi một trong bốn màu đã cho sao cho hai ô bất kì có chung đỉnh hoặc chung cạnh thì khác màu. Hai cách tô màu bảng được gọi là giống nhau nếu mỗi ô của bảng có cùng màu ở cả hai cách tô (không tính đến thứ tự tô màu các ô). Gọi $S$ là số cách tô màu bảng phân biệt thỏa mãn điều kiện trên. Giá trị của $9S$ bằng bao nhiêu?`,
    null,
    `3240`,
    String.raw`Mỗi khối $2\times2$ gồm $4$ ô đôi một chung cạnh hoặc chung đỉnh nên bắt buộc dùng $4$ màu khác nhau.
Có hai dạng: theo cột và theo hàng. Mỗi dạng có $6\cdot2^5=192$ cách; phần trùng là $4!=24$ cách tô theo chẵn/lẻ cả hàng lẫn cột.
$S=192+192-24=360$, suy ra $9S=3240$.

**Đáp số: $3240$**`,
  ),
  makeProblem(
    "TOAN-2026L2-0110-P3-05",
    3,
    TOPIC_3,
    String.raw`Một doanh nghiệp dự kiến sản xuất không quá $2000$ sản phẩm cùng loại. Giả sử rằng doanh thu của doanh nghiệp khi sản xuất $x$ sản phẩm ($x\in\mathbb{N}$; $0\le x\le 2000$) là $R(x)=16x-0{,}005x^2$ (triệu đồng) và doanh nghiệp phải nộp một khoản thuế là $5\%$ của doanh thu $R(x)$. Chi phí để sản xuất mỗi sản phẩm là bốn triệu đồng. Lợi nhuận của doanh nghiệp (khi sản xuất $x$ sản phẩm) được tính theo công thức: Lợi nhuận bằng doanh thu trừ đi thuế và chi phí. Doanh nghiệp phải sản xuất bao nhiêu sản phẩm để thu được lợi nhuận lớn nhất?`,
    null,
    `1179`,
    String.raw`Doanh thu sau thuế: $0{,}95R(x)=15{,}2x-0{,}00475x^2$.
Lợi nhuận: $L(x)=11{,}2x-0{,}00475x^2$.
Đỉnh parabol tại $x_0=\dfrac{11{,}2}{2\cdot0{,}00475}\approx 1178{,}95$. Vì $x\in\mathbb{N}$, so sánh $x=1178$ và $x=1179$: $1179$ gần đỉnh hơn nên $L(1179)$ lớn nhất.

**Đáp số: $1179$**`,
  ),
  makeProblem(
    "TOAN-2026L2-0110-P3-06",
    3,
    TOPIC_3,
    String.raw`Cho tứ diện $ABCD$ có $AB=CD=20\sqrt5$, $AC=BD=50$, $AD=BC=10\sqrt{13}$. Thể tích của khối tứ diện đã cho bằng bao nhiêu?`,
    null,
    `8000`,
    String.raw`Tứ diện có các cặp cạnh đối bằng nhau nên là tứ diện gần đều. Dựng hộp chữ nhật ngoại tiếp có kích thước $x,y,z$:
$x^2+y^2=2000$, $y^2+z^2=2500$, $z^2+x^2=1300$.
Cộng ba phương trình: $x^2+y^2+z^2=2900$, suy ra $x=20$, $y=40$, $z=30$.
$V=\dfrac13\cdot\dfrac12 xyz=\dfrac16\cdot20\cdot40\cdot30=8000$.

**Đáp số: $8000$**`,
  ),
];
