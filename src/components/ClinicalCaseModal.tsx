import { useState } from "react";
import { ChevronDown, ChevronRight, Eye, Focus, KeyRound, Sparkles, X } from "lucide-react";
import { analyzeClinicalCase } from "../services/clinicalCaseAnalyzer";
import type {
  AnatomyNodeMeta,
  AnatomySex,
  ClinicalCaseAnalysis
} from "../types/anatomy";

interface ClinicalCaseModalProps {
  open: boolean;
  catalog: AnatomyNodeMeta[];
  onClose: () => void;
  onHighlightStructures: (
    prefixes: string[],
    mode: "context" | "isolate",
    suggestedSex?: AnatomySex
  ) => void;
}

const EXAMPLE_CASES: { id: string; badge: string; label: string; text: string }[] = [
  {
    id: "ortho-quadriceps",
    badge: "Muscular",
    label: "Coxa anterior / Reto femoral",
    text: "Paciente masculino, 24 anos, atleta universitário, relata dor aguda na face anterior da coxa direita após chute forte em partida de futebol. Ao exame físico, apresenta dor à palpação proximal do reto femoral e fraqueza na extensão do joelho e flexão do quadril."
  },
  {
    id: "neuro-radial",
    badge: "Neurológico",
    label: "Nervo radial / Mão caída",
    text: "Paciente de 31 anos sofreu acidente motociclístico com fratura da diáfise do úmero esquerdo. Evolui com incapacidade de extensão do punho e dos dedos ('mão caída') e hipoestesia no dorso do primeiro espaço interdigital."
  },
  {
    id: "visceral-appendicitis",
    badge: "Abdome Agudo",
    label: "Apendicite aguda",
    text: "Paciente de 19 anos apresenta dor abdominal inicialmente periumbilical há 18 horas que migrou para a fossa ilíaca direita, acompanhada de náuseas e febre baixa. Exame físico com dor no ponto de McBurney e sinal de Blumberg positivo."
  },
  {
    id: "female-pelvis-ectopic",
    badge: "Pelve Feminina",
    label: "Gravidez ectópica tubária",
    text: "Paciente feminina, 27 anos, com atraso menstrual de 6 semanas e beta-hCG positivo, dá entrada com dor pélvica súbita intensa em fossa ilíaca direita, sangramento vaginal discreto e dor à palpação anexial direita."
  }
];

export function ClinicalCaseModal({
  open,
  catalog,
  onClose,
  onHighlightStructures
}: ClinicalCaseModalProps) {
  const [caseText, setCaseText] = useState(EXAMPLE_CASES[0].text);
  const [showCustomKey, setShowCustomKey] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ClinicalCaseAnalysis | null>(null);

  if (!open) return null;

  const runAnalysis = async (textToAnalyze: string) => {
    setLoading(true);
    setError(null);
    try {
      const analysis = await analyzeClinicalCase(textToAnalyze, {
        catalog,
        userGeminiKey: apiKey || undefined
      });
      setResult(analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao analisar caso.");
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = () => {
    void runAnalysis(caseText);
  };

  const handlePickExample = (text: string) => {
    setCaseText(text);
    void runAnalysis(text);
  };

  const originBadge =
    result?.origem === "online"
      ? {
          text: "IA Online",
          cls: "bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/40"
        }
      : result?.origem === "cache"
      ? {
          text: "IA Online · Cache",
          cls: "bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40"
        }
      : {
          text: "Análise Local",
          cls: "bg-slate-800 text-slate-300 ring-1 ring-slate-700"
        };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm md:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="casos-ia-title"
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3 md:px-5 md:py-3.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-cyan-400" />
            <h2
              id="casos-ia-title"
              className="laahu-serif text-base font-semibold text-white md:text-lg"
            >
              Casos IA — Leitor Anatomoclínico (LAAHU)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Fechar modal de Casos IA"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4 md:p-5">
          {/* 4 chips de casos-exemplo clicáveis em 1 clique */}
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Testar em 1 clique
            </p>
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLE_CASES.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  disabled={loading}
                  onClick={() => handlePickExample(ex.text)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-950/80 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:border-cyan-500/50 hover:bg-cyan-500/10 hover:text-cyan-200 disabled:opacity-50"
                >
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9.5px] font-semibold text-cyan-300">
                    {ex.badge}
                  </span>
                  {ex.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Texto do Caso Clínico de Apoio
            </label>
            <textarea
              rows={4}
              maxLength={2500}
              value={caseText}
              onChange={(e) => setCaseText(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
              placeholder="Cole aqui o caso clínico da tutoria ou PED..."
            />
          </div>

          {/* Toggle discreto para chave própria opcional */}
          <div>
            <button
              type="button"
              onClick={() => setShowCustomKey((v) => !v)}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400 hover:text-slate-200"
            >
              {showCustomKey ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
              <KeyRound className="h-3 w-3" />
              Usar chave própria (opcional)
            </button>
            {showCustomKey && (
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Gemini API Key (AIza...) — opcional"
                className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
              />
            )}
          </div>

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            {loading ? "Analisando caso clínico..." : "Analisar Caso e Mapear no 3D"}
          </button>

          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200">
              {error}
            </div>
          )}

          {result && (
            <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10.5px] font-semibold ${originBadge.cls}`}
                    title={result.provedor}
                  >
                    {originBadge.text}
                  </span>
                  {result.sexoSugerido === "female" && (
                    <span className="rounded-md bg-pink-500/20 px-2 py-0.5 text-[10.5px] font-semibold text-pink-200 ring-1 ring-pink-400/30">
                      ♀ Modelo Feminino
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onHighlightStructures(
                        result.estruturasRelacionadas.map((s) => s.id),
                        "context",
                        result.sexoSugerido
                      );
                      onClose();
                    }}
                    className="flex items-center gap-1.5 rounded-lg bg-cyan-500/20 px-2.5 py-1 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/30"
                    title="Liga camadas necessárias, destaca estruturas e aplica transparência ao redor"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    No contexto
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onHighlightStructures(
                        result.estruturasRelacionadas.map((s) => s.id),
                        "isolate",
                        result.sexoSugerido
                      );
                      onClose();
                    }}
                    className="flex items-center gap-1.5 rounded-lg bg-amber-500/20 px-2.5 py-1 text-xs font-semibold text-amber-200 hover:bg-amber-500/30"
                    title="Oculta todo o resto e mostra exclusivamente as estruturas deste caso"
                  >
                    <Focus className="h-3.5 w-3.5" />
                    Isolar todas
                  </button>
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Síntese
                </h4>
                <p className="mt-1 text-sm text-slate-100">{result.sintese}</p>
              </div>

              {result.pontosChave.length > 0 && (
                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Pontos-Chave
                  </h4>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-slate-300">
                    {result.pontosChave.map((k, i) => (
                      <li key={i}>{k}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.hipotesesAnatomoclinicas.length > 0 && (
                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    Hipóteses Anatomoclínicas
                  </h4>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-amber-100/90">
                    {result.hipotesesAnatomoclinicas.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                  Estruturas Relacionadas ({result.estruturasRelacionadas.length})
                </h4>
                <div className="mt-1.5 space-y-1.5">
                  {result.estruturasRelacionadas.map((s, i) => (
                    <div
                      key={`${s.id}-${i}`}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900 p-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white">{s.nomePtBr}</p>
                        <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
                          {s.papelNoCaso}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onHighlightStructures([s.id], "context", result.sexoSugerido);
                            onClose();
                          }}
                          className="rounded-lg bg-slate-800 px-2 py-1 text-[11px] font-medium text-cyan-300 hover:bg-slate-700"
                          title="Selecionar no contexto (liga a camada e aplica transparência ao redor)"
                        >
                          No contexto
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onHighlightStructures([s.id], "isolate", result.sexoSugerido);
                            onClose();
                          }}
                          className="rounded-lg bg-amber-500/15 px-2 py-1 text-[11px] font-medium text-amber-200 hover:bg-amber-500/25"
                          title="Isolar apenas esta estrutura no 3D"
                        >
                          Isolar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Correlação Anatomoclínica
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {result.correlacaoAnatomoclinica}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
