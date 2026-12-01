/**
 * Xuất nội dung công khai (lý thuyết, ngân hàng đề, tài liệu, meta) từ SQLite local
 * thành migration D1. KHÔNG xuất users/sessions/attempts/password_resets để tránh
 * đưa hash mật khẩu và lịch sử đăng nhập lên repo công khai.
 *
 * Cách dùng:
 *   node scripts/export-d1-content.mjs [data/studyhub.db] [migrations/0002_content.sql]
 */
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

const sourcePath = process.argv[2] || "./data/studyhub.db";
const outputPath = process.argv[3] || "./migrations/0002_content.sql";

if (!fs.existsSync(sourcePath)) {
  console.error(`Không tìm thấy DB nguồn: ${sourcePath}`);
  process.exit(1);
}

const db = new DatabaseSync(sourcePath);

function quote(value) {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "NULL";
  if (typeof value === "bigint") return value.toString();
  return "'" + String(value).replace(/'/g, "''") + "'";
}

function columns(table) {
  return db.prepare(`PRAGMA table_info(${table})`).all().map((row) => row.name);
}

function inserts(table, where = "") {
  const cols = columns(table);
  const rows = db.prepare(`SELECT * FROM ${table} ${where}`).all();
  return rows.map(
    (row) =>
      `INSERT OR IGNORE INTO ${table} (${cols.join(", ")}) VALUES (${cols
        .map((col) => quote(row[col]))
        .join(", ")});`,
  );
}

const lines = [
  "-- Nội dung StudyHub xuất từ data/studyhub.db.",
  "-- File này chỉ chứa dữ liệu công khai; không có tài khoản, session hay lịch sử làm bài.",
  `-- Tạo lúc: ${new Date().toISOString()}`,
  "",
  ...inserts("theories"),
  "",
  ...inserts("problems"),
  "",
  ...inserts("documents"),
  "",
  ...inserts("meta"),
  "",
];

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, lines.join("\n"), "utf8");

const counts = {
  theories: db.prepare("SELECT COUNT(*) AS c FROM theories").get().c,
  problems: db.prepare("SELECT COUNT(*) AS c FROM problems").get().c,
  documents: db.prepare("SELECT COUNT(*) AS c FROM documents").get().c,
  meta: db.prepare("SELECT COUNT(*) AS c FROM meta").get().c,
};

console.log(`Đã ghi ${outputPath}`);
console.log(counts);
