import { Compass, Eye, Focus, Sparkles, X } from "lucide-react";
import { LAAHU_PRESETS, type LaahuPreset } from "../data/laahuPresets";

interface LaahuPresetsDrawerProps {
  open: boolean;
  activePresetId: string | null;
  onClose: () => void;
  onSelectPreset: (preset: LaahuPreset, mode: "context" | "isolate") => void;
}

const CATEGORY_STYLES: Record<LaahuPreset["category"], string> = {
  Locomotor: "bg-rose-500/15 text-rose-200 ring-rose-400/30",
  Esplancnologia: "bg-orange-500/15 text-orange-200 ring-orange-400/30",
  Neurovascular: "bg-amber-500/15 text-amber-200 ring-amber-400/30",
  Pelve: "bg-pink-500/15 text-pink-200 ring-pink-400/30"
};

export function LaahuPresetsDrawer({
  open,
  activePresetId,
  onClose,
  onSelectPreset
}: LaahuPresetsDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/65 backdrop-blur-xs">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <aside
        aria-label="Roteiros Guiados da LAAHU"
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-slate-900/98 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-400/30">
              <Compass className="h-4 w-4" />
            </div>
            <div>
              <h2 className="laahu-serif text-base font-semibold text-white">Roteiros LAAHU</h2>
              <p className="text-[11px] text-slate-400">
                8 cenas anatômicas prontas em 1 clique
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white"
            aria-label="Fechar Roteiros LAAHU"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5">
          {LAAHU_PRESETS.map((preset, index) => {
            const isActive = preset.id === activePresetId;
            return (
              <div
                key={preset.id}
                className={`group w-full rounded-xl border p-3 text-left transition ${
                  isActive
                    ? "border-cyan-400/60 bg-cyan-500/12 shadow-md shadow-cyan-950/30"
                    : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-800 font-mono text-[10px] font-bold text-slate-300">
                      {index + 1}
                    </span>
                    <span className="text-xs font-bold text-white">
                      {preset.title}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {preset.sex === "female" && (
                      <span className="rounded-md bg-pink-500/20 px-1.5 py-0.5 text-[9.5px] font-semibold text-pink-200 ring-1 ring-pink-400/30">
                        ♀ Fem
                      </span>
                    )}
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[9.5px] font-semibold ring-1 ${CATEGORY_STYLES[preset.category]}`}
                    >
                      {preset.category}
                    </span>
                  </div>
                </div>

                <p className="mt-1.5 text-[11px] font-medium text-slate-300">
                  {preset.subtitle}
                </p>
                <p className="mt-1 text-[10.5px] leading-relaxed text-slate-400">
                  {preset.didacticNote}
                </p>

                <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectPreset(preset, "context");
                      onClose();
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-cyan-500/35 bg-cyan-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
                    title="Liga as camadas ideais, destaca as estruturas e aplica transparência ao redor"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    No contexto
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectPreset(preset, "isolate");
                      onClose();
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-amber-200 transition hover:bg-amber-500/25"
                    title="Mostra exclusivamente as estruturas deste roteiro (com opção de Esqueleto guia)"
                  >
                    <Focus className="h-3.5 w-3.5" />
                    Isolar
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="border-t border-slate-800 bg-slate-950/60 px-4 py-2.5 text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            Cada roteiro ativa as camadas ideais, destaca as estruturas-chave e enquadra a câmera automaticamente.
          </span>
        </div>
      </aside>
    </div>
  );
}
