import Link from "next/link";
import { listProblems } from "@/lib/db";
import { renderProblemHtml } from "@/lib/math-render";
import { SUBJECTS, type Problem, type Subject } from "@/lib/types";
import {
  DURATION,
  EXAM_NAME,
  PART_ROMAN,
  answerLetter,
  isOfficialExamTag,
  paperCode,
  dsCode,
  partCounts,
  partDescription,
  partRange,
  sourcedSchoolLine,
} from "@/lib/exam";

export const metadata = { title: "Ngân hàng đề ôn thi THPT quốc gia" };
export const dynamic = "force-dynamic";

const SUBJECT_ORDER: Record<Subject, number> = { toan: 0, ly: 1, tin: 2 };

interface ExamPaper {
  key: string;
  year: number | null;
  subject: Subject;
  /** Mã nhóm đề (null với câu luyện tập cũ). */
  tag: string | null;
  problems: Problem[];
  recent: boolean;
  threePart: boolean;
}

function groupPapers(problems: Problem[]): ExamPaper[] {
  const groups = new Map<string, Problem[]>();
  for (const problem of problems) {
    // Đề 3 phần gộp theo exam_tag; câu luyện tập cũ (tag null) gộp theo năm + môn như trước.
    const key = `${problem.year ?? "khong-nam"}-${problem.subject}-${problem.exam_tag ?? ""}`;
    const bucket = groups.get(key) || [];
    bucket.push(problem);
    groups.set(key, bucket);
  }
  return Array.from(groups.entries())
    .map(([key, bucket]) => {
      const problemsInPaper = [...bucket].sort((a, b) => a.code.localeCompare(b.code, "vi"));
      return {
        key,
        year: problemsInPaper[0].year,
        subject: problemsInPaper[0].subject,
        tag: problemsInPaper[0].exam_tag ?? null,
        problems: problemsInPaper,
        recent: problemsInPaper.some((item) => item.part != null || Number(item.code.split("-")[1]) >= 200),
        threePart: problemsInPaper.some((item) => item.part != null),
      };
    })
    .sort((a, b) => {
      const yearCompare = (b.year ?? 0) - (a.year ?? 0);
      if (yearCompare !== 0) return yearCompare;
      const subjectCompare = SUBJECT_ORDER[a.subject] - SUBJECT_ORDER[b.subject];
      if (subjectCompare !== 0) return subjectCompare;
      return a.key.localeCompare(b.key);
    });
}

function difficultyLabel(value: Problem["difficulty"]): string {
  return value === "co-ban" ? "Cơ bản" : value === "nang-cao" ? "Nâng cao" : "Thử thách";
}

function ExamPaperCard({ paper }: { paper: ExamPaper }) {
  const code = paperCode(paper.tag, paper.subject, paper.year);
  const official = isOfficialExamTag(paper.tag);
  const counts = partCounts(paper.problems);
  const total = paper.problems.length;
  const source = paper.problems[0]?.source ?? "";
  const numbers = new Map(paper.problems.map((item, index) => [item.id, index + 1]));

  const renderQuestion = (problem: Problem, n: number) => (
    <section className="exam-question" key={problem.id}>
      <div className="exam-question-head">
        <Link href={`/problems/${problem.id}`} className="question-number">Câu {n}</Link>
        <span className="badge">{problem.topic}</span>
        <span className="badge">{difficultyLabel(problem.difficulty)}</span>
      </div>
      <div className="exam-statement rich-problem" dangerouslySetInnerHTML={{ __html: renderProblemHtml(problem.statement) }} />
      {problem.choices && (
        <div className={`choice-grid${problem.part === 2 ? " choice-grid--stack" : ""}`}>
          {problem.choices.map((choice, choiceIndex) => (
            <div className="choice rich-problem" key={choiceIndex} dangerouslySetInnerHTML={{ __html: renderProblemHtml(choice) }} />
          ))}
        </div>
      )}
    </section>
  );

  /** Đáp án in bảng: Phần I ghi chữ A–D, Phần II ghi mã DDSS, Phần III ghi giá trị. */
  const renderAnswer = (problem: Problem) => {
    if (problem.part === 2) return dsCode(problem.official_answer);
    if (problem.part === 1) return answerLetter(problem);
    return problem.official_answer;
  };

  /** Bảng đáp án 2 hàng: số câu (đánh số lại từ 1 ở mỗi phần) và đáp án. */
  const renderAnswerTable = (part: number, items: Problem[]) => (
    <div className="answer-group" key={part}>
      <p className="answer-group-title">PHẦN {PART_ROMAN[part - 1]} · {partRange(counts, part)}</p>
      <div className="answer-table-wrap">
        <table className="answer-table">
          <tbody>
            <tr>
              <th>Câu</th>
              {items.map((_, index) => (
                <td key={index} className="answer-num">{index + 1}</td>
              ))}
            </tr>
            <tr>
              <th>Đáp án</th>
              {items.map((item) => (
                <td key={item.id}>{renderAnswer(item)}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <article className="exam-paper">
      <header className="exam-paper-head">
        <div className="exam-headlines">
          {paper.threePart ? (
            official ? (
              <>
                <p className="exam-ministry">BỘ GIÁO DỤC VÀ ĐÀO TẠO</p>
                <p className="exam-school">ĐỀ THI CHÍNH THỨC</p>
                <h2>KỲ THI TỐT NGHIỆP TRUNG HỌC PHỔ THÔNG NĂM 2026-LẦN 2</h2>
                <p className="exam-subject">
                  Môn: {EXAM_NAME[paper.subject]} · Mã đề {code} · Thời gian làm bài: {DURATION[paper.subject]}
                </p>
              </>
            ) : (
              <>
                <p className="exam-ministry">SỞ GIÁO DỤC VÀ ĐÀO TẠO</p>
                <p className="exam-school">{sourcedSchoolLine(paper.tag)}</p>
                <h2>
                  {paper.year
                    ? `ĐỀ THI TỐT NGHIỆP THPT NĂM ${paper.year}`
                    : "ĐỀ THI TỐT NGHIỆP THPT"}
                </h2>
                <p className="exam-subject">
                  Môn: {EXAM_NAME[paper.subject]} · Mã đề {code} · Thời gian làm bài: {DURATION[paper.subject]}
                </p>
              </>
            )
          ) : (
            <>
              <p className="exam-ministry">
                BỘ GIÁO DỤC VÀ ĐÀO TẠO · KỲ THI THPT QUỐC GIA
              </p>
              <h2>
                {paper.year ? `ĐỀ THI NĂM ${paper.year}` : "ĐỀ TỔNG HỢP THEO CẤU TRÚC THPT QUỐC GIA"}
              </h2>
              <p className="exam-subject">Bài thi: {EXAM_NAME[paper.subject]} · Mã đề {code}</p>
            </>
          )}
        </div>
        <div className="exam-paper-meta">
          <span className="badge">
            {paper.threePart ? `${total} câu (${counts.join(" + ")})` : `${total} câu trắc nghiệm`}
          </span>
          <span className="badge">{DURATION[paper.subject]}</span>
          {paper.recent && <span className="badge ok">Năm gần đây</span>}
          {paper.tag && (
            <Link href={`/exams/${encodeURIComponent(paper.tag)}`} className="btn btn-primary btn-sm">
              Làm đề trực tuyến
            </Link>
          )}
        </div>
      </header>

      {paper.threePart ? (
        <div className="exam-notice">
          <strong>{official ? "Đề chính thức trích từ PDF gốc." : "Đề theo Format mới."}</strong> Ba phần: trắc
          nghiệm nhiều lựa chọn A–D, Đúng/Sai theo chùm ý và trả lời ngắn; mỗi phần đánh số câu lại từ 1. Bấm “Làm đề
          trực tuyến” để làm bài có giờ, chọn đáp án từng phần, nộp bài và đối chiếu đáp án.{" "}
          {official && "Đáp án/lời giải do AI Gemini Pro thực hiện (bản nhập, cần kiểm chứng). "}
          <span className="muted">{source}</span>
        </div>
      ) : (
        <div className="exam-notice">
          <strong>Đề tổng hợp/mô phỏng.</strong> Hệ thống dựng theo cấu trúc trình bày và cách ra câu trắc nghiệm của đề THPT quốc gia;
          không trích nguyên văn đề chính thức khi chưa có file đề của bạn. Mọi đáp án đều do CAS/Python kiểm chứng.
        </div>
      )}

      {!paper.threePart && (
        <div className="exam-instructions">
          <strong>HƯỚNG DẪN LÀM BÀI</strong>
          <ol>
            <li>Đọc kỹ từng câu hỏi và các phương án A, B, C, D; chọn một phương án đúng nhất.</li>
            <li>Mỗi câu hỏi chỉ có một đáp án được ghi trong đáp án kiểm chứng của hệ thống.</li>
            <li>Bấm vào số câu để mở trang giải chi tiết: CAS/Python chạy lại và đối chiếu với đáp án đã lưu.</li>
          </ol>
        </div>
      )}

      {paper.threePart ? (
        [0, 1, 2].map((index) => {
          const part = index + 1;
          const items = paper.problems.filter((item) => item.part === part);
          if (items.length === 0) return null;
          return (
            <div className="exam-part" key={part}>
              <h3 className="exam-part-title">PHẦN {PART_ROMAN[index]} · {partRange(counts, part)}</h3>
              <p className="exam-part-desc">
                <strong>{partDescription(part as 1 | 2 | 3, counts)}</strong>
              </p>
              <div className={`exam-questions exam-questions--part${part}`}>
                {items.map((item, itemIndex) => renderQuestion(item, itemIndex + 1))}
              </div>
            </div>
          );
        })
      ) : (
        <div className="exam-questions">
          {paper.problems.map((item) => renderQuestion(item, numbers.get(item.id) ?? 1))}
        </div>
      )}

      <details className="answer-key">
        <summary>Đáp án đề {code} ({total} câu)</summary>
        {paper.threePart ? (
          [0, 1, 2].map((index) => {
            const part = index + 1;
            const items = paper.problems.filter((item) => item.part === part);
            if (items.length === 0) return null;
            return renderAnswerTable(part, items);
          })
        ) : (
          <div className="answer-grid">
            {paper.problems.map((item) => (
              <span key={item.id}>
                <strong>{numbers.get(item.id)}</strong> {answerLetter(item)}
              </span>
            ))}
          </div>
        )}
        <p className="form-note">
          {paper.threePart
            ? "Phần I ghi phương án A–D; Phần II ghi mã DDSS (Đ = Đúng, S = Sai cho các ý a–d); Phần III ghi đáp án điền ngắn."
            : "Đáp án in đậm là phương án trắc nghiệm; nếu đề tự luận không có A–D, hệ thống hiện chính đáp án CAS."}
        </p>
      </details>

      {paper.threePart && (
        <>
          <p className="exam-end">—HẾT—</p>
          <p className="exam-footer-note">
            Thí sinh không được sử dụng tài liệu. Cán bộ coi thi không giải thích gì thêm.
          </p>
        </>
      )}
    </article>
  );
}

export default async function ProblemsPage({ searchParams }: { searchParams: Promise<{ subject?: string; difficulty?: string; year?: string; q?: string }> }) {
  const params = await searchParams;
  const subject = params.subject as Subject | undefined;
  const year = params.year && /^\d{4}$/.test(params.year) ? Number(params.year) : undefined;
  const allProblems = await listProblems();
  const years = Array.from(new Set(allProblems.map((item) => item.year).filter((value): value is number => value !== null))).sort((a, b) => b - a);
  const problems = await listProblems({ subject, year, difficulty: params.difficulty || undefined, q: params.q || undefined });
  const papers = groupPapers(problems);

  return (
    <>
      <div className="section-head">
        <div>
          <h1>Ngân hàng đề theo năm thi</h1>
          <p className="muted">
            Trình bày đúng Format đề thi: dòng sở, tên kỳ thi, mã đề, câu dẫn từng phần, đáp án theo bảng và dấu —HẾT—.
            Đề 3 phần làm được trực tuyến: chọn đáp án, nộp bài, chấm điểm và đối chiếu lời giải.
          </p>
        </div>
        <div className="hero-actions">
          <Link href="/solve" className="btn">Giải từ file đề</Link>
          <Link href="/solve" className="btn btn-primary">Giải đề tự do</Link>
        </div>
      </div>

      <form className="toolbar" method="get">
        <input className="input" name="q" defaultValue={params.q || ""} placeholder="Tìm trong đề bài, chủ đề, mã đề..." />
        <select className="select" name="subject" defaultValue={params.subject || ""}>
          <option value="">Tất cả môn</option>
          {SUBJECTS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <select className="select" name="year" defaultValue={params.year || ""}>
          <option value="">Mọi năm</option>
          {years.map((value) => <option key={value} value={value}>Năm {value}</option>)}
        </select>
        <select className="select" name="difficulty" defaultValue={params.difficulty || ""}>
          <option value="">Mọi độ khó</option>
          <option value="co-ban">Cơ bản</option>
          <option value="nang-cao">Nâng cao</option>
          <option value="olympiad">Thử thách</option>
        </select>
        <button className="btn" type="submit">Lọc</button>
        <Link href="/problems" className="btn btn-sm">Xóa lọc</Link>
      </form>

      <p className="muted" style={{ marginBottom: 16 }}>{problems.length} câu trong {papers.length} đề phù hợp</p>
      {papers.length === 0 ? <p className="empty">Không có đề nào khớp bộ lọc.</p> : (
        <div className="exam-list">
          {papers.map((paper) => <ExamPaperCard paper={paper} key={paper.key} />)}
        </div>
      )}
    </>
  );
}
