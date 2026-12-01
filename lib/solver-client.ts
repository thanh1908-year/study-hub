import type { ExamSolvePayload, SolveResult } from "./types";

export interface SolverResponse {
  ok: boolean;
  result?: SolveResult;
  error?: string;
}

export async function callSolver(kind: string, data: Record<string, unknown>): Promise<SolverResponse> {
  const base = process.env.SOLVER_URL || "http://127.0.0.1:8000";
  try {
    const response = await fetch(`${base.replace(/\/$/, "")}/solve`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind, data }),
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
    const payload = await response.json();
    if (!response.ok) {
      return { ok: false, error: typeof payload.detail === "string" ? payload.detail : "Dịch vụ giải toán báo lỗi." };
    }
    return { ok: true, result: payload as SolveResult };
  } catch (error) {
    return {
      ok: false,
      error: `Không kết nối được dịch vụ giải toán (${base}). Hãy chạy: python solver/main.py. Chi tiết: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

export async function solverHealth(): Promise<{ ok: boolean; solvers: string[]; error?: string }> {
  const base = process.env.SOLVER_URL || "http://127.0.0.1:8000";
  try {
    const response = await fetch(`${base.replace(/\/$/, "")}/health`, { cache: "no-store", signal: AbortSignal.timeout(4000) });
    const payload = await response.json();
    return { ok: Boolean(payload.ok), solvers: Array.isArray(payload.solvers) ? payload.solvers : [] };
  } catch (error) {
    return { ok: false, solvers: [], error: error instanceof Error ? error.message : String(error) };
  }
}

/**
 * Luồng giải đề mới: một file đề (hoặc text) + nhiều file nguồn đối chiếu.
 * Không dùng các endpoint /analyze cũ nữa.
 */
export async function solveExam(input: {
  file?: File;
  text?: string;
  sources: File[];
  web?: boolean;
}): Promise<{ ok: boolean; payload?: ExamSolvePayload; error?: string }> {
  const base = process.env.SOLVER_URL || "http://127.0.0.1:8000";
  const form = new FormData();
  if (input.file) form.append("exam", input.file);
  if (input.text?.trim()) form.append("text", input.text.trim());
  for (const source of input.sources) form.append("sources", source);
  form.append("web", String(Boolean(input.web)));

  try {
    const response = await fetch(`${base.replace(/\/$/, "")}/solve-exam`, {
      method: "POST",
      body: form,
      cache: "no-store",
      signal: AbortSignal.timeout(180_000),
    });
    const payload = await response.json();
    if (!response.ok) {
      return { ok: false, error: typeof payload.detail === "string" ? payload.detail : "Giải đề thất bại." };
    }
    return { ok: true, payload: payload as ExamSolvePayload };
  } catch (error) {
    return {
      ok: false,
      error: `Không kết nối được dịch vụ giải đề (${base}). Hãy chạy: python solver/main.py. Chi tiết: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

export async function extractDocument(file: File): Promise<{ ok: boolean; text?: string; filename?: string; error?: string }> {
  const base = process.env.SOLVER_URL || "http://127.0.0.1:8000";
  const form = new FormData();
  form.append("file", file);
  try {
    const response = await fetch(`${base.replace(/\/$/, "")}/extract`, { method: "POST", body: form, signal: AbortSignal.timeout(60_000) });
    const payload = await response.json();
    if (!response.ok) {
      return { ok: false, error: typeof payload.detail === "string" ? payload.detail : "Trích xuất thất bại." };
    }
    return { ok: true, text: String(payload.text || ""), filename: String(payload.filename || file.name) };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}
