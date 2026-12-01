"use client";

import { useState } from "react";
import { renderProblemHtml, renderSolutionHtml } from "@/lib/math-render";
import { compareAnswers } from "@/lib/verify";
import { answerLetter, choiceMatches } from "@/lib/exam";

type Verdict = "Đúng" | "Sai";

interface Props {
  part: 1 | 2 | 3;
  choices: string[] | null;
  officialAnswer: string;
  solution: string;
  verified?: boolean;
}

/** "a. Đúng, b. Đúng, c. Sai, d. Sai" → ["Đúng", "Đúng", "Sai", "Sai"] */
function parseOfficial(official: string): Verdict[] | null {
  const match = /^a\. (Đúng|Sai), b\. (Đúng|Sai), c\. (Đúng|Sai), d\. (Đúng|Sai)$/.exec(official);
  return match ? [match[1] as Verdict, match[2] as Verdict, match[3] as Verdict, match[4] as Verdict] : null;
}

/**
 * Ô kiểm tra đáp án cho cả ba phần: Phần I chọn phương án A–D,
 * Phần II (Đúng/Sai) và Phần III (trả lời ngắn).
 * Đối chiếu hoàn toàn phía trình duyệt bằng compareAnswers/choiceMatches (cùng chuẩn với verify).
 */
export default function AnswerCheck({ part, choices, officialAnswer, solution, verified = false }: Props) {
  const answerLabel = verified ? "Đối chiếu đáp án đã kiểm chứng" : "Đáp án bản nhập, cần kiểm chứng";
  const officialDs = part === 2 ? parseOfficial(officialAnswer) : null;
  const [picked, setPicked] = useState<Array<Verdict | null>>([null, null, null, null]);
  const [checked, setChecked] = useState(false);
  const [fill, setFill] = useState("");
  const [chosen, setChosen] = useState<number | null>(null);

  // Phần I: chọn một trong bốn phương án A–D.
  if (part === 1) {
    const options = choices ?? [];
    const letter = answerLetter({ choices, official_answer: officialAnswer });
    const correct = chosen !== null && options[chosen] !== undefined && choiceMatches(options[chosen], officialAnswer);
    return (
      <section className="panel">
        <div className="badge-row">
          <span className="badge">Phần I · Nhiều lựa chọn</span>
          <span className={`badge ${verified ? "ok" : "warn"}`}>{answerLabel}</span>
        </div>
        <p className="form-note">Chọn một phương án A–D rồi bấm Kiểm tra đáp án.</p>

        <div className="option-list">
          {options.map((choice, index) => {
            const isChosen = chosen === index;
            const isOfficial = checked && choiceMatches(choice, officialAnswer);
            const stateClass = checked ? (isOfficial ? " ok" : isChosen ? " bad" : "") : isChosen ? " on" : "";
            return (
              <button
                type="button"
                key={index}
                className={`option-btn${stateClass}`}
                onClick={() => {
                  setChosen(index);
                  setChecked(false);
                }}
              >
                <span className="option-letter">{"ABCD"[index]}</span>
                <span className="option-content" dangerouslySetInnerHTML={{ __html: renderProblemHtml(choice) }} />
              </button>
            );
          })}
        </div>

        <div className="check-actions">
          <button
            className="btn btn-primary"
            type="button"
            disabled={checked || chosen === null}
            onClick={() => setChecked(true)}
          >
            Kiểm tra đáp án
          </button>
          {checked && (
            <button
              className="btn"
              type="button"
              onClick={() => {
                setChosen(null);
                setChecked(false);
              }}
            >
              Làm lại
            </button>
          )}
        </div>

        {checked && (
          <div className={`result-box${correct ? "" : " bad"}`}>
            <div className="badge-row">
              {correct ? (
                <span className="badge ok">✓ Chính xác</span>
              ) : (
                <span className="badge bad">✗ Chưa đúng — đáp án đúng là {letter}</span>
              )}
            </div>
            <p className="muted" style={{ marginTop: 6 }}>
              Đáp án: <strong>{letter}</strong>
            </p>
            {solution && (
              <div className="solution-block">
                <div className="solution-block-head">
                  <strong>HƯỚNG DẪN GIẢI CHI TIẾT</strong>
                  <span className={`badge ${verified ? "ok" : "warn"}`}>
                    {verified ? "Lời giải đã kiểm chứng" : "Bản nhập AI · cần kiểm chứng"}
                  </span>
                </div>
                <div className="solution-content" dangerouslySetInnerHTML={{ __html: renderSolutionHtml(solution) }} />
              </div>
            )}
          </div>
        )}
      </section>
    );
  }

  if (part === 2 && (!officialDs || !choices || choices.length !== 4)) {
    return (
      <section className="panel">
        <div className="badge-row">
          <span className="badge warn">Cấu trúc Đúng/Sai chưa đúng định dạng</span>
        </div>
        <p className="form-note">Không đọc được bộ ý của câu này. Hãy báo quản trị viên kiểm tra dữ liệu đề.</p>
      </section>
    );
  }

  if (part === 2) {
    const official = officialDs!;
    const score = official.filter((value, index) => picked[index] === value).length;
    return (
      <section className="panel">
        <div className="badge-row">
          <span className="badge">Phần II · Đúng/Sai</span>
          <span className={`badge ${verified ? "ok" : "warn"}`}>{answerLabel}</span>
        </div>
        <p className="form-note">Chọn Đ (Đúng) hoặc S (Sai) cho cả bốn ý rồi bấm Kiểm tra đáp án.</p>

        {(choices ?? []).map((idea, index) => {
          const isOk = checked && picked[index] === official[index];
          return (
            <div className={`ds-row${checked ? (isOk ? " ok" : " bad") : ""}`} key={index}>
              <div className="ds-idea rich-problem" dangerouslySetInnerHTML={{ __html: renderProblemHtml(idea) }} />
              <div className="ds-actions">
                {(["Đúng", "Sai"] as Verdict[]).map((verdict) => (
                  <button
                    key={verdict}
                    type="button"
                    className={`ds-btn${picked[index] === verdict ? " on" : ""}`}
                    onClick={() => {
                      setPicked((prev) => prev.map((value, i) => (i === index ? verdict : value)));
                      setChecked(false);
                    }}
                  >
                    {verdict}
                  </button>
                ))}
              </div>
            </div>
          );
        })}

        <div className="check-actions">
          <button
            className="btn btn-primary"
            type="button"
            disabled={checked || picked.some((value) => value === null)}
            onClick={() => setChecked(true)}
          >
            Kiểm tra đáp án
          </button>
          {checked && (
            <button
              className="btn"
              type="button"
              onClick={() => {
                setPicked([null, null, null, null]);
                setChecked(false);
              }}
            >
              Làm lại
            </button>
          )}
        </div>

        {checked && (
          <div className={`result-box${score === 4 ? "" : " bad"}`}>
            <div className="badge-row">
              {score === 4 ? (
                <span className="badge ok">✓ Cả bốn ý đều đúng</span>
              ) : (
                <span className="badge bad">✗ Đúng {score}/4 ý — ý sai đã tô đỏ</span>
              )}
            </div>
            <p className="muted" style={{ marginTop: 6 }}>
              Đáp án: {officialAnswer.replace(/Đúng/g, "Đ").replace(/Sai/g, "S")}
            </p>
            {solution && (
              <div className="solution-block">
                <div className="solution-block-head">
                  <strong>HƯỚNG DẪN GIẢI CHI TIẾT</strong>
                  <span className={`badge ${verified ? "ok" : "warn"}`}>
                    {verified ? "Lời giải đã kiểm chứng" : "Bản nhập AI · cần kiểm chứng"}
                  </span>
                </div>
                <div className="solution-content" dangerouslySetInnerHTML={{ __html: renderSolutionHtml(solution) }} />
              </div>
            )}
          </div>
        )}
      </section>
    );
  }

  // Phần III: điền đáp án ngắn, so khớp bằng compareAnswers (cùng chuẩn với verify)
  const matched = checked && compareAnswers(fill, officialAnswer) === "matched";
  return (
    <section className="panel">
      <div className="badge-row">
        <span className="badge">Phần III · Trả lời ngắn</span>
        <span className={`badge ${verified ? "ok" : "warn"}`}>{answerLabel}</span>
      </div>
      <p className="form-note">Nhập đáp số của bạn rồi bấm Kiểm tra đáp án.</p>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (fill.trim()) setChecked(true);
        }}
      >
        <div className="field">
          <label htmlFor="fill-answer">Đáp án của bạn</label>
          <input
            id="fill-answer"
            className="input"
            value={fill}
            onChange={(event) => {
              setFill(event.target.value);
              setChecked(false);
            }}
            placeholder="Nhập đáp số / nghiệm ..."
            autoComplete="off"
            spellCheck={false}
          />
        </div>
        <div className="check-actions">
          <button className="btn btn-primary" type="submit" disabled={!fill.trim()}>Kiểm tra đáp án</button>
          {checked && (
            <button
              className="btn"
              type="button"
              onClick={() => {
                setFill("");
                setChecked(false);
              }}
            >
              Làm lại
            </button>
          )}
        </div>
      </form>

      {checked && (
        <div className={`result-box${matched ? "" : " bad"}`}>
          <div className="badge-row">
            {matched ? <span className="badge ok">✓ Chính xác</span> : <span className="badge bad">✗ Chưa đúng</span>}
          </div>
          <div className="result-answer" dangerouslySetInnerHTML={{ __html: renderProblemHtml(officialAnswer) }} />
          <p className="muted" style={{ marginTop: 6 }}>
            Hệ thống so khớp không phân biệt hoa/thường, khoảng trắng, dấu thập phân và dấu trừ.
          </p>
          {solution && (
            <div className="solution-block">
              <div className="solution-block-head">
                <strong>HƯỚNG DẪN GIẢI CHI TIẾT</strong>
                <span className={`badge ${verified ? "ok" : "warn"}`}>
                  {verified ? "Lời giải đã kiểm chứng" : "Bản nhập AI · cần kiểm chứng"}
                </span>
              </div>
              <div className="solution-content" dangerouslySetInnerHTML={{ __html: renderSolutionHtml(solution) }} />
            </div>
          )}
        </div>
      )}
    </section>
  );
}
