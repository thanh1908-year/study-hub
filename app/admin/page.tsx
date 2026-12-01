import AdminPanel from "@/components/AdminPanel";
import { requireAdmin } from "@/lib/auth";
import { listDocuments, listProblems, listTheories, listUsers } from "@/lib/db";
import { llmDescription } from "@/lib/llm";
import { solverHealth } from "@/lib/solver-client";
import { adminRequiresTailnet, isTailnetRequest, requestIp } from "@/lib/tailnet";

export const metadata = { title: "Quản trị" };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await requireAdmin();
  const inTailnet = !adminRequiresTailnet() || (await isTailnetRequest());

  if (!inTailnet) {
    return (
      <section className="panel" style={{ maxWidth: 720, margin: "48px auto" }}>
        <h1>Trang quản trị bị chặn</h1>
        <p className="muted">
          Tài khoản của bạn có quyền admin, nhưng yêu cầu này không đến từ tailnet. Hãy bật Tailscale hoặc truy cập qua hostname/IP nội bộ.
        </p>
      </section>
    );
  }

  return (
    <AdminPanel
      users={await listUsers()}
      problems={await listProblems()}
      theories={await listTheories()}
      documents={await listDocuments()}
      solver={await solverHealth()}
      llmInfo={await llmDescription()}
      tailnetIp={await requestIp()}
    />
  );
}
