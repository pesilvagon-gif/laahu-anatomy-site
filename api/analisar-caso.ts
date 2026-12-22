interface VercelReq {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  socket?: { remoteAddress?: string };
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

interface StructureItem {
  id: string;
  nomePtBr: string;
  papelNoCaso: string;
}

interface CaseAnalysisPayload {
  sintese: string;
  pontosChave: string[];
  estruturasRelacionadas: StructureItem[];
  hipotesesAnatomoclinicas: string[];
  correlacaoAnatomoclinica: string;
  origem: "online" | "cache";
  provedor: string;
  sexoSugerido?: "male" | "female";
}

const MAX_INPUT_CHARS = 2500;
const PROVIDER_TIMEOUT_MS = 9000;
const CACHE_TTL_MS = 4 * 60 * 60 * 1000; // 4 horas
const CACHE_MAX_ENTRIES = 250;
const RATE_WINDOW_MS = 5 * 60 * 1000; // 5 minutos
const RATE_MAX_REQUESTS = 25;

const responseCache = new Map<string, { expiresAt: number; payload: CaseAnalysisPayload }>();
const ipRateLimit = new Map<string, { count: number; resetAt: number }>();

const SYSTEM_PROMPT = `Você é um preceptor sênior de Anatomia Humana da Liga Acadêmica LAAHU (padrão Moore/Sobotta/Netter).
Analise o caso clínico em Português do Brasil e retorne EXCLUSIVAMENTE um JSON válido (sem markdown) neste schema exato:
{
  "sintese": "resumo objetivo da queixa principal em 1 frase",
  "pontosChave": ["3 a 5 achados clínicos/anatômicos objetivos"],
  "estruturasRelacionadas": [
    {
      "id": "slug-z-anatomy-em-ingles-minusculo-com-hifen (ex: rectus-femoris-muscle, femoral-nerve, radial-nerve, vermiform-appendix, uterus, uterine-tube, ovary, anterior-interventricular-artery, kidney, ureter)",
      "nomePtBr": "Nome em Terminologia Anatômica Brasileira",
      "papelNoCaso": "papel anatômico/clínico objetivo em 1 frase"
    }
  ],
  "hipotesesAnatomoclinicas": ["1 a 3 hipóteses diagnósticas/anatômicas principais"],
  "correlacaoAnatomoclinica": "explicação anatomoclínica concisa ligando lesão/órgão, inervação e vascularização",
  "sexoSugerido": "male ou female (use female se envolver útero, ovários, tubas, vagina, gravidez ectópica ou mama feminina)"
}
Regras obrigatórias:
- Retorne 3 a 6 estruturas realmente relevantes ao caso (nunca confunda 'face anterior/posterior/medial' de um membro com face/mandíbula).
- Responda somente o objeto JSON.`;

function normalizeForHash(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function sanitizeInput(raw: string): string {
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, MAX_INPUT_CHARS);
}

function getClientIp(req: VercelReq): string {
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.length > 0) {
    return fwd.split(",")[0].trim();
  }
  if (Array.isArray(fwd) && fwd[0]) {
    return fwd[0].split(",")[0].trim();
  }
  return req.socket?.remoteAddress || "unknown";
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = ipRateLimit.get(ip);
  if (!entry || now > entry.resetAt) {
    ipRateLimit.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX_REQUESTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

function extractJsonObject(raw: string): Record<string, unknown> | null {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    const parsed = JSON.parse(candidate.slice(start, end + 1));
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function validatePayload(
  raw: Record<string, unknown>,
  provedor: string
): CaseAnalysisPayload | null {
  const sintese = typeof raw.sintese === "string" ? raw.sintese.trim() : "";
  const correlacao =
    typeof raw.correlacaoAnatomoclinica === "string"
      ? raw.correlacaoAnatomoclinica.trim()
      : "";
  const pontosChave = Array.isArray(raw.pontosChave)
    ? raw.pontosChave.filter((x): x is string => typeof x === "string" && x.trim().length > 0).slice(0, 6)
    : [];
  const hipoteses = Array.isArray(raw.hipotesesAnatomoclinicas)
    ? raw.hipotesesAnatomoclinicas
        .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
        .slice(0, 4)
    : [];
  const rawStructs = Array.isArray(raw.estruturasRelacionadas) ? raw.estruturasRelacionadas : [];
  const estruturasRelacionadas: StructureItem[] = rawStructs
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const obj = item as Record<string, unknown>;
      const id = typeof obj.id === "string" ? obj.id.trim() : "";
      const nomePtBr = typeof obj.nomePtBr === "string" ? obj.nomePtBr.trim() : "";
      const papelNoCaso = typeof obj.papelNoCaso === "string" ? obj.papelNoCaso.trim() : "";
      if (!id || !nomePtBr) return null;
      return { id, nomePtBr, papelNoCaso: papelNoCaso || "Estrutura anatomicamente relacionada ao caso." };
    })
    .filter((x): x is StructureItem => Boolean(x))
    .slice(0, 8);

  if (!sintese || estruturasRelacionadas.length === 0) return null;

  const sexoSugerido =
    raw.sexoSugerido === "female" || raw.sexoSugerido === "male"
      ? raw.sexoSugerido
      : undefined;

  return {
    sintese,
    pontosChave: pontosChave.length > 0 ? pontosChave : [sintese],
    estruturasRelacionadas,
    hipotesesAnatomoclinicas: hipoteses,
    correlacaoAnatomoclinica: correlacao || sintese,
    origem: "online",
    provedor,
    sexoSugerido
  };
}

async function fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function getEnv(name: string): string | undefined {
  const g = globalThis as { process?: { env?: Record<string, string | undefined> } };
  return g.process?.env?.[name]?.trim() || undefined;
}

/** Hash determinístico de 64 bits (FNV-1a duplo) sem dependência externa para chave de cache. */
function hashNormalizedText(text: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x01000193);
    h2 = Math.imul(h2 ^ (ch + i), 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16)}-${(h2 >>> 0).toString(16)}`;
}

async function callGroq(caseText: string): Promise<CaseAnalysisPayload | null> {
  const apiKey = getEnv("GROQ_API_KEY");
  if (!apiKey) return null;

  const res = await fetchWithTimeout("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: `Caso clínico:\n${caseText}` }
      ]
    })
  });

  if (!res.ok) return null;
  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = data?.choices?.[0]?.message?.content;
  if (!content) return null;
  const parsed = extractJsonObject(content);
  return parsed ? validatePayload(parsed, "Groq Llama 3.3 70B") : null;
}

async function callOpenRouter(caseText: string): Promise<CaseAnalysisPayload | null> {
  const apiKey = getEnv("OPENROUTER_API_KEY");
  if (!apiKey) return null;

  const res = await fetchWithTimeout("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      "HTTP-Referer": "https://laahu-anatomy.vercel.app",
      "X-Title": "LAAHU Anatomia 3D"
    },
    body: JSON.stringify({
      model: "meta-llama/llama-3.3-70b-instruct:free",
      temperature: 0.2,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: `Caso clínico:\n${caseText}` }
      ]
    })
  });

  if (!res.ok) return null;
  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = data?.choices?.[0]?.message?.content;
  if (!content) return null;
  const parsed = extractJsonObject(content);
  return parsed ? validatePayload(parsed, "OpenRouter Free") : null;
}

async function callGemini(caseText: string): Promise<CaseAnalysisPayload | null> {
  const apiKey = getEnv("GEMINI_API_KEY");
  if (!apiKey) return null;

  const res = await fetchWithTimeout(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ parts: [{ text: `Caso clínico:\n${caseText}` }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json"
        }
      })
    }
  );

  if (!res.ok) return null;
  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const content = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!content) return null;
  const parsed = extractJsonObject(content);
  return parsed ? validatePayload(parsed, "Gemini 2.5 Flash") : null;
}

export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.status(405).json({ error: "Método não permitido. Use POST." });
    return;
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(ip)) {
    res.status(429).json({ fallbackOffline: true, reason: "rate_limit" });
    return;
  }

  let bodyObj: Record<string, unknown> = {};
  if (typeof req.body === "string") {
    try {
      bodyObj = JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      res.status(400).json({ error: "JSON inválido." });
      return;
    }
  } else if (req.body && typeof req.body === "object") {
    bodyObj = req.body as Record<string, unknown>;
  }

  const rawText = typeof bodyObj.texto === "string" ? bodyObj.texto : "";
  const caseText = sanitizeInput(rawText);
  if (caseText.length < 10) {
    res.status(400).json({ error: "Descreva o caso clínico com pelo menos 10 caracteres." });
    return;
  }

  // 1. Consulta cache em memória pelo hash do texto normalizado
  const hash = hashNormalizedText(normalizeForHash(caseText));
  const now = Date.now();
  const cached = responseCache.get(hash);
  if (cached && cached.expiresAt > now) {
    res.status(200).json({ ...cached.payload, origem: "cache" });
    return;
  }

  // 2. Cascata automática de provedores gratuitos: Groq → OpenRouter Free → Gemini
  const providers = [callGroq, callOpenRouter, callGemini];
  for (const callProvider of providers) {
    try {
      const result = await callProvider(caseText);
      if (result) {
        if (responseCache.size >= CACHE_MAX_ENTRIES) {
          const oldestKey = responseCache.keys().next().value;
          if (oldestKey) responseCache.delete(oldestKey);
        }
        responseCache.set(hash, { expiresAt: now + CACHE_TTL_MS, payload: result });
        res.status(200).json(result);
        return;
      }
    } catch {
      // Avança silenciosamente para o próximo provedor da cascata
    }
  }

  // 3. Nenhum provedor online disponível → sinaliza fallback transparente para o motor offline
  res.status(200).json({ fallbackOffline: true });
}
