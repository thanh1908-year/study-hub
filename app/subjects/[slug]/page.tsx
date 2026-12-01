import Link from "next/link";
import { notFound } from "next/navigation";
import { listProblems, listTheories } from "@/lib/db";
import { SUBJECTS, type Subject } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function SubjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const subject = SUBJECTS.find((item) => item.id === slug);
  if (!subject) notFound();

  const theories = await listTheories(subject.id);
  const problems = await listProblems({ subject: subject.id });

  return (
    <>
      <div className="breadcrumb"><Link href="/">Trang chủ</Link><span>/</span><span>{subject.name}</span></div>
      <div className="section-head">
        <div>
          <span className={`badge ${subject.id}`}>{subject.name} lớp 12</span>
          <h1 style={{ marginTop: 12 }}>{subject.description}</h1>
          <p className="muted">{theories.length} bài lý thuyết · {problems.length} đề ôn thi THPT quốc gia</p>
        </div>
        <Link href={`/solve`} className="btn btn-primary">Giải đề {subject.name}</Link>
      </div>

      <section className="section">
        <h2>Lý thuyết</h2>
        <div className="grid grid-3">
          {theories.map((item) => (
            <Link href={`/theory/${item.slug}`} key={item.id} className="card card-link">
              <h3>{item.title}</h3>
              <p>{item.summary}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>Đề ôn tập</h2>
        <div className="list">
          {problems.map((problem) => (
            <Link key={problem.id} href={`/problems/${problem.id}`} className="list-item">
              <span>
                <span className={`badge ${problem.subject}`} style={{ marginRight: 8 }}>{problem.code}</span>
                {problem.statement.split("\n")[0]}
              </span>
              <span className="muted">{problem.topic} →</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
