import Link from "next/link";
import { notFound } from "next/navigation";
import AnswerCheck from "@/components/AnswerCheck";
import SolvePanel from "@/components/SolvePanel";
import { getProblemById } from "@/lib/db";
import { renderProblemHtml } from "@/lib/math-render";
import { SOLVER_KINDS } from "@/lib/solver-kinds";

export const dynamic = "force-dynamic";

const PART_NAME: Record<number, string> = { 1: "Phần I · Nhiều lựa chọn", 2: "Phần II · Đúng/Sai", 3: "Phần III · Trả lời ngắn" };

export default async function ProblemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const problem = await getProblemById(id);
  if (!problem) notFound();

  const subjectName = problem.subject === "tin" ? "Tin học" : problem.subject === "ly" ? "Lý" : "Toán";
  // Câu có kind gắn bộ giải (SymPy/Python) thì mở SolvePanel chạy lạisolver;
  // câu hiệu đính thủ công (kind rỗng) rơi vào ô chọn đáp án của AnswerCheck.
  const hasSolver = SOLVER_KINDS.some((item) => item.id === problem.kind);

  return (
    <>
      <div className="breadcrumb">
        <Link href="/problems">Ngân hàng đề</Link><span>/</span>
        <Link href={`/subjects/${problem.subject}`}>{subjectName}</Link><span>/</span><span>{problem.code}</span>
      </div>
      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <div className="panel">
          <div className="badge-row">
            <span className={`badge ${problem.subject}`}>{problem.code}</span>
            {problem.part != null && <span className="badge">{PART_NAME[problem.part]}</span>}
            <span className="badge">{problem.topic}</span>
            <span className="badge">{problem.difficulty}</span>
            {problem.year && <span className="badge">Năm {problem.year}</span>}
            {problem.verified ? (
              <span className="badge ok">Đã kiểm chứng</span>
            ) : (
              <span className="badge warn">Chưa kiểm chứng · bản nhập AI</span>
            )}
          </div>
          <div className="problem-statement rich-problem" dangerouslySetInnerHTML={{ __html: renderProblemHtml(problem.statement) }} />
          {problem.choices && (
            <ol className="problem-choices">
              {problem.choices.map((choice, index) => (
                <li key={index} className="rich-problem" dangerouslySetInnerHTML={{ __html: renderProblemHtml(choice) }} />
              ))}
            </ol>
          )}
          <p className="form-note">Nguồn: {problem.source}</p>
          {problem.source_url && <p><a href={problem.source_url} target="_blank" rel="noreferrer" className="success">Liên kết tham khảo</a></p>}
        </div>
        {hasSolver ? (
          <SolvePanel
            problemId={problem.id}
            kind={problem.kind}
            data={problem.data}
            statement=""
            subject={problem.subject}
            officialAnswer={problem.official_answer}
            solution={problem.solution}
          />
        ) : (
          <AnswerCheck
            part={problem.part ?? 1}
            choices={problem.choices}
            officialAnswer={problem.official_answer}
            solution={problem.solution}
            verified={problem.verified}
          />
        )}
      </div>
    </>
  );
}
