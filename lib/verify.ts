import type { SolveResult } from "./types";

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/−/g, "-")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/đ/g, "d")
    .replace(/∈/g, "in")
    .replace(/√/g, "sqrt")
    // Người dùng gõ "7,35" (dấu phẩy) vẫn khớp với đáp án "7.35" (dấu chấm).
    .replace(/,/g, ".")
    // Đáp án phần trăm: "83%" khớp với người dùng gõ "83" và ngược lại.
    .replace(/%/g, "");
}

function parseNumeric(value: string): number | null {
  const cleaned = normalize(value).replace(/^x=/, "");
  if (!/^[-+]?[0-9]*\.?[0-9]+$/.test(cleaned)) return null;
  const number = Number(cleaned);
  return Number.isFinite(number) ? number : null;
}

export type Verification = "matched" | "mismatch" | "unverified" | "no_official_answer";

export function compareAnswers(computed: string, official?: string | null): Verification {
  if (!official) return "no_official_answer";
  const left = normalize(computed);
  const right = normalize(official);
  if (left === right) return "matched";

  const a = parseNumeric(computed);
  const b = parseNumeric(official);
  if (a !== null && b !== null && Math.abs(a - b) < 1e-6) return "matched";

  return "mismatch";
}

export function withVerification(
  result: Omit<SolveResult, "verification" | "confidence">,
  official?: string | null,
): SolveResult {
  const verification = compareAnswers(result.answer, official);
  const confidence: SolveResult["confidence"] =
    verification === "matched" ? "high" : verification === "mismatch" ? "low" : "medium";
  return { ...result, verification, confidence, official_answer: official || undefined };
}
