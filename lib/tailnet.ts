import { headers } from "next/headers";

/** Tailscale dùng CGNAT 100.64.0.0/10 và IPv6 fd7a:115c:a1e0::/48. */
export function isTailnetIp(ip: string): boolean {
  const value = ip.trim().replace(/^::ffff:/, "");
  if (value.startsWith("fd7a:115c:a1e0:")) return true;
  const parts = value.split(".");
  if (parts.length !== 4) return false;
  const [a, b] = parts.map(Number);
  return a === 100 && b >= 64 && b <= 127;
}

/**
 * Mặc định tắt kiểm tra tailnet để site công khai trên Cloudflare vẫn vào được
 * trang quản trị bằng tài khoản role=admin. Bật lại bằng ADMIN_REQUIRE_TAILNET=1
 * khi tự host trong mạng nội bộ/Tailscale.
 */
export function adminRequiresTailnet(): boolean {
  return process.env.ADMIN_REQUIRE_TAILNET === "1";
}

export async function requestIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded;
  return (
    h.get("cf-connecting-ip")?.trim() ||
    h.get("x-real-ip")?.trim() ||
    h.get("remote-addr")?.trim() ||
    ""
  );
}

export async function isTailnetRequest(): Promise<boolean> {
  return isTailnetIp(await requestIp());
}
