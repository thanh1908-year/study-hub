"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Problem, StudyDocument, Theory, User } from "@/lib/types";

type Tab = "overview" | "problem" | "theory" | "document" | "users" | "lists";

interface Props {
  users: User[];
  problems: Problem[];
  theories: Theory[];
  documents: StudyDocument[];
  solver: { ok: boolean; solvers: string[]; error?: string };
  llmInfo: string;
  tailnetIp: string;
}

const TABS: [Tab, string][] = [
  ["overview", "Tổng quan"],
  ["problem", "Thêm đề"],
  ["theory", "Thêm lý thuyết"],
  ["document", "Tài liệu / Import"],
  ["users", "Người dùng"],
  ["lists", "Danh sách & xóa"],
];

const SUBJECT_OPTIONS = [
  ["toan", "Toán"], ["ly", "Lý"], ["tin", "Tin học"],
];

export default function AdminPanel({ users, problems, theories, documents, solver, llmInfo, tailnetIp }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function post(url: string, body: unknown, isForm = false) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(url, {
        method: "POST",
        body: isForm ? (body as FormData) : JSON.stringify(body),
        headers: isForm ? undefined : { "content-type": "application/json" },
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Thao tác thất bại.");
      setMessage("Thành công.");
      router.refresh();
      return payload;
    } catch (error) {
      setMessage(error instanceof Error ? `Lỗi: ${error.message}` : String(error));
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function remove(url: string) {
    if (!window.confirm("Xác nhận xóa?")) return;
    setBusy(true);
    try {
      const response = await fetch(url, { method: "DELETE" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Xóa thất bại.");
      setMessage("Đã xóa.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? `Lỗi: ${error.message}` : String(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="section-head">
        <div>
          <h1>Quản trị hệ thống</h1>
          <p className="muted">Chỉ truy cập được khi bạn đang trong tailnet. IP hiện tại: <span className="mono">{tailnetIp || "(không xác định)"}</span></p>
        </div>
        <span className="badge ok">Tailscale verified</span>
      </div>

      {message && <p className={message.startsWith("Lỗi") ? "form-error" : "success"}>{message}</p>}

      <div className="tabs">
        {TABS.map(([id, label]) => (
          <button key={id} className={tab === id ? "active" : ""} onClick={() => { setTab(id); setMessage(""); }}>{label}</button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid grid-4">
          <div className="card stat"><strong>{users.length}</strong><span>người dùng</span></div>
          <div className="card stat"><strong>{problems.length}</strong><span>đề trong ngân hàng</span></div>
          <div className="card stat"><strong>{theories.length}</strong><span>bài lý thuyết</span></div>
          <div className="card stat"><strong>{documents.length}</strong><span>tài liệu</span></div>
          <div className="card">
            <h3>Dịch vụ giải toán</h3>
            <p>{solver.ok ? <span className="success">Đang chạy · {solver.solvers.length} dạng bài</span> : <span className="danger">Chưa kết nối: {solver.error || "không rõ"}</span>}</p>
          </div>
          <div className="card">
            <h3>LLM</h3>
            <p>{llmInfo.startsWith("Chưa") ? <span className="warning">{llmInfo}</span> : <span className="success">{llmInfo}</span>}</p>
          </div>
        </div>
      )}

      {tab === "problem" && <ProblemForm busy={busy} post={post} />}
      {tab === "theory" && <TheoryForm busy={busy} post={post} />}
      {tab === "document" && <DocumentForms busy={busy} post={post} />}

      {tab === "users" && (
        <section className="panel">
          <h2>Phân quyền người dùng</h2>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Email</th><th>Tên</th><th>Vai trò</th><th></th></tr></thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.email}</td>
                    <td>{user.name}</td>
                    <td>
                      <select
                        className="select"
                        defaultValue={user.role}
                        onChange={async (event) => {
                          await post("/api/admin/users", { id: user.id, role: event.target.value });
                        }}
                      >
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="muted">{new Date(user.created_at).toLocaleDateString("vi-VN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "lists" && (
        <div className="grid grid-2">
          <ListCard title="Đề thi" items={problems.map((p) => ({ id: p.id, label: `${p.code} · ${p.statement.slice(0, 70)}` }))} onDelete={(id) => remove(`/api/admin/problems?id=${id}`)} />
          <ListCard title="Lý thuyết" items={theories.map((t) => ({ id: t.id, label: `${t.title} (${t.slug})` }))} onDelete={(id) => remove(`/api/admin/theories?id=${id}`)} />
          <ListCard title="Tài liệu" items={documents.map((d) => ({ id: d.id, label: d.title }))} onDelete={(id) => remove(`/api/admin/documents?id=${id}`)} />
        </div>
      )}
    </>
  );
}

function SubjectSelect({ name = "subject" }: { name?: string }) {
  return (
    <select className="select" name={name} defaultValue="toan">
      {SUBJECT_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </select>
  );
}

function ProblemForm({ busy, post }: { busy: boolean; post: (url: string, body: unknown) => Promise<unknown> }) {
  const [data, setData] = useState(`{
  "equation": "x**2 - 5*x + 6 = 0",
  "variable": "x",
  "constraints": []
}`);
  const [kind, setKind] = useState("algebra.solve_equation");
  return (
    <section className="panel">
      <h2>Thêm đề vào ngân hàng</h2>
      <form onSubmit={async (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        let parsed;
        try { parsed = JSON.parse(data); } catch { return; }
        await post("/api/admin/problems", {
          code: form.get("code"), subject: form.get("subject"), topic: form.get("topic"),
          difficulty: form.get("difficulty"), statement: form.get("statement"),
          choices: String(form.get("choices") || "").split(",").map((s) => s.trim()).filter(Boolean),
          official_answer: form.get("official_answer"), solution: form.get("solution"),
          source: form.get("source"), verified: form.get("verified") === "on",
          year: form.get("year") ? Number(form.get("year")) : null,
          kind, data: parsed,
        });
      }}>
        <div className="admin-grid">
          <div>
            <div className="field"><label>Mã đề</label><input className="input" name="code" required placeholder="TOAN-007" /></div>
            <div className="field"><label>Môn</label><SubjectSelect /></div>
            <div className="field"><label>Chủ đề</label><input className="input" name="topic" placeholder="Logarit" /></div>
            <div className="field"><label>Độ khó</label><select className="select" name="difficulty"><option value="co-ban">Cơ bản</option><option value="nang-cao">Nâng cao</option><option value="olympiad">Nâng cao hơn</option></select></div>
            <div className="field"><label>Năm thi THPT (để trống nếu đề tự luyện)</label><input className="input" name="year" type="number" min="2000" max="2100" placeholder="2025" /></div>
            <div className="field"><label>Dạng máy (kind)</label><input className="input mono" value={kind} onChange={(e) => setKind(e.target.value)} required /></div>
          </div>
          <div>
            <div className="field"><label>Đề bài</label><textarea className="textarea" name="statement" required style={{ minHeight: 90 }} /></div>
            <div className="field"><label>Lựa chọn (phẩy)</label><input className="input" name="choices" placeholder="A. 1, B. 2, C. 3, D. 4" /></div>
            <div className="field"><label>Đáp án đối chiếu</label><input className="input" name="official_answer" required /></div>
            <div className="field"><label>Lời giải</label><textarea className="textarea" name="solution" style={{ minHeight: 80 }} /></div>
            <div className="field"><label>Nguồn</label><input className="input" name="source" /></div>
            <label style={{ fontSize: "0.88rem" }}><input type="checkbox" name="verified" defaultChecked /> Đã kiểm chứng</label>
          </div>
        </div>
        <div className="field" style={{ marginTop: 14 }}>
          <label>Dữ liệu cho CAS/Python (JSON)</label>
          <textarea className="textarea" value={data} onChange={(e) => setData(e.target.value)} spellCheck={false} />
        </div>
        <button className="btn btn-primary" type="submit" disabled={busy}>Lưu đề</button>
      </form>
    </section>
  );
}

function TheoryForm({ busy, post }: { busy: boolean; post: (url: string, body: unknown) => Promise<unknown> }) {
  return (
    <section className="panel">
      <h2>Thêm bài lý thuyết</h2>
      <p className="form-note">Nội dung cho phép HTML. JS chỉ chạy nếu bạn bật chế độ nhúng trong trang tài liệu.</p>
      <form onSubmit={async (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        await post("/api/admin/theories", {
          slug: form.get("slug"), title: form.get("title"), subject: form.get("subject"),
          topic: form.get("topic"), summary: form.get("summary"), body: form.get("body"),
          source: form.get("source"), source_url: form.get("source_url"), order_index: form.get("order_index"),
        });
      }}>
        <div className="grid grid-2">
          <div className="field"><label>Slug</label><input className="input" name="slug" required placeholder="toan-logarit" /></div>
          <div className="field"><label>Tiêu đề</label><input className="input" name="title" required /></div>
          <div className="field"><label>Môn</label><SubjectSelect /></div>
          <div className="field"><label>Chủ đề</label><input className="input" name="topic" /></div>
          <div className="field"><label>Tóm tắt</label><input className="input" name="summary" /></div>
          <div className="field"><label>Nguồn</label><input className="input" name="source" /></div>
        </div>
        <div className="field"><label>Nội dung HTML</label><textarea className="textarea" name="body" required /></div>
        <button className="btn btn-primary" type="submit" disabled={busy}>Lưu bài</button>
      </form>
    </section>
  );
}

function DocumentForms({ busy, post }: { busy: boolean; post: (url: string, body: unknown, isForm?: boolean) => Promise<unknown> }) {
  return (
    <div className="grid grid-2">
      <section className="panel">
        <h2>Import tệp đề/tài liệu</h2>
        <p className="form-note">Hỗ trợ PDF, DOCX, TXT, MD, JSON và ảnh (PNG/JPG/WebP/TIFF, dùng OCR offline). Văn bản trích xuất sẽ lưu thành tài liệu.</p>
        <form onSubmit={async (event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          await post("/api/admin/import", form, true);
        }}>
          <div className="field"><label>Tệp</label><input className="input" type="file" name="file" accept=".pdf,.docx,.txt,.md,.json,.png,.jpg,.jpeg,.webp,.bmp,.tif,.tiff" required /></div>
          <div className="field"><label>Tiêu đề (để trống = tên tệp)</label><input className="input" name="title" /></div>
          <div className="field"><label>Môn</label><select className="select" name="subject"><option value="khac">Tổng hợp</option><option value="toan">Toán</option><option value="ly">Lý</option><option value="tin">Tin học</option></select></div>
          <button className="btn btn-primary" type="submit" disabled={busy}>Import</button>
        </form>
      </section>
      <section className="panel">
        <h2>Thêm tài liệu bằng tay</h2>
        <form onSubmit={async (event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          await post("/api/admin/documents", {
            title: form.get("title"), subject: form.get("subject"), topic: form.get("topic"),
            source: form.get("source"), content: form.get("content"),
            allow_html: form.get("allow_html") === "on", allow_scripts: form.get("allow_scripts") === "on",
          });
        }}>
          <div className="field"><label>Tiêu đề</label><input className="input" name="title" required /></div>
          <div className="field"><label>Môn</label><select className="select" name="subject"><option value="khac">Tổng hợp</option><option value="toan">Toán</option><option value="ly">Lý</option><option value="tin">Tin học</option></select></div>
          <div className="field"><label>Nội dung</label><textarea className="textarea" name="content" required /></div>
          <label style={{ fontSize: "0.86rem", display: "block" }}><input type="checkbox" name="allow_html" defaultChecked /> Cho phép HTML</label>
          <label style={{ fontSize: "0.86rem", display: "block", marginBottom: 12 }}><input type="checkbox" name="allow_scripts" /> Cho phép JS (chạy trong iframe sandbox)</label>
          <button className="btn btn-primary" type="submit" disabled={busy}>Lưu tài liệu</button>
        </form>
      </section>
    </div>
  );
}

function ListCard({ title, items, onDelete }: { title: string; items: { id: string; label: string }[]; onDelete: (id: string) => void }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      {items.length === 0 ? <p className="empty">Chưa có mục nào.</p> : (
        <div className="list">
          {items.map((item) => (
            <div className="list-item" key={item.id}>
              <span>{item.label}</span>
              <button className="btn btn-sm btn-danger" onClick={() => onDelete(item.id)}>Xóa</button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
