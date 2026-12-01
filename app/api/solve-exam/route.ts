import { NextResponse } from "next/server";
import { aiExplain } from "@/lib/llm";
import { solveExam } from "@/lib/solver-client";
import type { ExamSolveItem } from "@/lib/types";

export const maxDuration = 180;

/**
 * Nhận đề + nhiều nguồn đối chiếu, gọi solver Python. AI (nếu bật) chỉ tạo
 * bản nhập và luôn được tiền tố "Bản nhập AI" trước khi trả về giao diện.
 */
export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Dữ liệu upload không hợp lệ." }, { status: 400 });
  }

  const rawFile = form.get("exam");
  const examFile = rawFile instanceof File && rawFile.size > 0 ? rawFile : undefined;
  const rawText = form.get("text");
  const examText = typeof rawText === "string" ? rawText : "";
  if (!examFile && !examText.trim()) {
    return NextResponse.json({ error: "Hãy tải file đề lên hoặc dán nội dung đề." }, { status: 400 });
  }

  const sources = form.getAll("sources").filter(
    (item): item is File => typeof item !== "string" && item.size > 0,
  );
  const explain = form.get("explain") === "true";
  const web = form.get("web") === "true";

  const result = await solveExam({ file: examFile, text: examText, sources, web });
  if (!result.ok || !result.payload) {
    return NextResponse.json({ error: result.error || "Giải đề thất bại." }, { status: 502 });
  }

  const payload = result.payload;
  if (explain && payload.items.length > 0) {
    // Chỉ nhờ LLM ở những câu chưa đạt "rất cao" và giới hạn số lượt gọi.
    const targets = payload.items.filter((item) => item.reliability !== "very_high").slice(0, 6);
    const targetIndices = new Set(targets.map((item) => item.index));
    payload.items = await Promise.all(payload.items.map(async (item: ExamSolveItem) => {
      if (!targetIndices.has(item.index)) return item;
      const draft = await aiExplain({
        subject: item.subject === "ly" ? "Lý" : item.subject === "tin" ? "Tin học" : "Toán",
        statement: item.statement,
        officialAnswer: item.answer || undefined,
        computedAnswer: item.machine_answer || undefined,
        solution: [...item.machine_steps, ...item.guidance].join("\n"),
      });
      if (!draft.ok || !draft.text) return item;
      return { ...item, explanation: `Bản nhập AI (chưa kiểm chứng)\n${draft.text}` };
    }));
    payload.warnings.push("Lời giải AI (nếu có) là bản nhập, không thay thế đối chiếu máy và nguồn.");
  }

  return NextResponse.json({ payload });
}
