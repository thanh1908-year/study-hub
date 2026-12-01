import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="footer">
      <div className="container">
        <span>StudyHub · Toán – Lý – Tin học lớp 12 · Ôn thi THPT quốc gia</span>
        <span>
          <Link href="/library">Thư viện</Link> · <Link href="/problems">Ngân hàng đề</Link> · <Link href="/admin">Quản trị</Link>
        </span>
      </div>
    </footer>
  );
}
