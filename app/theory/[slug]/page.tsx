import Link from "next/link";
import { notFound } from "next/navigation";
import RichContent from "@/components/RichContent";
import { getTheoryBySlug, listProblems } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function TheoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const theory = await getTheoryBySlug(slug);
  if (!theory) notFound();

  const related = (await listProblems({ subject: theory.subject }))
    .filter((item) => item.topic === theory.topic)
    .slice(0, 6);

  return (
    <>
      <div className="breadcrumb">
        <Link href="/library">Thư viện</Link><span>/</span>
        <Link href={`/subjects/${theory.subject}`}>{theory.subject === "tin" ? "Tin học" : theory.subject === "ly" ? "Lý" : "Toán"}</Link>
        <span>/</span><span>{theory.title}</span>
      </div>
      <div className="panel">
        <div className="badge-row"><span className={`badge ${theory.subject}`}>{theory.topic}</span></div>
        <h1 style={{ fontSize: "1.9rem" }}>{theory.title}</h1>
        <p className="muted">{theory.summary}</p>
        <RichContent html={theory.body} />
        <p className="form-note" style={{ marginTop: 22 }}>
          Nguồn: {theory.source}
          {theory.source_url && <> · <a href={theory.source_url} target="_blank" rel="noreferrer" className="success">Xem SGK gốc</a></>}
        </p>
      </div>

      {related.length > 0 && (
        <section className="section">
          <h2>Đề liên quan</h2>
          <div className="list">
            {related.map((item) => (
              <Link key={item.id} href={`/problems/${item.id}`} className="list-item">
                <span>{item.statement.split("\n")[0]}</span><span className="muted">→</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
