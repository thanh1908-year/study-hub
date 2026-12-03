/**
 * Cấu hình chung cho "linh thú theo trỏ chuột": lưu loại cursor vào localStorage,
 * đồng bộ qua dataset của <html> (đọc được ngay trong <head> trước khi hydrate)
 * và báo qua CustomEvent để CursorFollower / CursorPicker tự cập nhật.
 */

export type CursorKind = "off" | "whale" | "dragon" | "target";

export const CURSOR_STORAGE_KEY = "studyhub-cursor";
/** Tên sự kiện window báo loại cursor vừa đổi (detail: CursorKind). */
export const CURSOR_KIND_EVENT = "studyhub:cursor-kind";

export const CURSOR_KINDS: { kind: CursorKind; label: string; icon: string }[] = [
  { kind: "whale", label: "Cá voi", icon: "🐋" },
  { kind: "dragon", label: "Rồng", icon: "🐉" },
  { kind: "target", label: "Target", icon: "🎯" },
  { kind: "off", label: "Tắt", icon: "✕" },
];

/** Chuỗi giá trị trong localStorage / data-cursor-kind → CursorKind (mặc định: cá voi). */
export function normalizeCursorKind(value: string | null | undefined): CursorKind {
  return value === "off" || value === "dragon" || value === "target" ? value : "whale";
}

/** Đọc loại cursor đã lưu. Chỉ gọi phía client (script head cũng dùng chung giá trị). */
export function readCursorKind(): CursorKind {
  try {
    return normalizeCursorKind(localStorage.getItem(CURSOR_STORAGE_KEY));
  } catch {
    return normalizeCursorKind(document.documentElement.dataset.cursorKind);
  }
}

/** Lưu + áp dụng ngay (dataset cho script head) rồi báo cho các component khác. */
export function applyCursorKind(kind: CursorKind): void {
  document.documentElement.dataset.cursorKind = kind;
  try {
    localStorage.setItem(CURSOR_STORAGE_KEY, kind);
  } catch {
    // Chế độ riêng tư: vẫn đổi được trong phiên hiện tại.
  }
  window.dispatchEvent(new CustomEvent(CURSOR_KIND_EVENT, { detail: kind }));
}
