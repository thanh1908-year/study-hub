/**
 * Nền trang dùng chung cho mọi route: lưới "giấy ô ly" + các quầng sáng và
 * ký hiệu Toán/Lý/Tin mờ. Chỉ trang trí, không nhận sự kiện và tự ẩn khi người
 * dùng bật prefers-reduced-motion (CSS đã xử lý ở globals.css).
 */
export default function SiteBackground() {
  return (
    <div className="site-background" aria-hidden="true">
      <span className="bg-grid" />
      <span className="bg-orb bg-orb-1" />
      <span className="bg-orb bg-orb-2" />
      <span className="bg-orb bg-orb-3" />
      <span className="bg-symbol bg-symbol-1">∑</span>
      <span className="bg-symbol bg-symbol-2">∫</span>
      <span className="bg-symbol bg-symbol-3">√x</span>
      <span className="bg-symbol bg-symbol-4">{"{ }"}</span>
      <span className="bg-symbol bg-symbol-5">Δ</span>
    </div>
  );
}
