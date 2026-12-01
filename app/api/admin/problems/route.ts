import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/api-auth";
import { createProblem, deleteProblem } from "@/lib/db";
import type { Problem, Subject } from "@/lib/types";

const VALID_SUBJECTS: Subject[] = ["toan", "ly", "tin"];
const VALID_DIFFICULTIES: Problem["difficulty"][] = ["co-ban", "nang-cao", "olympiad"];

export async function POST(request: Request) {
  const auth = await requireApiAdmin();
  if (auth instanceof NextResponse) return auth;

  const body = await request.json();
  const code = String(body.code || "").trim();
  const statement = String(body.statement || "").trim();
  const kind = String(body.kind || "").trim();
  const subject = String(body.subject || "") as Subject;
  const difficulty = String(body.difficulty || "co-ban") as Problem["difficulty"];
  const data = body.data && typeof body.data === "object" ? body.data : null;

  if (!code || !statement || !kind || !data || !VALID_SUBJECTS.includes(subject) || !VALID_DIFFICULTIES.includes(difficulty)) {
    return NextResponse.json({ error: "Thiếu hoặc sai: code, statement, kind, data, subject, difficulty." }, { status: 400 });
  }

  try {
    const problem = await createProblem({
      code,
      subject,
      topic: String(body.topic || "Tổng hợp"),
      difficulty,
      statement,
      choices: Array.isArray(body.choices) ? body.choices.map(String) : null,
      official_answer: String(body.official_answer || ""),
      solution: String(body.solution || ""),
      source: String(body.source || "Quản trị viên"),
      source_url: String(body.source_url || ""),
      verified: Boolean(body.verified),
      year: body.year ? Number(body.year) : null,
      kind,
      data: data as Record<string, unknown>,
    });
    return NextResponse.json({ problem });
  } catch {
    return NextResponse.json({ error: "Mã đề (code) đã tồn tại." }, { status: 409 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireApiAdmin();
  if (auth instanceof NextResponse) return auth;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Thiếu id." }, { status: 400 });
  await deleteProblem(id);
  return NextResponse.json({ ok: true });
}
