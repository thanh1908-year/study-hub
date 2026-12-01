import { createHash, randomUUID } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { Attempt, Problem, Role, StudyDocument, Subject, Theory, User } from "./types";

/**
 * Lớp truy cập Cloudflare D1 (bất đồng bộ).
 *
 * Toàn bộ schema + nội dung được nạp bằng migration trong thư mục `migrations/`.
 * Không còn đọc/ghi file SQLite trực tiếp vì filesystem của Workers không bền vững.
 */

type Row = Record<string, unknown>;

interface D1Result<T = unknown> {
  results?: T[];
  success: boolean;
}

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Row>(column?: string): Promise<T | null>;
  all<T = Row>(): Promise<D1Result<T>>;
  run(): Promise<D1Result>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = unknown>(statements: D1PreparedStatement[]): Promise<D1Result<T>[]>;
}

async function getDb(): Promise<D1Database> {
  const { env } = await getCloudflareContext({ async: true });
  const db = (env as unknown as { DB?: D1Database }).DB;
  if (!db) {
    throw new Error(
      "Chưa có binding D1 tên \"DB\". Chạy `npm run db:migrate:local` và kiểm tra `wrangler.jsonc`.",
    );
  }
  return db;
}

async function all<T = Row>(sql: string, params: unknown[] = []): Promise<T[]> {
  const db = await getDb();
  const statement = db.prepare(sql);
  const result = await (params.length ? statement.bind(...params) : statement).all<T>();
  return result.results ?? [];
}

async function first<T = Row>(sql: string, params: unknown[] = []): Promise<T | null> {
  const db = await getDb();
  const statement = db.prepare(sql);
  return (params.length ? statement.bind(...params) : statement).first<T>();
}

async function run(sql: string, params: unknown[] = []): Promise<void> {
  const db = await getDb();
  const statement = db.prepare(sql);
  await (params.length ? statement.bind(...params) : statement).run();
}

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

export async function getUserByEmail(email: string): Promise<User | null> {
  const row = await first("SELECT * FROM users WHERE email = ?", [email.toLowerCase()]);
  return row ? mapUser(row) : null;
}

export async function getUserById(id: string): Promise<User | null> {
  const row = await first("SELECT * FROM users WHERE id = ?", [id]);
  return row ? mapUser(row) : null;
}

export async function getPasswordHashByEmail(email: string): Promise<string | null> {
  const row = await first<{ password_hash: string }>("SELECT password_hash FROM users WHERE email = ?", [
    email.toLowerCase(),
  ]);
  return row ? String(row.password_hash) : null;
}

export async function createUser(email: string, name: string, passwordHash: string): Promise<User> {
  const id = randomUUID();
  const now = new Date().toISOString();
  await run(
    `INSERT INTO users (id, email, name, password_hash, role, created_at)
     VALUES (?, ?, ?, ?, 'user', ?)`,
    [id, email.toLowerCase(), name, passwordHash, now],
  );
  const user = await getUserById(id);
  if (!user) throw new Error("Không tạo được người dùng.");
  return user;
}

export async function listUsers(): Promise<User[]> {
  return (await all("SELECT * FROM users ORDER BY created_at DESC")).map(mapUser);
}

export async function setUserRole(id: string, role: Role): Promise<void> {
  await run("UPDATE users SET role = ? WHERE id = ?", [role, id]);
}

export async function createSession(userId: string): Promise<string> {
  const token = randomUUID().replace(/-/g, "") + randomUUID().replace(/-/g, "");
  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;
  await run(
    `INSERT INTO sessions (id, user_id, token_hash, expires_at, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    [randomUUID(), userId, sha256(token), expiresAt, new Date().toISOString()],
  );
  return token;
}

export async function getSessionUser(token: string | undefined): Promise<User | null> {
  if (!token) return null;
  const row = await first(
    `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ?`,
    [sha256(token), Date.now()],
  );
  return row ? mapUser(row) : null;
}

export async function deleteSession(token: string | undefined): Promise<void> {
  if (!token) return;
  await run("DELETE FROM sessions WHERE token_hash = ?", [sha256(token)]);
}

export async function updatePasswordHash(userId: string, passwordHash: string): Promise<void> {
  await run("UPDATE users SET password_hash = ? WHERE id = ?", [passwordHash, userId]);
}

/** Đổi mật khẩu thì thu hồi mọi session cũ, buộc đăng nhập lại trên mọi thiết bị. */
export async function deleteSessionsForUser(userId: string): Promise<void> {
  await run("DELETE FROM sessions WHERE user_id = ?", [userId]);
}

export async function createPasswordReset(email: string): Promise<string | null> {
  const user = await getUserByEmail(email);
  if (!user) return null;
  const token = randomUUID().replace(/-/g, "") + randomUUID().replace(/-/g, "");
  await run(
    `INSERT INTO password_resets (id, user_id, token_hash, expires_at, used, created_at)
     VALUES (?, ?, ?, ?, 0, ?)`,
    [randomUUID(), user.id, sha256(token), Date.now() + 30 * 60 * 1000, new Date().toISOString()],
  );
  return token;
}

export async function consumePasswordReset(token: string, newPasswordHash: string): Promise<boolean> {
  const reset = await first<{ id: string; user_id: string }>(
    `SELECT id, user_id FROM password_resets WHERE token_hash = ? AND used = 0 AND expires_at > ?`,
    [sha256(token), Date.now()],
  );
  if (!reset) return false;
  const db = await getDb();
  await db.batch([
    db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").bind(newPasswordHash, reset.user_id),
    db.prepare("UPDATE password_resets SET used = 1 WHERE id = ?").bind(reset.id),
  ]);
  return true;
}

export async function listTheories(subject?: Subject): Promise<Theory[]> {
  const rows = subject
    ? await all("SELECT * FROM theories WHERE subject = ? ORDER BY order_index", [subject])
    : await all("SELECT * FROM theories ORDER BY order_index");
  return rows.map(mapTheory);
}

export async function getTheoryBySlug(slug: string): Promise<Theory | null> {
  const row = await first("SELECT * FROM theories WHERE slug = ?", [slug]);
  return row ? mapTheory(row) : null;
}

export async function createTheory(item: Omit<Theory, "id" | "created_at">): Promise<Theory> {
  const id = randomUUID();
  await run(
    `INSERT INTO theories
     (id, slug, title, subject, topic, summary, body, source, source_url, order_index, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      item.slug,
      item.title,
      item.subject,
      item.topic,
      item.summary,
      item.body,
      item.source,
      item.source_url,
      item.order_index,
      new Date().toISOString(),
    ],
  );
  const theory = await getTheoryBySlug(item.slug);
  if (!theory) throw new Error("Không tạo được bài lý thuyết.");
  return theory;
}

export async function deleteTheory(id: string): Promise<void> {
  await run("DELETE FROM theories WHERE id = ?", [id]);
}

export async function listProblems(filters?: {
  subject?: Subject;
  difficulty?: string;
  q?: string;
  year?: number;
}): Promise<Problem[]> {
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
  const rows = await all(`SELECT * FROM problems ${where} ORDER BY year DESC, code`, params);
  return rows.map(mapProblem);
}

export async function getProblemById(id: string): Promise<Problem | null> {
  const row = await first("SELECT * FROM problems WHERE id = ?", [id]);
  return row ? mapProblem(row) : null;
}

/** Lấy toàn bộ câu của một đề theo exam_tag (thứ tự mã câu để dựng đề đúng thứ tự). */
export async function listProblemsByExamTag(tag: string): Promise<Problem[]> {
  const rows = await all("SELECT * FROM problems WHERE exam_tag = ? ORDER BY code", [tag]);
  return rows.map(mapProblem);
}

export async function createProblem(item: Omit<Problem, "id" | "created_at">): Promise<Problem> {
  const id = randomUUID();
  await run(
    `INSERT INTO problems
     (id, code, subject, topic, difficulty, statement, choices, official_answer, solution, source, source_url, verified, year, part, exam_tag, kind, data, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      item.code,
      item.subject,
      item.topic,
      item.difficulty,
      item.statement,
      item.choices ? JSON.stringify(item.choices) : null,
      item.official_answer,
      item.solution,
      item.source,
      item.source_url,
      item.verified ? 1 : 0,
      item.year ?? null,
      item.part ?? null,
      item.exam_tag ?? null,
      item.kind,
      JSON.stringify(item.data),
      new Date().toISOString(),
    ],
  );
  const problem = await getProblemById(id);
  if (!problem) throw new Error("Không tạo được câu hỏi.");
  return problem;
}

export async function deleteProblem(id: string): Promise<void> {
  await run("DELETE FROM problems WHERE id = ?", [id]);
}

export async function listDocuments(subject?: Subject | "khac"): Promise<StudyDocument[]> {
  const rows = subject
    ? await all("SELECT * FROM documents WHERE subject = ? ORDER BY created_at DESC", [subject])
    : await all("SELECT * FROM documents ORDER BY created_at DESC");
  return rows.map(mapDocument);
}

export async function getDocumentById(id: string): Promise<StudyDocument | null> {
  const row = await first("SELECT * FROM documents WHERE id = ?", [id]);
  return row ? mapDocument(row) : null;
}

export async function createDocument(item: Omit<StudyDocument, "id" | "created_at">): Promise<StudyDocument> {
  const id = randomUUID();
  await run(
    `INSERT INTO documents
     (id, title, subject, topic, kind, source, content, allow_html, allow_scripts, created_by, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      item.title,
      item.subject,
      item.topic,
      item.kind,
      item.source,
      item.content,
      item.allow_html ? 1 : 0,
      item.allow_scripts ? 1 : 0,
      item.created_by,
      new Date().toISOString(),
    ],
  );
  const document = await getDocumentById(id);
  if (!document) throw new Error("Không tạo được tài liệu.");
  return document;
}

export async function deleteDocument(id: string): Promise<void> {
  await run("DELETE FROM documents WHERE id = ?", [id]);
}

export async function createAttempt(
  userId: string,
  problemId: string,
  answer: string,
  result: unknown,
): Promise<Attempt> {
  const id = randomUUID();
  const createdAt = new Date().toISOString();
  await run(
    `INSERT INTO attempts (id, user_id, problem_id, answer, result, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, userId, problemId, answer, result ? JSON.stringify(result) : null, createdAt],
  );
  return {
    id,
    user_id: userId,
    problem_id: problemId,
    answer,
    result: result as Attempt["result"],
    created_at: createdAt,
  };
}

export async function listAttempts(userId: string): Promise<Attempt[]> {
  const rows = await all(
    `SELECT a.* FROM attempts a WHERE a.user_id = ? ORDER BY a.created_at DESC LIMIT 50`,
    [userId],
  );
  return rows.map((row) => ({
    id: String(row.id),
    user_id: String(row.user_id),
    problem_id: String(row.problem_id),
    answer: String(row.answer),
    result: parseJson<Attempt["result"]>(row.result, null),
    created_at: String(row.created_at),
  }));
}

export async function countRows(table: "users" | "problems" | "documents" | "theories"): Promise<number> {
  const row = await first<{ c: number }>(`SELECT COUNT(*) AS c FROM ${table}`);
  return Number(row?.c ?? 0);
}
