import { getDisplayNamePtBr } from "../lib/anatomyPtBr";
import {
  analyzeClinicalCaseOffline,
  resolveToCatalogId
} from "../lib/clinicalCaseOffline";
import type { AnatomyNodeMeta, ClinicalCaseAnalysis } from "../types/anatomy";

export interface AnalyzeCaseOptions {
  catalog?: AnatomyNodeMeta[];
  userGeminiKey?: string;
}

const DIRECT_GEMINI_PROMPT = `Você é um preceptor sênior de Anatomia Humana da Liga Acadêmica LAAHU (padrão Moore/Sobotta/Netter).
Analise o caso clínico em Português do Brasil e retorne EXCLUSIVAMENTE um JSON válido com as chaves:
- "sintese": string
- "pontosChave": string[] (3 a 5 achados objetivos)
- "estruturasRelacionadas": array de { "id": string (slug Z-Anatomy em inglês com hífen, ex: "rectus-femoris-muscle", "femoral-nerve", "radial-nerve", "vermiform-appendix", "uterus"), "nomePtBr": string, "papelNoCaso": string }
- "hipotesesAnatomoclinicas": string[] (1 a 3 hipóteses)
- "correlacaoAnatomoclinica": string
- "sexoSugerido": "male" | "female"`;

function normalizeStructuresWithCatalog(
  analysis: ClinicalCaseAnalysis,
  catalog?: AnatomyNodeMeta[]
): ClinicalCaseAnalysis {
  const seen = new Set<string>();
  const resolved = analysis.estruturasRelacionadas
    .map((s) => {
      const resolvedId = resolveToCatalogId(s.id, catalog);
      const nomePtBr =
        s.nomePtBr && s.nomePtBr.trim().length > 0
          ? s.nomePtBr.trim()
          : getDisplayNamePtBr(resolvedId, { includeSide: false });
      return {
        id: resolvedId,
        nomePtBr,
        papelNoCaso: s.papelNoCaso || "Estrutura anatomicamente relacionada ao caso."
      };
    })
    .filter((s) => {
      const key = s.id.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

  return {
    ...analysis,
    estruturasRelacionadas: resolved
  };
}

async function analyzeWithUserGeminiKey(
  caseText: string,
  apiKey: string,
  catalog?: AnatomyNodeMeta[]
): Promise<ClinicalCaseAnalysis | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey.trim()
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: DIRECT_GEMINI_PROMPT }] },
          contents: [{ parts: [{ text: `Caso clínico:\n${caseText}` }] }],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json"
          }
        }),
        signal: controller.signal
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof rawText !== "string") return null;
    const parsed = JSON.parse(rawText) as Partial<ClinicalCaseAnalysis>;
    if (!parsed.sintese || !Array.isArray(parsed.estruturasRelacionadas)) return null;
    return normalizeStructuresWithCatalog(
      {
        sintese: parsed.sintese,
        pontosChave: Array.isArray(parsed.pontosChave) ? parsed.pontosChave : [],
        estruturasRelacionadas: parsed.estruturasRelacionadas,
        hipotesesAnatomoclinicas: Array.isArray(parsed.hipotesesAnatomoclinicas)
          ? parsed.hipotesesAnatomoclinicas
          : [],
        correlacaoAnatomoclinica: parsed.correlacaoAnatomoclinica ?? "",
        origem: "online",
        provedor: "Gemini (Chave Própria)",
        sexoSugerido:
          parsed.sexoSugerido === "female" || parsed.sexoSugerido === "male"
            ? parsed.sexoSugerido
            : undefined
      },
      catalog
    );
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function analyzeClinicalCase(
  caseText: string,
  options: AnalyzeCaseOptions = {}
): Promise<ClinicalCaseAnalysis> {
  const trimmed = caseText.trim();
  if (!trimmed) {
    throw new Error("Cole ou digite um caso clínico para analisar.");
  }

  const { catalog, userGeminiKey } = options;

  // 1. Se o aluno informou chave Gemini própria (opcional), tenta diretamente
  if (userGeminiKey && userGeminiKey.trim().length > 10) {
    const direct = await analyzeWithUserGeminiKey(trimmed, userGeminiKey, catalog);
    if (direct) return direct;
  }

  // 2. Chama o endpoint serverless da Vercel (pula no Vite dev local porta 5173 sem backend serverless)
  const isPlainViteDev =
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") &&
    window.location.port === "5173";

  if (!isPlainViteDev) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 14000);
    try {
      const res = await fetch("/api/analisar-caso", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texto: trimmed.slice(0, 2500) }),
        signal: controller.signal
      });

      if (res.ok) {
        const data = (await res.json()) as Partial<ClinicalCaseAnalysis> & {
          fallbackOffline?: boolean;
        };
        if (
          !data.fallbackOffline &&
          data.sintese &&
          Array.isArray(data.estruturasRelacionadas) &&
          data.estruturasRelacionadas.length > 0
        ) {
          return normalizeStructuresWithCatalog(
            {
              sintese: data.sintese,
              pontosChave: Array.isArray(data.pontosChave) ? data.pontosChave : [],
              estruturasRelacionadas: data.estruturasRelacionadas,
              hipotesesAnatomoclinicas: Array.isArray(data.hipotesesAnatomoclinicas)
                ? data.hipotesesAnatomoclinicas
                : [],
              correlacaoAnatomoclinica: data.correlacaoAnatomoclinica ?? "",
              origem: data.origem === "cache" ? "cache" : "online",
              provedor: data.provedor,
              sexoSugerido:
                data.sexoSugerido === "female" || data.sexoSugerido === "male"
                  ? data.sexoSugerido
                  : undefined
            },
            catalog
          );
        }
      }
    } catch {
      // Fallback transparente para o motor offline de alta precisão
    } finally {
      clearTimeout(timer);
    }
  }

  // 3. Fallback transparente: motor clínico offline de alta precisão (zero erro técnico para o aluno)
  return analyzeClinicalCaseOffline(trimmed, catalog);
}
