/**
 * Avatar dùng chung cho header, intro, 404 và icon.
 * Sách mở + đường biểu diễn ba môn, đặt trong “màn hình” kính tối có viền gradient
 * nên vẫn rõ ở 36px và đẹp ở 84px. Màu lấy từ token CSS theo từng theme.
 */
export default function BrandMark({ className = "" }: { className?: string }) {
  return (
    <span className={`brand-mark ${className}`.trim()} aria-hidden="true">
      <span className="bm-screen">
        <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path className="bm-grid" d="M12 17h40M12 32h40M12 47h40M17 12v40M32 12v40M47 12v40" />

          <g className="bm-orbit">
            <ellipse cx="32" cy="32" rx="22" ry="13" transform="rotate(-24 32 32)" />
          </g>

          <path className="bm-page-fill" d="M11 19.5c7-3 13-3 21 0v25c-8-3-14-3-21 0v-25Z" />
          <path className="bm-page-fill" d="M53 19.5c-7-3-13-3-21 0v25c8-3 14-3 21 0v-25Z" />
          <path className="bm-page" d="M11 19.5c7-3 13-3 21 0v25c-8-3-14-3-21 0v-25Z" />
          <path className="bm-page" d="M53 19.5c-7-3-13-3-21 0v25c8-3 14-3 21 0v-25Z" />
          <path className="bm-spine" d="M32 19.5v25" />

          <path className="bm-line" d="M15 26h12M15 31h10M15 36h12M37 26h12M39 31h10M37 36h12" />

          <path className="bm-graph" d="m16 40 8-10 6 5 8-13 10 9" />
          <circle className="bm-node bm-node-1" cx="24" cy="30" r="2.4" />
          <circle className="bm-node bm-node-2" cx="38" cy="22" r="2.4" />
          <circle className="bm-node bm-node-3" cx="48" cy="31" r="2.4" />

          <path className="bm-spark" d="M50 11v6M47 14h6" />
          <path className="bm-mark" d="M12 49h5M14.5 46.5v5" />
        </svg>
      </span>
    </span>
  );
}
