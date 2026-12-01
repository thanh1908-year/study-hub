"use client";

import { useEffect, useRef, useState } from "react";
import BrandMark from "./BrandMark";

const SESSION_KEY = "studyhub-intro-seen";

/**
 * Màn hình vào trang: avatar StudyHub ở giữa, ba môn hội tụ theo quỹ đạo.
 * Layout chèn sẵn overlay ở SSR và gán data-intro="skip" trước khi paint nếu
 * phiên tab này đã xem hoặc máy bật reduced-motion, nên không bị giật/flash.
 */
export default function IntroOverlay() {
  const [visible, setVisible] = useState(true);
  const previousOverflow = useRef("");
  const locked = useRef(false);
  const timer = useRef<number | null>(null);

  function finish() {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
    if (locked.current) {
      document.body.style.overflow = previousOverflow.current;
      locked.current = false;
    }
    setVisible(false);
  }

  useEffect(() => {
    const skipped = document.documentElement.dataset.intro === "skip";
    if (skipped) {
      setVisible(false);
      return;
    }

    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Private mode: vẫn cho xem hiệu ứng trong phiên hiện tại.
    }
    previousOverflow.current = document.body.style.overflow;
    locked.current = true;
    document.body.style.overflow = "hidden";
    timer.current = window.setTimeout(finish, 1680);

    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
      if (locked.current) document.body.style.overflow = previousOverflow.current;
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="intro-overlay" role="dialog" aria-label="Đang mở StudyHub">
      <div className="intro-grid" aria-hidden="true" />
      <div className="intro-orbit" aria-hidden="true">
        <span className="intro-ring intro-ring-1" />
        <span className="intro-ring intro-ring-2" />
        <span className="intro-spinner" />
        <span className="intro-token intro-token-toan">Toán</span>
        <span className="intro-token intro-token-ly">Lý</span>
        <span className="intro-token intro-token-tin">Tin</span>
      </div>
      <div className="intro-core">
        <BrandMark className="intro-mark" />
        <strong>StudyHub</strong>
        <small>Ôn thi THPT quốc gia · Kết nối tri thức</small>
        <span className="intro-progress" />
      </div>
      <button className="intro-skip" type="button" onClick={finish}>Bỏ qua</button>
    </div>
  );
}
