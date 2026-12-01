# StudyHub — ôn thi THPT quốc gia (Toán · Lý · Tin học)

Website self-hosted tổ hợp **lý thuyết lớp 12 theo SGK Kết nối tri thức với cuộc sống**, **ngân hàng đề trình bày như đề THPT quốc gia theo năm thi** và **trang giải đề làm lại từ đầu**: tải đề thi lên, hệ thống tự tìm nhiều nguồn trên web **và** nhận thêm nguồn bạn tải, tách câu, giải bằng CAS/Python rồi đối chiếu từng nguồn trước khi gắn nhãn độ tin cậy. Thư viện không còn "tài liệu tổng hợp" mẫu; chỉ giữ 28 bài lý thuyết và tài liệu bạn tự import.

> Trọng tâm: chương trình lớp 12 và đề thi THPT quốc gia. Nội dung nâng cao được tách riêng, không thay thế kiến thức SGK. Ngân hàng đề hiện là đề chính thức THPT 2026 lần 2 (mã đề 0110) nhập từ PDF của TOANMATH.com; đáp án/lời giải lấy từ phần hướng dẫn giải do AI Gemini Pro thực hiện, gắn nhãn bản nhập cần kiểm chứng.

---

## 1. Có gì trong bản đầu tiên?

| Tính năng | Mô tả |
|---|---|
| Tài khoản | Đăng ký, đăng nhập, đăng xuất, quên/đặt lại mật khẩu, **đổi mật khẩu**, hash scrypt, session cookie HttpOnly, phân quyền `user`/`admin` |
| Thư viện | 28 bài lý thuyết lớp 12 (Toán 11, Lý 10, Tin 7) biên soạn lại theo SGK **Kết nối tri thức với cuộc sống** (GDPT 2018); riêng Toán đối chiếu trực tiếp mục lục [tập 1](https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-toan-12-tap-mot.4701677790) / [tập 2](https://taphuan.nxbgd.vn/tap-huan/doc-sach/sgk-toan-12-tap-hai.4701686488), mảng Lý đối chiếu [SGK Vật lí 12](https://taphuan.nxbgd.vn/tap-huan/doc-sach/shs-vat-li-12.4701697631) (nhiệt, khí, từ trường, hạt nhân); vẫn giữ **cấp số cộng, cấp số nhân** và các bài dao động/sóng/điện/quang học như tài liệu ôn tập bổ sung; mảng Tin tập trung vào **HTML/CSS theo đề gần đây**, Python chỉ giữ ở mức đọc chương trình ngắn; tài liệu import PDF/DOCX/TXT/MD/JSON/**ảnh OCR offline** |
| Giải đề từ file (làm lại từ đầu) | `/solve`: 1 tệp đề (PDF/DOCX/ảnh/text) + **tự tìm web** (DuckDuckGo + Bing) + **nhiều tệp nguồn đối chiếu** (tối đa 8). Mỗi câu hiện đáp án đồng thuận, bước giải máy, phép kiểm chứng độc lập và từng nguồn kèm link/đoạn trích để tự kiểm tra |
| Ngân hàng đề | 22 câu của đề chính thức THPT 2026 lần 2, mã đề 0110 (12 A–D + 4 Đúng/Sai + 6 trả lời ngắn), trình bày đúng 3 phần, có mã đề/thời gian/hướng dẫn; văn bản, bảng số liệu và hình minh họa trích từ PDF gốc, công thức render bằng KaTeX; lọc theo môn/**năm**/độ khó/từ khóa |
| Bộ giải tự động | 30 dạng: SymPy (Toán/Lý) + Python bị giới hạn và bộ đếm HTML/CSS (Tin học); dùng ở trang chi tiết từng câu và làm một nguồn trong luồng giải đề mới |
| Giao diện | Chế độ **sáng/tối** lưu trong trình duyệt, hiệu ứng mở đầu một lần cho mỗi phiên tab, tab/panel/thẻ kết quả và đề thi có animation; tự động tắt khi hệ thống bật `prefers-reduced-motion`; riêng trang lý thuyết dùng chữ to hơn, giãn dòng rộng, tiêu đề có gạch dẫn và công thức KaTeX căn giữa để đọc lâu không mỏi |
| Giải thích AI | Tùy chọn: `LLM_API_KEY` (OpenAI-compatible) **hoặc tự dò Ollama local**, luôn gắn nhãn bản nháp cần kiểm chứng |
| Nhúng HTML/CSS/JS | Lý thuyết/tài liệu cho phép HTML; JS chỉ chạy trong `iframe sandbox` (không `allow-same-origin`) |
| Công thức toán học | KaTeX **self-hosted**, render ngay trên server cho lý thuyết, đề bài, đáp án, các bước giải và kết quả giải đề từ file; hỗ trợ `$...$` / `$$...$$` trong nội dung admin; đoạn code Python/SQL trong `<pre><code>` giữ nguyên |
| Quản trị | Thêm/sửa/xóa đề, lý thuyết, tài liệu, phân quyền; import tệp; xem trạng thái CAS/LLM |
| Tailscale | Site public, `/admin` và API quản trị chỉ chấp nhận IP tailnet |
| Setup | Script `scripts/setup.ps1` / `scripts/setup.sh` tự cài dep và tạo mật khẩu admin ngẫu nhiên |

---

## 2. Kiến trúc

```
Trình duyệt
   │  HTTPS
   ▼
Caddy (public domain + admin domain, chặn /admin)
   ▼
Next.js 16 (App Router, TypeScript)
   ├─ lib/db.ts        SQLite qua node:sqlite (không cần native module)
   ├─ lib/auth.ts      scrypt + session cookie
   ├─ lib/verify.ts    đối chiếu đáp án + nhãn độ tin cậy
   ├─ /api/solve-exam  upload đề + web tự tìm + nhiều nguồn → CAS + đối chiếu + bản nhập AI tùy chọn
   └─ lib/llm.ts       LLM_API_KEY hoặc auto-detect Ollama
        │ HTTP nội bộ
        ▼
Python FastAPI :8000
   ├─ SymPy            phương trình, hệ phương trình, đạo hàm, cực trị, tích phân,
   │                   giới hạn, dãy số, xác suất, cơ học, điện, dao động, hạt nhân
   ├─ AST sandbox      hệ đếm, logic, Python ngắn, giai thừa, palindrome, bitwise,
   │                   tìm kiếm/sắp xếp, đệ quy (giới hạn bước, không truy cập hệ thống)
   ├─ HTML/CSS         đếm thẻ/thuộc tính, đếm bộ chọn, tính chiều rộng hộp (Tin học)
   ├─ analyzer.py      nhận dạng 30 dạng ở trang chi tiết câu hỏi, kiểm chứng chéo
   ├─ exam_solver.py   LUỒNG MỚI: tách câu từ đề, trích đáp án từ từng nguồn,
   │                   bỏ phiếu đồng thuận, nhãn very_high/high/medium/low/unsupported
   └─ extract.py       pypdf/docx/RapidOCR trích văn bản từ PDF, DOCX, TXT và ảnh
```

---

## 3. Chạy ở máy của bạn

Yêu cầu: **Node 24+**, **Python 3.13+**.

### Cách nhanh (khuyến nghị)

```powershell
# Windows
powershell -ExecutionPolicy Bypass -File scripts\setup.ps1
```

```bash
# Linux / macOS
bash scripts/setup.sh
```

Script sẽ cài dependency, tạo `.env.local` với **mật khẩu admin ngẫu nhiên**, chạy self-test và kiểm tra TypeScript. Với DB đã tồn tại, hệ thống tự nâng cấp bộ lý thuyết KNTT và **thay toàn bộ ngân hàng đề cũ bằng đề chính thức 2026 lần 2** — **không cần xóa `data/studyhub.db`**. Lưu ý: đây là thay thế có chủ đích nên mọi câu cũ và lịch sử làm bài của chúng bị xóa; thư viện lý thuyết/tài liệu không bị đụng tới.

### Cách thủ công

```powershell
cd "C:\Users\Acer\Desktop\New folder"
copy .env.example .env.local
cmd /c npm install
python -m pip install -r solver\requirements.txt
python solver\selftest.py        # kỳ vọng: 39 ca, 0 lỗi (30 bộ giải + 9 phân tích đề)
```

Terminal 1 — dịch vụ giải:

```powershell
python solver\main.py
```

Terminal 2 — web:

```powershell
cmd /c npm run dev
```

Mở `http://localhost:3000`.

### Giao diện & trải nghiệm

- Nút **sáng/tối** ở đầu trang đổi theme và lưu vào `localStorage`; lần đầu tự theo `prefers-color-scheme`. Script nhúng trong `<head>` áp dụng theme trước khi React tải để không chớp màn hình.
- Màn hình mở đầu (vòng quỹ đạo + ba môn hội tụ) chỉ hiện **một lần cho mỗi phiên tab**, có nút **Bỏ qua** và tự tắt sau khoảng 1,7 giây.
- Khi hệ thống bật `prefers-reduced-motion: reduce`, màn hình mở đầu bị bỏ qua và mọi animation/fade được tắt.

### Đăng nhập admin lần đầu

- Nếu bạn đặt `ADMIN_PASSWORD` trong `.env.local` → dùng email/mật khẩu đó.
- Nếu để trống → hệ thống tạo mật khẩu ngẫu nhiên và ghi vào **`data/admin-credentials.txt`** ngay khi khởi động lần đầu. Đọc file này để đăng nhập, sau đó đổi mật khẩu tại `/account` và xóa file đi.

Không còn mật khẩu mặc định `change-me-123` trong mã nguồn.

---

## 4. Chạy production

```bash
npm run build
npm run start
```

Hoặc dùng `deploy/docker-compose.yml`. Xem `deploy/TAILSCALE.md` để cấu hình public site + admin riêng qua Tailscale. Domain được đọc từ biến `STUDY_DOMAIN` / `ADMIN_DOMAIN` trong `deploy/Caddyfile`.

### Biến môi trường quan trọng

| Biến | Mặc định | Ghi chú |
|---|---|---|
| `DATABASE_PATH` | `./data/studyhub.db` | File SQLite, tự tạo |
| `SOLVER_URL` | `http://127.0.0.1:8000` | Đổi thành `http://solver:8000` nếu dùng Docker |
| `ADMIN_EMAIL` | `admin@studyhub.local` | Chỉ tạo khi chưa có admin |
| `ADMIN_PASSWORD` | trống | Trống = tạo mật khẩu ngẫu nhiên, ghi vào `data/admin-credentials.txt` |
| `LLM_API_KEY` | trống | Có key = dùng provider OpenAI-compatible; trống = tự dò Ollama |
| `LLM_BASE_URL` | `https://api.openai.com/v1` | OpenAI, Groq, Together, vLLM... |
| `LLM_MODEL` | `gpt-4o-mini` | Tùy provider |
| `OLLAMA_BASE_URL` | `http://127.0.0.1:11434` | Định chỉ dò Ollama local |
| `OLLAMA_MODEL` | trống | Model ưu tiên; trống = lấy model đầu tiên từ `/api/tags` |
| `OLLAMA_AUTO` | `1` | Đặt `0` để tắt auto-detect Ollama |

---

## 5. Giải đề từ file & đối chiếu nhiều nguồn

**Trang giải đề (không cần đăng nhập):** mở `/solve`. Link cũ `/analyze` chuyển tự động tới `/solve`. Luồng mới gồm 3 bước rõ ràng trên cùng một trang:

1. **Tải đề lên**: PDF, DOCX, ảnh (OCR offline) hoặc dán text. Chỉ là đề bài, không cần kèm đáp án.
2. **Thêm nguồn đối chiếu**: giữ ô **"Tự tìm nhiều nguồn trên web"** để hệ thống tìm trên **DuckDuckGo + Bing** cho từng câu, và/hoặc chọn **nhiều tệp cùng lúc** — mỗi tệp là đáp án/lời giải từ một nguồn khác nhau (tối đa 8 tệp). Có thể bỏ từng tệp bằng nút `×` trước khi gửi.
3. **Giải & đối chiếu**: hệ thống tách từng câu theo số câu, trích phương án A–D/chùm Đúng/Sai, đọc đáp án từ web và từ từng tệp (`1A 2B`, `Câu 1: A`, `a. Đúng, b. Sai...`), tự giải bằng CAS/Python nếu nhận dạng được dạng bài, rồi **bỏ phiếu đồng thuận**. Kết quả hiện đáp án chung, bước giải, từng phiếu nguồn (kèm **URL**, engine và đoạn trích), danh sách kiểm chứng và nhãn độ tin cậy. Nguồn khác ý kiến được liệt kê riêng, không bị bỏ qua; máy và nguồn mâu thuẫn thì hiện `mismatch`/`low`.

Web chỉ được trích đáp án khi trang ghi rõ `đáp án / chọn / đáp số / answer`; hệ thống **không đoán** từ số trong công thức và luôn trả link để bạn tự kiểm tra. Không có nguồn trùng khớp thì vẫn chạy CAS/Python và gắn `no_official_answer` hoặc `high` (máy + kiểm chứng độc lập), nhưng **không** gắn `very_high`. Nguồn web là tham khảo, không thay thế đáp án gốc/CAS.

Gọi trực tiếp qua API:

```bash
# 1 đề + tự tìm web + 2 nguồn tải lên
curl -F "exam=@de-thi.pdf" -F "web=true" \
  -F "sources=@dapan-nguon-1.pdf" \
  -F "sources=@loigiai-nguon-2.docx" \
  http://localhost:3000/api/solve-exam

# Hoặc dán text đề, kèm 1 tệp đáp án
curl -F "text=Câu 1. Giải phương trình x^2-5x+6=0. A. x=2, x=3 B. x=1 C. x=6 D. x=0" \
  -F "web=true" -F "sources=@dapan.txt" \
  http://localhost:3000/api/solve-exam
```

Thêm `-F "explain=true"` để nhận lời giải AI dạng **bản nhập** cho tối đa 6 câu chưa đạt `very_high`; phần này luôn có nhãn **Bản nhập** trên giao diện và không thay thế đối chiếu máy/nguồn.

**Thư viện:** chỉ còn 28 bài lý thuyết KNTT và tài liệu bạn tự import qua `/admin`. "Tài liệu tổng hợp" mẫu đã bị xóa khỏi DB và bị chặn seed lại; migration `sample_documents_removed` đảm bảo điều đó sau mỗi lần chạy. Công thức trong bài viết `$x = 4$` (inline) hoặc `$$x = 4$$` (block) được render bằng KaTeX self-hosted; đoạn code trong `<pre><code>` giữ nguyên. JS chỉ chạy trong iframe sandbox.

---

## 6. Ngân hàng đề & định dạng đề THPT quốc gia

Trang `/problems` lọc theo **môn, năm thi, độ khó, từ khóa**, rồi gom đề theo `exam_tag`. Đề hiện tại hiển thị đúng dòng "BỘ GIÁO DỤC VÀ ĐÀO TẠO · ĐỀ THI CHÍNH THỨC", tiêu đề "KỲ THI TỐT NGHIỆP TRUNG HỌC PHỔ THÔNG NĂM 2026-LẦN 2", mã đề **0110**, 90 phút, ba phần với câu đánh số lại từ 1, phương án **A–D** xếp lưới, 4 ý **Đúng/Sai** và ô trả lời ngắn.

Nền tảng gồm đúng **22 câu** trích từ PDF nguồn: `https://toanmath.com/2026/08/de-chinh-thuc-ky-thi-tot-nghiep-thpt-nam-2026-lan-2-mon-toan.html` (PDF: `toanmath-pdf/de-chinh-thuc-ky-thi-tot-nghiep-thpt-nam-2026-lan-2-mon-toan.pdf?v=1`). Phần I có 12 câu A–D, Phần II 4 chùm ý Đúng/Sai, Phần III 6 câu trả lời ngắn. Đề/đáp án/lời giải được giữ theo bản trích; phần giải ghi rõ **"Được thực hiện bởi AI Gemini Pro"**, nên hệ thống đánh dấu `verified: false`, nhãn **bản nhập, cần kiểm chứng** (không phải đáp án công bố của Bộ GD&ĐT). Bấm "Làm đề trực tuyến" tại `/exams/toan-2026-lan2-0110` để chọn đáp án thật, chấm điểm và xem lại lời giải.

Mỗi câu nhập có các trường chính (xem `lib/exam-data.ts`):

```json
{
  "code": "TOAN-2026L2-0110-P1-01",
  "subject": "toan",
  "topic": "Phần I · Nhiều lựa chọn",
  "difficulty": "co-ban",
  "year": 2026,
  "part": 1,
  "exam_tag": "toan-2026-lan2-0110",
  "statement": "Phương trình sin x = 0 có tập nghiệm là",
  "choices": ["...", "S = {kπ | k ∈ Z}.", "...", "..."],
  "official_answer": "S = {kπ | k ∈ Z}.",
  "kind": "",
  "verified": false,
  "data": {
    "source_pdf_url": "https://toanmath.com/toanmath-pdf/...pdf?v=1",
    "answer_source": "AI Gemini Pro · bản nhập, cần kiểm chứng",
    "reliability": "unverified"
  }
}
```

Với Phần II, `kind = "tracnghiem.dung-sai"`, `choices` là 4 ý a–d và `official_answer` dạng `"a. Đúng, b. Sai, ..."`; Phần III có `choices = null`, `official_answer` là đáp số. Các `kind` dạng `algebra.*`/`physics.*`/`cs.*` vẫn dành cho 30 bộ giải tự động tại `/solve` (xem `solver/solvers.py`) nhưng không dùng cho đề đã nhập, vì đề này cần trả lời trực tiếp thay vì gọi solver.

Thêm/sửa đề qua `/admin` vẫn được, nhưng lần nâng cấp `problem_pack` hiện tại xóa toàn bộ ngân hàng cũ để thay bằng đề chính thức. Đáp án AI phải được bạn đối chiếu với nguồn đáng tin trước khi bật "Đã kiểm chứng".

---

## 7. Chính sách độ chính xác (quan trọng)

Mình thiết kế để **giảm tối đa sai sót**, nhưng không khẳng định "100% mọi dạng tự luận".

1. **Máy giải trước**: CAS/Python tạo kết quả và các bước, rồi tự kiểm chứng bằng cách khác (thay nghiệm, đếm lại, mô phỏng lại). `python solver/selftest.py` kiểm tra 39 ca (30 bộ giải + 9 ca phân tích đề).
2. **Nhiều nguồn độc lập**: mỗi tệp bạn tải lên **và mỗi trang web tự tìm** là một phiếu bầu; hệ thống trích đáp án theo số câu, so với kết quả máy và với phương án A–D/Đúng/Sai trong đề. Không chọn ngầm một nguồn khi có mâu thuẫn.
3. **Ngân hàng đề**: kết quả so với `official_answer`. Khớp → *đã đối chiếu*. Khác → *cần kiểm tra lại*, không tự động sửa đáp án. Đề 2026 lần 2 có `official_answer` từ lời giải AI Gemini Pro nên luôn gắn nhãn *bản nhập, cần kiểm chứng*.
4. **Nhãn độ tin cậy** (hiện trong kết quả giải đề):
   - `very_high` — máy, kiểm chứng độc lập **và ít nhất một nguồn (tệp hoặc web)** đều trùng, không nguồn nào khác ý kiến.
   - `high` — máy + kiểm chứng trùng nhưng chưa có nguồn đối chiếu, hoặc nhiều nguồn trùng nhau mà máy không giải được dạng đó.
   - `medium` / `low` — chỉ có một nguồn, có bước không đối chiếu được hoặc có điểm chưa thống nhất; cần kiểm tra tay.
   - `unsupported` — câu này không có máy lẫn nguồn trả đáp án.
   - `no_official_answer` / `unverified` — máy giải được nhưng không có đáp án gốc / chưa có nguồn nào để kiểm chứng.
5. **AI chỉ là bản nhập**: LLM giải thích thêm (tối đa 6 câu, chỉ khi bật) nhưng không được thay CAS hay phiếu nguồn. Không có `LLM_API_KEY` và không có Ollama thì tự tắt. Mọi đoạn AI đều hiện nhãn **Bản nhập**. Phần giải của đề nhập cũng là lời giải AI từ PDF gốc, nên luôn hiện nhãn *bản nhập, cần kiểm chứng*.
6. **Nguồn**: Lý thuyết **biên soạn lại bằng ngôn ngữ riêng** theo SGK **Kết nối tri thức với cuộc sống** (GDPT 2018), gắn nguồn ngay trong từng bài. Ngân hàng đề trích nguyên văn đề chính thức THPT 2026 lần 2 từ TOANMATH.com; chỉ đáp án/lời giải là AI, không phải đáp án công bố của Bộ GD&ĐT.

Nếu bạn có đáp án chính thức đã kiểm chứng, đối chiếu trong `/admin` rồi mới bật "Đã kiểm chứng"; để kiểm tra đề của riêng bạn, dùng `/solve` với web tự tìm và/hoặc ít nhất hai nguồn tải lên độc lập.

---

## 8. Kiểm tra nhanh API

```bash
# Lấy mật khẩu admin từ data/admin-credentials.txt (hoặc .env.local nếu bạn tự đặt)
# Đăng nhập admin (cookie lưu trong jar)
curl -c cookies.txt -H "content-type: application/json" \
  -d '{"email":"admin@studyhub.local","password":"<mật-khẩu-trong-file>"}' \
  http://localhost:3000/api/auth/login

# Giải một đề mẫu
curl -b cookies.txt -H "content-type: application/json" \
  -d '{"kind":"cs.base_convert","data":{"value":"25","from_base":"10","to_base":"2"}}' \
  http://localhost:3000/api/solve

# Kiểm tra dịch vụ giải (không cần đăng nhập)
curl http://127.0.0.1:8000/health

# Giải đề dán text, tự tìm web + 1 nguồn đáp án (không cần đăng nhập)
curl -F "text=Câu 1. Giải phương trình x^2-5x+6=0. A. x=2, x=3 B. x=1 C. x=6 D. x=0" \
  -F "web=true" -F "sources=@dapan.txt" \
  http://localhost:3000/api/solve-exam
```

Kết quả kỳ vọng: `/api/solve` trả `answer = "11001"`, `verification = "no_official_answer"` (vì gọi trực tiếp không kèm `problemId`); `/api/solve-exam` trả từng câu kèm `answer`, `sources`, `checks` và `reliability`.

Mở đề đã nhập tại `http://localhost:3000/exams/toan-2026-lan2-0110` để trả lời trực tuyến (A–D, Đúng/Sai, nhập đáp số) hoặc xem toàn bộ câu tại `/problems?subject=toan&year=2026`. Trang `/solve` là luồng giải đề từ file với nhiều nguồn; `/analyze` tự chuyển tới đây. Trang chủ có 3 liên kết vào thư viện, giải đề, ngân hàng đề.
