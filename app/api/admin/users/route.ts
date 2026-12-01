import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/api-auth";
import { getUserById, setUserRole } from "@/lib/db";
import type { Role } from "@/lib/types";

export async function POST(request: Request) {
  const auth = await requireApiAdmin();
  if (auth instanceof NextResponse) return auth;

  const body = await request.json();
  const id = String(body.id || "");
  const role = String(body.role || "") as Role;
  if (!id || !["user", "admin"].includes(role)) {
    return NextResponse.json({ error: "Thiếu id hoặc role không hợp lệ." }, { status: 400 });
  }
  if (!(await getUserById(id))) return NextResponse.json({ error: "Không tìm thấy người dùng." }, { status: 404 });
  await setUserRole(id, role);
  return NextResponse.json({ ok: true });
}
