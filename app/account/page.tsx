import Link from "next/link";
import ChangePasswordForm from "@/components/ChangePasswordForm";
import { requireUser } from "@/lib/auth";
import { getProblemById, listAttempts } from "@/lib/db";

export const metadata = { title: "Tài khoản của tôi" };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await requireUser();
  const attempts = await listAttempts(user.id);
  const problemEntries = await Promise.all(
    attempts.map(async (attempt) => [attempt.id, await getProblemById(attempt.problem_id)] as const),
  );
  const problems = new Map(problemEntries);

  return (
    <>
      <div className="section-head">
        <div><h1>Tài khoản</h1><p className="muted">Lịch sử giải đề và thông tin đăng nhập.</p></div>
      </div>
      <section className="panel">
        <div className="badge-row"><span className="badge ok">{user.role}</span></div>
        <p><strong>Tên:</strong> {user.name}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p className="muted">Ngày tạo: {new Date(user.created_at).toLocaleString("vi-VN")}</p>
      </section>

      <section className="panel">
        <h2>Đổi mật khẩu</h2>
        <ChangePasswordForm />
      </section>

      <section className="section">
        <h2>Lịch sử giải ({attempts.length})</h2>
        {attempts.length === 0 ? <p className="empty">Bạn chưa giải đề nào. <Link href="/problems" className="success">Vào ngân hàng đề →</Link></p> : (
          <div className="list">
            {attempts.map((attempt) => {
              const problem = problems.get(attempt.id) ?? null;
              const verification = attempt.result?.verification;
              return (
                <div key={attempt.id} className="list-item">
                  <span>
                    <strong>{problem?.code || "Đề đã xóa"}</strong><br />
                    <span className="muted">{problem?.statement.split("\n")[0]}</span>
                  </span>
                  <span style={{ textAlign: "right" }}>
                    <span className={`badge ${verification === "matched" ? "ok" : verification === "mismatch" ? "bad" : "warn"}`}>{verification || "?"}</span>
                    <br /><span className="muted" style={{ fontSize: "0.8rem" }}>{new Date(attempt.created_at).toLocaleString("vi-VN")}</span>
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
