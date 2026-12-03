import katex from "katex";

/**
 * Render công thức toán học ngay trên server bằng KaTeX (không gọi CDN).
 * - <code> chứa biểu thức toán/Lý → KaTeX inline.
 * - <pre><code> (Python/SQL/HTML) được giữ nguyên, không đổi thành công thức.
 * - Admin có thể viết trực tiếp $...$ hoặc $$...$$ trong nội dung HTML.
 * - renderMathText chỉ biến các đoạn có dấu hiệu toán học rõ ràng thành công thức,
 *   không biến từng chữ cái trong câu tiếng Việt thành ký hiệu toán.
 */

const ENTITY_MAP: Record<string, string> = {
  "&gt;": ">", "&lt;": "<", "&amp;": "&", "&quot;": '"', "&apos;": "'", "&nbsp;": " ",
  "&ne;": "≠", "&minus;": "−", "&times;": "×", "&divide;": "÷", "&phi;": "φ",
  "&le;": "≤", "&ge;": "≥", "&int;": "∫", "&sum;": "Σ", "&infin;": "∞",
};

function decodeEntities(value: string): string {
  return value.replace(/&(?:#x([0-9a-f]+)|#(\d+)|[a-z]+);/gi, (match, hex: string | undefined, dec: string | undefined) => {
    if (hex) {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    if (dec) {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    return ENTITY_MAP[match.toLowerCase()] ?? match;
  });
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Chỉ giữ HTML hiển thị đề: không chấp nhận script, style, sự kiện JS hay ảnh lạ. */
function sanitizeHtml(value: string): string {
  return value
    .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, "")
    .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "")
    .replace(/<img\b([^>]*)>/gi, (full, attrs: string) => {
      const match = /\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(attrs);
      const src = match?.[1] ?? match?.[2] ?? match?.[3] ?? "";
      return /^\/exam-assets\/|^https:\/\/toanmath\.com\//.test(src) ? `<img${attrs}>` : "";
    });
}

function group(value: string): string {
  return value.length === 1 ? value : `{${value}}`;
}

const SUB_MAP: Record<string, string> = {
  "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4",
  "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9",
  "ₙ": "n", "ᵢ": "i", "ₐ": "a", "ᵇ": "b", "₊": "+", "₋": "-",
};
const SUP_MAP: Record<string, string> = {
  "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4",
  "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9",
  "ⁿ": "n", "⁺": "+", "⁻": "-", "ˣ": "x", "ᵏ": "k",
};

const SKIP_CODE = /\b(?:def|return|if|elif|else|for|while|break|continue|try|except|with|import|from|print|input|open|len|append|sort|splitlines|split|join|strip|replace|enumerate|zip|sorted|type|assert|int|float|str|bool|list|dict|tuple|set|range|target|mid|encoding|SELECT|FROM|WHERE|JOIN|COUNT|SUM|ORDER\s+BY|Khóa|khóa)\b/i;
const SKIP_OPERATOR = /(?:==|!=|<=|>=|\/\/|\*\*|<<|>>|=>|f"|https?:\/)/;
const MATH_HINT = /[=<>≤≥≠≈⇔↔⇒⟹→↑↓⊥∥∠⊂⊃∈∉∅∀∃∘⊗‖⌊⌋⌈⌉≡≃∽∝±∓∫∑∏∂∇ΣΔ∞√^_\/+\-−–×·÷|₀₁₂₃₄₅₆₇₈₉ₙᵢₐᵇ₊₋⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁺⁻ˣᵏ\\]|\u0305/;
const SINGLE_LETTER = /^[A-Za-zΩβελφπωℝ]$/;
const SINGLE_SYMBOL = /^(?:ℝ|∞|Ω|ω|λ|β|ε|φ|Δ|Σ|∫|∂|∇|±|∓|∅|−)$/;
const FUNCTION_NAME = /(?:^|[^A-Za-z\\])(?:log|ln|lg|cos|sin|tan|lim)(?![A-Za-z])/;
const FUNCTION_CALL = /\b[A-Za-z]'{0,2}\s*\([^)]*\)/;
const DERIVATIVE = /'\s*$/;
const IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_]{2,}$/;
const LONE_PUNCT = /^[\^_+*\-−–/=<>≤≥≠≈⇔→∝±∓|.,:;()\[\]{}]+$/;
const HTML_TAG = /^<\/?[A-Za-z][^>]*>$/;

const SYMBOL_REPLACEMENTS: Array<[RegExp, string]> = [
  [/·/g, "\\cdot "], [/÷/g, "\\div "], [/×/g, "\\times "],
  [/∝/g, "\\propto "], [/⇔/g, "\\Leftrightarrow "], [/↔/g, "\\leftrightarrow "],
  [/⇒/g, "\\Rightarrow "], [/⟹/g, "\\Longrightarrow "], [/→/g, "\\to "],
  [/↑/g, "\\uparrow "], [/↓/g, "\\downarrow "], [/≈/g, "\\approx "],
  [/≤/g, "\\le "], [/≥/g, "\\ge "], [/≠/g, "\\ne "], [/≡/g, "\\equiv "],
  [/≃/g, "\\simeq "], [/∽/g, "\\sim "],
  [/∪/g, "\\cup "], [/∩/g, "\\cap "], [/∅/g, "\\varnothing "],
  [/∈/g, "\\in "], [/∉/g, "\\notin "], [/⊂/g, "\\subset "], [/⊃/g, "\\supset "],
  [/∀/g, "\\forall "], [/∃/g, "\\exists "], [/∘/g, "\\circ "], [/⊗/g, "\\otimes "],
  [/∧/g, "\\land "], [/∨/g, "\\lor "], [/¬/g, "\\neg "], [/⊕/g, "\\oplus "],
  [/∞/g, "\\infty "], [/∫/g, "\\int "], [/∑/g, "\\sum "], [/∏/g, "\\prod "],
  [/∂/g, "\\partial "], [/∇/g, "\\nabla "], [/√/g, "\\sqrt "],
  [/ℝ/g, "\\mathbb{R} "], [/Δ/g, "\\Delta "], [/Ω/g, "\\Omega "],
  [/ω/g, "\\omega "], [/λ/g, "\\lambda "], [/β/g, "\\beta "],
  [/ε/g, "\\varepsilon "], [/φ/g, "\\varphi "], [/π/g, "\\pi "],
  [/µ/g, "\\mu "], [/½/g, "\\frac{1}{2}"], [/‖/g, "\\| "],
  [/⊥/g, "\\perp "], [/∥/g, "\\parallel "], [/∠/g, "\\angle "],
  [/°/g, "^\\circ "], [/⌊/g, "\\lfloor "], [/⌋/g, "\\rfloor "],
  [/⌈/g, "\\lceil "], [/⌉/g, "\\rceil "], [/⋯/g, "\\cdots "],
  [/−/g, "-"], [/–/g, "-"], [/±/g, "\\pm "], [/∓/g, "\\mp "],
];

const FUNCTION_REPLACEMENTS: Array<[RegExp, string]> = [
  [/(^|[^A-Za-z\\])log(?![A-Za-z])/g, "$1\\log"],
  [/(^|[^A-Za-z\\])ln(?![A-Za-z])/g, "$1\\ln"],
  [/(^|[^A-Za-z\\])lg(?![A-Za-z])/g, "$1\\lg"],
  [/(^|[^A-Za-z\\])cos(?![A-Za-z])/g, "$1\\cos"],
  [/(^|[^A-Za-z\\])sin(?![A-Za-z])/g, "$1\\sin"],
  [/(^|[^A-Za-z\\])tan(?![A-Za-z])/g, "$1\\tan"],
  [/(^|[^A-Za-z\\])lim(?![A-Za-z])/g, "$1\\lim"],
];

// Đơn vị được đưa vào \text{...} để KaTeX không hiểu nhầm là tích của biến.
const TEXT_WORDS: Array<[RegExp, string]> = [
  [/\bXOR\b/g, "\\text{XOR}"], [/\bAND\b/g, "\\text{AND}"],
  [/\bOR\b/g, "\\text{OR}"], [/\bNOT\b/g, "\\text{NOT}"],
  [/\bhoặc\b/g, "\\text{hoặc}"], [/\bvà\b/g, "\\text{và}"],
  [/\brad\/s\b/g, "\\text{rad/s}"], [/\bm\/s²\b/g, "\\text{m/s}^2"],
  [/\bm\/s\b/g, "\\text{m/s}"], [/\bHz\b/g, "\\text{Hz}"],
  [/\bkHz\b/g, "\\text{kHz}"], [/\bMHz\b/g, "\\text{MHz}"],
  [/\bkg\b/g, "\\text{kg}"], [/\bcm\b/g, "\\text{cm}"],
  [/\bmm\b/g, "\\text{mm}"], [/\bnm\b/g, "\\text{nm}"],
  [/\beV\b/g, "\\text{eV}"], [/\bdB\b/g, "\\text{dB}"],
  [/\bbyte\b/g, "\\text{byte}"], [/\bbit\b/g, "\\text{bit}"],
  [/\bKB\b/g, "\\text{KB}"], [/\bMB\b/g, "\\text{MB}"],
  [/\bGB\b/g, "\\text{GB}"],
];

const FRACTION_TOKEN = String.raw`([A-Za-z0-9]+(?:_\{[^{}]+\})?|\\[A-Za-z]+(?:_\{[^{}]+\})?|\([^()]*\))`;

/** Đổi biểu thức thuần Unicode sang LaTeX. Trả null nếu đoạn đó không phải toán. */
function toLatex(raw: string): string | null {
  let value = decodeEntities(raw).trim();
  if (!value || value.length > 220 || /[\n`]/.test(value)) return null;
  if (HTML_TAG.test(value) || LONE_PUNCT.test(value)) return null;
  if (SKIP_CODE.test(value) || SKIP_OPERATOR.test(value)) return null;

  const hasMathSyntax =
    MATH_HINT.test(value) || SINGLE_LETTER.test(value) || SINGLE_SYMBOL.test(value) ||
    FUNCTION_NAME.test(value) || FUNCTION_CALL.test(value) || DERIVATIVE.test(value);
  if (!hasMathSyntax) return null;
  if (IDENTIFIER.test(value) && !MATH_HINT.test(value) && !FUNCTION_NAME.test(value) && !FUNCTION_CALL.test(value)) return null;

  // Ký hiệu hạt nhân ^A_Z X.
  value = value.replace(/^\^\s*([A-Za-z0-9]+)\s*_\s*([A-Za-z0-9]+)\s*([A-Za-z])$/,
    (_match, mass: string, atomic: string, element: string) => `^{${mass}}_{${atomic}}\\mathrm{${element}}`);

  // Chỉ số dưới/trên dạng Unicode.
  value = value.replace(/[₀₁₂₃₄₅₆₇₈₉ₙᵢₐᵇ₊₋]+/g,
    (match) => `_${group([...match].map((char) => SUB_MAP[char] ?? char).join(""))}`);
  value = value.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁺⁻ˣᵏ]+/g,
    (match) => `^${group([...match].map((char) => SUP_MAP[char] ?? char).join(""))}`);

  // Chỉ số dưới/trên viết bằng ASCII.
  value = value.replace(/\^\(([^()]*)\)/g, "^{$1}");
  value = value.replace(/_\(([^()]*)\)/g, "_{$1}");
  value = value.replace(/_\{([^{}]*)\}/g, (match) => match);
  value = value.replace(/_([A-Za-z0-9]+)/g, "_{$1}");
  value = value.replace(/\^\{([^{}]*)\}/g, (match) => match);
  value = value.replace(/\^([A-Za-z0-9]+)/g, "^{$1}");

  // Chỉ số có tiếng Việt: đưa vào \text{...} để KaTeX không báo lỗi.
  value = value
    .replace(/_con lắc/g, "_{\\text{con lắc}}")
    .replace(/_lò xo/g, "_{\\text{lò xo}}")
    .replace(/_nguồn/g, "_{\\text{nguồn}}")
    .replace(/_dây/g, "_{\\text{dây}}")
    .replace(/_vân/g, "_{\\text{vân}}")
    .replace(/_đ/g, "_{\\text{đ}}");

  // Căn thức.
  value = value.replace(/√\(([^()]*)\)/g, "\\sqrt{$1}");
  value = value.replace(/√\[([^\]]*)\]/g, "\\sqrt{$1}");
  value = value.replace(/√([A-Za-z0-9]+)/g, "\\sqrt{$1}");

  // Gạch ngang trên chữ (P(A̅)).
  value = value.replace(/([A-Za-z])\u0305/g, "\\bar{$1}");

  // Đổi tên hàm trước khi đổi ký hiệu, tránh "\cdot" + "sin" → "\cdotsin".
  for (const [pattern, replacement] of FUNCTION_REPLACEMENTS) value = value.replace(pattern, replacement);
  for (const [pattern, replacement] of SYMBOL_REPLACEMENTS) value = value.replace(pattern, replacement);
  for (const [pattern, replacement] of TEXT_WORDS) value = value.replace(pattern, replacement);

  // Giữ \text{}, \sqrt{}, \frac{} lại trong lúc đổi phân số a/b.
  const protectedParts: string[] = [];
  const protect = (match: string): string => {
    protectedParts.push(match);
    return `\u0002P${protectedParts.length - 1}\u0002`;
  };
  value = value.replace(/\\text\{[^{}]*\}/g, protect);
  value = value.replace(/\\sqrt\{[^{}]*\}/g, protect);
  value = value.replace(/\\frac\{[^{}]+\}\{[^{}]+\}/g, protect);
  value = value.replace(/\\(?:ln|lg)\d+/g, protect);
  value = value.replace(/[0-9]+\\[A-Za-z]+/g, protect);
  value = value.replace(/[A-Za-z]\^\{[^{}]+\}/g, protect);
  value = value.replace(new RegExp(`${FRACTION_TOKEN}\\s*\\/\\s*${FRACTION_TOKEN}`, "g"), "\\frac{$1}{$2}");
  value = value.replace(/\u0002P(\d+)\u0002/g, (_match, index: string) => protectedParts[Number(index)] ?? "");

  return value;
}

function renderTex(tex: string, displayMode = false): string {
  try {
    return katex.renderToString(tex, {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: false,
      output: "html",
    });
  } catch {
    return `<code>${escapeHtml(tex)}</code>`;
  }
}

/** Biến nội dung HTML thành HTML có công thức KaTeX. */
export function renderMathHtml(html: string): string {
  const preBlocks: string[] = [];
  let output = sanitizeHtml(html).replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/gi, (block) => {
    preBlocks.push(block);
    return `\u0000PRE${preBlocks.length - 1}\u0000`;
  });

  output = output.replace(/<code(?:\s[^>]*)?>([\s\S]*?)<\/code>/gi, (full, inner: string) => {
    const tex = toLatex(inner);
    return tex ? renderTex(tex) : full;
  });

  output = output.replace(/\$\$([\s\S]+?)\$\$/g, (_match, tex: string) => renderTex(tex.trim(), true));
  output = output.replace(/\$([^$\n]+?)\$/g, (_match, tex: string) => renderTex(tex.trim()));

  return output.replace(/\u0000PRE(\d+)\u0000/g, (_match, index: string) => preBlocks[Number(index)] ?? "");
}

// Chỉ quét các chuỗi có dấu hiệu toán học; chữ cái đơn lẻ trong tiếng Việt không được render.
// Đứng ở ranh giới từ: không bắt đầu giữa một từ tiếng Việt ("Tính" → "nh", "vào" → "o").
// Lookahead bên phải giúp bỏ đuôi là một phần của từ tiếp theo.
const MATH_RUN_RE = /(?<![\p{L}\p{M}_])[A-Za-z0-9Ωβελφπωℝµ½₀₁₂₃₄₅₆₇₈₉ₙᵢₐᵇ₊₋⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁺⁻ˣᵏ\\^_{}()\[\]+\-−–*\/×·÷=≠≤≥≈⇔→∝±∓∫∑∏∂∇ΣΔ∞√∪∩∅∧∨¬⊕∈∉⊂⊃∀∃∘⊗‖⊥∥∠°⌊⌋⌈⌉≡≃∽|.,:;\t ]+(?![\p{L}\p{M}_])/gu;

const CODE_LINE_RE = /print\(|\b(?:def|for|while|if|elif|else|return|import|from|range|input|open|SELECT|WHERE)\b|^\s{4,}\S/;

// Cụm từ dẫn dắt thường gặp trong đề: đứng đầu đoạn quét nhưng không phải công thức.
const LEADING_PROSE_RE = /^(?:cho|tinh|giai|tim|biet|cau|biet|trong|voi|theo|dung|xet|ap|bang|cac|mot|hai|ba|bon|nam|sau|bay|tam|chin|muoi|khong|co|la|va|cua|tai|neu|thi|tren|duoi|ngoai|truoc|day|vi|do|nen|de|ta|he|gia|su|tap)\s+/i;

function looksLikeMath(run: string): boolean {
  const value = run.trim();
  if (!value || value.length > 200) return false;
  if (SKIP_CODE.test(value) || SKIP_OPERATOR.test(value) || HTML_TAG.test(value)) return false;
  if (/^[\p{L}\s]+$/u.test(value)) return false;
  if (/^[\p{L}\s]*\d+[.)\],;\s]*$/u.test(value)) return false; // "Câu 1", "Năm 2025", "1."

  const hasOperator = /[=≠≤≥≈⇔⇔→∝+\-−–*/×·÷<>]/.test(value);
  const hasStrongSymbol = /[0-9Ωβελφπωℝµ½∫∑∏∂∇ΣΔ∞√∪∩∅∧∨¬⊕∈∉⊂⊃∀∃∘⊗‖⊥∥∠₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁺⁻ˣᵏ]/.test(value);
  const hasFunction = /\b(?:log|ln|lg|cos|sin|tan|lim)\b/i.test(value);
  const hasScript = /[_^]/.test(value);
  if (!hasOperator && !hasStrongSymbol && !hasFunction && !hasScript) return false;
  return true;
}

function appendEscaped(target: string[], source: string): void {
  if (source) target.push(escapeHtml(source).replace(/\r?\n/g, "<br>"));
}

// Dùng ký tự vùng private để marker không bị chính bộ quét toán học nhận diện.
function mathMark(index: number): string {
  return `\u0003${String.fromCharCode(0xE000 + index)}\u0003`;
}
function textMark(index: number): string {
  return `\u0004${String.fromCharCode(0xE000 + index)}\u0004`;
}

/**
 * Render text thường (đã escape an toàn trước khi đưa vào DOM) sang HTML có công thức KaTeX.
 * Code, thẻ HTML và URL được giữ nguyên dạng text, không đi vào KaTeX.
 */
export function renderMathText(text: string): string {
  const rendered: string[] = [];
  const protectedText: string[] = [];
  let source = text;

  const hold = (value: string): string => {
    protectedText.push(value);
    return textMark(protectedText.length - 1);
  };

  // Giữ backtick, thẻ HTML/URL và các dòng code Python/SQL trước khi quét toán.
  source = source.replace(/`[^`]*`|<[A-Za-z!/][^>]*>|https?:\/\/\S+/g, hold);
  const lines = source.split("\n");
  const codeFlags = lines.map((line) => CODE_LINE_RE.test(line));
  for (let index = 1; index < lines.length; index += 1) {
    if (codeFlags[index] && !codeFlags[index - 1] && /^\s*[A-Za-z_]\w*\s*=\s*[^=]/.test(lines[index - 1])) {
      codeFlags[index - 1] = true;
    }
  }
  source = lines.map((line, index) => (codeFlags[index] ? hold(line) : line)).join("\n");

  // $...$ / $$...$$ do người dùng nhập được ưu tiên xử lý trước.
  source = source.replace(/\$\$([\s\S]+?)\$\$/g, (_match, tex: string) => {
    rendered.push(renderTex(tex.trim(), true));
    return mathMark(rendered.length - 1);
  });
  source = source.replace(/\$([^$\n]+?)\$/g, (_match, tex: string) => {
    rendered.push(renderTex(tex.trim()));
    return mathMark(rendered.length - 1);
  });

  const parts: string[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  MATH_RUN_RE.lastIndex = 0;

  while ((match = MATH_RUN_RE.exec(source)) !== null) {
    let start = match.index;
    let raw = match[0];
    const prose = raw.match(LEADING_PROSE_RE);
    if (prose) {
      start += prose[0].length;
      raw = raw.slice(prose[0].length);
    }
    if (!looksLikeMath(raw)) continue;
    const tex = toLatex(raw);
    if (!tex) continue;
    appendEscaped(parts, source.slice(last, start));
    parts.push(mathMark(rendered.length));
    rendered.push(renderTex(tex));
    last = start + raw.length;
  }

  appendEscaped(parts, source.slice(last));
  return parts.join("")
    .replace(/\u0003([\uE000-\uF8FF])\u0003/g, (_match, char: string) => rendered[char.codePointAt(0)! - 0xE000] ?? "")
    .replace(/\u0004([\uE000-\uF8FF])\u0004/g, (_match, char: string) => {
      const value = protectedText[char.codePointAt(0)! - 0xE000] ?? "";
      return escapeHtml(value).replace(/\r?\n/g, "<br>");
    });
}

/** Tách một hàng dữ liệu dạng "Nhãn | giá trị | ..." (chỉ nhận pipe có khoảng trắng). */
function parsePipeRow(line: string): string[] | null {
  if (/[<>]/.test(line) || !/\s\|\s/.test(line)) return null;
  const cells = line.split(/\s*\|\s*/).map((cell) => cell.trim());
  if (cells.length < 2 || cells.some((cell) => cell.length === 0)) return null;
  return cells;
}

function isFrequencyLabel(label: string): boolean {
  return /^(?:số|tần số|tần suất)(?:\s|:|$)/i.test(label.trim());
}

/** Tách "Nhóm: [10; 20)" thành nhãn + giá trị đầu tiên khi cả khối viết dính kiểu này. */
function splitLabelCell(cell: string): [string, string] | null {
  const match = /^([^:]{1,40}?):\s*(.+)$/.exec(cell);
  if (!match || /\d/.test(match[1])) return null;
  return [match[1].trim(), match[2].trim()];
}

function toNumber(value: string): number {
  const parsed = Number(value.replace(/[^\d,.-]/g, "").replace(",", "."));
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

/**
 * Bảng số liệu nhập tay dạng pipe ("Nhóm | [10;20) | ..." rồi "Số học sinh | 4 | ...")
 * được dựng thành bảng HTML, kèm thanh trực quan cho hàng tần số để dễ so sánh
 * phân bố thay vì phải đọc một chuỗi số ngăn bằng dấu gạch.
 */
function renderPipeTable(rows: string[][]): string {
  const head = rows[0];
  const body = rows.slice(1);
  const headHtml = head.map((cell) => `<th scope="col">${cell}</th>`).join("");
  const bodyHtml = body
    .map((row) => {
      const frequency = isFrequencyLabel(row[0]);
      const values = frequency ? row.slice(1).map(toNumber) : [];
      const max = frequency ? Math.max(...values.filter((value) => Number.isFinite(value)), 0) : 0;
      const cells = row
        .map((cell, index) => {
          if (index === 0) return `<th scope="row">${cell}</th>`;
          const value = values[index - 1];
          if (frequency && Number.isFinite(value) && max > 0) {
            const width = Math.max(6, Math.round((value / max) * 100));
            return `<td><span class="data-value">${cell}</span><span class="data-bar" aria-hidden="true"><i style="width:${width}%"></i></span></td>`;
          }
          return `<td>${cell}</td>`;
        })
        .join("");
      return `<tr>${cells}</tr>`;
    })
    .join("");
  return `<div class="exam-table-wrap"><table class="exam-data-table exam-data-table--plain"><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table></div>`;
}

/** Biến các khối dòng pipe liền nhau thành bảng số liệu trực quan. */
export function expandPlainDataTables(html: string): string {
  const lines = html.split("\n");
  const output: string[] = [];
  for (let index = 0; index < lines.length; ) {
    const first = parsePipeRow(lines[index]);
    if (!first) {
      output.push(lines[index]);
      index += 1;
      continue;
    }
    const rows = [first];
    let next = index + 1;
    while (next < lines.length) {
      const row = parsePipeRow(lines[next]);
      if (!row || row.length !== first.length) break;
      rows.push(row);
      next += 1;
    }
    if (rows.length >= 2) {
      // Một số bảng nhập kiểu "Nhóm: [10; 20) | ..." / "Số học sinh: 4 | ...":
      // tách nhãn và giá trị đầu để cột không bị lệch.
      const splitRows = rows.map((row) => splitLabelCell(row[0]));
      if (splitRows.every((split) => split !== null)) {
        rows.forEach((row, rowIndex) => {
          const split = splitRows[rowIndex]!;
          row.splice(0, 1, split[0], split[1]);
        });
      }
      output.push(renderPipeTable(rows));
      index = next;
    } else {
      output.push(lines[index]);
      index += 1;
    }
  }
  return output.join("\n");
}

/**
 * Nội dung đề đã được nhập sẵn dưới dạng HTML + $...$: giữ nguyên bảng, hình,
 * danh sách và chỉ đổi công thức sang KaTeX. Xuống dòng trong đề được đổi thành <br>,
 * nhưng không chèn <br> ngay trước/sau phần tử khối.
 */
export function renderProblemHtml(html: string): string {
  const normalized = html
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ \t]+/g, "\n");
  const withTables = expandPlainDataTables(normalized)
    .replace(/\n+(?=<(?:table|figure|ul|ol|div)\b)/g, "")
    .replace(/(<\/(?:table|figure|ul|ol|div)>)\n+/g, "$1")
    .replace(/\n+/g, "<br>");
  return renderMathHtml(withTables);
}

/** Lời giải bản nhập: escape an toàn, in đậm **...**, rồi render công thức. */
export function renderSolutionHtml(text: string): string {
  const safe = escapeHtml(text)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\n/g, "<br>");
  return renderMathHtml(safe);
}
