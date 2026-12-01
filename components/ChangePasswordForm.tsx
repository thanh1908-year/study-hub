"use client";

import { useState } from "react";

export default function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (newPassword !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Đổi mật khẩu thất bại.");
      window.location.href = "/login?changed=1";
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} style={{ maxWidth: 480 }}>
      {error && <p className="form-error">{error}</p>}
      <div className="field">
        <label htmlFor="current-password">Mật khẩu hiện tại</label>
        <input id="current-password" className="input" type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="new-password">Mật khẩu mới</label>
        <input id="new-password" className="input" type="password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
        <small>Ít nhất 8 ký tự.</small>
      </div>
      <div className="field">
        <label htmlFor="confirm-password">Xác nhận mật khẩu mới</label>
        <input id="confirm-password" className="input" type="password" required minLength={8} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
      </div>
      <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? "Đang đổi..." : "Đổi mật khẩu"}</button>
      <p className="form-note" style={{ marginTop: 10 }}>Sau khi đổi, bạn sẽ bị đăng xuất khỏi tất cả thiết bị và cần đăng nhập lại.</p>
    </form>
  );
}
