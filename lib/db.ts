import { DatabaseSync } from "node:sqlite";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { hashPassword } from "./password";
import { seedProblems, seedTheories } from "./seed-data";
import type { Attempt, Problem, Role, StudyDocument, Subject, Theory, User } from "./types";

const configuredPath = process.env.DATABASE_PATH || "./data/studyhub.db";
const dbPath = path.resolve(/* turbopackIgnore: true */ process.cwd(), configuredPath);
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const globalForDb = globalThis as unknown as { studyHubDb?: DatabaseSync };
export const db = globalForDb.studyHubDb ?? new DatabaseSync(dbPath);
if (process.env.NODE_ENV !== "production") globalForDb.studyHubDb = db;

// Slug của bộ lý thuyết ngắn cũ. Khi nâng cấp lên bộ KNTT đầy đủ, chỉ xóa
// bản ghi đúng do hệ thống seed (id = theory-<slug>) để không đụng bài admin tự thêm.
const RETIRED_THEORY_SLUGS = [
  "toan-dao-ham-ung-dung",
  "toan-tich-phan",
  "toan-xac-suat",
  "ly-dao-dong-co",
  "ly-song-co",
  "ly-dien-hat-nhan",
  "tin-he-dem-du-lieu",
  "tin-python-knnt",
  "tin-thuat-toan-du-lieu",
  "tin-python-co-ban",
  "tin-python-ham-cau-truc-du-lieu",
];
const THEORY_PACK_VERSION = "kntt-web-pages-2026-5";
const PROBLEM_PACK_VERSION = "thpt-2026-all-exams-6";

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA busy_timeout = 5000;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at INTEGER NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS password_resets (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    expires_at INTEGER NOT NULL,
    used INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS theories (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    subject TEXT NOT NULL,
    topic TEXT NOT NULL,
    summary TEXT NOT NULL,
    body TEXT NOT NULL,
    source TEXT NOT NULL,
    source_url TEXT NOT NULL,
    order_index INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS problems (
    id TEXT PRIMARY KEY,
    code TEXT NOT NULL UNIQUE,
    subject TEXT NOT NULL,
    topic TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    statement TEXT NOT NULL,
    choices TEXT,
    official_answer TEXT NOT NULL,
    solution TEXT NOT NULL,
    source TEXT NOT NULL,
    source_url TEXT NOT NULL,
    verified INTEGER NOT NULL DEFAULT 0,
    year INTEGER,
    part INTEGER,
    kind TEXT NOT NULL,
    data TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS documents (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    subject TEXT NOT NULL,
    topic TEXT NOT NULL,
    kind TEXT NOT NULL,
    source TEXT NOT NULL,
    content TEXT NOT NULL,
    allow_html INTEGER NOT NULL DEFAULT 0,
    allow_scripts INTEGER NOT NULL DEFAULT 0,
    created_by TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS attempts (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    problem_id TEXT NOT NULL REFERENCES problems(id) ON DELETE CASCADE,
    answer TEXT NOT NULL,
    result TEXT,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_problems_subject ON problems(subject);
  CREATE INDEX IF NOT EXISTS idx_documents_subject ON documents(subject);
  CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token_hash);
`);

// Migration nhẹ cho DB đã tồn tại: thêm cột năm đề thi, cột phần đề (I/II/III) nếu chưa có.
// next build chạy nhiều worker cùng lúc nên cần chịu được trường hợp worker khác vừa thêm cột.
function ensureProblemColumn(name: string, definition: string): void {
  const read = () => db.prepare("PRAGMA table_info(problems)").all() as { name: string }[];
  if (read().some((column) => column.name === name)) return;
  try {
    db.exec(`ALTER TABLE problems ADD COLUMN ${name} ${definition}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (!read().some((column) => column.name === name) || !/duplicate column/i.test(message)) throw error;
  }
}
ensureProblemColumn("year", "INTEGER");
db.exec("CREATE INDEX IF NOT EXISTS idx_problems_year ON problems(year)");
ensureProblemColumn("part", "INTEGER");
ensureProblemColumn("exam_tag", "TEXT");

type Row = Record<string, unknown>;

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function parseJson<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined || value === "") return fallback;
  try {
    return JSON.parse(String(value)) as T;
  } catch {
    return fallback;
  }
}

function mapUser(row: Row): User {
  return {
    id: String(row.id),
    email: String(row.email),
    name: String(row.name),
    role: row.role as Role,
    created_at: String(row.created_at),
  };
}

function mapTheory(row: Row): Theory {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    subject: row.subject as Subject,
    topic: String(row.topic),
    summary: String(row.summary),
    body: String(row.body),
    source: String(row.source),
    source_url: String(row.source_url),
    order_index: Number(row.order_index),
    created_at: String(row.created_at),
  };
}

function mapProblem(row: Row): Problem {
  return {
    id: String(row.id),
    code: String(row.code),
    subject: row.subject as Subject,
    topic: String(row.topic),
    difficulty: row.difficulty as Problem["difficulty"],
    statement: String(row.statement),
    choices: parseJson<string[] | null>(row.choices, null),
    official_answer: String(row.official_answer),
    solution: String(row.solution),
    source: String(row.source),
    source_url: String(row.source_url),
    verified: Number(row.verified) === 1,
    year: row.year === null || row.year === undefined ? null : Number(row.year),
    part: row.part === null || row.part === undefined ? null : (Number(row.part) as Problem["part"]),
    exam_tag: row.exam_tag === null || row.exam_tag === undefined ? null : String(row.exam_tag),
    kind: String(row.kind),
    data: parseJson<Record<string, unknown>>(row.data, {}),
    created_at: String(row.created_at),
  };
}

function mapDocument(row: Row): StudyDocument {
  return {
    id: String(row.id),
    title: String(row.title),
    subject: row.subject as StudyDocument["subject"],
    topic: String(row.topic),
    kind: row.kind as StudyDocument["kind"],
    source: String(row.source),
    content: String(row.content),
    allow_html: Number(row.allow_html) === 1,
    allow_scripts: Number(row.allow_scripts) === 1,
    created_by: String(row.created_by),
    created_at: String(row.created_at),
  };
}

function initializeData() {
  // BEGIN IMMEDIATE giúp nhiều worker build/runtime không cùng seed một lúc.
  db.exec("BEGIN IMMEDIATE");
  try {
    const now = new Date().toISOString();
    const seeded = db.prepare("SELECT value FROM meta WHERE key = 'seeded'").get();
    if (!seeded) {
      const insertTheory = db.prepare(`INSERT OR IGNORE INTO theories
        (id, slug, title, subject, topic, summary, body, source, source_url, order_index, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
      const insertProblem = db.prepare(`INSERT OR IGNORE INTO problems
        (id, code, subject, topic, difficulty, statement, choices, official_answer, solution, source, source_url, verified, year, part, exam_tag, kind, data, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);

      for (const item of seedTheories) {
        insertTheory.run(
          `theory-${item.slug}`, item.slug, item.title, item.subject, item.topic, item.summary,
          item.body, item.source, item.source_url, item.order_index, now,
        );
      }
      for (const item of seedProblems) {
        insertProblem.run(
          `problem-${item.code}`, item.code, item.subject, item.topic, item.difficulty, item.statement,
          item.choices ? JSON.stringify(item.choices) : null, item.official_answer,
          item.solution, item.source, item.source_url, item.verified ? 1 : 0,
          item.year ?? null, item.part ?? null, item.exam_tag ?? null, item.kind, JSON.stringify(item.data), now,
        );
      }
      db.prepare("INSERT INTO meta (key, value) VALUES ('seeded', ?)").run(now);
    }

    // Nâng cấp thư viện lý thuyết trên DB đã tồn tại mà không reset dữ liệu người dùng.
    const theoryPack = db.prepare("SELECT value FROM meta WHERE key = 'theory_pack'").get() as { value: string } | undefined;
    if (theoryPack?.value !== THEORY_PACK_VERSION) {
      const upsertTheory = db.prepare(`INSERT INTO theories
        (id, slug, title, subject, topic, summary, body, source, source_url, order_index, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(slug) DO UPDATE SET
          id = excluded.id,
          title = excluded.title,
          subject = excluded.subject,
          topic = excluded.topic,
          summary = excluded.summary,
          body = excluded.body,
          source = excluded.source,
          source_url = excluded.source_url,
          order_index = excluded.order_index`);
      for (const item of seedTheories) {
        upsertTheory.run(
          `theory-${item.slug}`, item.slug, item.title, item.subject, item.topic, item.summary,
          item.body, item.source, item.source_url, item.order_index, now,
        );
      }
      const removeOldTheory = db.prepare("DELETE FROM theories WHERE slug = ? AND id = ?");
      for (const slug of RETIRED_THEORY_SLUGS) {
        removeOldTheory.run(slug, `theory-${slug}`);
      }
      db.prepare(`INSERT INTO meta (key, value) VALUES ('theory_pack', ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value`).run(THEORY_PACK_VERSION);
    }

    // Thay toàn bộ ngân hàng đề cũ bằng đề chính thức THPT 2026 lần 2 (mã đề 0110)
    // đã nhập từ PDF. Đây là yêu cầu thay thế, không phải upsert: mọi câu cũ (kể cả
    // câu admin tự thêm) và lịch sử làm bài của chúng đều bị xóa. Thư viện lý thuyết
    // và tài liệu người dùng không bị ảnh hưởng.
    const problemPack = db.prepare("SELECT value FROM meta WHERE key = 'problem_pack'").get() as { value: string } | undefined;
    if (problemPack?.value !== PROBLEM_PACK_VERSION) {
      db.prepare("DELETE FROM attempts").run();
      db.prepare("DELETE FROM problems").run();
      const findByCode = db.prepare("SELECT id FROM problems WHERE code = ?");
      const upsertProblem = db.prepare(`INSERT INTO problems
        (id, code, subject, topic, difficulty, statement, choices, official_answer, solution, source, source_url, verified, year, part, exam_tag, kind, data, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          code = excluded.code,
          subject = excluded.subject,
          topic = excluded.topic,
          difficulty = excluded.difficulty,
          statement = excluded.statement,
          choices = excluded.choices,
          official_answer = excluded.official_answer,
          solution = excluded.solution,
          source = excluded.source,
          source_url = excluded.source_url,
          verified = excluded.verified,
          year = excluded.year,
          part = excluded.part,
          exam_tag = excluded.exam_tag,
          kind = excluded.kind,
          data = excluded.data`);
      for (const item of seedProblems) {
        const id = `problem-${item.code}`;
        const collision = findByCode.get(item.code) as { id: string } | undefined;
        if (collision && collision.id !== id) continue;
        upsertProblem.run(
          id, item.code, item.subject, item.topic, item.difficulty, item.statement,
          item.choices ? JSON.stringify(item.choices) : null, item.official_answer,
          item.solution, item.source, item.source_url, item.verified ? 1 : 0,
          item.year ?? null, item.part ?? null, item.exam_tag ?? null, item.kind, JSON.stringify(item.data), now,
        );
      }
      db.prepare(`INSERT INTO meta (key, value) VALUES ('problem_pack', ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value`).run(PROBLEM_PACK_VERSION);
    }

    const adminEmail = (process.env.ADMIN_EMAIL || "admin@studyhub.local").toLowerCase();
    const existingAdmin = db.prepare("SELECT id FROM users WHERE email = ?").get(adminEmail);
    if (!existingAdmin) {
      // Không dùng mật khẩu cố định: nếu chủ nhân chưa đặt ADMIN_PASSWORD,
      // tạo mật khẩu ngẫu nhiên và ghi vào file riêng chỉ chủ máy đọc được.
      const generated = !process.env.ADMIN_PASSWORD;
      const adminPassword = generated ? randomBytes(18).toString("base64url") : process.env.ADMIN_PASSWORD!;
      db.prepare(`INSERT OR IGNORE INTO users (id, email, name, password_hash, role, created_at)
        VALUES (?, ?, ?, ?, 'admin', ?)`).run(
        "user-default-admin",
        adminEmail,
        process.env.ADMIN_NAME || "Admin",
        hashPassword(adminPassword),
        now,
      );
      if (generated) {
        const credentialPath = path.join(path.dirname(dbPath), "admin-credentials.txt");
        fs.writeFileSync(
          credentialPath,
          [
            "StudyHub - tài khoản quản trị được tạo tự động",
            "",
            `Tạo lúc: ${now}`,
            `Email: ${adminEmail}`,
            `Mật khẩu: ${adminPassword}`,
            "",
            "File này chứa mật khẩu dạng rõ. Giữ nó riêng tư, không commit lên git.",
            "Sau khi đăng nhập, hãy đổi mật khẩu tại /account và có thể xóa file này.",
            "Để tự đặt mật khẩu ngay từ đầu, đặt ADMIN_PASSWORD trong .env.local trước khi chạy.",
            "",
          ].join("\n"),
          { encoding: "utf8", mode: 0o600 },
        );
      }
    }

    // Gỡ bỏ hoàn toàn "tài liệu tổng hợp" mẫu khỏi thư viện. Chỉ xóa các bản ghi
    // do hệ thống tạo (doc-sample-*), không đụng tài liệu người dùng tự import.
    const sampleDocsRemoved = db.prepare("SELECT value FROM meta WHERE key = 'sample_documents_removed'").get();
    if (!sampleDocsRemoved) {
      db.prepare("DELETE FROM documents WHERE id LIKE 'doc-sample-%' OR created_by = 'system'").run();
      db.prepare(`INSERT INTO meta (key, value) VALUES ('sample_documents_removed', ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value`).run(now);
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

initializeData();

export function getUserByEmail(email: string): User | null {
  const row = db.prepare("SELECT * FROM users WHERE email = ?").get(email.toLowerCase()) as Row | undefined;
  return row ? mapUser(row) : null;
}

export function getUserById(id: string): User | null {
  const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as Row | undefined;
  return row ? mapUser(row) : null;
}

export function getPasswordHashByEmail(email: string): string | null {
  const row = db.prepare("SELECT password_hash FROM users WHERE email = ?").get(email.toLowerCase()) as Row | undefined;
  return row ? String(row.password_hash) : null;
}

export function createUser(email: string, name: string, passwordHash: string): User {
  const id = randomUUID();
  db.prepare(`INSERT INTO users (id, email, name, password_hash, role, created_at)
    VALUES (?, ?, ?, ?, 'user', ?)`).run(id, email.toLowerCase(), name, passwordHash, new Date().toISOString());
  return getUserById(id)!;
}

export function listUsers(): User[] {
  return (db.prepare("SELECT * FROM users ORDER BY created_at DESC").all() as Row[]).map(mapUser);
}

export function setUserRole(id: string, role: Role) {
  db.prepare("UPDATE users SET role = ? WHERE id = ?").run(role, id);
}

export function createSession(userId: string): string {
  const token = randomUUID().replace(/-/g, "") + randomUUID().replace(/-/g, "");
  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;
  db.prepare(`INSERT INTO sessions (id, user_id, token_hash, expires_at, created_at)
    VALUES (?, ?, ?, ?, ?)`).run(randomUUID(), userId, sha256(token), expiresAt, new Date().toISOString());
  return token;
}

export function getSessionUser(token: string | undefined): User | null {
  if (!token) return null;
  const row = db.prepare(`SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ? AND s.expires_at > ?`).get(sha256(token), Date.now()) as Row | undefined;
  return row ? mapUser(row) : null;
}

export function deleteSession(token: string | undefined) {
  if (!token) return;
  db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(sha256(token));
}

export function updatePasswordHash(userId: string, passwordHash: string) {
  db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(passwordHash, userId);
}

/** Đổi mật khẩu thì thu hồi mọi session cũ, buộc đăng nhập lại trên mọi thiết bị. */
export function deleteSessionsForUser(userId: string) {
  db.prepare("DELETE FROM sessions WHERE user_id = ?").run(userId);
}

export function createPasswordReset(email: string): string | null {
  const user = getUserByEmail(email);
  if (!user) return null;
  const token = randomUUID().replace(/-/g, "") + randomUUID().replace(/-/g, "");
  db.prepare(`INSERT INTO password_resets (id, user_id, token_hash, expires_at, used, created_at)
    VALUES (?, ?, ?, ?, 0, ?)`).run(
    randomUUID(), user.id, sha256(token), Date.now() + 30 * 60 * 1000, new Date().toISOString(),
  );
  return token;
}

export function consumePasswordReset(token: string, newPasswordHash: string): boolean {
  const row = db.prepare(`SELECT id FROM password_resets WHERE token_hash = ? AND used = 0 AND expires_at > ?`)
    .get(sha256(token), Date.now()) as Row | undefined;
  if (!row) return false;
  const reset = db.prepare("SELECT user_id FROM password_resets WHERE id = ?").get(String(row.id)) as Row;
  db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(newPasswordHash, String(reset.user_id));
  db.prepare("UPDATE password_resets SET used = 1 WHERE id = ?").run(String(row.id));
  return true;
}

export function listTheories(subject?: Subject): Theory[] {
  const rows = subject
    ? db.prepare("SELECT * FROM theories WHERE subject = ? ORDER BY order_index").all(subject)
    : db.prepare("SELECT * FROM theories ORDER BY order_index").all();
  return (rows as Row[]).map(mapTheory);
}

export function getTheoryBySlug(slug: string): Theory | null {
  const row = db.prepare("SELECT * FROM theories WHERE slug = ?").get(slug) as Row | undefined;
  return row ? mapTheory(row) : null;
}

export function createTheory(item: Omit<Theory, "id" | "created_at">): Theory {
  const id = randomUUID();
  db.prepare(`INSERT INTO theories
    (id, slug, title, subject, topic, summary, body, source, source_url, order_index, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, item.slug, item.title, item.subject, item.topic, item.summary, item.body,
    item.source, item.source_url, item.order_index, new Date().toISOString(),
  );
  return getTheoryBySlug(item.slug)!;
}

export function deleteTheory(id: string) {
  db.prepare("DELETE FROM theories WHERE id = ?").run(id);
}

export function listProblems(filters?: { subject?: Subject; difficulty?: string; q?: string; year?: number }): Problem[] {
  const clauses: string[] = [];
  const params: (string | number)[] = [];
  if (filters?.subject) {
    clauses.push("subject = ?");
    params.push(filters.subject);
  }
  if (filters?.difficulty) {
    clauses.push("difficulty = ?");
    params.push(filters.difficulty);
  }
  if (filters?.year !== undefined && Number.isFinite(filters.year)) {
    clauses.push("year = ?");
    params.push(filters.year);
  }
  if (filters?.q) {
    clauses.push("(statement LIKE ? OR topic LIKE ? OR code LIKE ?)");
    const like = `%${filters.q}%`;
    params.push(like, like, like);
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db.prepare(`SELECT * FROM problems ${where} ORDER BY year DESC, code`).all(...params);
  return (rows as Row[]).map(mapProblem);
}

export function getProblemById(id: string): Problem | null {
  const row = db.prepare("SELECT * FROM problems WHERE id = ?").get(id) as Row | undefined;
  return row ? mapProblem(row) : null;
}

/** Lấy toàn bộ câu của một đề theo exam_tag (thứ tự mã câu để dựng đề đúng thứ tự). */
export function listProblemsByExamTag(tag: string): Problem[] {
  const rows = db.prepare("SELECT * FROM problems WHERE exam_tag = ? ORDER BY code").all(tag) as Row[];
  return rows.map(mapProblem);
}

export function createProblem(item: Omit<Problem, "id" | "created_at">): Problem {
  const id = randomUUID();
  db.prepare(`INSERT INTO problems
    (id, code, subject, topic, difficulty, statement, choices, official_answer, solution, source, source_url, verified, year, part, exam_tag, kind, data, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, item.code, item.subject, item.topic, item.difficulty, item.statement,
    item.choices ? JSON.stringify(item.choices) : null, item.official_answer, item.solution,
    item.source, item.source_url, item.verified ? 1 : 0, item.year ?? null, item.part ?? null,
    item.exam_tag ?? null, item.kind, JSON.stringify(item.data), new Date().toISOString(),
  );
  return getProblemById(id)!;
}

export function deleteProblem(id: string) {
  db.prepare("DELETE FROM problems WHERE id = ?").run(id);
}

export function listDocuments(subject?: Subject | "khac"): StudyDocument[] {
  const rows = subject
    ? db.prepare("SELECT * FROM documents WHERE subject = ? ORDER BY created_at DESC").all(subject)
    : db.prepare("SELECT * FROM documents ORDER BY created_at DESC").all();
  return (rows as Row[]).map(mapDocument);
}

export function getDocumentById(id: string): StudyDocument | null {
  const row = db.prepare("SELECT * FROM documents WHERE id = ?").get(id) as Row | undefined;
  return row ? mapDocument(row) : null;
}

export function createDocument(item: Omit<StudyDocument, "id" | "created_at">): StudyDocument {
  const id = randomUUID();
  db.prepare(`INSERT INTO documents
    (id, title, subject, topic, kind, source, content, allow_html, allow_scripts, created_by, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    id, item.title, item.subject, item.topic, item.kind, item.source, item.content,
    item.allow_html ? 1 : 0, item.allow_scripts ? 1 : 0, item.created_by, new Date().toISOString(),
  );
  return getDocumentById(id)!;
}

export function deleteDocument(id: string) {
  db.prepare("DELETE FROM documents WHERE id = ?").run(id);
}

export function createAttempt(userId: string, problemId: string, answer: string, result: unknown): Attempt {
  const id = randomUUID();
  db.prepare(`INSERT INTO attempts (id, user_id, problem_id, answer, result, created_at)
    VALUES (?, ?, ?, ?, ?, ?)`).run(
    id, userId, problemId, answer, result ? JSON.stringify(result) : null, new Date().toISOString(),
  );
  return { id, user_id: userId, problem_id: problemId, answer, result: result as Attempt["result"], created_at: new Date().toISOString() };
}

export function listAttempts(userId: string): Attempt[] {
  const rows = db.prepare(`SELECT a.* FROM attempts a WHERE a.user_id = ? ORDER BY a.created_at DESC LIMIT 50`)
    .all(userId) as Row[];
  return rows.map((row) => ({
    id: String(row.id),
    user_id: String(row.user_id),
    problem_id: String(row.problem_id),
    answer: String(row.answer),
    result: parseJson<Attempt["result"]>(row.result, null),
    created_at: String(row.created_at),
  }));
}

export function countRows(table: "users" | "problems" | "documents" | "theories"): number {
  return (db.prepare(`SELECT COUNT(*) AS c FROM ${table}`).get() as { c: number }).c;
}
