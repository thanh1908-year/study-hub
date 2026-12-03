"use client";

import { useEffect, useRef, useState } from "react";
import {
  CURSOR_KINDS,
  CURSOR_KIND_EVENT,
  applyCursorKind,
  readCursorKind,
  type CursorKind,
} from "@/lib/cursor";

/**
 * Bộ chọn hiệu ứng trỏ chuột (cá voi / rồng / target / tắt).
 * Đọc loại đã lưu khi mount, ghi vào localStorage + data-cursor-kind rồi bắn
 * sự kiện CURSOR_KIND_EVENT để CursorFollower tự dựng lại animation.
 */
export default function CursorPicker() {
  const [kind, setKind] = useState<CursorKind>("whale");
  const menuRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const sync = () => setKind(readCursorKind());
    sync();
    window.addEventListener(CURSOR_KIND_EVENT, sync);
    return () => window.removeEventListener(CURSOR_KIND_EVENT, sync);
  }, []);

  const current = CURSOR_KINDS.find((o) => o.kind === kind) ?? CURSOR_KINDS[0];

  return (
    <details className="cursor-picker" ref={menuRef}>
      <summary
        className="theme-toggle"
        title="Chọn linh thú theo trỏ chuột"
        aria-label={`Linh thú đang chọn: ${current.label}. Bấm để đổi`}
      >
        <span aria-hidden="true">{current.icon}</span>
      </summary>
      <div className="cursor-menu" role="menu" aria-label="Chọn linh thú theo trỏ chuột">
        {CURSOR_KINDS.map((option) => (
          <button
            key={option.kind}
            type="button"
            role="menuitemradio"
            aria-checked={option.kind === kind}
            className={option.kind === kind ? "active" : ""}
            onClick={() => {
              applyCursorKind(option.kind);
              setKind(option.kind);
              menuRef.current?.removeAttribute("open");
            }}
          >
            <span aria-hidden="true">{option.icon}</span>
            {option.label}
          </button>
        ))}
      </div>
    </details>
  );
}
