"use client";

import { useEffect, useRef, useState } from "react";
import { CURSOR_KIND_EVENT, type CursorKind } from "@/lib/cursor";
import TargetCursor from "./TargetCursor";

/**
 * Linh thú theo trỏ chuột — cá voi và rồng dùng chung một engine mesh:
 * đầu bám theo trỏ chuột, thân uốn lượn (sin) và đuôi quẫy theo hướng di chuyển.
 *
 * - Cá voi: port trung thành từ `spirit-whale-cursor.js` trong spirit-cursor-demo
 *   (cả shader trộn 2 texture), dùng đúng sprite gốc `spirit-whale-top.webp`.
 * - Rồng: dùng đúng hình người dùng gửi (`dragon-cursor.png`, nền trắng đã xoá
 *   bằng make-dragon-cursor.mjs). Ảnh gốc dựng đứng nên paintSprite xoay -90°
 *   cho đầu về phía mũi mesh (u = 0) và thân trải dọc trục u — hình dạng giữ
 *   nguyên 100%, chỉ engine tạo chuyển động uốn lượn cho thân.
 *
 * WebGL mesh + glow shader khi có GPU thật, Canvas2D affine-mesh khi không có.
 */

const GX = 48;
const GY = 20;
const NV = (GX + 1) * (GY + 1);
const IW = 648;
const IH = 345;
const NOSE_U = 0.05;
const AXIS_V = 0.49;

const VERTEX_SHADER = [
  "attribute vec2 a_pos;",
  "attribute vec2 a_uv;",
  "uniform vec2 u_res, u_off;",
  "varying vec2 v_uv;",
  "void main() {",
  "  vec2 clip = (a_pos + u_off) / u_res * 2.0 - 1.0;",
  "  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);",
  "  v_uv = a_uv;",
  "}",
].join("\n");

// Shader port từ spirit-whale-cursor.js (demo): hai bản đồ texture — phát sáng
// (đơn vị 0) và mực (đơn vị 1) — trộn theo u_mix (0 = nền tối, 1 = nền sáng).
const FRAGMENT_SHADER = [
  "precision mediump float;",
  "uniform sampler2D u_tex, u_tex2;",
  "uniform float u_ft, u_roll, u_shadow, u_mix;",
  "varying vec2 v_uv;",
  "void main() {",
  "  vec2 uv = v_uv;",
  // gợn như nhìn qua làn nước
  "  uv += vec2(sin(uv.y * 34.0 + u_ft * 2.1), sin(uv.x * 28.0 - u_ft * 1.6)) * 0.0018 * (0.3 + 0.7 * uv.x);",
  "  vec4 c = mix(texture2D(u_tex, uv), texture2D(u_tex2, uv), u_mix);",
  // Bóng đổ chỉ hiện ở nền sáng (u_mix = 1).
  "  if (u_shadow > 0.5) { gl_FragColor = vec4(0.02, 0.05, 0.14, 1.0) * c.a * 0.2 * u_mix; return; }",
  // dải sáng chạy dọc thân + phía nghiêng lên khi rẽ sáng hơn
  "  float band = 0.5 + 0.5 * sin(uv.x * 16.0 - u_ft * 2.4 + sin(uv.y * 8.0 + u_ft * 0.9) * 1.6);",
  "  float band2 = 0.5 + 0.5 * sin(uv.x * 7.0 + uv.y * 5.0 - u_ft * 1.3);",
  "  float side = (uv.y - 0.49) * 2.0;",
  "  float glow = 1.0 - 0.5 * u_mix;",
  "  float k = (1.0 + glow * (band * band * 0.4 + band2 * 0.15 - 0.12)) * (1.0 + u_roll * side * 0.35);",
  "  gl_FragColor = vec4(min(c.rgb * k, vec3(c.a)), c.a);",
  "}",
].join("\n");

type Point = { x: number; y: number };
type Mote = Point & {
  vx: number;
  vy: number;
  life: number;
  decay: number;
  r: number;
  seed: number;
  star: boolean;
};

function wrap(a: number) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

/** Top-down whale: rounded head, wide pectoral fins, forked fluke. Drawn locally. */
function buildWhale(): HTMLCanvasElement {
  const cv = document.createElement("canvas");
  cv.width = IW;
  cv.height = IH;
  const g = cv.getContext("2d")!;
  const cy = AXIS_V * IH;

  const grad = g.createLinearGradient(40, 40, 610, 300);
  grad.addColorStop(0, "#effffc");
  grad.addColorStop(0.18, "#5eead4");
  grad.addColorStop(0.5, "#38a7ff");
  grad.addColorStop(0.78, "#a78bfa");
  grad.addColorStop(1, "#5f8cff");

  g.save();
  g.shadowColor = "rgba(80,220,235,.55)";
  g.shadowBlur = 16;
  g.fillStyle = grad;

  // Pectoral fins — mirrored top / bottom.
  g.beginPath();
  g.moveTo(232, cy - 55);
  g.bezierCurveTo(190, cy - 90, 122, cy - 142, 46, cy - 162);
  g.bezierCurveTo(66, cy - 100, 132, cy - 42, 210, cy - 20);
  g.closePath();
  g.fill();
  g.beginPath();
  g.moveTo(232, cy + 55);
  g.bezierCurveTo(190, cy + 90, 122, cy + 142, 46, cy + 162);
  g.bezierCurveTo(66, cy + 100, 132, cy + 42, 210, cy + 20);
  g.closePath();
  g.fill();

  // Tail flukes.
  g.beginPath();
  g.moveTo(518, cy - 9);
  g.bezierCurveTo(566, cy - 34, 614, cy - 78, 642, cy - 124);
  g.bezierCurveTo(632, cy - 64, 606, cy - 20, 566, cy);
  g.bezierCurveTo(606, cy + 20, 632, cy + 64, 642, cy + 124);
  g.bezierCurveTo(614, cy + 78, 566, cy + 34, 518, cy + 9);
  g.closePath();
  g.fill();

  // Body.
  g.beginPath();
  g.moveTo(48, cy);
  g.bezierCurveTo(48, cy - 56, 126, cy - 80, 226, cy - 71);
  g.bezierCurveTo(330, cy - 62, 430, cy - 32, 525, cy - 8);
  g.lineTo(572, cy);
  g.lineTo(525, cy + 8);
  g.bezierCurveTo(430, cy + 32, 330, cy + 62, 226, cy + 71);
  g.bezierCurveTo(126, cy + 80, 48, cy + 56, 48, cy);
  g.closePath();
  g.fill();
  g.restore();

  // Bright dorsal ridge.
  const ridge = g.createLinearGradient(60, 0, 540, 0);
  ridge.addColorStop(0, "rgba(255,255,255,.7)");
  ridge.addColorStop(0.5, "rgba(255,255,255,.22)");
  ridge.addColorStop(1, "rgba(255,255,255,0)");
  g.strokeStyle = ridge;
  g.lineWidth = 5;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(74, cy);
  g.bezierCurveTo(190, cy - 10, 360, cy - 6, 534, cy);
  g.stroke();

  // Soft ribbing across the back.
  g.strokeStyle = "rgba(235,250,255,.18)";
  g.lineWidth = 2;
  for (let i = 0; i < 7; i += 1) {
    const x = 150 + i * 48;
    const h = 36 - i * 3;
    g.beginPath();
    g.moveTo(x, cy - h);
    g.quadraticCurveTo(x + 14, cy, x, cy + h);
    g.stroke();
  }

  // Eyes + glints.
  g.fillStyle = "rgba(6,20,38,.85)";
  [cy - 34, cy + 34].forEach((y) => {
    g.beginPath();
    g.arc(112, y, 4.6, 0, Math.PI * 2);
    g.fill();
  });
  g.fillStyle = "rgba(255,255,255,.9)";
  [cy - 34, cy + 34].forEach((y) => {
    g.beginPath();
    g.arc(113.5, y - 1.4, 1.5, 0, Math.PI * 2);
    g.fill();
  });

  g.fillStyle = "rgba(255,255,255,.55)";
  [
    [170, cy - 18, 2],
    [250, cy + 22, 1.6],
    [330, cy - 14, 1.8],
    [410, cy + 12, 1.5],
  ].forEach(([x, y, r]) => {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  });

  return cv;
}

// Toạ độ rồng — trùng với public/dragon.svg (đối xứng qua trục y = 169).
const DRAGON_SPIKES = [
  "M126 130L154 133L136 106Z", "M158 132L188 127L170 100Z", "M192 124L222 116L206 92Z",
  "M126 208L154 205L136 232Z", "M158 206L188 211L170 238Z", "M192 214L222 222L206 246Z",
  "M246 108L276 105L258 80Z", "M306 107L336 106L318 80Z", "M366 110L396 112L378 84Z",
  "M421 122L451 127L436 100Z", "M246 230L276 233L258 258Z", "M306 231L336 232L318 258Z",
  "M366 228L396 226L378 254Z", "M421 216L451 211L436 238Z",
];
const DRAGON_HORNS = [
  "M82 128C110 112 146 96 178 84C150 104 116 124 90 144Z",
  "M82 210C110 226 146 242 178 254C150 234 116 214 90 194Z",
  "M596 152C614 156 632 162 648 169C632 176 614 182 596 186C604 176 604 162 596 152Z",
];
const DRAGON_LIMBS = [
  "M226 120C210 100 192 82 170 66", "M226 218C210 238 192 256 170 272",
  "M452 134C474 118 496 98 516 78", "M452 204C474 220 496 240 516 260",
];
const DRAGON_CLAWS = [
  "M170 58L145 57L166 70Z", "M172 60L150 48L164 68Z", "M174 63L165 40L162 65Z",
  "M170 280L145 281L166 268Z", "M172 278L150 290L164 270Z", "M174 275L165 298L162 273Z",
  "M518 80L538 65L514 68Z", "M520 78L533 57L512 70Z", "M522 76L525 52L510 72Z",
  "M518 258L538 273L514 270Z", "M520 260L533 281L512 268Z", "M522 262L525 286L510 266Z",
];
const DRAGON_BODY =
  "M24 152C34 138 52 121 84 119C116 117 141 126 166 131C210 116 250 105 296 105" +
  "C356 105 420 118 470 133C512 145 552 157 596 165C606 167 614 168 620 169" +
  "C614 170 606 171 596 173C552 181 512 193 470 205C420 220 356 233 296 233" +
  "C250 233 210 222 166 207C141 212 116 221 84 219C52 217 34 200 24 186" +
  "C18 178 18 160 24 152Z";
const DRAGON_SCUTES = [
  "M250 113Q268 169 250 225", "M300 113Q318 169 300 225", "M350 114Q368 169 350 224",
  "M400 122Q418 169 400 216", "M450 135Q468 169 450 203", "M500 149Q516 169 500 189",
];

/** Top-down red dragon: bản vẽ dự phòng khi /dragon.svg không tải được. */
function buildDragon(): HTMLCanvasElement {
  const cv = document.createElement("canvas");
  cv.width = IW;
  cv.height = IH;
  const g = cv.getContext("2d")!;
  g.lineJoin = "round";
  g.lineCap = "round";

  // Sừng + chày đuôi vàng.
  const horn = g.createLinearGradient(80, 80, 180, 260);
  horn.addColorStop(0, "#ffe9a8");
  horn.addColorStop(1, "#f0b43c");
  g.fillStyle = horn;
  g.strokeStyle = "#4c0d0d";
  g.lineWidth = 4;
  DRAGON_HORNS.forEach((d) => {
    const p = new Path2D(d);
    g.fill(p);
    g.stroke(p);
  });

  // Gai mai.
  g.fillStyle = "#d9382e";
  DRAGON_SPIKES.forEach((d) => {
    const p = new Path2D(d);
    g.fill(p);
    g.stroke(p);
  });

  // 4 chân: viền đen rồi ruột đỏ.
  DRAGON_LIMBS.forEach((d) => {
    const p = new Path2D(d);
    g.strokeStyle = "#4c0d0d";
    g.lineWidth = 30;
    g.stroke(p);
    g.strokeStyle = "#ef4a3c";
    g.lineWidth = 21;
    g.stroke(p);
  });
  g.fillStyle = "#1b1b1b";
  DRAGON_CLAWS.forEach((d) => g.fill(new Path2D(d)));

  // Thân.
  const body = g.createLinearGradient(0, 105, 0, 233);
  body.addColorStop(0, "#d9382e");
  body.addColorStop(0.25, "#f4564a");
  body.addColorStop(0.5, "#ff7d68");
  body.addColorStop(0.75, "#f4564a");
  body.addColorStop(1, "#d9382e");
  const bp = new Path2D(DRAGON_BODY);
  g.fillStyle = body;
  g.fill(bp);
  g.strokeStyle = "#4c0d0d";
  g.lineWidth = 5;
  g.stroke(bp);

  // Đốm sáng trên đầu + vảy lưng.
  g.fillStyle = "rgba(255,155,136,.35)";
  g.beginPath();
  g.ellipse(104, 169, 44, 28, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "rgba(168,35,27,.45)";
  g.lineWidth = 4;
  DRAGON_SCUTES.forEach((d) => g.stroke(new Path2D(d)));

  // Mắt to viền đen + lỗ mũi.
  [141, 197].forEach((y) => {
    g.beginPath();
    g.arc(64, y, 16, 0, Math.PI * 2);
    g.fillStyle = "#ffffff";
    g.fill();
    g.strokeStyle = "#4c0d0d";
    g.lineWidth = 4;
    g.stroke();
    g.beginPath();
    g.arc(67, y < 169 ? y + 2 : y - 2, 8.5, 0, Math.PI * 2);
    g.fillStyle = "#161616";
    g.fill();
    g.beginPath();
    g.arc(63, y < 169 ? y - 3 : y + 3, 3, 0, Math.PI * 2);
    g.fillStyle = "#ffffff";
    g.fill();
  });
  g.fillStyle = "#4c0d0d";
  [160, 178].forEach((y) => {
    g.beginPath();
    g.arc(34, y, 4.5, 0, Math.PI * 2);
    g.fill();
  });

  return cv;
}

type SpriteKind = Exclude<CursorKind, "off" | "target">;

interface CursorSpec {
  /** Sprite thật trong public; nếu lỗi thì dùng bản vẽ dự phòng. */
  sprite: string;
  /** Vùng vẽ thật trong ảnh gốc — cần khi sprite dựng đứng (đầu hướng lên trên). */
  spriteBox?: { x: number; y: number; w: number; h: number };
  build: () => HTMLCanvasElement;
  /** Màu mực phủ toàn sprite ở theme sáng (chế độ bóng đổ). */
  ink: string;
  /** 3 stop gradient cho bản mực theme sáng (mặc định: gradient xanh biển). */
  inkGrad?: [string, string, string];
  /** Màu sợi râu theo theme: chế độ tối / chế độ sáng. */
  whisker: { dark: string; light: string };
  /** Màu hạt sáng quanh thân theo theme: chế độ tối / chế độ sáng. */
  mote: { dark: string; light: string };
  /** Chiều rộng hiển thị (px) trên màn hình rộng. */
  width: number;
  /** Phần sprite thật chiếm trên trục u (mặc định 1). Ảnh dựng đứng chỉ vừa chiều cao nên phần thân nhìn thấy ngắn hơn — nén thang sóng về [0,1] để uốn lượn bằng con cá. */
  waveSpan?: number;
  /** mixBlendMode khi theme tối — hình đặc (rồng) giữ "normal" để nét đen không bị bật sáng. */
  blendDark?: string;
}

/**
 * Vùng vẽ thật của `dragon-cursor.png` (ảnh gốc 735×1057, nền trắng đã được
 * xoá thành trong suốt). Dùng source-rect này khi drawImage để rồng vừa khung
 * mà không phải cắt/sửa file ảnh.
 */
const DRAGON_BOX = { x: 61, y: 170, w: 613, h: 740 };

const SPECS: Record<SpriteKind, CursorSpec> = {
  whale: {
    // Đúng asset gốc của thaytung.com.vn — đây là hình con cá trong ảnh tham chiếu.
    sprite: "/spirit-whale-top.webp",
    build: buildWhale,
    ink: "rgb(28,78,168)",
    // Đúng demo: bản mực cá voi tô phẳng rgb(28,78,168), không gradient.
    inkGrad: ["#1c4ea8", "#1c4ea8", "#1c4ea8"],
    whisker: { dark: "160,198,240", light: "28,78,168" },
    mote: { dark: "225,238,255", light: "30,80,170" },
    width: 175,
  },
  dragon: {
    // Đúng hình người dùng gửi (nền trắng đã xoá), dựng đứng như ảnh gốc;
    // paintSprite xoay -90° để đầu về phía mũi mesh.
    sprite: "/dragon-cursor.png",
    spriteBox: DRAGON_BOX,
    build: buildDragon,
    ink: "rgb(198,44,36)",
    inkGrad: ["#7f1410", "#d6452f", "#5e0d0a"],
    whisker: { dark: "255,186,140", light: "176,36,28" },
    mote: { dark: "255,224,190", light: "200,70,30" },
    // Mesh dài hơn cá voi một chút vì thân rồng ngắn hơn chiều rộng ảnh gốc.
    width: 250,
    // Thật: 740 × (345/613) ≈ 416px trên canvas 648 → 0.643 trục u.
    waveSpan: 0.643,
    // Rồng là hình đặc nét đen: không dùng blend screen (nét đen sẽ biến mất).
    blendDark: "normal",
  },
};

export default function CursorFollower() {
  const auraRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const underRef = useRef<HTMLCanvasElement>(null);
  const overRef = useRef<HTMLCanvasElement>(null);
  // null = chưa đồng bộ với data-cursor-kind, tránh loá cá voi khi người dùng chọn rồng/tắt.
  const [kind, setKind] = useState<CursorKind | null>(null);

  // Đọc loại cursor mà script trong <head> đã đặt từ localStorage + nghe sự kiện đổi loại.
  useEffect(() => {
    const sync = () => {
      const raw = document.documentElement.dataset.cursorKind;
      setKind(
        raw === "dragon" || raw === "off" || raw === "target" ? raw : "whale",
      );
    };
    sync();
    window.addEventListener(CURSOR_KIND_EVENT, sync);
    return () => window.removeEventListener(CURSOR_KIND_EVENT, sync);
  }, []);

  useEffect(() => {
    if (!kind || kind === "off" || kind === "target") return;
    const spec = SPECS[kind];
    // Phần sprite thật chiếm trên trục u (rồng ~0.64): nén thang sóng cho khớp.
    const span = spec.waveSpan ?? 1;
    if (
      window.matchMedia("(hover: none), (pointer: coarse)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const aura = auraRef.current;
    const canvas = canvasRef.current;
    const under = underRef.current;
    const over = overRef.current;
    if (!aura || !canvas || !under || !over) return;

    // Canvas linh thú: để trống lúc đầu, sẽ gắn sprite thật khi tải xong;
    // nếu ảnh lỗi mới vẽ lại hình thủ công làm dự phòng.
    const sprite = document.createElement("canvas");
    sprite.width = IW;
    sprite.height = IH;
    const spriteCtx = sprite.getContext("2d")!;
    const inkCanvas = document.createElement("canvas");
    inkCanvas.width = IW;
    inkCanvas.height = IH;
    const ic = inkCanvas.getContext("2d")!;
    function rebuildInk() {
      ic.setTransform(1, 0, 0, 1, 0, 0);
      ic.globalCompositeOperation = "source-over";
      ic.clearRect(0, 0, IW, IH);
      ic.drawImage(sprite, 0, 0);
      // Giữ chi tiết thân thay vì tô phẳng một màu: gradient theo màu mực của
      // từng linh thú (cá voi xanh biển, rồng đỏ) cho bản "mực" ở theme sáng.
      const stops = spec.inkGrad ?? ["#1e4fa8", "#3b82f6", "#1e3a8a"];
      const inkGrad = ic.createLinearGradient(0, 0, IW, IH);
      inkGrad.addColorStop(0, stops[0]);
      inkGrad.addColorStop(0.5, stops[1]);
      inkGrad.addColorStop(1, stops[2]);
      ic.globalCompositeOperation = "source-in";
      ic.fillStyle = inkGrad;
      ic.fillRect(0, 0, IW, IH);
      ic.globalCompositeOperation = "source-over";
    }

    const glOpt = {
      premultipliedAlpha: true,
      alpha: true,
      antialias: true,
      failIfMajorPerformanceCaveat: true,
    };
    let gl: WebGLRenderingContext | null = null;
    try {
      gl = (canvas.getContext("webgl", glOpt) ||
        canvas.getContext("experimental-webgl", glOpt)) as WebGLRenderingContext | null;
    } catch {
      gl = null;
    }
    if (gl) {
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      const renderer = String(
        gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || "",
      );
      if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer)) gl = null;
    }
    let prog: WebGLProgram | null = null;
    function mkShader(type: number, source: string) {
      const s = gl!.createShader(type)!;
      gl!.shaderSource(s, source);
      gl!.compileShader(s);
      return s;
    }
    if (gl) {
      prog = gl.createProgram();
      gl.attachShader(prog!, mkShader(gl.VERTEX_SHADER, VERTEX_SHADER));
      gl.attachShader(prog!, mkShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER));
      gl.linkProgram(prog!);
      if (!gl.getProgramParameter(prog!, gl.LINK_STATUS)) gl = null;
    }
    if (!gl || !prog) {
      gl = null;
      prog = null;
    }

    const ctx2 = gl ? null : canvas.getContext("2d");
    const uc = gl ? under.getContext("2d") : ctx2;
    const fc = gl ? over.getContext("2d") : ctx2;
    if (!gl) {
      under.style.display = "none";
      over.style.display = "none";
    }
    if (!ctx2 && !uc) return;

    const uvs = new Float32Array(NV * 2);
    const xy = new Float32Array(NV * 2);
    const indices: number[] = [];
    for (let y = 0; y <= GY; y += 1) {
      for (let x = 0; x <= GX; x += 1) {
        const o = (y * (GX + 1) + x) * 2;
        uvs[o] = x / GX;
        uvs[o + 1] = y / GY;
      }
    }
    for (let y = 0; y < GY; y += 1) {
      for (let x = 0; x < GX; x += 1) {
        const a = y * (GX + 1) + x;
        const b = a + 1;
        const c = a + GX + 1;
        const d = c + 1;
        indices.push(a, b, c, b, d, c);
      }
    }

    let posBuf: WebGLBuffer | null = null;
    let texGlow: WebGLTexture | null = null;
    let texInk: WebGLTexture | null = null;
    const U: Record<string, WebGLUniformLocation | null> = {};

    function makeTexture(src: HTMLCanvasElement) {
      const t = gl!.createTexture()!;
      gl!.bindTexture(gl!.TEXTURE_2D, t);
      gl!.pixelStorei(gl!.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, src);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.LINEAR);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
      return t;
    }
    function attrib(name: string, data: Float32Array, usage: number) {
      const buf = gl!.createBuffer()!;
      const loc = gl!.getAttribLocation(prog!, name);
      gl!.bindBuffer(gl!.ARRAY_BUFFER, buf);
      gl!.bufferData(gl!.ARRAY_BUFFER, data, usage);
      gl!.enableVertexAttribArray(loc);
      gl!.vertexAttribPointer(loc, 2, gl!.FLOAT, false, 0, 0);
      return buf;
    }

    if (gl && prog) {
      attrib("a_uv", uvs, gl.STATIC_DRAW);
      posBuf = attrib("a_pos", xy, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
      // Đúng demo: bản phát sáng ở TEXTURE0, bản mực ở TEXTURE1 — shader tự trộn.
      gl.activeTexture(gl.TEXTURE0);
      texGlow = makeTexture(sprite);
      gl.activeTexture(gl.TEXTURE1);
      texInk = makeTexture(inkCanvas);
      gl.activeTexture(gl.TEXTURE0);
      ["u_res", "u_off", "u_tex", "u_tex2", "u_ft", "u_mix", "u_roll", "u_shadow"].forEach((n) => {
        U[n] = gl!.getUniformLocation(prog!, n);
      });
      gl.useProgram(prog);
      gl.uniform1i(U.u_tex, 0);
      gl.uniform1i(U.u_tex2, 1);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }

    // Nạp sprite thật (asset trong public); nếu lỗi thì vẽ lại hình dự phòng bằng Canvas. Canvas2D chỉ cần
    // vẽ lại sprite, WebGL thì phải nạp lại texture.
    function paintSprite(src: HTMLCanvasElement | HTMLImageElement, fromAsset = false) {
      spriteCtx.clearRect(0, 0, IW, IH);
      const box = fromAsset ? spec.spriteBox : undefined;
      if (box) {
        // Ảnh dựng đứng (rồng): xoay -90° để đầu về phía mũi mesh (u = 0) và
        // thân trải dọc trục u. Scale đều nên hình dạng giữ nguyên 100%.
        const s = Math.min(IW / box.h, IH / box.w);
        const ch = box.w * s;
        spriteCtx.save();
        spriteCtx.translate(0, (IH + ch) / 2);
        spriteCtx.scale(s, s);
        spriteCtx.rotate(-Math.PI / 2);
        spriteCtx.drawImage(src, box.x, box.y, box.w, box.h, 0, 0, box.w, box.h);
        spriteCtx.restore();
      } else {
        spriteCtx.drawImage(src, 0, 0, IW, IH);
      }
      rebuildInk();
      if (gl && texGlow && texInk) {
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texGlow);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sprite);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, texInk);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, inkCanvas);
        gl.activeTexture(gl.TEXTURE0);
      }
    }
    const spriteImg = new Image();
    spriteImg.onload = () => paintSprite(spriteImg, true);
    spriteImg.onerror = () => paintSprite(spec.build(), false);
    spriteImg.src = spec.sprite;

    let W = 0;
    let H = 0;
    let k = 1;
    let dpr = 1;
    let low = false;
    let dark = document.documentElement.dataset.theme !== "light";
    let prevBox: number[] | null = null;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, low ? 1 : gl ? 2 : 1.5);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas!.width = W * dpr;
      canvas!.height = H * dpr;
      if (gl) {
        under!.width = W * dpr;
        under!.height = H * dpr;
        over!.width = W * dpr;
        over!.height = H * dpr;
      }
      prevBox = null;
      if (gl) gl.viewport(0, 0, canvas!.width, canvas!.height);
      if (ctx2) ctx2.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (uc) uc.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (fc) fc.setTransform(dpr, 0, 0, dpr, 0, 0);
      k = Math.max(0.6, Math.min(1, W / 1300)) * spec.width / IW;
    }
    resize();

    function readTheme() {
      dark = document.documentElement.dataset.theme !== "light";
      const mode = dark && !low ? (spec.blendDark ?? "screen") : "normal";
      canvas!.style.mixBlendMode = mode;
      under!.style.mixBlendMode = mode;
      over!.style.mixBlendMode = mode;
    }
    readTheme();
    const themeObserver = new MutationObserver(readTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const M: Point & { t: number } = {
      x: W * 0.5,
      y: H * 0.55,
      t: -1e9,
    };
    const path: Point[] = Array.from({ length: 40 }, (_, i) => ({ x: M.x + i * 8, y: M.y }));
    const roam = { on: false, a: 0, until: 0, edgeLock: 0 };
    const head = { x: M.x, y: M.y, a: Math.PI, s: 2, w: 0 };
    const lastH = { x: head.x, y: head.y };
    const MV = { x: 0, y: 0 };
    let evGap = 16;

    function aim(event: PointerEvent) {
      const source = event.getCoalescedEvents?.().at(-1) ?? event;
      const px = source.clientX;
      const py = source.clientY;
      if (Math.hypot(px - M.x, py - M.y) < 3) return;
      const now = performance.now();
      const dt = now - M.t;
      if (dt > 0 && dt < 200) {
        const ix = (px - M.x) / (dt / 16.67);
        const iy = (py - M.y) / (dt / 16.67);
        const wv = Math.min(0.6, 0.35 * dt / 16.67);
        MV.x += (ix - MV.x) * wv;
        MV.y += (iy - MV.y) * wv;
        evGap = evGap * 0.8 + dt * 0.2;
      } else {
        MV.x = 0;
        MV.y = 0;
      }
      M.x = px;
      M.y = py;
      M.t = now;
      aura!.style.transform = `translate3d(${px - 80}px, ${py - 80}px, 0)`;
      document.documentElement.dataset.cursor = "on";
    }

    let phase = 0;
    let speedSmooth = 0;
    let roll = 0;
    let prevHead = Math.PI;
    let T = 0;
    let last = performance.now();
    const motes: Mote[] = [];
    const whiskers = [-1, 1].map((sd) => ({
      sd,
      p: Array.from({ length: 22 }, (_, q) => ({ x: M.x + q * 4, y: M.y })),
    }));
    const spineX = new Float32Array(GX + 1);
    const spineY = new Float32Array(GX + 1);
    const spineA = new Float32Array(GX + 1);

    function pathAt(s: number): [number, number] {
      for (let j = 1; j < path.length; j += 1) {
        const p0 = path[j - 1];
        const p1 = path[j];
        const len = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        if (s <= len) {
          const t = len ? s / len : 0;
          return [p0.x + (p1.x - p0.x) * t, p0.y + (p1.y - p0.y) * t];
        }
        s -= len;
      }
      const e = path[path.length - 1];
      const f = path[path.length - 2] ?? { x: e.x - 1, y: e.y };
      const dl = Math.hypot(e.x - f.x, e.y - f.y) || 1;
      return [e.x + ((e.x - f.x) / dl) * s, e.y + ((e.y - f.y) / dl) * s];
    }

    function emit(x: number, y: number, big: boolean) {
      if (motes.length > (low ? 140 : 420)) motes.shift();
      motes.push({
        x, y,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        life: 1,
        decay: 0.004 + Math.random() * 0.005,
        r: (big ? 0.9 : 0.4) + Math.random() * (big ? 1.2 : 0.8),
        seed: Math.random() * 6.28,
        star: big && Math.random() < 0.5,
      });
    }

    function step(now: number) {
      const f = Math.min((now - last) / 16.67, 3);
      last = now;
      T = now / 1000;
      const idle = now - M.t;
      const stopAfter = Math.max(25, Math.min(140, evGap * 1.8));
      let tx = 0;
      let ty = 0;
      let cap = 0;
      let cruise = 0;
      let chase = false;

      if (idle < stopAfter) {
        const ext = Math.min(idle, stopAfter) / 16.67;
        tx = M.x + MV.x * ext;
        ty = M.y + MV.y * ext;
        cap = 160;
        cruise = 2.2;
      } else if (idle < 2000) {
        const R = 90 * Math.max(0.6, Math.min(1, W / 1300));
        const th = Math.atan2(head.y - M.y, head.x - M.x) + 0.7;
        tx = M.x + Math.cos(th) * R;
        ty = M.y + Math.sin(th) * R;
        const dm = Math.hypot(head.x - M.x, head.y - M.y);
        chase = dm > R * 1.4;
        cap = chase ? Math.min(45, 2.4 + (dm - R) * 0.09) : 2.4;
        cruise = 2.2;
      } else {
        if (!roam.on) {
          roam.on = true;
          roam.a = head.a;
          roam.until = now + 1500 + Math.random() * 1500;
        }
        const lx = head.x + Math.cos(head.a) * 140;
        const ly = head.y + Math.sin(head.a) * 140;
        const mg = 70;
        const outside = lx < mg || lx > W - mg || ly < mg || ly > H - mg;
        if (outside && now > roam.edgeLock) {
          roam.a = Math.atan2(H / 2 - head.y, W / 2 - head.x) + (Math.random() - 0.5);
          roam.until = now + 2000 + Math.random() * 2500;
          roam.edgeLock = now + 1200;
        } else if (now > roam.until) {
          roam.a = wrap(head.a + (Math.random() < 0.5 ? -1 : 1) * (0.61 + Math.random() * 1.48));
          roam.until = now + 2000 + Math.random() * 2500;
        }
        tx = head.x + Math.cos(roam.a) * 300;
        ty = head.y + Math.sin(roam.a) * 300;
        cap = 2.6;
        cruise = 2.5;
      }
      if (idle < 2000) roam.on = false;

      const ddx = tx - head.x;
      const ddy = ty - head.y;
      const dist = Math.hypot(ddx, ddy);
      const active = idle < stopAfter;
      let da: number;
      let desiredVelocity = 0;
      if (active) {
        const kp = 0.16 + Math.min(0.14, Math.max(0, dist - 150) / 2500);
        const vdx = MV.x + ddx * kp;
        const vdy = MV.y + ddy * kp;
        desiredVelocity = Math.hypot(vdx, vdy);
        da = desiredVelocity > 0.05 ? wrap(Math.atan2(vdy, vdx) - head.a) : 0;
      } else {
        da = wrap(Math.atan2(ddy, ddx) - head.a);
      }

      const Rmin = 0.2 * IW * k;
      let wmax = Math.min(0.45, Math.max(head.s, 2) / Rmin);
      if (roam.on) wmax = Math.min(wmax, 0.03);
      const wDes = Math.max(-wmax, Math.min(wmax, da * 0.5));
      head.w += (wDes - head.w) * (1 - Math.pow(0.5, f));
      head.a = wrap(head.a + head.w * f);

      let sDes: number;
      if (active) {
        sDes = Math.max(0.3, Math.min(cap, desiredVelocity * Math.max(0.12, Math.cos(da))));
      } else {
        const align = Math.max(0, Math.cos(da));
        sDes = roam.on
          ? cruise
          : Math.max(cruise * (0.6 + 0.4 * align), Math.min(cap, dist * 0.24 * align));
      }
      const rate = sDes > head.s
        ? 0.35
        : active
          ? Math.abs(da) > Math.PI / 2 ? 0.25 : 0.15
          : chase ? 0.12 : 0.06;
      const dS = (sDes - head.s) * (1 - Math.pow(1 - rate, f));
      head.s += sDes > head.s
        ? Math.min(dS, (3.2 + Math.max(0, dist - 120) * 0.04) * f)
        : dS;
      head.x += Math.cos(head.a) * head.s * f;
      head.y += Math.sin(head.a) * head.s * f;
      const moved = Math.hypot(head.x - lastH.x, head.y - lastH.y);
      speedSmooth += (moved / f - speedSmooth) * 0.2;
      lastH.x = head.x;
      lastH.y = head.y;

      if (path.length < 2 || Math.hypot(head.x - path[1].x, head.y - path[1].y) > 2) {
        path.unshift({ x: head.x, y: head.y });
      }
      path[0].x = head.x;
      path[0].y = head.y;
      const bodyLength = IW * k;
      let total = 0;
      for (let j = 1; j < path.length; j += 1) {
        total += Math.hypot(path[j].x - path[j - 1].x, path[j].y - path[j - 1].y);
        if (total > bodyLength * 1.6) {
          path.length = j + 1;
          break;
        }
      }

      const seg = bodyLength / GX;
      const n0 = Math.round(NOSE_U * GX);
      const raw: [number, number][] = [];
      for (let j = n0; j <= GX; j += 1) raw.push(pathAt((j - n0) * seg));
      const heading = head.a;
      spineX[n0] = head.x;
      spineY[n0] = head.y;
      spineA[n0] = heading;
      for (let j = n0 + 1; j <= GX; j += 1) {
        const r = raw[j - n0];
        const want = Math.atan2(spineY[j - 1] - r[1], spineX[j - 1] - r[0]);
        const aj = spineA[j - 1] + clamp(wrap(want - spineA[j - 1]), -0.085, 0.085);
        spineA[j] = aj;
        spineX[j] = spineX[j - 1] - Math.cos(aj) * seg;
        spineY[j] = spineY[j - 1] - Math.sin(aj) * seg;
      }
      for (let pass = 0; pass < 4; pass += 1) {
        for (let j = n0 + 1; j < GX; j += 1) {
          spineA[j] += wrap((spineA[j - 1] + spineA[j + 1]) / 2 - spineA[j]) * 0.5;
        }
        spineA[GX] = spineA[GX - 1] + wrap(spineA[GX] - spineA[GX - 1]) * 0.8;
      }
      for (let j = n0 + 1; j <= GX; j += 1) {
        const st = clamp((j / GX - 0.6) / 0.4, 0, 1);
        const sg = seg * (1 + 0.55 * st * st * (3 - 2 * st));
        spineX[j] = spineX[j - 1] - Math.cos(spineA[j]) * sg;
        spineY[j] = spineY[j - 1] - Math.sin(spineA[j]) * sg;
      }
      for (let j = n0 - 1; j >= 0; j -= 1) {
        spineA[j] = heading;
        spineX[j] = spineX[j + 1] + Math.cos(heading) * seg;
        spineY[j] = spineY[j + 1] + Math.sin(heading) * seg;
      }

      const turn = wrap(heading - prevHead) / f;
      prevHead = heading;
      roll += (clamp(turn * 9, -1, 1) - roll) * Math.min(1, 0.12 * f);
      phase += (0.045 + Math.min(speedSmooth, 25) * 0.009) * f;

      const amp = (roam.on ? 1.1 : 2.6) + Math.min(speedSmooth, 25) * 0.22;
      const squash = 1 - 0.28 * Math.abs(roll);
      for (let j = 0; j <= GX; j += 1) {
        const u = j / GX;
        // Sprite thật có thể chỉ chiếm một phần trục u (rồng ~0.64): nén thang
        // u về [0,1] để phần thân nhìn thấy uốn lượn đúng bằng con cá.
        const ue = Math.min(1, u / span);
        const ca = Math.cos(spineA[j]);
        const sa = Math.sin(spineA[j]);
        const nx = Math.sin(spineA[j]);
        const ny = -Math.cos(spineA[j]);
        const lat = amp * Math.pow(ue, 2.2) * Math.sin(phase - ue * 3.6);
        const finU = Math.max(0, 1 - Math.abs(ue - 0.33) / 0.14);
        for (let yy = 0; yy <= GY; yy += 1) {
          const v = yy / GY;
          let off = (v - AXIS_V) * IH * k;
          const side = Math.abs(v - AXIS_V);
          const fin = finU * Math.max(0, (side - 0.12) / 0.38);
          off *= squash * (1 + 0.22 * fin * Math.sin(phase * 0.8));
          const tend = Math.max(0, (ue - 0.45) / 0.55) * Math.min(1, side / 0.12);
          const wob = tend * 2.2 * Math.sin(T * 1.5 - ue * 9 + v * 6);
          const o = (yy * (GX + 1) + j) * 2;
          xy[o] = spineX[j] + nx * (off + lat + wob) - ca * tend * 1.2 * Math.sin(T * 1.2 + v * 7);
          xy[o + 1] = spineY[j] + ny * (off + lat + wob) - sa * tend * 1.2 * Math.sin(T * 1.2 + v * 7);
        }
      }

      const wj = Math.round(0.07 * GX);
      const wl = 5.2 * k * IW / 175;
      whiskers.forEach((wk) => {
        const p = wk.p;
        const a0 = spineA[wj];
        const side = 0.05 * IH * k * wk.sd;
        let rxp = spineX[wj] + Math.sin(a0) * side;
        let ryp = spineY[wj] - Math.cos(a0) * side;
        p[0].x = rxp;
        p[0].y = ryp;
        for (let q = 1; q < p.length; q += 1) {
          const pt = p[q];
          const pr = p[q - 1];
          const ra = a0 + Math.PI + wk.sd * (1.45 - 0.85 * Math.min(1, q / 12) + 0.12 * Math.sin(T * 1.4 - q * 0.3 + wk.sd));
          rxp += Math.cos(ra) * wl;
          ryp += Math.sin(ra) * wl;
          const pull = 1 - Math.pow(1 - 0.3 * Math.pow(1 - q / p.length, 0.5), f);
          pt.x += (rxp - pt.x) * pull;
          pt.y += (ryp - pt.y) * pull;
          const ex = pt.x - pr.x;
          const ey = pt.y - pr.y;
          const el = Math.hypot(ex, ey) || 1;
          pt.x = pr.x + (ex / el) * wl;
          pt.y = pr.y + (ey / el) * wl;
        }
      });

      const count = (0.6 + Math.min(8, speedSmooth * 0.4)) * (low ? 0.4 : 1);
      for (let e = 0; e < count * f; e += 1) {
        const ju = Math.min(GX, Math.round((0.2 + Math.pow(Math.random(), 0.6) * 0.8) * span * GX));
        const vv = (Math.random() - 0.5) * 0.5 * IH * k;
        emit(
          spineX[ju] + Math.sin(spineA[ju]) * vv,
          spineY[ju] - Math.cos(spineA[ju]) * vv,
          Math.random() < 0.25,
        );
      }
      for (let i = motes.length - 1; i >= 0; i -= 1) {
        const m = motes[i];
        m.x += m.vx * f;
        m.y += m.vy * f;
        m.vx *= Math.pow(0.985, f);
        m.vy *= Math.pow(0.985, f);
        m.life -= m.decay * f;
        if (m.life <= 0) motes.splice(i, 1);
      }
    }

    let buf2: HTMLCanvasElement | null = null;
    let bctx: CanvasRenderingContext2D | null = null;
    function draw2d() {
      let x0 = 1e9;
      let y0 = 1e9;
      let x1 = -1e9;
      let y1 = -1e9;
      for (let i = 0; i < xy.length; i += 2) {
        if (xy[i] < x0) x0 = xy[i];
        if (xy[i] > x1) x1 = xy[i];
        if (xy[i + 1] < y0) y0 = xy[i + 1];
        if (xy[i + 1] > y1) y1 = xy[i + 1];
      }
      x0 = Math.floor(x0 - 4);
      y0 = Math.floor(y0 - 4);
      const bw = Math.ceil((x1 + 4 - x0) * dpr);
      const bh = Math.ceil((y1 + 4 - y0) * dpr);
      if (!buf2) {
        buf2 = document.createElement("canvas");
        bctx = buf2.getContext("2d");
      }
      if (bctx && (buf2.width < bw || buf2.height < bh)) {
        buf2.width = Math.max(buf2.width, bw);
        buf2.height = Math.max(buf2.height, bh);
      }
      if (!bctx) return;
      bctx.setTransform(1, 0, 0, 1, 0, 0);
      bctx.clearRect(0, 0, bw, bh);
      bctx.globalCompositeOperation = "lighter";
      const sheet = dark ? sprite : inkCanvas;
      const stride = low ? 4 : 2;
      const lastRow = GY * (GX + 1) * 2;
      const X = (o: number) => (xy[o] - x0) * dpr;
      const Y = (o: number) => (xy[o + 1] - y0) * dpr;

      function tri(u0: number, v0: number, u1: number, v1: number, u2: number, v2: number,
        ax: number, ay: number, bx: number, by: number, cx: number, cy2: number) {
        const d = u0 * (v1 - v2) + u1 * (v2 - v0) + u2 * (v0 - v1);
        if (!d) return;
        const a = (ax * (v1 - v2) + bx * (v2 - v0) + cx * (v0 - v1)) / d;
        const c = (ax * (u2 - u1) + bx * (u0 - u2) + cx * (u1 - u0)) / d;
        const e = (ax * (u1 * v2 - u2 * v1) + bx * (u2 * v0 - u0 * v2) + cx * (u0 * v1 - u1 * v0)) / d;
        const b2 = (ay * (v1 - v2) + by * (v2 - v0) + cy2 * (v0 - v1)) / d;
        const d2 = (ay * (u2 - u1) + by * (u0 - u2) + cy2 * (u1 - u0)) / d;
        const f2 = (ay * (u1 * v2 - u2 * v1) + by * (u2 * v0 - u0 * v2) + cy2 * (u0 * v1 - u1 * v0)) / d;
        bctx!.save();
        bctx!.setTransform(1, 0, 0, 1, 0, 0);
        bctx!.beginPath();
        bctx!.moveTo(ax, ay);
        bctx!.lineTo(bx, by);
        bctx!.lineTo(cx, cy2);
        bctx!.closePath();
        bctx!.clip();
        bctx!.setTransform(a, b2, c, d2, e, f2);
        bctx!.drawImage(sheet, 0, 0);
        bctx!.restore();
      }

      for (let j = 0; j < GX; j += stride) {
        const j1 = Math.min(GX, j + stride);
        const t0 = j * 2;
        const t1 = j1 * 2;
        const b0 = lastRow + j * 2;
        const b1 = lastRow + j1 * 2;
        const su0 = (j * IW) / GX;
        const su1 = (j1 * IW) / GX;
        tri(su0, 0, su1, 0, su0, IH, X(t0), Y(t0), X(t1), Y(t1), X(b0), Y(b0));
        tri(su1, 0, su1, IH, su0, IH, X(t1), Y(t1), X(b1), Y(b1), X(b0), Y(b0));
      }
      ctx2!.setTransform(1, 0, 0, 1, 0, 0);
      if (!dark && !low) {
        ctx2!.globalAlpha = 0.14;
        ctx2!.drawImage(buf2!, 0, 0, bw, bh, Math.round((x0 + 9) * dpr), Math.round((y0 + 15) * dpr), bw, bh);
      }
      ctx2!.globalAlpha = dark ? 1 : 0.88;
      ctx2!.drawImage(buf2!, 0, 0, bw, bh, Math.round(x0 * dpr), Math.round(y0 * dpr), bw, bh);
      ctx2!.globalAlpha = 1;
      ctx2!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function curBox() {
      let x0 = 1e9;
      let y0 = 1e9;
      let x1 = -1e9;
      let y1 = -1e9;
      for (let i = 0; i < xy.length; i += 2) {
        if (xy[i] < x0) x0 = xy[i];
        if (xy[i] > x1) x1 = xy[i];
        if (xy[i + 1] < y0) y0 = xy[i + 1];
        if (xy[i + 1] > y1) y1 = xy[i + 1];
      }
      whiskers.forEach((wk) => wk.p.forEach((q) => {
        if (q.x < x0) x0 = q.x;
        if (q.x > x1) x1 = q.x;
        if (q.y < y0) y0 = q.y;
        if (q.y > y1) y1 = q.y;
      }));
      motes.forEach((m) => {
        if (m.x < x0) x0 = m.x;
        if (m.x > x1) x1 = m.x;
        if (m.y < y0) y0 = m.y;
        if (m.y > y1) y1 = m.y;
      });
      return [x0 - 30, y0 - 30, x1 + 30, y1 + 30];
    }

    let lastFrame = performance.now();
    let dtAvg = 16.7;
    let nFrames = 0;
    let rafId = 0;

    function frame(now: number) {
      const dtTot = Math.min(now - lastFrame, 400);
      lastFrame = now;
      nFrames += 1;
      if (nFrames > 5) dtAvg += (dtTot - dtAvg) * 0.05;
      if (!low && nFrames > 90 && dtAvg > 30) {
        low = true;
        resize();
        readTheme();
      }
      const nSub = Math.max(1, Math.min(6, Math.ceil(dtTot / 25)));
      for (let si = 1; si <= nSub; si += 1) step(now - dtTot + (dtTot * si) / nSub);

      if (gl && prog) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, xy);
        gl.uniform2f(U.u_res, W, H);
        gl.uniform1f(U.u_ft, T % 1000);
        gl.uniform1f(U.u_roll, roll);
        gl.uniform1f(U.u_mix, dark ? 0 : 1);
        if (!dark && !low) {
          // Bóng đổ phía dưới tạo chiều sâu — chỉ ở nền sáng (u_mix = 1), như demo.
          gl.uniform1f(U.u_shadow, 1);
          gl.uniform2f(U.u_off, 9, 15);
          gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
        }
        gl.uniform1f(U.u_shadow, 0);
        gl.uniform2f(U.u_off, 0, 0);
        gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
        uc!.clearRect(0, 0, W, H);
        fc!.clearRect(0, 0, W, H);
      } else if (ctx2) {
        ctx2.setTransform(1, 0, 0, 1, 0, 0);
        if (prevBox) {
          ctx2.clearRect(
            Math.floor(prevBox[0] * dpr),
            Math.floor(prevBox[1] * dpr),
            Math.ceil((prevBox[2] - prevBox[0]) * dpr),
            Math.ceil((prevBox[3] - prevBox[1]) * dpr),
          );
        } else {
          ctx2.clearRect(0, 0, canvas!.width, canvas!.height);
        }
        ctx2.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx2.globalCompositeOperation = "source-over";
      }

      if (uc) {
        uc.lineCap = "butt";
        const wc = dark ? spec.whisker.dark : spec.whisker.light;
        whiskers.forEach((wk) => {
          const p = wk.p;
          const n = p.length;
          const pts: [number, number][] = [];
          for (let q = 0; q < n; q += 1) {
            const a = p[Math.max(0, q - 1)];
            const b = p[Math.min(n - 1, q + 1)];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dl = Math.hypot(dx, dy) || 1;
            const w = Math.sin(T * 2.6 - q * 0.45 + wk.sd) * q * 0.22;
            pts.push([p[q].x - (dy / dl) * w, p[q].y + (dx / dl) * w]);
          }
          uc.lineJoin = "round";
          for (let pass = 0; pass < 2; pass += 1) {
            for (let seg3 = 0; seg3 < 6; seg3 += 1) {
              const q0 = Math.floor((seg3 * (n - 1)) / 6);
              const q1 = Math.floor(((seg3 + 1) * (n - 1)) / 6);
              const tq = 1 - (q0 + q1) / 2 / n;
              uc.strokeStyle = `rgba(${wc},${pass ? 0.6 * Math.pow(tq, 0.8) : 0.1 * tq})`;
              uc.lineWidth = pass ? 1.6 * tq + 0.4 : 5 * tq + 1;
              uc.beginPath();
              uc.moveTo(pts[q0][0], pts[q0][1]);
              for (let q = q0 + 1; q <= q1; q += 1) uc.lineTo(pts[q][0], pts[q][1]);
              uc.stroke();
            }
          }
        });
      }

      if (!gl && ctx2) draw2d();

      if (fc) {
        fc.globalCompositeOperation = dark ? "lighter" : "source-over";
        const rgb = dark ? spec.mote.dark : spec.mote.light;
        motes.forEach((m) => {
          const tw = 0.55 + 0.45 * Math.sin(T * 9 + m.seed);
          const al = m.life * tw * (dark ? 0.85 : 0.7);
          fc.fillStyle = `rgba(${rgb},${al})`;
          fc.beginPath();
          fc.arc(m.x, m.y, m.r * (0.7 + 0.3 * tw), 0, Math.PI * 2);
          fc.fill();
          if (m.star) {
            const L = m.r * 4 * tw;
            fc.strokeStyle = `rgba(${rgb},${al * 0.7})`;
            fc.lineWidth = 0.6;
            fc.beginPath();
            fc.moveTo(m.x - L, m.y);
            fc.lineTo(m.x + L, m.y);
            fc.moveTo(m.x, m.y - L);
            fc.lineTo(m.x, m.y + L);
            fc.stroke();
          }
        });
        fc.globalCompositeOperation = "source-over";
        if (!gl) prevBox = curBox();
      }

      rafId = requestAnimationFrame(frame);
    }

    function handleVisibility() {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!rafId) {
        last = performance.now();
        lastFrame = last;
        rafId = requestAnimationFrame(frame);
      }
    }
    function handleLeave() {
      delete document.documentElement.dataset.cursor;
    }

    window.addEventListener("pointermove", aim, { passive: true });
    window.addEventListener("pointerdown", aim, { passive: true });
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("blur", handleLeave);
    document.addEventListener("pointerleave", handleLeave);
    document.addEventListener("visibilitychange", handleVisibility);
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      themeObserver.disconnect();
      window.removeEventListener("pointermove", aim);
      window.removeEventListener("pointerdown", aim);
      window.removeEventListener("resize", resize);
      window.removeEventListener("blur", handleLeave);
      document.removeEventListener("pointerleave", handleLeave);
      document.removeEventListener("visibilitychange", handleVisibility);
      handleLeave();
    };
  }, [kind]);

  // Chưa đồng bộ xong hoặc người dùng tắt cursor: không render gì cả.
  if (kind === null || kind === "off") return null;

  // Loại "target": vòng ngắm spring riêng, không dùng engine mesh linh thú.
  if (kind === "target") return <TargetCursor />;

  return (
    <div className="cursor-follower" key={kind} aria-hidden="true">
      <canvas className="whale-layer" ref={underRef} />
      <canvas className="whale-canvas" ref={canvasRef} />
      <canvas className="whale-layer" ref={overRef} />
      <span className="cursor-aura" ref={auraRef} />
    </div>
  );
}
