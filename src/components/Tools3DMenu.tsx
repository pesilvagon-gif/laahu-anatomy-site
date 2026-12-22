import { useState } from "react";
import {
  ArrowLeftRight,
  FlipHorizontal2,
  Layers,
  RotateCcw,
  Scan,
  Scissors,
  Slice,
  Sparkles,
  Undo2,
  X
} from "lucide-react";
import type {
  CameraViewPreset,
  ClippingAxisKey,
  ClippingConfig
} from "../types/anatomy";

interface Tools3DMenuProps {
  mirrorDissection: boolean;
  mirrorHiddenCount: number;
  peelMode: boolean;
  hiddenCount: number;
  aponeurosisTranslucent: boolean;
  xrayMuscles: boolean;
  showAccessories: boolean;
  clippingConfig: ClippingConfig;
  onToggleMirrorDissection: () => void;
  onTogglePeelMode: () => void;
  onUndoPeel: () => void;
  onRestoreAllPeeled: () => void;
  onToggleAponeurosisTranslucent: () => void;
  onToggleXrayMuscles: () => void;
  onToggleShowAccessories: () => void;
  onUpdateClippingAxis: (
    axis: ClippingAxisKey,
    patch: Partial<ClippingConfig[ClippingAxisKey]>
  ) => void;
  onResetClipping: () => void;
  onTriggerCameraPreset: (preset: CameraViewPreset) => void;
}

const CLIPPING_AXES: {
  key: ClippingAxisKey;
  label: string;
  minHint: string;
  maxHint: string;
}[] = [
  { key: "sagittal", label: "Sagital", minHint: "Dir", maxHint: "Esq" },
  { key: "coronal", label: "Coronal", minHint: "Post", maxHint: "Ant" },
  { key: "axial", label: "Axial", minHint: "Inf", maxHint: "Sup" }
];

const CAMERA_PRESETS: {
  preset: CameraViewPreset;
  shortcut: string;
  label: string;
  title: string;
}[] = [
  { preset: "anterior", shortcut: "1", label: "Ant", title: "Vista Anterior (Atalho: 1)" },
  { preset: "posterior", shortcut: "2", label: "Post", title: "Vista Posterior (Atalho: 2)" },
  { preset: "right", shortcut: "3", label: "Lat D", title: "Vista Lateral Direita (Atalho: 3)" },
  { preset: "left", shortcut: "4", label: "Lat E", title: "Vista Lateral Esquerda (Atalho: 4)" }
];

/**
 * Dock flutuante inferior central para ferramentas rápidas 3D e vistas anatômicas.
 */
export function Tools3DMenu({
  mirrorDissection,
  mirrorHiddenCount,
  peelMode,
  hiddenCount,
  aponeurosisTranslucent,
  xrayMuscles,
  showAccessories,
  clippingConfig,
  onToggleMirrorDissection,
  onTogglePeelMode,
  onUndoPeel,
  onRestoreAllPeeled,
  onToggleAponeurosisTranslucent,
  onToggleXrayMuscles,
  onToggleShowAccessories,
  onUpdateClippingAxis,
  onResetClipping,
  onTriggerCameraPreset
}: Tools3DMenuProps) {
  const [clippingOpen, setClippingOpen] = useState(false);

  const activeClippingCount = CLIPPING_AXES.filter(
    (a) => clippingConfig[a.key].enabled
  ).length;

  const anyClippingModified = CLIPPING_AXES.some(
    (a) =>
      clippingConfig[a.key].enabled ||
      clippingConfig[a.key].position !== 0 ||
      clippingConfig[a.key].inverted
  );

  return (
    <div className="pointer-events-none flex flex-col items-center gap-2">
      {/* Popover de Cortes Anatômicos (abre acima do dock) */}
      {clippingOpen && (
        <div className="laahu-panel animate-panel-in pointer-events-auto w-[min(22rem,calc(100vw-1.5rem))] rounded-2xl border p-3.5 text-xs">
          <div className="mb-2.5 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Slice className="h-3.5 w-3.5 text-[var(--laahu-accent)]" />
              <span className="font-semibold text-[var(--laahu-text)]">
                Planos de Corte Anatômico
              </span>
            </div>
            <div className="flex items-center gap-1">
              {anyClippingModified && (
                <button
                  type="button"
                  onClick={onResetClipping}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium text-[var(--laahu-text-secondary)] hover:bg-[var(--laahu-surface-hover)] hover:text-[var(--laahu-text)]"
                >
                  <RotateCcw className="h-3 w-3" />
                  Zerar
                </button>
              )}
              <button
                type="button"
                onClick={() => setClippingOpen(false)}
                className="rounded-md p-1 text-[var(--laahu-text-secondary)] hover:bg-[var(--laahu-surface-hover)] hover:text-[var(--laahu-text)]"
                aria-label="Fechar planos de corte"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            {CLIPPING_AXES.map((axis) => {
              const st = clippingConfig[axis.key];
              return (
                <div
                  key={axis.key}
                  className="laahu-surface rounded-xl border p-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateClippingAxis(axis.key, { enabled: !st.enabled })
                      }
                      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold transition ${
                        st.enabled
                          ? "bg-[var(--laahu-accent)] text-[var(--laahu-accent-contrast)]"
                          : "bg-transparent text-[var(--laahu-text-secondary)] hover:text-[var(--laahu-text)]"
                      }`}
                    >
                      {axis.label}
                    </button>

                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[10px] text-[var(--laahu-text-secondary)]">
                        {st.position > 0 ? `+${st.position}` : st.position}%
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateClippingAxis(axis.key, {
                            enabled: true,
                            inverted: !st.inverted
                          })
                        }
                        title="Inverter lado cortado"
                        className={`rounded-md p-1 transition ${
                          st.inverted
                            ? "bg-[var(--laahu-accent-soft)] text-[var(--laahu-accent)]"
                            : "text-[var(--laahu-text-secondary)] hover:text-[var(--laahu-text)]"
                        }`}
                      >
                        <ArrowLeftRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    <span className="w-7 text-[9.5px] text-[var(--laahu-text-muted)]">
                      {axis.minHint}
                    </span>
                    <input
                      type="range"
                      min={-100}
                      max={100}
                      step={1}
                      value={st.position}
                      onChange={(e) =>
                        onUpdateClippingAxis(axis.key, {
                          enabled: true,
                          position: Number(e.target.value)
                        })
                      }
                      className="h-1.5 flex-1 cursor-pointer accent-[var(--laahu-accent)]"
                    />
                    <span className="w-7 text-right text-[9.5px] text-[var(--laahu-text-muted)]">
                      {axis.maxHint}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Barra flutuante compacta (Dock Inferior Central) */}
      <div className="laahu-panel no-scrollbar pointer-events-auto flex max-w-[calc(100vw-1rem)] items-center gap-1 overflow-x-auto whitespace-nowrap rounded-2xl border px-2 py-1.5">
        <button
          type="button"
          aria-pressed={peelMode}
          onClick={onTogglePeelMode}
          title="Modo Bisturi: clique em qualquer estrutura para ocultá-la por camadas"
          className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11.5px] font-semibold transition ${
            peelMode
              ? "bg-rose-600 text-white shadow-sm"
              : "text-[var(--laahu-text)] hover:bg-[var(--laahu-surface-hover)]"
          }`}
        >
          <Scissors className="h-3.5 w-3.5" />
          <span>Bisturi</span>
          {hiddenCount > 0 && (
            <span className="rounded-md bg-black/20 px-1 font-mono text-[10px]">
              {hiddenCount}
            </span>
          )}
        </button>

        {hiddenCount > 0 && (
          <>
            <button
              type="button"
              onClick={onUndoPeel}
              title="Desfazer última estrutura ocultada"
              className="flex shrink-0 items-center rounded-xl p-1.5 text-[var(--laahu-text-secondary)] hover:bg-[var(--laahu-surface-hover)] hover:text-[var(--laahu-text)]"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onRestoreAllPeeled}
              title="Restaurar todas as estruturas ocultas"
              className="flex shrink-0 items-center rounded-xl px-2 py-1 text-[10.5px] font-medium text-[var(--laahu-text-secondary)] hover:bg-[var(--laahu-surface-hover)] hover:text-[var(--laahu-text)]"
            >
              Restaurar
            </button>
          </>
        )}

        <button
          type="button"
          aria-pressed={mirrorDissection}
          onClick={onToggleMirrorDissection}
          title={`Dissecação em Espelho: oculta a camada superficial esquerda (${mirrorHiddenCount} músculos)`}
          className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11.5px] font-semibold transition ${
            mirrorDissection
              ? "bg-[var(--laahu-accent)] text-[var(--laahu-accent-contrast)]"
              : "text-[var(--laahu-text)] hover:bg-[var(--laahu-surface-hover)]"
          }`}
        >
          <FlipHorizontal2 className="h-3.5 w-3.5" />
          <span>Espelho</span>
        </button>

        <button
          type="button"
          aria-pressed={clippingOpen || activeClippingCount > 0}
          onClick={() => setClippingOpen((v) => !v)}
          title="Planos de Corte Anatômico (Sagital, Coronal, Axial)"
          className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11.5px] font-semibold transition ${
            clippingOpen || activeClippingCount > 0
              ? "bg-[var(--laahu-accent)] text-[var(--laahu-accent-contrast)]"
              : "text-[var(--laahu-text)] hover:bg-[var(--laahu-surface-hover)]"
          }`}
        >
          <Slice className="h-3.5 w-3.5" />
          <span>Cortes</span>
          {activeClippingCount > 0 && (
            <span className="rounded-md bg-black/20 px-1 font-mono text-[10px]">
              {activeClippingCount}
            </span>
          )}
        </button>

        <button
          type="button"
          aria-pressed={aponeurosisTranslucent}
          onClick={onToggleAponeurosisTranslucent}
          title="Aponeurose Translúcida: revela o reto do abdome sob a bainha aponeurótica"
          className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11.5px] font-semibold transition ${
            aponeurosisTranslucent
              ? "bg-[var(--laahu-accent)] text-[var(--laahu-accent-contrast)]"
              : "text-[var(--laahu-text)] hover:bg-[var(--laahu-surface-hover)]"
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Aponeurose</span>
        </button>

        <button
          type="button"
          aria-pressed={xrayMuscles}
          onClick={onToggleXrayMuscles}
          title="Raio-X Muscular: deixa a camada muscular semitransparente"
          className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11.5px] font-semibold transition ${
            xrayMuscles
              ? "bg-[var(--laahu-accent)] text-[var(--laahu-accent-contrast)]"
              : "text-[var(--laahu-text)] hover:bg-[var(--laahu-surface-hover)]"
          }`}
        >
          <Scan className="h-3.5 w-3.5" />
          <span>Raio-X</span>
        </button>

        <button
          type="button"
          aria-pressed={showAccessories}
          onClick={onToggleShowAccessories}
          title="Mostrar/ocultar fáscias, bursas, bainhas tendíneas e ligamentos"
          className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11.5px] font-semibold transition ${
            showAccessories
              ? "bg-[var(--laahu-accent)] text-[var(--laahu-accent-contrast)]"
              : "text-[var(--laahu-text)] hover:bg-[var(--laahu-surface-hover)]"
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Fáscias</span>
        </button>

        <div className="mx-0.5 h-5 w-px shrink-0 bg-[var(--laahu-border-strong)]" />

        {/* Vistas anatômicas rápidas */}
        <div className="flex shrink-0 items-center gap-0.5">
          {CAMERA_PRESETS.map((p) => (
            <button
              key={p.preset}
              type="button"
              onClick={() => onTriggerCameraPreset(p.preset)}
              title={p.title}
              className="rounded-lg px-2 py-1 text-[11px] font-semibold text-[var(--laahu-text-secondary)] transition hover:bg-[var(--laahu-surface-hover)] hover:text-[var(--laahu-text)]"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
