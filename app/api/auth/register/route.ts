import { NextResponse } from "next/server";
import { startSession, setSessionCookie } from "@/lib/auth";
import { createUser, getUserByEmail } from "@/lib/db";
import { hashPassword } from "@/lib/password";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const name = String(body.name ?? "").trim() || email.split("@")[0];

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Email không hợp lệ." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Mật khẩu phải có ít nhất 8 ký tự." }, { status: 400 });
  }
  if (await getUserByEmail(email)) {
    return NextResponse.json({ error: "Email này đã được đăng ký." }, { status: 409 });
  }

  const user = await createUser(email, name, hashPassword(password));
  await setSessionCookie(await startSession(user.id));
  return NextResponse.json({ user });
}
