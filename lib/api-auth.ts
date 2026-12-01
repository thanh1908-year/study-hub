import { NextResponse } from "next/server";
import { currentUser } from "./auth";
import { adminRequiresTailnet, isTailnetRequest } from "./tailnet";
import type { User } from "./types";

/** API quản trị: cần đăng nhập, role admin; kiểm tra tailnet chỉ khi được bật. */
export async function requireApiAdmin(): Promise<{ user: User } | NextResponse> {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
  if (user.role !== "admin") return NextResponse.json({ error: "Không có quyền quản trị." }, { status: 403 });
  if (adminRequiresTailnet() && !(await isTailnetRequest())) {
    return NextResponse.json({ error: "Trang quản trị chỉ truy cập được trong Tailscale." }, { status: 403 });
  }
  return { user };
}
