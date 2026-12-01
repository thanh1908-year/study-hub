import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/api-auth";
import { createDocument } from "@/lib/db";
import { extractDocument } from "@/lib/solver-client";

export async function POST(request: Request) {
  const auth = await requireApiAdmin();
  if (auth instanceof NextResponse) return auth;

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Vui lòng chọn tệp PDF, DOCX, TXT, MD hoặc JSON." }, { status: 400 });
  }

  const extracted = await extractDocument(file);
  if (!extracted.ok || !extracted.text) {
    return NextResponse.json({ error: extracted.error || "Không trích xuất được nội dung." }, { status: 422 });
  }

  const fallbackTitle = file.name.replace(/\.[^.]+$/, "");
  const document = await createDocument({
    title: String(form.get("title") || fallbackTitle),
    subject: (String(form.get("subject") || "khac") as "toan" | "ly" | "tin" | "khac"),
    topic: String(form.get("topic") || "Tài liệu nhập"),
    kind: "tailieu",
    source: String(form.get("source") || `Import từ tệp ${file.name}`),
    content: extracted.text,
    allow_html: false,
    allow_scripts: false,
    created_by: auth.user.id,
  });
  return NextResponse.json({ document, characters: extracted.text.length });
}
