import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/api-auth";
import { createDocument, deleteDocument } from "@/lib/db";

export async function POST(request: Request) {
  const auth = await requireApiAdmin();
  if (auth instanceof NextResponse) return auth;

  const body = await request.json();
  const title = String(body.title || "").trim();
  const content = String(body.content || "").trim();
  if (!title || !content) {
    return NextResponse.json({ error: "Cần nhập tiêu đề và nội dung." }, { status: 400 });
  }
  const document = await createDocument({
    title,
    subject: String(body.subject || "khac") as "toan" | "ly" | "tin" | "khac",
    topic: String(body.topic || "Tổng hợp"),
    kind: String(body.kind || "tailieu") as "ly-thuyet" | "de" | "bai-lam" | "tailieu",
    source: String(body.source || "Quản trị viên"),
    content,
    allow_html: Boolean(body.allow_html),
    allow_scripts: Boolean(body.allow_scripts),
    created_by: auth.user.id,
  });
  return NextResponse.json({ document });
}

export async function DELETE(request: Request) {
  const auth = await requireApiAdmin();
  if (auth instanceof NextResponse) return auth;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Thiếu id." }, { status: 400 });
  await deleteDocument(id);
  return NextResponse.json({ ok: true });
}
