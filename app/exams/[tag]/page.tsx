import Link from "next/link";
import { notFound } from "next/navigation";
import ExamRunner from "@/components/ExamRunner";
import { listProblemsByExamTag } from "@/lib/db";
import { EXAM_NAME, SUBJECT_NAME, isOfficialExamTag, paperCode, partCounts } from "@/lib/exam";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ tag: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { tag } = await params;
  return { title: `Làm đề trực tuyến · ${tag} · StudyHub` };
}

export default async function ExamRunnerPage({ params }: Props) {
  const { tag } = await params;
  let decoded = tag;
  try {
    decoded = decodeURIComponent(tag);
  } catch {
    /* giữ nguyên tag nếu không mã hóa */
  }
  const problems = await listProblemsByExamTag(decoded);
  if (problems.length === 0) notFound();

  const subject = problems[0].subject;
  const year = problems[0].year;
  const code = paperCode(decoded, subject, year);
  const counts = partCounts(problems);
  const source = problems[0].source;
  const sourceUrl = problems[0].source_url;
  const official = isOfficialExamTag(decoded);

  return (
    <>
      <div className="breadcrumb">
        <Link href="/problems">Ngân hàng đề</Link><span>/</span>
        <Link href={`/problems?subject=${subject}`}>{SUBJECT_NAME[subject]}</Link><span>/</span>
        <span>Mã đề {code}</span>
      </div>
      <p className="muted" style={{ marginBottom: 12 }}>
        Làm bài trực tuyến: {EXAM_NAME[subject]} · mã đề {code} · {problems.length} câu ({counts.join(" + ")}).
        Chọn A–D, Đúng/Sai hoặc nhập đáp số; hệ thống chấm điểm sau khi nộp bài.
      </p>
      {official && (
        <p className="muted" style={{ marginBottom: 12 }}>
          Đề chính thức trích từ PDF gốc. Đáp án và lời giải lấy từ phần hướng dẫn giải do AI Gemini Pro thực
          hiện (bản nhập, cần kiểm chứng).{" "}
          {sourceUrl && (
            <a href={sourceUrl} target="_blank" rel="noreferrer" className="success">
              Xem nguồn
            </a>
          )}
        </p>
      )}
      <ExamRunner
        tag={decoded}
        year={year}
        subject={subject}
        code={code}
        source={source}
        sourceUrl={sourceUrl}
        problems={problems}
      />
    </>
  );
}
