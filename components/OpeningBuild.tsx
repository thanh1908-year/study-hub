"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const SESSION_KEY = "studyhub-opening-seen";
/** Chốt an toàn: dù engine lỗi/treo, toàn bộ trang vẫn hiện sau mốc này. */
const HARD_LIMIT_MS = 20000;
/** Engine crew (port từ UX Pilot) chạy trên DOM thật, không overlay/iframe. */
const ENGINE_URL = "/vendor/build-crew.js?v=20261204";

interface CrewApi {
  skip(): void;
  dispose(): void;
  pause(paused?: boolean): void;
  elapsed(): number;
  finished: Promise<void>;
}

type BuildCrew = (options: Record<string, unknown>) => CrewApi;

declare global {
  interface Window {
    __studyhubBuildCrew?: BuildCrew;
  }
}

let enginePromise: Promise<BuildCrew> | null = null;

/** Nạp engine một lần cho cả tab; file tĩnh trong `public/vendor` nên không vào bundle chính. */
function loadEngine(): Promise<BuildCrew> {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if (window.__studyhubBuildCrew) return Promise.resolve(window.__studyhubBuildCrew);
  if (enginePromise) return enginePromise;

  enginePromise = new Promise<BuildCrew>((resolve, reject) => {
    const done = () => {
      if (window.__studyhubBuildCrew) resolve(window.__studyhubBuildCrew);
      else reject(new Error("crew engine không xuất buildCrew"));
    };
    const existing = document.querySelector<HTMLScriptElement>("script[data-crew-engine]");
    if (existing) {
      if (existing.dataset.loaded === "1") done();
      else {
        existing.addEventListener("load", done, { once: true });
        existing.addEventListener("error", () => reject(new Error("crew engine load error")), { once: true });
      }
      return;
    }
    const script = document.createElement("script");
    script.type = "module";
    script.src = ENGINE_URL;
    script.dataset.crewEngine = "";
    script.addEventListener("load", () => {
      script.dataset.loaded = "1";
      done();
    });
    script.addEventListener("error", () => reject(new Error("crew engine load error")), { once: true });
    document.head.appendChild(script);
  });
  return enginePromise;
}

/** Số con trỏ theo sức máy, giống trang tham chiếu: 8 / 12 / 20. */
function crewSize(): number {
  const hc = navigator.hardwareConcurrency || 8;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 8;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  if (hc <= 2 || mem <= 2) return 8;
  if (coarse || hc <= 4 || mem <= 4) return 12;
  return 20;
}

/**
 * Mạch in nền ngẫu nhiên kiểu trang thaytung: đường kẻ góc vuông + chấm đầu
 * dây, sinh khác nhau mỗi lượt tải, gắn vào `--opening-circuit` của `.hero`.
 */
function buildCircuitBackground(width: number, height: number): string {
  let seed = (Math.random() * 0x7fffffff) | 0;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  const stroke = "rgba(148, 163, 184, 0.55)";
  const paths: string[] = [];
  const dots: string[] = [];
  for (let i = 0; i < 18; i++) {
    const x = Math.round(rand() * width);
    const y = Math.round(rand() * height);
    const horizontalFirst = rand() > 0.5;
    const seg1 = 40 + Math.round(rand() * 150);
    const seg2 = 30 + Math.round(rand() * 130);
    const dir1 = rand() > 0.5 ? 1 : -1;
    const dir2 = rand() > 0.5 ? 1 : -1;
    const d = horizontalFirst
      ? `M ${x} ${y} h ${seg1 * dir1} v ${seg2 * dir2}`
      : `M ${x} ${y} v ${seg2 * dir2} h ${seg1 * dir1}`;
    paths.push(`<path d="${d}"/>`);
    dots.push(`<circle cx="${x}" cy="${y}" r="3"/>`);
  }
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">` +
    `<g fill="none" stroke="${stroke}" stroke-width="1.2">${paths.join("")}</g>` +
    `<g fill="${stroke}">${dots.join("")}</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/**
 * Màn mở đầu kiểu "crew dựng trang" (như kyhao.id.vn): nhiều con trỏ bay vào,
 * kéo khung chọn, gõ chữ và dựng lại từng phần của trang chủ trên chính DOM
 * thật — không overlay, không iframe. Dựng xong thì tự cuộn về đầu, con trỏ tan.

 * Giữ hành vi cũ: chỉ chạy một lần mỗi phiên tab (script trong <head> đặt
 * `data-opening` trước paint), tôn trọng `prefers-reduced-motion`, có nút
 * "Bỏ qua"/Escape và chốt an toàn để không bao giờ khóa nội dung.
 */
export default function OpeningBuild() {
  const [running, setRunning] = useState(false);
  const [mounted, setMounted] = useState(false);
  const skipRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const hero = document.querySelector<HTMLElement>(".hero");

    // Mạch in nền: gắn cả khi không chạy opening để trang vẫn có nền thaytung.
    if (hero) {
      try {
        const w = hero.clientWidth || 960;
        const h = hero.clientHeight || 640;
        hero.style.setProperty("--opening-circuit", buildCircuitBackground(w, h));
      } catch {
        // Bỏ qua nếu môi trường chặn; nền chỉ là trang trí.
      }
    }

    if (root.dataset.opening !== "play") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.dataset.opening = "done";
      return;
    }

    const page = document.querySelector<HTMLElement>("main") ?? hero;
    if (!page) {
      root.dataset.opening = "done";
      return;
    }

    // Đánh dấu đã xem ngay khi bắt đầu: reload giữa chừng sẽ không chạy lại.
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Private mode: vẫn cho xem trong phiên hiện tại.
    }

    let stopped = false;
    let timer = 0;
    let skipTimer = 0;
    let api: CrewApi | null = null;
    let onKey: ((event: KeyboardEvent) => void) | null = null;

    const finish = () => {
      if (stopped) return;
      stopped = true;
      window.clearTimeout(timer);
      window.clearTimeout(skipTimer);
      if (onKey) window.removeEventListener("keydown", onKey);
      document.body.classList.remove("ux-intro-build");
      document.body.classList.add("ux-intro-done");
      // Bỏ các animation "an toàn" trước paint: engine đã tự trả opacity/visibility.
      root.dataset.opening = "done";
      document.querySelectorAll<HTMLElement>(".hero [data-open-seq]").forEach((el) => {
        el.style.animation = "none";
      });
      setRunning(false);
    };

    const skip = () => {
      if (stopped) return;
      if (api) {
        try {
          api.skip();
        } catch {
          finish();
          return;
        }
        // `skip()` reveal toàn bộ rồi tự kết thúc sau ~600ms; chốt thêm một nhịp.
        skipTimer = window.setTimeout(finish, 1400);
      } else {
        finish();
      }
    };
    skipRef.current = skip;

    onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      skip();
    };
    window.addEventListener("keydown", onKey);

    // Giữ nội dung kín (html[data-opening="pending"] main) trong lúc chờ engine,
    // nhưng đổi khỏi "play" để bộ hẹn giờ an toàn trong <head> không mở trang giữa chừng.
    root.dataset.opening = "pending";
    setRunning(true);

    timer = window.setTimeout(() => {
      try {
        api?.dispose();
      } catch {
        /* ignore */
      }
      finish();
    }, HARD_LIMIT_MS);

    loadEngine()
      .then((buildCrew) => {
        if (stopped) return;
        // Bỏ lớp ẩn và trạng thái "pending" NGAY trước khi engine đo DOM, cùng một task,
        // nên không có khung hình nào lộ nội dung chưa dựng.
        document.body.classList.add("ux-intro-build");
        root.dataset.opening = "build";
        api = buildCrew({
          root: page,
          scope: "page",
          crew: crewSize(),
          duration: 6000,
          speed: 1,
          text: "type",
          names: false,
          keepCursors: true,
          stayAfterBuild: false,
          guides: true,
          crosshair: true,
          delay: 120,
          respectReducedMotion: true,
          onComplete: finish,
        });
      })
      .catch(() => {
        finish();
      });

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(skipTimer);
      if (onKey) window.removeEventListener("keydown", onKey);
      document.body.classList.remove("ux-intro-build");
      try {
        api?.dispose();
      } catch {
        /* ignore */
      }
      if (
        root.dataset.opening === "build" ||
        root.dataset.opening === "pending" ||
        root.dataset.opening === "play"
      ) {
        root.dataset.opening = "done";
      }
      skipRef.current = null;
    };
  }, []);

  if (!running || !mounted) return null;

  return createPortal(
    <button className="opening-skip" type="button" onClick={() => skipRef.current?.()}>
      Bỏ qua <span aria-hidden="true">→</span>
    </button>,
    document.body,
  );
}
