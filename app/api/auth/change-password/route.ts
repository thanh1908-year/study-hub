import { NextResponse } from "next/server";
import { clearSessionCookie, currentUser } from "@/lib/auth";
import { deleteSessionsForUser, getPasswordHashByEmail, updatePasswordHash } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const currentPassword = String(body.currentPassword ?? "");
  const newPassword = String(body.newPassword ?? "");
  if (newPassword.length < 8) {
    return NextResponse.json({ error: "Mật khẩu mới phải có ít nhất 8 ký tự." }, { status: 400 });
  }
  if (newPassword === currentPassword) {
    return NextResponse.json({ error: "Mật khẩu mới phải khác mật khẩu hiện tại." }, { status: 400 });
  }

  const stored = await getPasswordHashByEmail(user.email);
  if (!stored || !verifyPassword(currentPassword, stored)) {
    return NextResponse.json({ error: "Mật khẩu hiện tại không đúng." }, { status: 401 });
  }

  await updatePasswordHash(user.id, hashPassword(newPassword));
  await deleteSessionsForUser(user.id);
  await clearSessionCookie();
  return NextResponse.json({ ok: true, message: "Đổi mật khẩu thành công. Vui lòng đăng nhập lại." });
}
