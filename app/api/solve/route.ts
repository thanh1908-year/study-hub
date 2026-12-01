import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { createAttempt, getProblemById } from "@/lib/db";
import { aiExplain } from "@/lib/llm";
import { callSolver } from "@/lib/solver-client";
import { withVerification } from "@/lib/verify";
import type { SolveResult } from "@/lib/types";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const problemId = typeof body.problemId === "string" ? body.problemId : undefined;
  const problem = problemId ? await getProblemById(problemId) : null;
  const kind = String(body.kind ?? problem?.kind ?? "");
  const data = (body.data && typeof body.data === "object" ? body.data : problem?.data) as Record<string, unknown> | undefined;

  if (!kind || !data) {
    return NextResponse.json({ error: "Thiếu dạng bài (kind) hoặc dữ liệu (data)." }, { status: 400 });
  }

  const response = await callSolver(kind, data);
  if (!response.ok || !response.result) {
    return NextResponse.json({ error: response.error || "Giải thất bại." }, { status: 502 });
  }

  const result: SolveResult = withVerification(response.result, problem?.official_answer);
  result.steps = Array.isArray(response.result.steps) ? response.result.steps : [];

  if (body.explain === true) {
    const explanation = await aiExplain({
      subject: problem?.subject || String(body.subject || "Toán"),
      statement: problem?.statement || String(body.statement || JSON.stringify(data)),
      officialAnswer: problem?.official_answer,
      computedAnswer: result.answer,
      solution: problem?.solution,
    });
    if (explanation.ok) result.explanation = explanation.text;
    else result.error = `${result.error || ""} ${explanation.error || ""}`.trim();
  }

  const user = await currentUser();
  if (user && problem) await createAttempt(user.id, problem.id, result.answer, result);

  return NextResponse.json({ result });
}
