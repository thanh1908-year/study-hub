import { compareAnswers } from "./verify";
import type { Problem, Subject } from "./types";

/** Tên dùng trong header đề thi và mã đề. */
export const SUBJECT_NAME: Record<Subject, string> = { toan: "Toán", ly: "Lý", tin: "Tin học" };
export const EXAM_NAME: Record<Subject, string> = { toan: "TOÁN", ly: "VẬT LÍ", tin: "TIN HỌC" };

/** Đề chính thức THPT 2026 lần 2, mã đề 0110, nhập từ PDF của TOANMATH.com. */
export const OFFICIAL_EXAM_TAG = "toan-2026-lan2-0110";

export function isOfficialExamTag(tag: string | null | undefined): boolean {
  return tag === OFFICIAL_EXAM_TAG;
}

/** Mã đề hiển thị: 4 chữ số nếu có, kể cả khi tag dạng "toan-2026-lan2-0110". */
export function paperCode(tag: string | null | undefined, subject: Subject, year: number | null): string {
  if (tag && /^\d{4}$/.test(tag)) return tag;
  const match = tag?.match(/-(\d{4})$/);
  if (match) return match[1];
  return `${SUBJECT_NAME[subject].toUpperCase()}${year ?? ""}`;
}

/**
 * Dòng nhãn nguồn hiển thị dưới "SỞ GIÁO DỤC VÀ ĐÀO TẠO" ở header đề thi:
 * tag sưu tầm/official ghi rõ nguồn gốc, còn đề tự so thì là dòng Format mặc định.
 */
export function sourcedSchoolLine(tag: string | null | undefined): string {
  if (tag === "0101") return "SƯU TẦM: BAN CHUYÊN MÔN LOIGIAIHAY.COM";
  if (tag === "0214") return "ĐỀ CHÍNH THỨC · TRÍCH TỪ PHYSICSTEAM.VN";
  return "ĐỀ LUYỆN TẬP MÔ PHỎNG THEO FORMAT CHÍNH THỨC";
}

/** Thời lượng làm bài theo Format mới: Toán 90', Vật lí 50', Tin học 60'. */
export const DURATION_MINUTES: Record<Subject, number> = { toan: 90, ly: 50, tin: 60 };
export const DURATION: Record<Subject, string> = {
  toan: `${DURATION_MINUTES.toan} phút`,
  ly: `${DURATION_MINUTES.ly} phút`,
  tin: `${DURATION_MINUTES.tin} phút`,
};

/** Thang điểm 3 phần (Phần I 3đ, Phần II 2đ, Phần III 2đ) như Format mới. */
export const PART_POINTS = [3, 2, 2] as const;

export const PART_ROMAN = ["I", "II", "III"];

export type Verdict = "Đúng" | "Sai";

/**
 * Chuẩn hóa đáp án khi so khớp (giống verify_3part.mjs):
 * bỏ tiền tố A–D, bỏ khoảng trắng và dấu câu ở cuối, hạ chữ,
 * quy dấu trừ "−" về "-" và "đ" về "d" như solver vẫn xuất.
 */
export function normalizeAnswer(value: string): string {
  return value
    .trim()
    .replace(/^[A-Da-d][.):]\s*/, "")
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[.)]+$/g, "")
    .replace(/−/g, "-")
    .replace(/đ/g, "d");
}

/** So khớp một phương án với đáp án chính thức (cho phép "số + đơn vị" như "2 Hz"). */
export function choiceMatches(value: string, official: string): boolean {
  const chosen = normalizeAnswer(value);
  const target = normalizeAnswer(official);
  if (chosen === target) return true;
  return chosen.length > target.length && chosen.startsWith(target) && !/\d/.test(chosen.slice(target.length));
}

/** Tìm chữ A–D của phương án đúng; không khớp thì trả về chính đáp án để hiển thị. */
export function answerLetter(problem: Pick<Problem, "choices" | "official_answer">): string {
  const values = (problem.choices || []).map((choice) => normalizeAnswer(choice));
  const target = normalizeAnswer(problem.official_answer);
  const exact = values.findIndex((value) => value === target);
  if (exact >= 0) return "ABCD"[exact];
  const withUnit = values
    .map((value, index) => ({ value, index }))
    .filter(({ value }) => value.length > target.length && value.startsWith(target) && !/\d/.test(value.slice(target.length)));
  if (withUnit.length === 1) return "ABCD"[withUnit[0].index];
  return problem.official_answer;
}

/** "a. Đúng, b. Đúng, c. Sai, d. Sai" → ["Đúng", "Đúng", "Sai", "Sai"] */
export function parseDsOfficial(official: string): Verdict[] | null {
  const match = /^a\. (Đúng|Sai), b\. (Đúng|Sai), c\. (Đúng|Sai), d\. (Đúng|Sai)$/.exec(official);
  return match ? [match[1] as Verdict, match[2] as Verdict, match[3] as Verdict, match[4] as Verdict] : null;
}

/** Bảng đáp án Phần II: "a. Đúng, b. Sai, ..." → "DDSS" (Đ=Đúng, S=Sai). */
export function dsCode(official: string): string {
  const parsed = parseDsOfficial(official);
  return parsed ? parsed.map((value) => (value === "Đúng" ? "D" : "S")).join("") : official;
}

/** Số câu từng phần của một đề (thứ tự part 1, 2, 3). */
export function partCounts(problems: Array<{ part?: 1 | 2 | 3 | null }>): number[] {
  return [1, 2, 3].map((part) => problems.filter((item) => item.part === part).length);
}

/** Dải câu hiển thị theo cách đánh số lại từ 1 ở mỗi phần (như Format chính thức). */
export function partRange(counts: number[], part: number): string {
  return counts[part - 1] > 0 ? `Câu 1–${counts[part - 1]}` : "";
}

/** Câu dẫn cho từng phần, khớp Format chính thức. */
export function partDescription(part: 1 | 2 | 3, counts: number[]): string {
  const n = counts[part - 1];
  if (part === 1) {
    return `Phần I: Câu trắc nghiệm nhiều lựa chọn. Thí sinh trả lời từ câu 1 đến câu ${n}. Mỗi câu hỏi thí sinh chỉ chọn một phương án.`;
  }
  if (part === 2) {
    return `Phần II: Câu trắc nghiệm đúng sai. Thí sinh trả lời từ câu 1 đến câu ${n}. Trong mỗi ý a), b), c), d) của mỗi câu, thí sinh chọn đúng hoặc sai.`;
  }
  return `Phần III: Câu trắc nghiệm trả lời ngắn. Thi sinh trả lời từ câu 1 đến câu ${n}.`;
}

/** Chấm một câu Phần I: chọn đúng phương án chứa đáp án chính thức. */
export function gradePart1(problem: Pick<Problem, "choices" | "official_answer">, chosenIndex: number | null): boolean {
  if (chosenIndex === null) return false;
  const choice = (problem.choices || [])[chosenIndex];
  return choice !== undefined && choiceMatches(choice, problem.official_answer);
}

/** Chấm một câu Phần II: đúng cả 4 ý mới tính đúng; trả về số ý đúng. */
export function gradePart2(
  problem: Pick<Problem, "official_answer">,
  picked: Array<Verdict | null>,
): { correct: boolean; right: number } {
  const official = parseDsOfficial(problem.official_answer);
  if (!official) return { correct: false, right: 0 };
  const right = official.filter((value, index) => picked[index] === value).length;
  return { correct: right === 4, right };
}

/** Chấm một câu Phần III: so khớp bằng compareAnswers (cùng chuẩn với verify). */
export function gradePart3(problem: Pick<Problem, "official_answer">, input: string): boolean {
  return compareAnswers(input, problem.official_answer) === "matched";
}

/** Tổng điểm thang 7 (3 + 2 + 2) từ số câu đúng từng phần. */
export function totalScore(rightPerPart: number[], counts: number[]): number {
  let score = 0;
  for (let i = 0; i < 3; i++) {
    if (counts[i] > 0) score += (rightPerPart[i] / counts[i]) * PART_POINTS[i];
  }
  return Math.round(score * 100) / 100;
}
