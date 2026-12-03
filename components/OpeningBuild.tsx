"use client";

import { useEffect, useRef, useState } from "react";

const SESSION_KEY = "studyhub-opening-seen";
/** Chốt an toàn: dù có lỗi, toàn bộ hero vẫn hiện sau mốc này. */
const HARD_LIMIT_MS = 9000;
/** Thời gian cursor bay tới phần tử trước khi bắt đầu gõ/veo. */
const TRAVEL_MS = 360;
const CREW = [
  { name: "Minh", color: "#5eead4" },
  { name: "An", color: "#a78bfa" },
] as const;

const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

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
 * Opening mới của trang chủ: không còn overlay/iframe — hai cursor "Minh" và
 * "An" bay ngay trên hero và dựng từng phần tử (gõ chữ theo clip-path cho chữ,
 * veo từ trên xuống cho khối), rồi tan đi để trang tự nhiên như bình thường.
 *
 * Cảm hứng: engine UX Pilot (chọn phần tử → reveal theo clip-path) và bố cục
 * màn hình đầu kiểu thaytung (kicker monospace + line gradient, tiêu đề xếp
 * chồng, pill, card glass, mạch in nền).
 *
 * Script trước paint trong layout gán `html[data-opening]`: lượt xem thứ hai,
 * reduced-motion hoặc tắt JS thì phần tử luôn hiển thị bình thường (không giật).
 */
export default function OpeningBuild() {
  const [running, setRunning] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    const hero = document.querySelector<HTMLElement>(".hero");
    const seq = hero ? Array.from(hero.querySelectorAll<HTMLElement>("[data-open-seq]")) : [];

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

    if (seq.length === 0 || !hero) {
      root.dataset.opening = "done";
      return;
    }

    // Đánh dấu đã xem ngay khi bắt đầu: nếu người dùng reload giữa chừng thì
    // lượt sau không chạy lại (script trong <head> đọc giá trị này trước paint).
    // Không dùng cờ "đã phát" ở đây: React StrictMode (dev) chạy effect hai lần,
    // lần thứ hai phải được phép dựng lại chứ không được kết thúc opening sớm.
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Private mode: vẫn cho xem opening trong phiên hiện tại.
    }

    let stopped = false;
    const cursors: HTMLDivElement[] = [];

    const cleanup = () => {
      seq.forEach((el) => {
        el.style.opacity = "1";
        el.style.clipPath = "";
        el.style.transition = "";
        // Khóa animation vào trang: tránh fade-up chạy lại sau khi mở xong.
        el.style.animation = "none";
      });
      cursors.forEach((cursor) => cursor.remove());
      root.dataset.opening = "done";
      setRunning(false);
    };

    const stop = () => {
      if (stopped) return;
      stopped = true;
      cleanup();
    };
    stopRef.current = stop;

    // Trả về true nếu đã dừng (skip/gỡ) để coroutine thoát sớm.
    const wait = async (ms: number) => {
      await sleep(ms);
      return stopped;
    };

    const makeCursor = (name: string, color: string) => {
      const node = document.createElement("div");
      node.className = "opening-cursor";
      node.style.setProperty("--cursor-color", color);
      node.innerHTML =
        `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">` +
        `<path fill="currentColor" d="M5.5 2.2 18.3 12l-5.71.1 3.1 5.9-2.4 1.3-3.1-6-4.7 3.9z"/></svg>` +
        `<span class="opening-cursor-tag">${name}</span>`;
      hero.appendChild(node);
      cursors.push(node);
      return node;
    };

    const heroBox = hero.getBoundingClientRect();
    const c1 = makeCursor(CREW[0].name, CREW[0].color);
    const c2 = makeCursor(CREW[1].name, CREW[1].color);
    // Đặt vị trí xuất phát ngay, không cho transition trượt từ góc màn hình.
    c1.style.transition = "none";
    c2.style.transition = "none";
    c1.style.transform = `translate3d(${Math.round(heroBox.width * 0.4)}px, ${Math.round(heroBox.height * 0.14)}px, 0)`;
    c2.style.transform = `translate3d(${Math.round(heroBox.width * 0.72)}px, ${Math.round(heroBox.height * 0.58)}px, 0)`;
    void hero.offsetWidth;
    c1.style.transition = "";
    c2.style.transition = "";
    c1.classList.add("is-in");
    c2.classList.add("is-in");
    setRunning(true);

    /** Gõ chữ: clip-path veo từ trái sang phải, cursor chạy theo mép veo. */
    const reveal = async (el: HTMLElement, cursor: HTMLDivElement) => {
      const heroRect = hero.getBoundingClientRect();
      const box = el.getBoundingClientRect();
      const isType = el.dataset.open === "type";

      cursor.style.transition = `transform ${TRAVEL_MS}ms cubic-bezier(.2, .75, .2, 1)`;
      cursor.style.transform = `translate3d(${box.left - heroRect.left + 6}px, ${box.top - heroRect.top + 4}px, 0)`;
      if (await wait(TRAVEL_MS + 40)) return;

      const chars = (el.textContent || "").trim().length;
      const dur = isType ? Math.min(1100, Math.max(420, chars * 14)) : 460;

      el.style.opacity = "1";
      el.style.clipPath = isType ? "inset(0 100% 0 0)" : "inset(0 0 100% 0)";
      void el.offsetWidth; // Ép reflow để transition clip-path chạy từ trạng thái ẩn.
      el.style.transition = `clip-path ${dur}ms linear`;
      el.style.clipPath = "inset(0 0 0 0)";

      cursor.style.transition = `transform ${dur}ms linear`;
      const targetX = isType ? box.left - heroRect.left + box.width : box.left - heroRect.left + box.width / 2;
      const targetY = box.top - heroRect.top + (isType ? box.height * 0.72 : box.height * 0.5);
      cursor.style.transform = `translate3d(${Math.round(targetX)}px, ${Math.round(targetY)}px, 0)`;

      if (await wait(dur + 60)) return;
      el.style.transition = "";
      cursor.classList.add("is-select");
      if (await wait(170)) return;
      cursor.classList.remove("is-select");
    };

    const runLane = async (els: HTMLElement[], cursor: HTMLDivElement) => {
      for (const el of els) {
        if (stopped) return;
        await reveal(el, cursor);
      }
    };

    const laneA = seq.filter((el) => el.dataset.openLane !== "b");
    const laneB = seq.filter((el) => el.dataset.openLane === "b");
    window.setTimeout(() => stop(), HARD_LIMIT_MS);
    void (async () => {
      await Promise.all([runLane(laneA, c1), runLane(laneB, c2)]);
      if (stopped) return;
      // Xong: cho cursor tan nhẹ rồi trả trang về trạng thái tĩnh.
      stopped = true;
      cursors.forEach((cursor) => cursor.classList.add("is-leaving"));
      await sleep(430);
      cleanup();
    })();

    return () => {
      stopped = true;
      cursors.forEach((cursor) => cursor.remove());
      stopRef.current = null;
    };
  }, []);

  if (!running) return null;
  return (
    <button className="opening-skip" type="button" onClick={() => stopRef.current?.()}>
      Bỏ qua
    </button>
  );
}
