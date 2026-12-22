import { useState } from "react";
import { Sparkles, X, Eye } from "lucide-react";
import { analyzeClinicalCase } from "../services/clinicalCaseAnalyzer";
import type { ClinicalCaseAnalysis } from "../types/anatomy";

interface ClinicalCaseModalProps {
  open: boolean;
  onClose: () => void;
  onHighlightStructures: (prefixes: string[]) => void;
}

const SAMPLE_CASE =
  "Paciente masculino, 24 anos, atleta universitário, relata dor aguda na face anterior da coxa direita após chute forte em partida de futebol. Ao exame físico, apresenta dor à palpação proximal do reto femoral e fraqueza na extensão do joelho e flexão do quadril.";

export function ClinicalCaseModal({
  open,
  onClose,
  onHighlightStructures
}: ClinicalCaseModalProps) {
  const [caseText, setCaseText] = useState(SAMPLE_CASE);
  const [apiKey, setApiKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ClinicalCaseAnalysis | null>(null);

  if (!open) return null;

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    try {
      const analysis = await analyzeClinicalCase(caseText, apiKey);
      setResult(analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao analisar caso.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-cyan-400" />
            <h2 className="text-base font-bold text-white">
              IA — Leitor de Casos Clínicos (LAAHU)
            </h2>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Texto do Caso Clínico de Apoio
            </label>
            <textarea
              rows={4}
              value={caseText}
              onChange={(e) => setCaseText(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
              placeholder="Cole aqui o caso clínico da tutoria ou PED..."
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400">
              Gemini API Key (opcional — sem chave usa extrator offline local)
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIza... (opcional)"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            {loading ? "Analisando caso clínico..." : "Extrair Pontos-Chave e Estruturas"}
          </button>

          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200">
              {error}
            </div>
          )}

          {result && (
            <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                  Resultado ({result.source === "gemini-api" ? "Gemini AI" : "Offline Heurístico"})
                </span>
                <button
                  onClick={() => {
                    onHighlightStructures(result.anatomicalStructures.map((s) => s.meshHint));
                    onClose();
                  }}
                  className="flex items-center gap-1.5 rounded-lg bg-cyan-500/20 px-3 py-1 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/30"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Destacar todas no 3D
                </button>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-400">Queixa / Síntese</h4>
                <p className="mt-1 text-sm text-slate-100">{result.chiefComplaint}</p>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-400">Pontos-Chave</h4>
                <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-slate-300">
                  {result.keyFindings.map((k, i) => (
                    <li key={i}>{k}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-400">Estruturas Anatômicas Relacionadas</h4>
                <div className="mt-1.5 space-y-1.5">
                  {result.anatomicalStructures.map((s, i) => (
                    <div key={i} className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 p-2.5">
                      <div>
                        <p className="text-xs font-semibold text-white">{s.label}</p>
                        <p className="text-[11px] text-slate-400">{s.relevance}</p>
                      </div>
                      <button
                        onClick={() => {
                          onHighlightStructures([s.meshHint]);
                          onClose();
                        }}
                        className="ml-2 shrink-0 rounded bg-slate-800 px-2 py-1 text-[11px] font-medium text-cyan-300 hover:bg-slate-700"
                      >
                        Ver no 3D
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-400">Correlação Anatomoclínica</h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">{result.clinicalCorrelation}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
