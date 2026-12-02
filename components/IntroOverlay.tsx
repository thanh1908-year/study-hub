"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import BrandMark from "./BrandMark";

const SESSION_KEY = "studyhub-intro-seen";
/** Thời gian giữ hiệu ứng sau khi iframe nạp xong (mount dùng duration 4s). */
const BUILD_MS = 4800;
/** Chốt an toàn: dù iframe không báo load, overlay vẫn tự đóng. */
const HARD_LIMIT_MS = 7000;
/** Thời gian fade-out trước khi gỡ overlay khỏi DOM. */
const CLOSE_MS = 400;

type Phase = "show" | "closing" | "gone";

/**
 * Màn hình mở đầu: đội cursor dựng một trang web (UX Pilot cursor animation)
 * trong iframe tĩnh `public/intro/uxp.html`, rồi tự mở ra trang StudyHub.
 *
 * Layout chèn sẵn overlay ở SSR và gán data-intro="skip" trước khi paint nếu
 * phiên tab này đã xem hoặc máy bật reduced-motion, nên không bị giật/flash.
 * CSS cũng có animation tự ẩn để người tắt JS không bị kẹt ở màn hình này.
 */
export default function IntroOverlay() {
  const [phase, setPhase] = useState<Phase>("show");
  const [ready, setReady] = useState(false);
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const previousOverflow = useRef("");
  const locked = useRef(false);
  const buildTimer = useRef<number | null>(null);
  const hardTimer = useRef<number | null>(null);

  const finish = useCallback(() => {
    if (buildTimer.current !== null) {
      window.clearTimeout(buildTimer.current);
      buildTimer.current = null;
    }
    if (hardTimer.current !== null) {
      window.clearTimeout(hardTimer.current);
      hardTimer.current = null;
    }
    // Chuyển sang fade-out; overlay chỉ bị gỡ sau khi animation kết thúc.
    setPhase((current) => (current === "show" ? "closing" : current));
  }, []);

  useEffect(() => {
    if (document.documentElement.dataset.intro === "skip") {
      setPhase("gone");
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
    hardTimer.current = window.setTimeout(finish, HARD_LIMIT_MS);

    return () => {
      if (buildTimer.current !== null) window.clearTimeout(buildTimer.current);
      if (hardTimer.current !== null) window.clearTimeout(hardTimer.current);
      if (locked.current) {
        document.body.style.overflow = previousOverflow.current;
        locked.current = false;
      }
    };
  }, [finish]);

  useEffect(() => {
    if (phase !== "closing") return;
    const timer = window.setTimeout(() => {
      if (locked.current) {
        document.body.style.overflow = previousOverflow.current;
        locked.current = false;
      }
      setPhase("gone");
    }, CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  // iframe được SSR nên có thể tải xong trước khi React hydrate và gắn handler
  // `onLoad` — khi đó sự kiện load đã trôi qua và animation không bao giờ hiện.
  // Gắn listener native sau khi mount; nếu tài liệu đã "complete" thì tải lại
  // (từ cache) để animation chạy lại từ đầu, đồng bộ với lúc overlay hiện ra.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || document.documentElement.dataset.intro === "skip") return;

    let active = true;
    let restarting = false;

    const markLoaded = () => {
      if (!active) return;
      setReady(true);
      if (buildTimer.current === null) {
        buildTimer.current = window.setTimeout(finish, BUILD_MS);
      }
    };

    if (frame.contentDocument?.readyState === "complete") {
      restarting = true;
      setReady(false);
      frame.src = "/intro/uxp.html";
    }

    frame.addEventListener("load", markLoaded);
    if (!restarting && frame.contentDocument?.readyState === "complete") {
      markLoaded();
    }

    return () => {
      active = false;
      frame.removeEventListener("load", markLoaded);
    };
  }, [finish]);

  if (phase === "gone") return null;

  return (
    <div
      className={`intro-overlay${phase === "closing" ? " is-closing" : ""}`}
      role="dialog"
      aria-label="StudyHub đang dựng trang"
    >
      <div className="intro-backdrop" aria-hidden="true">
        <BrandMark className="intro-backdrop-mark" />
        <strong>StudyHub</strong>
        <small>Đang dựng trang…</small>
        <span className="intro-backdrop-bar"><span /></span>
      </div>

      <iframe
        ref={frameRef}
        className={`intro-screen${ready ? " is-ready" : ""}`}
        src="/intro/uxp.html"
        title="Hiệu ứng đội cursor dựng trang"
        aria-hidden="true"
        tabIndex={-1}
      />

      <div className="intro-brand">
        <BrandMark className="intro-brand-mark" />
        <span>
          <strong>StudyHub</strong>
          <small>Toán · Lý · Tin học 12</small>
        </span>
      </div>
      <span className="intro-hint" aria-hidden="true">Đội cursor đang dựng trang…</span>
      <button className="intro-skip" type="button" onClick={finish}>Bỏ qua</button>
    </div>
  );
}
