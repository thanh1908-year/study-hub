export type Subject = "toan" | "ly" | "tin";

export type Role = "user" | "admin";

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  created_at: string;
}

export interface Theory {
  id: string;
  slug: string;
  title: string;
  subject: Subject;
  topic: string;
  summary: string;
  body: string;
  source: string;
  source_url: string;
  order_index: number;
  created_at: string;
}

export interface Problem {
  id: string;
  code: string;
  subject: Subject;
  topic: string;
  difficulty: "co-ban" | "nang-cao" | "olympiad";
  statement: string;
  choices: string[] | null;
  official_answer: string;
  solution: string;
  source: string;
  source_url: string;
  verified: boolean;
  year: number | null;
  kind: string;
  data: Record<string, unknown>;
  /**
   * Phần của đề thi tốt nghiệp THPT (cấu trúc từ 2025):
   *  1 = Trắc nghiệm nhiều lựa chọn (chọn 1 trong A–D),
   *  2 = Trắc nghiệm Đúng/Sai (statement là chùm thông tin, choices là 4 ý a–d,
   *      official_answer dạng "a. Đúng, b. Sai, ..."),
   *  3 = Trắc nghiệm trả lời ngắn (choices = null, official_answer là đáp án điền).
   *  undefined/null = câu luyện tập cũ (đề tổng hợp trước cấu trúc mới).
   */
  part?: 1 | 2 | 3 | null;
  /**
   * Mã nhóm đề (một đề = một tag) để ngân hàng gộp câu thành từng đề riêng:
   * ví dụ "toan-2026" (đề mô phỏng), "0101" (đề sưu tầm mã 0101).
   * null = câu luyện tập cũ, gộp theo (năm + môn) như trước.
   */
  exam_tag?: string | null;
  created_at: string;
}

export interface StudyDocument {
  id: string;
  title: string;
  subject: Subject | "khac";
  topic: string;
  kind: "ly-thuyet" | "de" | "bai-lam" | "tailieu";
  source: string;
  content: string;
  allow_html: boolean;
  allow_scripts: boolean;
  created_by: string;
  created_at: string;
}

export interface Attempt {
  id: string;
  user_id: string;
  problem_id: string;
  answer: string;
  result: SolveResult | null;
  created_at: string;
}

export interface SolveResult {
  kind: string;
  answer: string;
  numeric: number | null;
  steps: string[];
  engine: string;
  verification: "matched" | "mismatch" | "unverified" | "no_official_answer";
  confidence: "high" | "medium" | "low";
  official_answer?: string;
  explanation?: string;
  error?: string;
}

export interface AnalysisCheck {
  name: string;
  ok: boolean;
  detail: string;
}

export interface AnalysisItem {
  index: number;
  statement: string;
  subject: Subject | null;
  kind: string | null;
  data: Record<string, unknown> | null;
  choices: string[];
  key: string | null;
  answer: string | null;
  steps: string[];
  guidance: string[];
  checks: AnalysisCheck[];
  reliability: "very_high" | "high" | "medium" | "low" | "unsupported";
  notes: string[];
  explanation?: string;
}

export interface AnalysisPayload {
  filename: string;
  text: string;
  items: AnalysisItem[];
  summary: { total: number; very_high: number; high: number; medium: number; low: number; unsupported: number };
  warnings: string[];
  extraction?: { method: string; pages: number | null };
  error?: string;
}

/** Một phiếu đối chiếu: đáp án từ tệp người dùng tải lên hoặc trang web tự tìm. */
export interface ExamSourceVote {
  name: string;
  answer: string | null;
  solution: string;
  agrees: boolean | null;
  method?: "web" | string;
  engine?: string;
  url?: string;
  excerpt?: string;
}

export type ExamReliability = "very_high" | "high" | "medium" | "low" | "unsupported";
export type ExamVerification = "matched" | "mismatch" | "unverified" | "no_official_answer";

export interface ExamSolveItem {
  index: number;
  statement: string;
  choices: string[];
  subject: "toan" | "ly" | "tin" | null;
  kind: string | null;
  answer: string | null;
  machine_answer: string | null;
  machine_steps: string[];
  guidance: string[];
  checks: AnalysisCheck[];
  sources: ExamSourceVote[];
  verification: ExamVerification;
  reliability: ExamReliability;
  notes: string[];
  /** Bản nhập AI — luôn được gắn nhãn ở giao diện, không thay thế kết quả kiểm chứng. */
  explanation?: string;
}

export interface ExamSolvePayload {
  exam: { filename: string; method: string; pages: number | null; question_count: number };
  sources: { name: string; answer_count: number; method: string; url?: string }[];
  items: ExamSolveItem[];
  summary: {
    total: number; very_high: number; high: number; medium: number; low: number; unsupported: number;
    web_enabled?: boolean; web_pages?: number; web_sources?: number; web_answers?: number;
  };
  warnings: string[];
}

export const SUBJECTS: { id: Subject; name: string; description: string; icon: string }[] = [
  { id: "toan", name: "Toán", description: "Đạo hàm, vectơ không gian, thống kê, tích phân, xác suất có điều kiện theo SGK KNTT", icon: "∑" },
  { id: "ly", name: "Lý", description: "Nhiệt học, khí lý tưởng, từ trường, hạt nhân theo SGK KNTT; giữ dao động, sóng, điện và quang học làm tài liệu ôn tập bổ sung", icon: "⚛" },
  { id: "tin", name: "Tin học", description: "Biểu diễn dữ liệu, Python, thuật toán theo SGK KNTT", icon: "{ }" },
];
