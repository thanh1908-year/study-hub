/**
 * LLM tùy chọn. Ưu tiên LLM_API_KEY (OpenAI-compatible); nếu không có,
 * tự dò Ollama chạy local qua /api/tags. Luôn trả về bản nháp, không tự
 * khẳng định là đáp án cuối cùng.
 */

const OLLAMA_BASE = (process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434").replace(/\/$/, "");

interface LlmConfig {
  enabled: boolean;
  base: string;
  model: string;
  apiKey: string;
  source: "api" | "ollama";
}

let ollamaCache: { at: number; promise: Promise<string | null> } | null = null;

async function probeOllama(): Promise<string | null> {
  try {
    const response = await fetch(`${OLLAMA_BASE}/api/tags`, {
      cache: "no-store",
      signal: AbortSignal.timeout(1800),
    });
    if (!response.ok) return null;
    const payload = await response.json();
    const models: string[] = Array.isArray(payload?.models)
      ? payload.models.map((item: { name?: string }) => String(item?.name || "")).filter(Boolean)
      : [];
    if (models.length === 0) return null;
    const preferred = process.env.OLLAMA_MODEL;
    if (preferred && models.includes(preferred)) return preferred;
    if (preferred) return preferred; // Ollama sẽ tự kéo model nếu có
    const local = models.find((name) => !name.includes("-cloud")) || models[0];
    return local || null;
  } catch {
    return null;
  }
}

async function detectOllamaModel(): Promise<string | null> {
  if (process.env.OLLAMA_AUTO === "0") return null;
  if (!ollamaCache || Date.now() - ollamaCache.at > 30_000) {
    ollamaCache = { at: Date.now(), promise: probeOllama() };
  }
  return ollamaCache.promise;
}

export async function llmConfig(): Promise<LlmConfig | null> {
  if (process.env.LLM_API_KEY) {
    return {
      enabled: true,
      base: (process.env.LLM_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, ""),
      model: process.env.LLM_MODEL || "gpt-4o-mini",
      apiKey: process.env.LLM_API_KEY,
      source: "api",
    };
  }
  const model = await detectOllamaModel();
  if (!model) return null;
  return { enabled: true, base: `${OLLAMA_BASE}/v1`, model, apiKey: "ollama", source: "ollama" };
}

export async function llmEnabled(): Promise<boolean> {
  return Boolean(await llmConfig());
}

export async function llmDescription(): Promise<string> {
  const config = await llmConfig();
  if (!config) return "Chưa có LLM_API_KEY và không dò thấy Ollama local.";
  return config.source === "ollama" ? `Ollama local · ${config.model}` : `API key · ${config.model}`;
}

export interface AiExplainInput {
  subject: string;
  statement: string;
  officialAnswer?: string;
  computedAnswer?: string;
  solution?: string;
}

export async function aiExplain(input: AiExplainInput): Promise<{ ok: boolean; text?: string; error?: string }> {
  const config = await llmConfig();
  if (!config) {
    return {
      ok: false,
      error: "Chưa cấu hình LLM_API_KEY và cũng không dò thấy Ollama (mặc định http://127.0.0.1:11434).",
    };
  }

  const system = `Bạn là gia sư Toán - Lý - Tin học lớp 12, ôn thi THPT quốc gia tại Việt Nam.
Trả lời bằng tiếng Việt, ngắn gọn, có cấu trúc: (1) hướng giải, (2) các bước tính, (3) đáp số, (4) bẫy thường gặp.
Nếu đáp án được hệ thống kiểm chứng bằng CAS hoặc Python, hãy tôn trọng nó. Không được bịa dữ liệu hay nguồn.`;
  const user = `Môn: ${input.subject}\nĐề bài: ${input.statement}\nĐáp án đối chiếu: ${input.officialAnswer || "(không có)"}\nKết quả máy tính: ${input.computedAnswer || "(không có)"}\nLời giải có sẵn: ${input.solution || "(không có)"}`;

  try {
    const response = await fetch(`${config.base}/chat/completions`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        temperature: 0.2,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
      signal: AbortSignal.timeout(45_000),
    });
    const payload = await response.json();
    const text = payload?.choices?.[0]?.message?.content;
    if (!response.ok || !text) {
      return { ok: false, error: typeof payload?.error?.message === "string" ? payload.error.message : "LLM không trả về nội dung." };
    }
    return { ok: true, text: String(text) };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}
