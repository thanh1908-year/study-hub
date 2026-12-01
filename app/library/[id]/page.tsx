import Link from "next/link";
import { notFound } from "next/navigation";
import RichContent from "@/components/RichContent";
import { getDocumentById } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function DocumentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const document = await getDocumentById(id);
  if (!document) notFound();

  return (
    <>
      <div className="breadcrumb"><Link href="/library">Thư viện</Link><span>/</span><span>{document.title}</span></div>
      <div className="panel">
        <div className="badge-row"><span className="badge">{document.topic}</span><span className="badge">{document.kind}</span></div>
        <h1 style={{ fontSize: "1.9rem" }}>{document.title}</h1>
        <p className="muted">Nguồn: {document.source} · Cập nhật {new Date(document.created_at).toLocaleDateString("vi-VN")}</p>
        <RichContent html={document.content} allowScripts={document.allow_scripts} title={document.title} />
      </div>
    </>
  );
}
