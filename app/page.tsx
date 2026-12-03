import Link from "next/link";
import OpeningBuild from "@/components/OpeningBuild";

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="hero-grid">
          <div className="hero-copy">
            <span className="hero-kicker" data-open-seq data-open="type" data-open-lane="a">
              Toán · Lý · Tin học lớp 12
            </span>
            <h1 className="hero-title">
              <span className="hero-title-line" data-open-seq data-open="type" data-open-lane="a">
                Ôn thi THPT quốc gia
              </span>
              <span className="hero-title-line hero-title-accent" data-open-seq data-open="type" data-open-lane="a">
                gọn, đúng, có kiểm chứng
              </span>
            </h1>
            <p className="lead" data-open-seq data-open="type" data-open-lane="a">
              Lý thuyết Kết nối tri thức được biên soạn lại, ngân hàng đề theo từng năm và công cụ giải đề từ tệp
              — tất cả trong một không gian tối giản.
            </p>
            <div className="hero-actions" data-open-seq data-open="block" data-open-lane="b">
              <Link href="/solve" className="btn btn-primary" data-cursor-label="Giải đề">Giải đề từ tệp</Link>
              <Link href="/library" className="btn" data-cursor-label="Lý thuyết">Xem lý thuyết</Link>
              <Link href="/problems" className="btn" data-cursor-label="Ngân hàng">Ngân hàng đề</Link>
            </div>
            <div className="hero-proof" data-open-seq data-open="block" data-open-lane="b">
              <span><strong>21</strong> bài lý thuyết KNTT</span>
              <span><strong>2021–26</strong> đề mô phỏng theo năm</span>
              <span><strong>CAS</strong> đối chiếu đáp án</span>
            </div>
          </div>

          <div className="hero-visual" aria-hidden="true" data-open-seq data-open="block" data-open-lane="b">
            <div className="visual-orbit">
              <span className="visual-ring" />
              <span className="visual-chip chip-toan">Toán</span>
              <span className="visual-chip chip-ly">Lý</span>
              <span className="visual-chip chip-tin">Tin</span>
              <span className="visual-core">✓</span>
            </div>
            <div className="visual-caption">
              <strong>Một luồng làm việc</strong>
              <small>Đọc lý thuyết → luyện đề → giải &amp; đối chiếu</small>
            </div>
          </div>
        </div>
        <OpeningBuild />
      </section>

      <section className="section quick-section">
        <div className="section-head">
          <div>
            <h2>Bắt đầu từ đâu?</h2>
            <p className="muted">Chọn một lối tắt, phần còn lại hệ thống đã sắp sẵn.</p>
          </div>
        </div>
        <div className="grid grid-3 quick-grid">
          <Link href="/library" className="quick-card">
            <span className="quick-index">01</span>
            <span className="badge toan">Thư viện</span>
            <h3>Lý thuyết đúng trọng tâm</h3>
            <p>Bám SGK Kết nối tri thức, phần nâng cao tách riêng.</p>
            <span className="quick-arrow">→</span>
          </Link>
          <Link href="/problems" className="quick-card">
            <span className="quick-index">02</span>
            <span className="badge ly">Luyện đề</span>
            <h3>Theo từng năm thi</h3>
            <p>Đề tổng hợp/mô phỏng 2021–2026, lọc nhanh theo môn.</p>
            <span className="quick-arrow">→</span>
          </Link>
          <Link href="/solve" className="quick-card">
            <span className="quick-index">03</span>
            <span className="badge tin">Giải đề</span>
            <h3>Dán text hoặc tải tệp</h3>
            <p>CAS/Python kiểm chứng; giải thích AI chỉ là bản nháp.</p>
            <span className="quick-arrow">→</span>
          </Link>
        </div>
      </section>
    </>
  );
}
