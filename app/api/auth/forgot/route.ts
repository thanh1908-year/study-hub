import { NextResponse } from "next/server";
import { createPasswordReset } from "@/lib/db";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }
  const email = String(body.email ?? "").trim().toLowerCase();
  const token = await createPasswordReset(email);

  // Chưa cấu hình SMTP: ở môi trường dev trả token để bạn tự kiểm thử luồng đặt lại.
  if (token && process.env.NODE_ENV !== "production") {
    return NextResponse.json({ ok: true, devToken: token, message: "Token đặt lại (dev): " + token });
  }
  return NextResponse.json({
    ok: true,
    message: "Nếu email tồn tại, liên kết đặt lại đã được tạo. Liên hệ quản trị viên để nhận token.",
  });
}
