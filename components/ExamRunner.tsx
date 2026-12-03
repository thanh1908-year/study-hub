"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { renderProblemHtml, renderSolutionHtml } from "@/lib/math-render";
import type { Problem } from "@/lib/types";
import {
  DURATION_MINUTES,
  EXAM_NAME,
  PART_ROMAN,
  SUBJECT_NAME,
  answerLetter,
  dsCode,
  gradePart1,
  isOfficialExamTag,
  gradePart2,
  gradePart3,
  partCounts,
  partDescription,
  partRange,
  part2Credit,
  partScores,
  sourcedSchoolLine,
  totalScore,
  type Verdict,
} from "@/lib/exam";

interface Props {
  tag: string;
  year: number | null;
  subject: Problem["subject"];
  /** Mã đề hiển thị (4 số nếu là đề sưu tầm, ngược lại MÔN + năm). */
  code: string;
  source: string;
  sourceUrl?: string;
  problems: Problem[];
}

/** Ba bản ghi đáp án rời cho từng dạng câu, dễ lưu/đọc bằng localStorage. */
interface StoredAnswers {
  choice: Record<string, number | null>;
  ds: Record<string, Array<Verdict | null>>;
  fill: Record<string, string>;
}

const EMPTY_ANSWERS: StoredAnswers = { choice: {}, ds: {}, fill: {} };

function storageKey(tag: string): string {
  return `studyhub-exam-${tag}`;
}

function deadlineKey(tag: string): string {
  return `studyhub-exam-deadline-${tag}`;
}

function formatClock(seconds: number): string {
  const safe = Math.max(0, seconds);
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  const pad = (value: number) => String(value).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

function dsLabel(picked: Array<Verdict | null>): string {
  return picked.map((value) => (value === "Đúng" ? "Đ" : value === "Sai" ? "S" : "–")).join("");
}

/**
 * Bài thi trực tuyến: đếm giờ, chọn đáp án cả ba phần, lưu cục bộ,
 * nộp bài rồi chấm theo thang 10 (3 + 4 + 3) và đối chiếu lời giải.
 */
export default function ExamRunner({ tag, year, subject, code, source, sourceUrl, problems }: Props) {
  const official = isOfficialExamTag(tag);
  // Tag 4 chữ số (0101, 0214, ...) là đề có thật được sưu tầm từ nguồn bên ngoài.
  const sourced = !official && /^\d{4}$/.test(tag);
  const counts = useMemo(() => partCounts(problems), [problems]);
  const durationMinutes = DURATION_MINUTES[subject];
  const durationSeconds = durationMinutes * 60;

  const [answers, setAnswers] = useState<StoredAnswers>(EMPTY_ANSWERS);
  const [submitted, setSubmitted] = useState(false);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [now, setNow] = useState<number>(() => Date.now());
  const [restored, setRestored] = useState(false);
  const restoredRef = useRef(false);

  // Khôi phục đáp án + hạn nộp đã lưu (nếu có) khi mở trang.
  useEffect(() => {
    if (restoredRef.current) return;
    restoredRef.current = true;
    try {
      const raw = localStorage.getItem(storageKey(tag));
      if (raw) setAnswers({ ...EMPTY_ANSWERS, ...JSON.parse(raw) });
      const rawDone = localStorage.getItem(`${storageKey(tag)}-done`);
      if (rawDone === "1") setSubmitted(true);
      const storedDeadline = Number(localStorage.getItem(deadlineKey(tag)));
      if (storedDeadline > Date.now()) {
        setDeadline(storedDeadline);
      } else {
        const fresh = Date.now() + durationSeconds * 1000;
        setDeadline(fresh);
        localStorage.setItem(deadlineKey(tag), String(fresh));
      }
    } catch {
      setDeadline(Date.now() + durationSeconds * 1000);
    }
    setRestored(true);
  }, [tag, durationSeconds]);

  // Đếm ngược mỗi giây.
  useEffect(() => {
    if (deadline === null || submitted) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [deadline, submitted]);

  const timeLeft = deadline === null ? durationSeconds : Math.round((deadline - now) / 1000);

  // Lưu đáp án mỗi khi thay đổi.
  useEffect(() => {
    if (!restored) return;
    try {
      localStorage.setItem(storageKey(tag), JSON.stringify(answers));
    } catch {
      /* bộ nhớ đầy — bỏ qua */
    }
  }, [answers, tag, restored]);

  const isAnswered = useCallback(
    (problem: Problem): boolean => {
      if (problem.part === 2) {
        const picked = answers.ds[problem.id];
        return !!picked && picked.every((value) => value !== null);
      }
      if (problem.part === 3) return (answers.fill[problem.id] ?? "").trim().length > 0;
      return answers.choice[problem.id] != null;
    },
    [answers],
  );

  const answeredCount = useMemo(
    () => problems.filter((item) => isAnswered(item)).length,
    [problems, isAnswered],
  );

  const doSubmit = useCallback(() => {
    setSubmitted(true);
    try {
      localStorage.setItem(`${storageKey(tag)}-done`, "1");
    } catch {
      /* bỏ qua */
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [tag]);

  // Hết giờ tự nộp bài.
  useEffect(() => {
    if (!submitted && deadline !== null && now >= deadline) doSubmit();
  }, [now, deadline, submitted, doSubmit]);

  const handleSubmit = () => {
    if (submitted) return;
    const unanswered = problems.length - answeredCount;
    const message =
      unanswered > 0
        ? `Còn ${unanswered} câu chưa trả lời. Bạn chắc chắn muốn nộp bài?`
        : "Bạn chắc chắn muốn nộp bài?";
    if (window.confirm(message)) doSubmit();
  };

  const handleRetry = () => {
    if (!window.confirm("Làm lại đề từ đầu? Mọi đáp án đã lưu sẽ bị xóa.")) return;
    setAnswers(EMPTY_ANSWERS);
    setSubmitted(false);
    try {
      localStorage.removeItem(storageKey(tag));
      localStorage.removeItem(`${storageKey(tag)}-done`);
      const fresh = Date.now() + durationSeconds * 1000;
      localStorage.setItem(deadlineKey(tag), String(fresh));
      setDeadline(fresh);
      setNow(Date.now());
    } catch {
      /* bỏ qua */
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Chấm điểm khi đã nộp.
  const result = useMemo(() => {
    if (!submitted) return null;
    const earnedPerPart = [0, 0, 0];
    const detail = new Map<string, { ok: boolean; right?: number }>();
    for (const problem of problems) {
      const part = problem.part ?? 1;
      if (part === 2) {
        const picked = answers.ds[problem.id] ?? [null, null, null, null];
        const graded = gradePart2(problem, picked);
        detail.set(problem.id, { ok: graded.correct, right: graded.right });
        // Cộng điểm từng ý đúng, không chỉ câu đúng trọn.
        earnedPerPart[1] += part2Credit(graded.right);
      } else if (part === 3) {
        const ok = gradePart3(problem, answers.fill[problem.id] ?? "");
        detail.set(problem.id, { ok });
        if (ok) earnedPerPart[2] += 1;
      } else {
        const ok = gradePart1(problem, answers.choice[problem.id] ?? null);
        detail.set(problem.id, { ok });
        if (ok) earnedPerPart[0] += 1;
      }
    }
    return {
      earnedPerPart,
      detail,
      scores: partScores(earnedPerPart, counts),
      score: totalScore(earnedPerPart, counts),
    };
  }, [submitted, answers, problems, counts]);

  const scrollToQuestion = (id: string) => {
    document.getElementById(`cau-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const renderQuestion = (problem: Problem, localIndex: number) => {
    const part = problem.part ?? 1;
    const graded = result?.detail.get(problem.id);
    const partial = Boolean(result && part === 2 && graded && !graded.ok && (graded.right ?? 0) > 0);
    const stateClass = result ? (graded?.ok ? " ok" : partial ? " partial" : " bad") : "";
    return (
      <section className={`runner-question${stateClass}`} id={`cau-${problem.id}`} key={problem.id}>
        <div className="exam-question-head">
          <button type="button" className="question-number" onClick={() => scrollToQuestion(problem.id)}>
            Câu {localIndex}
          </button>
          <span className="badge">{problem.topic}</span>
          {!submitted && !isAnswered(problem) && <span className="badge warn">Chưa trả lời</span>}
          {result && (
            graded?.ok ? (
              <span className="badge ok">
                ✓ Đúng{part === 2 ? ` (4/4 ý · ${part2Credit(4)}đ)` : ""}
              </span>
            ) : partial ? (
              <span className="badge warn">
                ◐ Đúng {graded?.right ?? 0}/4 ý · {part2Credit(graded?.right ?? 0)}đ
              </span>
            ) : (
              <span className="badge bad">✗ Sai{part === 2 ? ` (0/4 ý)` : ""}</span>
            )
          )}
        </div>
        <div className="exam-statement rich-problem" dangerouslySetInnerHTML={{ __html: renderProblemHtml(problem.statement) }} />

        {part === 1 && (
          <div className="option-list">
            {(problem.choices ?? []).map((choice, index) => {
              const chosen = answers.choice[problem.id] ?? null;
              const isChosen = chosen === index;
              const isOfficial = result && choiceMatchesLocal(choice, problem.official_answer);
              const cls = result
                ? isOfficial
                  ? " ok"
                  : isChosen
                    ? " bad"
                    : ""
                : isChosen
                  ? " on"
                  : "";
              return (
                <button
                  type="button"
                  className={`option-btn${cls}`}
                  key={index}
                  disabled={submitted}
                  aria-pressed={isChosen}
                  onClick={() =>
                    setAnswers((prev) => ({ ...prev, choice: { ...prev.choice, [problem.id]: index } }))
                  }
                >
                  <span className="option-letter">{"ABCD"[index]}</span>
                  <span className="option-content" dangerouslySetInnerHTML={{ __html: renderProblemHtml(choice) }} />
                </button>
              );
            })}
          </div>
        )}

        {part === 2 && (
          <div className="ds-list">
            {(problem.choices ?? []).map((idea, index) => {
              const picked = answers.ds[problem.id] ?? [null, null, null, null];
              const official = parseDsLocal(problem.official_answer);
              const isOk = result && picked[index] === official?.[index];
              return (
                <div className={`ds-row${result ? (isOk ? " ok" : " bad") : ""}`} key={index}>
                  <div className="ds-idea rich-problem" dangerouslySetInnerHTML={{ __html: renderProblemHtml(idea) }} />
                  <div className="ds-actions">
                    {(["Đúng", "Sai"] as Verdict[]).map((verdict) => (
                      <button
                        type="button"
                        key={verdict}
                        className={`ds-btn${picked[index] === verdict ? " on" : ""}`}
                        disabled={submitted}
                        aria-pressed={picked[index] === verdict}
                        onClick={() =>
                          setAnswers((prev) => {
                            const current = prev.ds[problem.id] ?? [null, null, null, null];
                            const next = current.map((value, i) => (i === index ? verdict : value));
                            return { ...prev, ds: { ...prev.ds, [problem.id]: next } };
                          })
                        }
                      >
                        {verdict}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {part === 3 && (
          <div className="field fill-field">
            <label htmlFor={`fill-${problem.id}`}>Đáp án của bạn</label>
            <div className="fill-input-row">
              <input
                id={`fill-${problem.id}`}
                className="input fill-input"
                value={answers.fill[problem.id] ?? ""}
                disabled={submitted}
                onChange={(event) =>
                  setAnswers((prev) => ({ ...prev, fill: { ...prev.fill, [problem.id]: event.target.value } }))
                }
                placeholder="Nhập đáp số (ví dụ: 1743 hoặc 1,76)"
                autoComplete="off"
                spellCheck={false}
                inputMode="decimal"
              />
              {!submitted && (answers.fill[problem.id] ?? "").trim() && (
                <button
                  type="button"
                  className="btn btn-sm fill-clear"
                  aria-label="Xóa đáp án"
                  onClick={() =>
                    setAnswers((prev) => ({ ...prev, fill: { ...prev.fill, [problem.id]: "" } }))
                  }
                >
                  Xóa
                </button>
              )}
            </div>
            <small>Không làm tròn các phép tính trung gian; chỉ làm tròn kết quả cuối nếu đề yêu cầu.</small>
          </div>
        )}

        {result && (
          <div className={`result-box${graded?.ok ? "" : " bad"}`}>
            <div className="badge-row">
              <span className="badge">Đáp án đúng</span>
              <span className="badge ok">
                {part === 1
                  ? answerLetter(problem)
                  : part === 2
                    ? dsCode(problem.official_answer)
                    : problem.official_answer}
              </span>
              {part === 3 && !graded?.ok && (
                <span className="badge">Bạn trả lời: {(answers.fill[problem.id] ?? "").trim() || "（bỏ trống）"}</span>
              )}
            </div>
            {problem.solution && (
              <div className="solution-block">
                <div className="solution-block-head">
                  <strong>HƯỚNG DẪN GIẢI CHI TIẾT</strong>
                  <span className="badge warn">
                    {sourced ? "Lời giải trích từ nguồn" : "Bản nhập AI · cần kiểm chứng"}
                  </span>
                </div>
                <div className="solution-content" dangerouslySetInnerHTML={{ __html: renderSolutionHtml(problem.solution) }} />
              </div>
            )}
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="runner">
      <header className="exam-paper-head runner-head">
        <div className="exam-headlines">
          {official ? (
            <>
              <p className="exam-ministry">BỘ GIÁO DỤC VÀ ĐÀO TẠO</p>
              <p className="exam-school">ĐỀ THI CHÍNH THỨC</p>
              <h1>KỲ THI TỐT NGHIỆP TRUNG HỌC PHỔ THÔNG NĂM 2026-LẦN 2</h1>
            </>
          ) : (
            <>
              <p className="exam-ministry">SỞ GIÁO DỤC VÀ ĐÀO TẠO</p>
              <p className="exam-school">{sourcedSchoolLine(tag)}</p>
              <h1>{year ? `ĐỀ THI TỐT NGHIỆP THPT NĂM ${year}` : "ĐỀ THI TỐT NGHIỆP THPT"}</h1>
            </>
          )}
          <p className="exam-subject">
            Môn: {EXAM_NAME[subject]} · Mã đề {code} · Thời gian làm bài: {durationMinutes} phút
          </p>
        </div>
        <div className="exam-paper-meta">
          <span className="badge">{problems.length} câu ({counts.join(" + ")})</span>
          <span className="badge">Thang điểm 10 (3 + 4 + 3)</span>
          <Link href={`/problems`} className="btn btn-sm">Về ngân hàng đề</Link>
        </div>
      </header>

      <div className={`runner-bar${submitted ? " done" : ""}`}>
        <span className={`runner-timer${!submitted && timeLeft <= 300 ? " warn" : ""}`}>
          ⏱ {submitted ? "Đã hết giờ làm bài" : formatClock(timeLeft)}
        </span>
        <span className="badge">
          Đã trả lời {answeredCount}/{problems.length} câu
        </span>
        {!submitted ? (
          <button className="btn btn-primary" type="button" onClick={handleSubmit}>
            Nộp bài
          </button>
        ) : (
          <button className="btn" type="button" onClick={handleRetry}>
            Làm lại
          </button>
        )}
      </div>

      {result && (
        <div className="runner-result">
          <div className="runner-score">
            <strong>{result.score}</strong>
            <span>/ 10 điểm</span>
          </div>
          <div className="runner-score-parts">
            {[0, 1, 2].map((index) =>
              counts[index] > 0 ? (
                <span className="badge" key={index}>
                  Phần {PART_ROMAN[index]}:{" "}
                  {index === 1
                    ? `${Math.round(result.earnedPerPart[index] * 100) / 100}/${counts[index]} điểm ý`
                    : `${result.earnedPerPart[index]}/${counts[index]} câu`}{" "}
                  · {Math.round(result.scores[index] * 100) / 100}đ
                </span>
              ) : null,
            )}
          </div>
          <p className="form-note">
            Phần II cộng điểm theo số ý đúng: 1 ý 0,1 · 2 ý 0,25 · 3 ý 0,5 · trọn 4 ý 1,0 điểm/câu. Mỗi câu đã
            đúng/sai đều có đáp án và lời giải chi tiết.
          </p>
        </div>
      )}

      <div className="runner-layout">
        <aside className="runner-side">
          <div className="palette">
            {[0, 1, 2].map((index) => {
              const part = index + 1;
              const items = problems.filter((item) => item.part === part);
              if (items.length === 0) return null;
              return (
                <div className="palette-group" key={part}>
                  <p className="palette-title">
                    Phần {PART_ROMAN[index]} · {partRange(counts, part)}
                  </p>
                  <div className="palette-grid">
                    {items.map((item, itemIndex) => {
                      const graded = result?.detail.get(item.id);
                      const cls = result
                        ? graded?.ok
                          ? " ok"
                          : item.part === 2 && (graded?.right ?? 0) > 0
                            ? " partial"
                            : " bad"
                        : isAnswered(item)
                          ? " on"
                          : "";
                      return (
                        <button
                          type="button"
                          className={`palette-cell${cls}`}
                          key={item.id}
                          onClick={() => scrollToQuestion(item.id)}
                          title={`Câu ${itemIndex + 1}`}
                        >
                          {itemIndex + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        <main className="runner-main">
          <div className="exam-notice">
            <strong>
              {official
                ? "Đề thi chính thức đã nhập từ PDF gốc."
                : sourced
                  ? "Đề chính thức đã được sưu tầm và hiệu đính lại."
                  : "Thi thử Format mới."}
            </strong>{" "}
            Đếm giờ tự
            động ({durationMinutes} phút), trả lời cả ba phần rồi bấm “Nộp bài”; hệ thống chấm theo thang 10
            (3 + 4 + 3) và đối chiếu lời giải. Tiến trình được lưu trên máy này.{" "}
            {official && (
              <>
                Đáp án/lời giải trích từ phần hướng dẫn giải do AI Gemini Pro thực hiện (bản nhập, cần kiểm chứng).{" "}
              </>
            )}
            {sourceUrl && (
              <a href={sourceUrl} target="_blank" rel="noreferrer" className="success">
                Xem nguồn
              </a>
            )}{" "}
            <span className="muted">{source}</span>
          </div>

          {[0, 1, 2].map((index) => {
            const part = index + 1;
            const items = problems.filter((item) => item.part === part);
            if (items.length === 0) return null;
            return (
              <div className="exam-part" key={part}>
                <h2 className="exam-part-title">PHẦN {PART_ROMAN[index]} · {partRange(counts, part)}</h2>
                <p className="exam-part-desc">
                  <strong>{partDescription(part as 1 | 2 | 3, counts)}</strong>
                </p>
                <div className={`exam-questions exam-questions--part${part}`}>
                  {items.map((item, itemIndex) => renderQuestion(item, itemIndex + 1))}
                </div>
              </div>
            );
          })}

          <p className="exam-end">—HẾT—</p>
          <p className="exam-footer-note">Thí sinh không được sử dụng tài liệu. Cán bộ coi thi không giải thích gì thêm.</p>
        </main>
      </div>
    </div>
  );
}

/** Đối chiếu nhanh một phương án với đáp án chính thức (dùng cho tô màu sau khi nộp). */
function choiceMatchesLocal(value: string, official: string): boolean {
  const normalize = (input: string) =>
    input
      .trim()
      .replace(/^[A-Da-d][.):]\s*/, "")
      .toLowerCase()
      .replace(/\s+/g, "")
      .replace(/[.)]+$/g, "")
      .replace(/−/g, "-")
      .replace(/đ/g, "d");
  const chosen = normalize(value);
  const target = normalize(official);
  if (chosen === target) return true;
  return chosen.length > target.length && chosen.startsWith(target) && !/\d/.test(chosen.slice(target.length));
}

function parseDsLocal(official: string): Verdict[] | null {
  const match = /^a\. (Đúng|Sai), b\. (Đúng|Sai), c\. (Đúng|Sai), d\. (Đúng|Sai)$/.exec(official);
  return match ? [match[1] as Verdict, match[2] as Verdict, match[3] as Verdict, match[4] as Verdict] : null;
}
