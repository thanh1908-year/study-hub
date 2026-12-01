import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { aiExplain } from "@/lib/llm";

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Vui lòng đăng nhập để dùng giải thích AI." }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }
  const statement = String(body.statement ?? "").trim();
  if (!statement) return NextResponse.json({ error: "Thiếu đề bài." }, { status: 400 });

  const result = await aiExplain({
    subject: String(body.subject ?? "Toán"),
    statement,
    officialAnswer: body.officialAnswer ? String(body.officialAnswer) : undefined,
    computedAnswer: body.computedAnswer ? String(body.computedAnswer) : undefined,
    solution: body.solution ? String(body.solution) : undefined,
  });
  if (!result.ok) return NextResponse.json({ error: result.error || "Không thể gọi LLM." }, { status: 502 });
  return NextResponse.json({ text: result.text });
}
