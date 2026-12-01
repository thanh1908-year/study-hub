import { NextResponse } from "next/server";
import { startSession, setSessionCookie } from "@/lib/auth";
import { getPasswordHashByEmail, getUserByEmail } from "@/lib/db";
import { verifyPassword } from "@/lib/password";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const stored = await getPasswordHashByEmail(email);

  if (!stored || !verifyPassword(password, stored)) {
    return NextResponse.json({ error: "Email hoặc mật khẩu không đúng." }, { status: 401 });
  }

  const user = await getUserByEmail(email);
  if (!user) return NextResponse.json({ error: "Email hoặc mật khẩu không đúng." }, { status: 401 });
  await setSessionCookie(await startSession(user.id));
  return NextResponse.json({ user });
}
