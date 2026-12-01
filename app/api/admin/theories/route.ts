import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/api-auth";
import { createTheory, deleteTheory } from "@/lib/db";
import type { Subject } from "@/lib/types";

const VALID_SUBJECTS: Subject[] = ["toan", "ly", "tin"];

export async function POST(request: Request) {
  const auth = await requireApiAdmin();
  if (auth instanceof NextResponse) return auth;

  const body = await request.json();
  const slug = String(body.slug || "").trim();
  const title = String(body.title || "").trim();
  const bodyText = String(body.body || "").trim();
  const subject = String(body.subject || "") as Subject;
  if (!slug || !title || !bodyText || !VALID_SUBJECTS.includes(subject)) {
    return NextResponse.json({ error: "Cần slug, tiêu đề, nội dung và môn hợp lệ (toan/ly/tin)." }, { status: 400 });
  }
  try {
    const theory = await createTheory({
      slug,
      title,
      subject,
      topic: String(body.topic || "Tổng hợp"),
      summary: String(body.summary || ""),
      body: bodyText,
      source: String(body.source || "Quản trị viên"),
      source_url: String(body.source_url || ""),
      order_index: Number(body.order_index || 99),
    });
    return NextResponse.json({ theory });
  } catch {
    return NextResponse.json({ error: "Slug đã tồn tại." }, { status: 409 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireApiAdmin();
  if (auth instanceof NextResponse) return auth;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Thiếu id." }, { status: 400 });
  await deleteTheory(id);
  return NextResponse.json({ ok: true });
}
