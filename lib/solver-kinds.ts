import type { Subject } from "./types";

export type SolverLevel = "co-ban" | "nang-cao" | "olympiad";

export interface SolverKindInfo {
  id: string;
  label: string;
  subject: Subject;
  level: SolverLevel;
}

/** 30 dạng bộ giải, kèm môn học và mức độ để lọc cơ bản → nâng cao. */
export const SOLVER_KINDS: SolverKindInfo[] = [
  { id: "algebra.solve_equation", label: "Giải phương trình (có điều kiện)", subject: "toan", level: "co-ban" },
  { id: "algebra.solve_system", label: "Giải hệ phương trình", subject: "toan", level: "co-ban" },
  { id: "algebra.solve_inequality", label: "Giải bất phương trình", subject: "toan", level: "nang-cao" },
  { id: "calculus.derivative_at", label: "Đạo hàm tại một điểm", subject: "toan", level: "co-ban" },
  { id: "calculus.extremum", label: "Cực trị hàm số", subject: "toan", level: "nang-cao" },
  { id: "calculus.definite_integral", label: "Tích phân xác định", subject: "toan", level: "co-ban" },
  { id: "calculus.limit", label: "Giới hạn", subject: "toan", level: "nang-cao" },
  { id: "sequence.geometric_sum", label: "Tổng cấp số nhân", subject: "toan", level: "co-ban" },
  { id: "probability.binomial", label: "Xác suất nhị thức", subject: "toan", level: "co-ban" },

  { id: "physics.shm", label: "Dao động điều hòa", subject: "ly", level: "co-ban" },
  { id: "physics.wave", label: "Bước sóng / tần số", subject: "ly", level: "co-ban" },
  { id: "physics.resistors", label: "Điện trở tương đương", subject: "ly", level: "co-ban" },
  { id: "physics.ohm", label: "Công suất / cường độ dòng", subject: "ly", level: "co-ban" },
  { id: "physics.half_life", label: "Chu kỳ bán rã", subject: "ly", level: "nang-cao" },
  { id: "physics.projectile", label: "Ném xiên (tầm, cao, thời gian)", subject: "ly", level: "nang-cao" },
  { id: "physics.kinematics", label: "Chuyển động biến đổi đều", subject: "ly", level: "co-ban" },
  { id: "physics.collision", label: "Va chạm mềm", subject: "ly", level: "nang-cao" },

  { id: "cs.base_convert", label: "Đổi cơ số", subject: "tin", level: "co-ban" },
  { id: "cs.boolean_count", label: "Đếm dòng logic đúng", subject: "tin", level: "nang-cao" },
  { id: "cs.python_trace", label: "Python ngắn trong đề gần đây", subject: "tin", level: "co-ban" },
  { id: "cs.binary_search", label: "Tìm kiếm nhị phân", subject: "tin", level: "nang-cao" },
  { id: "cs.bubble_sort", label: "Sắp xếp bọt bóng", subject: "tin", level: "nang-cao" },
  { id: "cs.fibonacci_calls", label: "Đệ quy Fibonacci", subject: "tin", level: "olympiad" },
  { id: "cs.factorial", label: "Giai thừa", subject: "tin", level: "co-ban" },
  { id: "cs.palindrome", label: "Chuỗi đối xứng", subject: "tin", level: "co-ban" },
  { id: "cs.bitwise", label: "Phép toán bitwise", subject: "tin", level: "co-ban" },
  { id: "cs.html_tag_count", label: "Đếm thẻ HTML", subject: "tin", level: "co-ban" },
  { id: "cs.html_attr_count", label: "Đếm thuộc tính HTML", subject: "tin", level: "co-ban" },
  { id: "cs.css_selector_count", label: "Đếm bộ chọn CSS", subject: "tin", level: "nang-cao" },
  { id: "cs.css_box_width", label: "Tính chiều rộng hộp CSS", subject: "tin", level: "nang-cao" },
];

export const SUBJECT_LABELS: Record<Subject, string> = { toan: "Toán", ly: "Lý", tin: "Tin học" };
export const LEVEL_LABELS: Record<SolverLevel, string> = {
  "co-ban": "Cơ bản",
  "nang-cao": "Nâng cao",
  olympiad: "Thử thách",
};

export function filterKinds(subject: Subject | "all", level: SolverLevel | "all"): SolverKindInfo[] {
  return SOLVER_KINDS.filter(
    (item) => (subject === "all" || item.subject === subject) && (level === "all" || item.level === level),
  );
}
