import type { ClinicalCaseAnalysis } from "../types/anatomy";

const KEYWORD_MAP: { pattern: RegExp; label: string; meshHint: string; relevance: string }[] = [
  { pattern: /\b(ombro|deltoide|abdução do braço|úmero proximal)\b/i, label: "Deltoide / Úmero", meshHint: "deltoid", relevance: "Abdução do ombro e proteção da articulação glenoumeral." },
  { pattern: /\b(bíceps|cotovelo|flexão do antebraço|supinação)\b/i, label: "Bíceps Braquial", meshHint: "biceps-brachii", relevance: "Flexão do cotovelo e supinação do antebraço." },
  { pattern: /\b(clavícula|esterno|peitoral)\b/i, label: "Peitoral Maior", meshHint: "pectoralis-major", relevance: "Cintura escapular anterior e adução/rotação medial do braço." },
  { pattern: /\b(rádio|ulna|punho|carpo|túnel do carpo|mediano|mão|tenar)\b/i, label: "Rádio / Nervo Mediano / Carpo", meshHint: "median-nerve", relevance: "Inervação do compartimento anterior e síndrome do túnel do carpo." },
  { pattern: /\b(coluna|vértebra|lombar|cervical|torácica|hérnia|ciatalgia|ciático|dor lombar)\b/i, label: "Coluna Lombar / Nervo Isquiático", meshHint: "sciatic-nerve", relevance: "Sustentação axial e trajeto radicular lombossacral." },
  { pattern: /\b(costela|tórax|pulmão|pleura|respiração|diafragma|pneumotórax|dispneia)\b/i, label: "Pulmões / Pleura / Diafragma", meshHint: "lung", relevance: "Mecânica ventilatória e cavidade pleural." },
  { pattern: /\b(coração|infarto|angina|coronária|precordial|valva|aorta)\b/i, label: "Coração / Artérias Coronárias / Aorta", meshHint: "coronary-artery", relevance: "Perfusão miocárdica e ejeção sistêmica." },
  { pattern: /\b(estômago|epigástrica|fígado|vesícula|biliar|pâncreas|abdome|apêndice)\b/i, label: "Estômago / Fígado / Vias Biliares", meshHint: "stomach", relevance: "Vísceras do andar supramesocólico do abdome." },
  { pattern: /\b(rim|renal|ureter|cólica nefrética|bexiga|urinári)\b/i, label: "Rim / Ureter / Bexiga", meshHint: "kidney", relevance: "Filtração glomerular e drenagem pielocalicial/ureteral." },
  { pattern: /\b(pelve|quadril|ílio|ísquio|púbis|glúteo|marcha)\b/i, label: "Pelve / Glúteos", meshHint: "gluteus", relevance: "Estabilização pélvica na marcha e extensão do quadril." },
  { pattern: /\b(fêmur|coxa|quadríceps|reto femoral|joelho|patela|extensão do joelho)\b/i, label: "Reto Femoral / Quadríceps / Fêmur", meshHint: "rectus-femoris", relevance: "Sustentação de carga, flexão do quadril e extensão do joelho." },
  { pattern: /\b(isquiotibiais|posterior da coxa|bíceps femoral)\b/i, label: "Bíceps Femoral / Isquiotibiais", meshHint: "biceps-femoris", relevance: "Flexão do joelho e extensão do quadril." },
  { pattern: /\b(tíbia|fíbula|tornozelo|maléolo|panturrilha|aquiles|gastrocnêmio|pé)\b/i, label: "Gastrocnêmio / Tríceps Sural", meshHint: "gastrocnemius", relevance: "Flexão plantar e estabilidade do tornozelo." },
  { pattern: /\b(mandíbula|atm|mastigação|masseter|crânio|face)\b/i, label: "Mandíbula / Masseter", meshHint: "masseter", relevance: "Mastigação e oclusão da ATM." },
  { pattern: /\b(avc|encéfalo|cérebro|córtex|cerebelo|cefaleia|craniano)\b/i, label: "Encéfalo / Córtex Cerebral", meshHint: "gyrus", relevance: "Controle motor, sensitivo e integração central." },
  { pattern: /\b(torcicolo|pescoço|esternocleidomastoideo)\b/i, label: "Esternocleidomastoideo", meshHint: "sternocleidomastoid", relevance: "Rotação contralateral e flexão lateral cervical." }
];

export async function analyzeClinicalCase(
  caseText: string,
  geminiApiKey?: string
): Promise<ClinicalCaseAnalysis> {
  const trimmed = caseText.trim();
  if (!trimmed) {
    throw new Error("Cole ou digite um caso clínico para analisar.");
  }

  // Se o usuário informar uma chave Gemini (ou endpoint futuro), chama a API diretamente
  if (geminiApiKey && geminiApiKey.trim().length > 10) {
    const prompt = `Você é um preceptor de anatomia humana da liga acadêmica LAAHU.
Analise o caso clínico abaixo e retorne APENAS um JSON válido com as chaves:
- "chiefComplaint": string (queixa principal resumida)
- "keyFindings": string[] (3 a 5 pontos-chave clínicos/anatômicos)
- "anatomicalStructures": array de { "label": string, "meshHint": string (prefixo em inglês como "Femur", "Humerus", "Deltoid", "PectoralisMajor", "Lumbar", "Rib_", "Gluteus", "RectusFemoris", "Gastrocnemius", "Mandible", "Sternocleidomastoid", "Radius", "BicepsBrachii"), "relevance": string }
- "clinicalCorrelation": string (correlação anatomoclínica objetiva)
- "reviewQuestions": string[] (2 a 3 perguntas curtas para estudo na PED)

Caso clínico:
${trimmed}`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        geminiApiKey.trim()
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" }
        })
      }
    );

    if (!res.ok) {
      throw new Error(`Erro na API Gemini (${res.status}). Verifique a chave informada.`);
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (rawText) {
      const parsed = JSON.parse(rawText);
      return {
        chiefComplaint: parsed.chiefComplaint ?? "Caso analisado via IA",
        keyFindings: Array.isArray(parsed.keyFindings) ? parsed.keyFindings : [],
        anatomicalStructures: Array.isArray(parsed.anatomicalStructures) ? parsed.anatomicalStructures : [],
        clinicalCorrelation: parsed.clinicalCorrelation ?? "",
        reviewQuestions: Array.isArray(parsed.reviewQuestions) ? parsed.reviewQuestions : [],
        source: "gemini-api"
      };
    }
  }

  // Fallback local offline (heurística anatômica imediata sem precisar de API Key)
  const matched = KEYWORD_MAP.filter((k) => k.pattern.test(trimmed)).map((k) => ({
    label: k.label,
    meshHint: k.meshHint,
    relevance: k.relevance
  }));

  const sentences = trimmed
    .split(/[.!?]\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 12);

  return {
    chiefComplaint: sentences[0] || trimmed.slice(0, 140),
    keyFindings: sentences.slice(0, 4).length > 0 ? sentences.slice(0, 4) : [trimmed.slice(0, 160)],
    anatomicalStructures:
      matched.length > 0
        ? matched
        : [
            {
              label: "Esqueleto Axial / Apendicular (Geral)",
              meshHint: "Thoracic",
              relevance: "Nenhuma palavra-chave anatômica específica detectada; revise a região principal do caso."
            }
          ],
    clinicalCorrelation:
      "Análise offline por palavras-chave. Adicione uma Gemini API Key (ou backend da LAAHU) para correlação anatomoclínica completa gerada por IA.",
    reviewQuestions: [
      "Quais estruturas ósseas e musculares delimitam a região acometida?",
      "Qual movimento ou função fica comprometido pela lesão descrita?"
    ],
    source: "local-heuristic"
  };
}
