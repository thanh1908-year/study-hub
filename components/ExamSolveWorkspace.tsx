"use client";

import { useState } from "react";
import { renderMathText } from "@/lib/math-render";
import type { ExamReliability, ExamSolveItem, ExamSolvePayload } from "@/lib/types";

const RELIABILITY: Record<ExamReliability, { label: string; className: string }> = {
  very_high: { label: "Rất cao · máy + nguồn độc lập trùng khớp", className: "ok" },
  high: { label: "Cao · kiểm chứng trùng, cần thêm nguồn", className: "ok" },
  medium: { label: "Trung bình · cần kiểm tra thêm", className: "warn" },
  low: { label: "Thấp · có điểm chưa thống nhất", className: "bad" },
  unsupported: { label: "Chưa có lời giải cho câu này", className: "warn" },
};

const VERIFICATION: Record<ExamSolveItem["verification"], string> = {
  matched: "Đã đối chiếu",
  mismatch: "Mâu thuẫn",
  unverified: "Chưa kiểm chứng",
  no_official_answer: "Không có đáp án gốc trong tệp",
};

interface Props {
  solverOnline: boolean;
}

export default function ExamSolveWorkspace({ solverOnline }: Props) {
  const [mode, setMode] = useState<"file" | "text">("file");
  const [examFile, setExamFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [sources, setSources] = useState<File[]>([]);
  const [web, setWeb] = useState(true);
  const [explain, setExplain] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [payload, setPayload] = useState<ExamSolvePayload | null>(null);
  const [filter, setFilter] = useState<"all" | ExamReliability>("all");

  function addSources(files: FileList | null) {
    if (!files?.length) return;
    setSources((current) => [...current, ...Array.from(files)].slice(0, 8));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setPayload(null);
    if (mode === "file" && !examFile) {
      setError("Hãy chọn tệp đề trước khi giải.");
      return;
    }
    if (mode === "text" && !text.trim()) {
      setError("Hãy dán nội dung đề trước khi giải.");
      return;
    }
    setLoading(true);
    try {
      const form = new FormData();
      if (mode === "file" && examFile) form.append("exam", examFile);
      else form.append("text", text.trim());
      for (const source of sources) form.append("sources", source);
      form.append("web", String(web));
      form.append("explain", String(explain));

      const response = await fetch("/api/solve-exam", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Giải đề thất bại.");
      setPayload(data.payload as ExamSolvePayload);
      setFilter("all");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  const visibleItems = payload?.items.filter(
    (item) => filter === "all" || item.reliability === filter,
  ) || [];

  return (
    <>
      <section className="panel">
        <div className="tabs">
          <button type="button" className={mode === "file" ? "active" : ""} onClick={() => { setMode("file"); setPayload(null); }}>
            1 · Tải đề lên
          </button>
          <button type="button" className={mode === "text" ? "active" : ""} onClick={() => { setMode("text"); setPayload(null); }}>
            Dán text đề
          </button>
        </div>

        {!solverOnline && (
          <p className="form-error">Dịch vụ giải đề chưa chạy. Mở terminal và chạy <code>python solver/main.py</code> rồi tải lại trang.</p>
        )}

        <form onSubmit={submit}>
          {mode === "file" ? (
            <div className="field">
              <label htmlFor="exam-upload">Tệp đề thi (PDF, DOCX, ảnh hoặc TXT/MD)</label>
              <input
                id="exam-upload"
                className="input"
                type="file"
                accept=".pdf,.docx,.txt,.md,.json,.png,.jpg,.jpeg,.webp,.bmp,.tif,.tiff"
                onChange={(event) => setExamFile(event.target.files?.[0] || null)}
              />
              <p className="form-note" style={{ marginTop: 6 }}>
                Đây là đề cần giải, không phải đáp án. Mỗi câu sẽ được tách riêng theo số câu. Tối đa 12 MB.
              </p>
            </div>
          ) : (
            <div className="field">
              <label htmlFor="exam-paste">Nội dung đề thi</label>
              <textarea
                id="exam-paste"
                className="textarea"
                style={{ minHeight: 190 }}
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder={"Câu 1. Giải phương trình x^2 - 5x + 6 = 0.\nA. x = 2, x = 3   B. x = 1   C. x = 6   D. x = 0\nCâu 2. Tính đạo hàm ..."}
              />
            </div>
          )}

          <div className="field" style={{ marginTop: 20 }}>
            <label htmlFor="source-upload">2 · Nguồn đối chiếu (tệp + tự tìm web)</label>
            <input
              id="source-upload"
              className="input"
              type="file"
              multiple
              accept=".pdf,.docx,.txt,.md,.json,.png,.jpg,.jpeg,.webp,.bmp,.tif,.tiff"
              onChange={(event) => { addSources(event.target.files); event.target.value = ""; }}
            />
            <p className="form-note" style={{ marginTop: 6 }}>
              Tải đáp án/lời giải từ các nguồn khác nhau (mỗi nguồn một tệp), hoặc bật ô tự tìm web bên dưới
              để hệ thống tìm và đối chiếu trên DuckDuckGo/Bing. Nguồn nào khác ý kiến được liệt kê riêng.
            </p>
            {sources.length > 0 && (
              <div className="badge-row" style={{ marginTop: 10 }}>
                {sources.map((source, index) => (
                  <span className="badge" key={`${source.name}-${index}`}>
                    {source.name}{" "}
                    <button
                      type="button"
                      className="badge-remove"
                      aria-label={`Bỏ nguồn ${source.name}`}
                      onClick={() => setSources((current) => current.filter((_, i) => i !== index))}
                    >
                      ×
                    </button>
                  </span>
                ))}
                <button type="button" className="btn btn-sm" onClick={() => setSources([])}>Xóa tất cả</button>
              </div>
            )}
          </div>

          <label style={{ display: "flex", gap: 8, alignItems: "center", margin: "16px 0 8px", fontSize: "0.88rem" }}>
            <input type="checkbox" checked={web} onChange={(event) => setWeb(event.target.checked)} />
            Tự tìm nhiều nguồn trên web (DuckDuckGo + Bing) để đối chiếu từng câu
          </label>
          <label style={{ display: "flex", gap: 8, alignItems: "center", margin: "0 0 16px", fontSize: "0.88rem" }}>
            <input type="checkbox" checked={explain} onChange={(event) => setExplain(event.target.checked)} />
            Thêm lời giải AI dạng bản nhập (chỉ ở câu chưa đạt độ tin cậy rất cao)
          </label>

          <button className="btn btn-primary" type="submit" disabled={loading || !solverOnline}>
            {loading ? "Đang trích đề, giải và đối chiếu..." : "3 · Giải đề & đối chiếu"}
          </button>
          {error && <p className="form-error" style={{ marginTop: 14 }}>{error}</p>}
        </form>
      </section>

      {payload && (
        <section style={{ marginTop: 26 }}>
          <div className="section-head">
            <div>
              <h2>Kết quả giải đề</h2>
              <p className="muted">
                {payload.exam.filename} · {payload.summary.total} câu ·{" "}
                <span className="success">{payload.summary.very_high} rất cao</span> ·{" "}
                <span className="success">{payload.summary.high} cao</span> ·{" "}
                <span className="warning">{payload.summary.medium + payload.summary.low} cần kiểm tra</span>
              </p>
            </div>
            <span className="badge">Trích đề bằng {payload.exam.method}</span>
          </div>

          <div className="exam-source-summary">
            <span className="badge">Nguồn đối chiếu: {payload.sources.length}</span>
            {payload.summary.web_enabled && (
              <span className="badge ok">
                Web: {payload.summary.web_sources ?? 0} link · {payload.summary.web_answers ?? 0} đáp án trích được · {payload.summary.web_pages ?? 0} trang đã tải
              </span>
            )}
            {payload.sources.map((source, index) => (
              <span className="badge" key={`${source.name}-${source.url || index}`}>
                {source.url ? (
                  <a className="source-link" href={source.url} target="_blank" rel="noopener noreferrer">
                    {source.name} · {source.answer_count} đáp án ↗
                  </a>
                ) : (
                  <>{source.name} · {source.answer_count} đáp án</>
                )}
              </span>
            ))}
          </div>

          {payload.warnings.map((warning, index) => (
            <p className="form-note" key={index}>⚠ {warning}</p>
          ))}

          <div className="tabs exam-filter" style={{ marginTop: 16 }}>
            {(["all", "very_high", "high", "medium", "low", "unsupported"] as const).map((value) => (
              <button
                key={value}
                type="button"
                className={filter === value ? "active" : ""}
                onClick={() => setFilter(value)}
              >
                {value === "all" ? `Tất cả (${payload.summary.total})` : `${RELIABILITY[value].label.split(" · ")[0]} (${payload.summary[value]})`}
              </button>
            ))}
          </div>

          {visibleItems.length === 0 && <p className="empty">Không có câu nào khớp bộ lọc này.</p>}

          {visibleItems.map((item, position) => {
            const reliability = RELIABILITY[item.reliability];
            return (
              <article className="analysis-item exam-item" key={`${item.index}-${position}`}>
                <div className="badge-row">
                  <span className="badge">Câu {item.index}</span>
                  {item.subject && <span className={`badge ${item.subject}`}>{item.subject === "ly" ? "Lý" : item.subject === "tin" ? "Tin học" : "Toán"}</span>}
                  {item.kind && <span className="badge">{item.kind}</span>}
                  <span className={`badge ${reliability.className}`}>{reliability.label}</span>
                  <span className="badge">{VERIFICATION[item.verification]}</span>
                </div>

                <h3 dangerouslySetInnerHTML={{ __html: renderMathText(item.statement) }} />

                {item.choices.length > 0 && (
                  <div className="analysis-choices">
                    {item.choices.map((choice, index) => (
                      <span key={index} dangerouslySetInnerHTML={{ __html: renderMathText(choice) }} />
                    ))}
                  </div>
                )}

                {item.answer ? (
                  <div className={`result-box ${item.reliability === "low" ? "bad" : ""}`} style={{ marginTop: 16 }}>
                    <p className="muted" style={{ marginBottom: 6 }}>Đáp án sau đối chiếu</p>
                    <div className="result-answer" dangerouslySetInnerHTML={{ __html: renderMathText(item.answer) }} />
                    {item.machine_answer && item.machine_answer !== item.answer && (
                      <p className="muted" style={{ marginTop: 8 }}>
                        Máy tính: <span dangerouslySetInnerHTML={{ __html: renderMathText(item.machine_answer) }} />
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="form-note" style={{ marginTop: 14 }}>Chưa trích được đáp án cho câu này.</p>
                )}

                {item.sources.length > 0 && (
                  <details style={{ marginTop: 14 }}>
                    <summary style={{ cursor: "pointer", color: "var(--accent)" }}>
                      Đối chiếu {item.sources.length} nguồn · bấm xem đáp án và lời giải từng nguồn
                    </summary>
                    <div className="exam-sources">
                      {item.sources.map((source, index) => (
                        <div className="exam-source-row" key={`${source.name}-${source.url || index}`}>
                          <div className="exam-source-head">
                            {source.url ? (
                              <a className="source-link" href={source.url} target="_blank" rel="noopener noreferrer">
                                <strong>{source.name}</strong> ↗
                              </a>
                            ) : (
                              <strong>{source.name}</strong>
                            )}
                            {source.method === "web" && <span className="badge">Web{source.engine ? ` · ${source.engine}` : ""}</span>}
                            <span className={`badge ${source.agrees === true ? "ok" : source.agrees === false ? "bad" : ""}`}>
                              {source.agrees === true ? "Trùng" : source.agrees === false ? "Khác ý kiến" : "Không có đáp án"}
                            </span>
                            {source.answer && (
                              <span dangerouslySetInnerHTML={{ __html: renderMathText(source.answer) }} />
                            )}
                          </div>
                          {(source.solution || source.excerpt) && (
                            <details style={{ marginTop: 8 }}>
                              <summary style={{ cursor: "pointer", color: "var(--muted)" }}>
                                {source.method === "web" ? "Đoạn trích từ trang web này" : "Lời giải trích từ nguồn này"}
                              </summary>
                              <pre className="source-text" style={{ marginTop: 8 }}>{source.solution || source.excerpt}</pre>
                            </details>
                          )}
                        </div>
                      ))}
                    </div>
                  </details>
                )}

                <details open style={{ marginTop: 14 }}>
                  <summary style={{ cursor: "pointer", color: "var(--accent)" }}>Hướng dẫn giải chi tiết</summary>
                  {item.machine_steps.length > 0 && (
                    <>
                      <p className="muted" style={{ marginTop: 10 }}>Các bước máy tính đã thực hiện:</p>
                      <ol className="steps">
                        {item.machine_steps.map((step, index) => (
                          <li key={index} dangerouslySetInnerHTML={{ __html: renderMathText(step) }} />
                        ))}
                      </ol>
                    </>
                  )}
                  <p className="muted" style={{ marginTop: 10 }}>Cách giải:</p>
                  <ol className="steps">
                    {item.guidance.map((step, index) => (
                      <li key={index} dangerouslySetInnerHTML={{ __html: renderMathText(step) }} />
                    ))}
                  </ol>
                </details>

                {item.checks.length > 0 && (
                  <ul className="analysis-checks">
                    {item.checks.map((check, index) => (
                      <li key={index} className={check.ok ? "ok" : "bad"}>
                        <strong>{check.name}:</strong>{" "}
                        <span dangerouslySetInnerHTML={{ __html: renderMathText(check.detail) }} />
                      </li>
                    ))}
                  </ul>
                )}

                {item.notes.map((note, index) => (
                  <p className="form-note" key={index} style={{ marginTop: 10 }}>{note}</p>
                ))}

                {item.explanation && (
                  <div className="ai-box">
                    <p className="muted" style={{ marginBottom: 8 }}><span className="badge warn">Bản nhập</span></p>
                    <span dangerouslySetInnerHTML={{ __html: renderMathText(item.explanation) }} />
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}
    </>
  );
}
