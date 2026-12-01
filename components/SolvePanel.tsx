"use client";

import { useState } from "react";
import { renderMathText } from "@/lib/math-render";
import { filterKinds, LEVEL_LABELS, SUBJECT_LABELS } from "@/lib/solver-kinds";
import type { SolverLevel } from "@/lib/solver-kinds";
import type { SolveResult, Subject } from "@/lib/types";

const SAMPLES: Record<string, Record<string, unknown>> = {
  "algebra.solve_equation": { equation: "x**2 - 5*x + 6 = 0", variable: "x", constraints: [] },
  "algebra.solve_system": { equations: ["x + y = 3", "x - y = 1"], variables: ["x", "y"] },
  "algebra.solve_inequality": { expression: "x**2 - 5*x + 6", operator: ">", variable: "x" },
  "calculus.derivative_at": { expression: "x**4 - 3*x**2 + 2*x", variable: "x", point: "2" },
  "calculus.extremum": { expression: "x**3 - 3*x**2 + 2", variable: "x", mode: "min" },
  "calculus.definite_integral": { expression: "3*x**2 + 2*x", variable: "x", lower: "0", upper: "1" },
  "calculus.limit": { expression: "(1 + 1/n)**n", variable: "n", point: "oo" },
  "sequence.geometric_sum": { a1: "1", ratio: "2", n: "6" },
  "probability.binomial": { n: "3", k: "2", p: "1/2" },
  "physics.shm": { expression: "5*cos(2*pi*t)", variable: "t", quantity: "frequency" },
  "physics.wave": { speed: "340", frequency: "50", quantity: "wavelength" },
  "physics.resistors": { r1: "6", r2: "3", connection: "parallel", quantity: "equivalent" },
  "physics.ohm": { u: "12", r: "10", quantity: "power" },
  "physics.half_life": { half_life: "10", elapsed: "30", quantity: "fraction" },
  "physics.projectile": { v0: "20", angle_deg: "45", g: "10", quantity: "range" },
  "physics.kinematics": { u: "4", a: "3", t: "5", quantity: "distance" },
  "physics.collision": { m1: "2", v1: "3", m2: "1", v2: "0" },
  "cs.base_convert": { value: "25", from_base: "10", to_base: "2" },
  "cs.boolean_count": { expression: "(A and B) or not C", variables: ["A", "B", "C"] },
  "cs.python_trace": { code: "s = 0\nfor i in range(1, 5):\n    s = s + i\nprint(s)" },
  "cs.binary_search": { array: "[1, 3, 5, 7, 9, 11, 13]", target: "9", quantity: "comparisons" },
  "cs.bubble_sort": { array: "[5, 1, 4, 2, 8]", quantity: "swaps" },
  "cs.fibonacci_calls": { n: "6", base: "1" },
  "cs.factorial": { n: "5" },
  "cs.palindrome": { text: "A man, a plan, a canal: Panama" },
  "cs.bitwise": { a: "12", b: "10", op: "and" },
};

function verificationBadge(result: SolveResult) {
  if (result.verification === "matched") return <span className="badge ok">✓ Khớp đáp án đối chiếu · độ tin cậy cao</span>;
  if (result.verification === "mismatch") return <span className="badge bad">✗ Khác đáp án đối chiếu · cần kiểm tra lại</span>;
  if (result.verification === "no_official_answer") return <span className="badge warn">Chưa có đáp án đối chiếu · độ tin cậy trung bình</span>;
  return <span className="badge warn">Chưa kiểm chứng được · độ tin cậy trung bình</span>;
}

interface Props {
  problemId?: string;
  kind?: string;
  data?: Record<string, unknown>;
  statement?: string;
  subject?: string;
  officialAnswer?: string;
  solution?: string;
  compact?: boolean;
  subjectFilter?: Subject | "all";
  levelFilter?: SolverLevel | "all";
}

export default function SolvePanel({
  problemId,
  kind: initialKind,
  data,
  statement,
  subject,
  officialAnswer,
  solution,
  compact,
  subjectFilter = "all",
  levelFilter = "all",
}: Props) {
  const visibleKinds = filterKinds(subjectFilter, levelFilter);
  const groups = (["toan", "ly", "tin"] as Subject[])
    .map((item) => ({ subject: item, options: visibleKinds.filter((kind) => kind.subject === item) }))
    .filter((group) => group.options.length > 0);
  const firstKind = initialKind && visibleKinds.some((item) => item.id === initialKind)
    ? initialKind
    : visibleKinds[0]?.id || "algebra.solve_equation";
  const [kind, setKind] = useState(firstKind);
  const [dataText, setDataText] = useState(JSON.stringify(data || SAMPLES[firstKind] || {}, null, 2));
  const [explain, setExplain] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<SolveResult | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);

  function changeKind(next: string) {
    setKind(next);
    if (!problemId) setDataText(JSON.stringify(SAMPLES[next] || {}, null, 2));
    setResult(null);
    setError("");
  }

  async function run(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(dataText);
    } catch {
      setError("Dữ liệu JSON không hợp lệ. Hãy kiểm tra dấu ngoặc và dấu phẩy.");
      setLoading(false);
      return;
    }
    try {
      const response = await fetch("/api/solve", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind, data: parsed, problemId, explain, statement, subject }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Giải thất bại.");
      setResult(payload.result as SolveResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className={compact ? "" : "panel"}>
      {statement && <p style={{ marginBottom: 14 }} dangerouslySetInnerHTML={{ __html: renderMathText(statement) }} />}
      <div className="badge-row">
        {subject && <span className={`badge ${subject}`}>{subject === "tin" ? "Tin học" : subject === "ly" ? "Lý" : "Toán"}</span>}
        {officialAnswer && (
          <button className="btn btn-sm" onClick={() => setShowAnswer((value) => !value)}>
            {showAnswer ? "Ẩn đáp án" : "Xem đáp án đối chiếu"}
          </button>
        )}
        {showAnswer && officialAnswer && (
          <span className="badge ok" dangerouslySetInnerHTML={{ __html: renderMathText(`Đáp án: ${officialAnswer}`) }} />
        )}
      </div>

      <form onSubmit={run}>
        {!problemId && (
          <div className="field">
            <label htmlFor="kind">Dạng bài</label>
            <select id="kind" className="select" value={kind} onChange={(event) => changeKind(event.target.value)}>
              {groups.map((group) => (
                <optgroup key={group.subject} label={`${SUBJECT_LABELS[group.subject]} lớp 12`}>
                  {group.options.map((item) => (
                    <option key={item.id} value={item.id}>
                      [{LEVEL_LABELS[item.level]}] {item.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
        )}

        <details open={!problemId} style={{ marginBottom: 14 }}>
          <summary style={{ cursor: "pointer", color: "var(--muted)", fontSize: "0.88rem", marginBottom: 8 }}>
            Dữ liệu đầu vào cho máy (JSON)
          </summary>
          <textarea className="textarea" value={dataText} onChange={(event) => setDataText(event.target.value)} spellCheck={false} />
          <p className="form-note" style={{ marginTop: 6 }}>
            Biểu thức toán dùng <code>^</code> hoặc <code>**</code> cho lũy thừa. Python chỉ chạy trong môi trường bị giới hạn.
          </p>
        </details>

        <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: "0.88rem", marginBottom: 14 }}>
          <input type="checkbox" checked={explain} onChange={(event) => setExplain(event.target.checked)} />
          Thêm giải thích AI (dùng <code>LLM_API_KEY</code> hoặc Ollama local, luôn là bản nháp cần kiểm chứng)
        </label>

        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? "Đang giải..." : "Giải đề"}
        </button>
      </form>

      {error && <p className="form-error" style={{ marginTop: 16 }}>{error}</p>}

      {result && (
        <div style={{ marginTop: 20 }}>
          {result.error && <p className="form-note">{result.error}</p>}
          <div className={`result-box ${result.verification === "mismatch" ? "bad" : ""}`}>
            <div className="badge-row">{verificationBadge(result)}<span className="badge">{result.engine}</span></div>
            <div className="result-answer" dangerouslySetInnerHTML={{ __html: renderMathText(result.answer) }} />
            {officialAnswer && (
              <p className="muted" style={{ marginTop: 6 }} dangerouslySetInnerHTML={{ __html: renderMathText(`Đáp án đối chiếu: ${officialAnswer}`) }} />
            )}
            {Array.isArray(result.steps) && result.steps.length > 0 && (
              <ol className="steps">
                {result.steps.map((step, index) => (
                  <li key={index} dangerouslySetInnerHTML={{ __html: renderMathText(step) }} />
                ))}
              </ol>
            )}
          </div>
          {result.explanation && (
            <div className="ai-box">
              <strong>Giải thích AI (bản nháp):</strong>
              <br />
              <span dangerouslySetInnerHTML={{ __html: renderMathText(result.explanation) }} />
            </div>
          )}
          {solution && (
            <details style={{ marginTop: 16 }}>
              <summary style={{ cursor: "pointer", color: "var(--muted)" }}>Lời giải có sẵn</summary>
              <p style={{ marginTop: 10 }} dangerouslySetInnerHTML={{ __html: renderMathText(solution) }} />
            </details>
          )}
        </div>
      )}
    </section>
  );
}
