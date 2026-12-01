import Link from "next/link";
import RichContent from "@/components/RichContent";
import { listDocuments, listTheories } from "@/lib/db";
import { SUBJECTS, type Subject } from "@/lib/types";

export const metadata = { title: "Thư viện lý thuyết & tài liệu" };
export const dynamic = "force-dynamic";

export default async function LibraryPage({ searchParams }: { searchParams: Promise<{ q?: string; subject?: string }> }) {
  const params = await searchParams;
  const query = (params.q || "").trim().toLowerCase();
  const subject = params.subject as Subject | undefined;

  const theories = (await listTheories(subject)).filter((item) =>
    !query || `${item.title} ${item.summary} ${item.topic}`.toLowerCase().includes(query));
  const documents = (await listDocuments()).filter((item) =>
    (!subject || item.subject === subject) &&
    (!query || `${item.title} ${item.topic} ${item.source}`.toLowerCase().includes(query)));

  return (
    <>
      <div className="section-head">
        <div>
          <h1>Thư viện lý thuyết & tài liệu</h1>
          <p className="muted">Lý thuyết lớp 12 và tài liệu bạn import. Nội dung HTML được hiển thị nguyên vẹn; JS chỉ chạy trong iframe sandbox.</p>
        </div>
      </div>

      <form className="toolbar" method="get">
        <input className="input" name="q" defaultValue={params.q || ""} placeholder="Tìm kiếm theo tiêu đề, chủ đề..." />
        <select className="select" name="subject" defaultValue={params.subject || ""}>
          <option value="">Tất cả môn</option>
          {SUBJECTS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <button className="btn" type="submit">Lọc</button>
        <Link href="/library" className="btn btn-sm">Xóa lọc</Link>
      </form>

      <section className="section">
        <h2>Lý thuyết ({theories.length})</h2>
        {theories.length === 0 ? <p className="empty">Không tìm thấy bài lý thuyết phù hợp.</p> : (
          <div className="grid grid-3">
            {theories.map((item) => (
              <Link key={item.id} href={`/theory/${item.slug}`} className="card card-link">
                <span className={`badge ${item.subject}`}>{item.subject === "tin" ? "Tin học" : item.subject === "ly" ? "Lý" : "Toán"}</span>
                <h3 style={{ marginTop: 10 }}>{item.title}</h3>
                <p>{item.summary}</p>
                <p className="muted" style={{ marginTop: 12, fontSize: "0.8rem" }}>{item.source}</p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {documents.length > 0 && (
        <section className="section">
          <h2>Tài liệu đã import ({documents.length})</h2>
          <div className="grid grid-2">
            {documents.map((item) => (
              <article className="card" key={item.id}>
                <div className="badge-row">
                  <span className="badge">{item.topic}</span>
                  {item.allow_scripts && <span className="badge warn">Có JS trong sandbox</span>}
                </div>
                <h3>{item.title}</h3>
                <p className="muted" style={{ fontSize: "0.82rem" }}>{item.source}</p>
                <details style={{ marginTop: 10 }}>
                  <summary style={{ cursor: "pointer", color: "var(--accent)" }}>Xem nội dung</summary>
                  <div style={{ marginTop: 12 }}><RichContent html={item.content} allowScripts={item.allow_scripts} title={item.title} /></div>
                </details>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
