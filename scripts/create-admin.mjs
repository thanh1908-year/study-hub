/**
 * Tạo/cập nhật tài khoản admin trong D1 (local hoặc remote).
 *
 * Ví dụ:
 *   node scripts/create-admin.mjs --local --email admin@studyhub.local --name Admin
 *   node scripts/create-admin.mjs --remote --email admin@studyhub.local --name Admin --password "MatKhauManh123"
 *
 * Không truyền --password thì script tạo mật khẩu ngẫu nhiên và in ra một lần.
 * Mật khẩu chỉ được lưu dưới dạng hash scrypt, giống lib/password.ts.
 */
import { randomBytes, randomUUID, scryptSync } from "node:crypto";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

function arg(name, fallback = "") {
  const index = process.argv.indexOf(`--${name}`);
  if (index === -1) return fallback;
  const value = process.argv[index + 1];
  return value && !value.startsWith("--") ? value : fallback;
}

const remote = process.argv.includes("--remote");
const email = (arg("email") || process.env.ADMIN_EMAIL || "admin@studyhub.local").trim().toLowerCase();
const name = arg("name") || process.env.ADMIN_NAME || "Admin";
const password = arg("password") || process.env.ADMIN_PASSWORD || randomBytes(15).toString("base64url");
const generated = !arg("password") && !process.env.ADMIN_PASSWORD;

const salt = randomBytes(16).toString("hex");
const derived = scryptSync(password, salt, 64).toString("hex");
const passwordHash = `scrypt$${salt}$${derived}`;
const now = new Date().toISOString();
const id = randomUUID();

function quote(value) {
  return "'" + String(value).replace(/'/g, "''") + "'";
}

const sql = `INSERT INTO users (id, email, name, password_hash, role, created_at)
VALUES (${quote(id)}, ${quote(email)}, ${quote(name)}, ${quote(passwordHash)}, 'admin', ${quote(now)})
ON CONFLICT(email) DO UPDATE SET
  name = excluded.name,
  password_hash = excluded.password_hash,
  role = 'admin';
`;

const outDir = path.resolve(".wrangler");
fs.mkdirSync(outDir, { recursive: true });
const sqlPath = path.join(outDir, "create-admin.sql");
fs.writeFileSync(sqlPath, sql, "utf8");

const wranglerCli = path.resolve("node_modules", "wrangler", "bin", "wrangler.js");
const result = spawnSync(
  process.execPath,
  [wranglerCli, "d1", "execute", "studyhub", remote ? "--remote" : "--local", "--file", sqlPath, "--yes"],
  { stdio: "inherit" },
);

if (result.status !== 0) {
  console.error("Không chạy được wrangler. File SQL đã tạo tại:", sqlPath);
  process.exit(result.status ?? 1);
}

console.log("\n=== TÀI KHOẢN ADMIN ===");
console.log(`Email: ${email}`);
console.log(`Mật khẩu: ${password}${generated ? "  (tạo ngẫu nhiên - hãy lưu lại ngay)" : ""}`);
console.log("Đổi mật khẩu sau khi đăng nhập tại /account.");
