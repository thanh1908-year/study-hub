import ExamSolveWorkspace from "@/components/ExamSolveWorkspace";
import { solverHealth } from "@/lib/solver-client";

export const metadata = { title: "Giải đề · đối chiếu nhiều nguồn" };

export default async function SolvePage() {
  const health = await solverHealth();

  return (
    <>
      <div className="section-head">
        <div>
          <h1>Giải đề · đối chiếu nhiều nguồn</h1>
          <p className="muted">
            Tải đề thi lên (PDF, DOCX, ảnh hoặc text), kèm theo đáp án/lời giải từ nhiều nguồn khác nhau.
            Hệ thống tách từng câu, tự giải bằng CAS/Python rồi đối chiếu từng nguồn; chỉ gắn nhãn
            &ldquo;rất cao&rdquo; khi máy và nguồn độc lập cùng thống nhất.
          </p>
        </div>
      </div>
      <ExamSolveWorkspace solverOnline={health.ok} />
    </>
  );
}
