import Link from "next/link";
import BrandMark from "@/components/BrandMark";

export default function NotFound() {
  return (
    <section className="panel" style={{ maxWidth: 640, margin: "64px auto", textAlign: "center" }}>
      <BrandMark className="not-found-mark" />
      <h1 style={{ fontSize: "2rem" }}>Không tìm thấy trang</h1>
      <p className="muted">Đường dẫn này không tồn tại hoặc nội dung đã bị xóa. Hãy quay lại thư viện hoặc ngân hàng đề.</p>
      <div className="hero-actions" style={{ justifyContent: "center" }}>
        <Link href="/" className="btn btn-primary">Trang chủ</Link>
        <Link href="/library" className="btn">Thư viện</Link>
        <Link href="/problems" className="btn">Ngân hàng đề</Link>
      </div>
    </section>
  );
}
