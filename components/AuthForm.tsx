"use client";

import Link from "next/link";
import { useState } from "react";

type Mode = "login" | "register" | "forgot" | "reset";

const COPY: Record<Mode, { title: string; submit: string; note: string }> = {
  login: { title: "Đăng nhập", submit: "Đăng nhập", note: "Dùng tài khoản đã đăng ký để lưu lịch sử giải đề." },
  register: { title: "Tạo tài khoản", submit: "Đăng ký", note: "Mật khẩu được hash bằng scrypt, không lưu dạng rõ." },
  forgot: { title: "Quên mật khẩu", submit: "Gửi yêu cầu", note: "Chưa cấu hình SMTP; bản dev sẽ trả token đặt lại ngay trên màn hình." },
  reset: { title: "Đặt lại mật khẩu", submit: "Đặt mật khẩu mới", note: "Token có hiệu lực 30 phút." },
};

export default function AuthForm({ mode, initialToken = "", notice = "" }: { mode: Mode; initialToken?: string; notice?: string }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(initialToken);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState(notice);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const endpoint = mode === "login" ? "/api/auth/login" : mode === "register" ? "/api/auth/register" : mode === "forgot" ? "/api/auth/forgot" : "/api/auth/reset";
    const body = mode === "login" || mode === "register" ? { email, password, name } : mode === "forgot" ? { email } : { token, password };
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Thao tác thất bại.");
      if (mode === "login" || mode === "register") {
        window.location.href = "/";
        return;
      }
      if (mode === "forgot") {
        const devToken = payload.devToken ? ` Token dev: ${payload.devToken}` : "";
        setMessage((payload.message || "Đã gửi yêu cầu.") + devToken);
      } else {
        setMessage("Đặt lại mật khẩu thành công. Bạn có thể đăng nhập ngay.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  const copy = COPY[mode];
  return (
    <section className="panel" style={{ maxWidth: 520, margin: "48px auto" }}>
      <h1 style={{ fontSize: "1.8rem" }}>{copy.title}</h1>
      <p className="muted">{copy.note}</p>
      {error && <p className="form-error">{error}</p>}
      {message && <p className="success" style={{ whiteSpace: "pre-wrap" }}>{message}</p>}
      <form onSubmit={submit}>
        {mode === "register" && (
          <div className="field">
            <label htmlFor="name">Tên hiển thị</label>
            <input id="name" className="input" value={name} onChange={(event) => setName(event.target.value)} placeholder="Nguyễn Văn A" />
          </div>
        )}
        {(mode === "login" || mode === "register" || mode === "forgot") && (
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" className="input" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="ban@email.com" />
          </div>
        )}
        {(mode === "login" || mode === "register" || mode === "reset") && (
          <div className="field">
            <label htmlFor="password">Mật khẩu</label>
            <input id="password" className="input" type="password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Ít nhất 8 ký tự" />
          </div>
        )}
        {mode === "reset" && (
          <div className="field">
            <label htmlFor="token">Token đặt lại</label>
            <input id="token" className="input mono" required value={token} onChange={(event) => setToken(event.target.value)} />
          </div>
        )}
        <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? "Đang xử lý..." : copy.submit}</button>
      </form>
      <div className="badge-row" style={{ marginTop: 20 }}>
        {mode !== "login" && <Link href="/login" className="btn btn-sm">Đã có tài khoản?</Link>}
        {mode !== "register" && <Link href="/register" className="btn btn-sm">Tạo tài khoản</Link>}
        {mode !== "forgot" && <Link href="/forgot" className="btn btn-sm">Quên mật khẩu</Link>}
      </div>
    </section>
  );
}
