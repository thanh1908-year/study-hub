import { NextResponse } from "next/server";
import { consumePasswordReset } from "@/lib/db";
import { hashPassword } from "@/lib/password";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }
  const token = String(body.token ?? "");
  const password = String(body.password ?? "");
  if (password.length < 8) {
    return NextResponse.json({ error: "Mật khẩu phải có ít nhất 8 ký tự." }, { status: 400 });
  }
  if (!(await consumePasswordReset(token, hashPassword(password)))) {
    return NextResponse.json({ error: "Token không hợp lệ hoặc đã hết hạn." }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
