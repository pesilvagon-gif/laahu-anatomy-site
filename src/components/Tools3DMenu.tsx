import { useState } from "react";
import {
  ArrowLeftRight,
  ChevronDown,
  ChevronUp,
  Compass,
  FlipHorizontal2,
  Layers,
  RotateCcw,
  Scissors,
  Slice,
  SlidersHorizontal,
  Undo2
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
  clippingConfig: ClippingConfig;
  onToggleMirrorDissection: () => void;
  onTogglePeelMode: () => void;
  onUndoPeel: () => void;
  onRestoreAllPeeled: () => void;
  onToggleAponeurosisTranslucent: () => void;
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

export function Tools3DMenu({
  mirrorDissection,
  mirrorHiddenCount,
  peelMode,
  hiddenCount,
  aponeurosisTranslucent,
  clippingConfig,
  onToggleMirrorDissection,
  onTogglePeelMode,
  onUndoPeel,
  onRestoreAllPeeled,
  onToggleAponeurosisTranslucent,
  onUpdateClippingAxis,
  onResetClipping,
  onTriggerCameraPreset
}: Tools3DMenuProps) {
  const [open, setOpen] = useState(false);

  const activeClippingCount = CLIPPING_AXES.filter(
    (a) => clippingConfig[a.key].enabled
  ).length;

  const anyClippingModified = CLIPPING_AXES.some(
    (a) =>
      clippingConfig[a.key].enabled ||
      clippingConfig[a.key].position !== 0 ||
      clippingConfig[a.key].inverted
  );

  const activeToolsCount =
    (mirrorDissection ? 1 : 0) +
    (peelMode ? 1 : 0) +
    (aponeurosisTranslucent ? 1 : 0) +
    activeClippingCount;

  return (
    <div className="pointer-events-auto flex flex-col items-start gap-1.5">
      {/* Botão gatilho compacto + pílulas rápidas quando recolhido */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold shadow-lg backdrop-blur-md transition ${
            open || activeToolsCount > 0
              ? "border-cyan-500/45 bg-slate-900/92 text-cyan-200 shadow-cyan-950/30"
              : "border-slate-700/80 bg-slate-900/88 text-slate-200 hover:border-slate-600 hover:bg-slate-800/90"
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-cyan-400" />
          <span>Ferramentas 3D</span>
          {activeToolsCount > 0 && (
            <span className="rounded-full bg-cyan-500 px-1.5 py-0.2 text-[10px] font-bold text-slate-950">
              {activeToolsCount}
            </span>
          )}
          {open ? (
            <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          )}
        </button>

        {!open && peelMode && (
          <button
            type="button"
            onClick={onTogglePeelMode}
            title="Clique para desativar o Modo Bisturi"
            className="flex items-center gap-1 rounded-xl border border-rose-500/45 bg-rose-950/85 px-2.5 py-1.5 text-[11px] font-semibold text-rose-200 shadow-lg backdrop-blur-md hover:bg-rose-900/80"
          >
            <Scissors className="h-3 w-3 text-rose-300" />
            Bisturi ativo
          </button>
        )}

        {!open && hiddenCount > 0 && (
          <div className="flex items-center gap-1 rounded-xl border border-slate-700/80 bg-slate-900/88 px-2.5 py-1 text-[11px] shadow-lg backdrop-blur-md">
            <span className="text-slate-300">
              {hiddenCount} {hiddenCount === 1 ? "oculta" : "ocultas"}
            </span>
            <button
              type="button"
              onClick={onUndoPeel}
              title="Desfazer última ocultação (Ctrl+Z)"
              className="flex items-center gap-0.5 rounded bg-slate-800 px-1.5 py-0.5 text-[10.5px] font-medium text-cyan-300 hover:bg-slate-700"
            >
              <Undo2 className="h-3 w-3" />
              Desfazer
            </button>
            <button
              type="button"
              onClick={onRestoreAllPeeled}
              className="rounded bg-slate-800 px-1.5 py-0.5 text-[10.5px] font-medium text-slate-200 hover:bg-slate-700"
            >
              Restaurar
            </button>
          </div>
        )}
      </div>

      {/* Card flutuante compacto */}
      {open && (
        <section
          aria-label="Menu de Ferramentas 3D"
          className="animate-panel-in flex max-h-[calc(100vh-8rem)] w-72 flex-col gap-3 overflow-y-auto rounded-2xl border border-slate-700/80 bg-slate-900/92 p-3 text-xs shadow-[0_20px_50px_-15px_rgba(0,0,0,0.85)] backdrop-blur-md"
        >
          {/* 1 & 4. Dissecação em Espelho + Aponeurose Translúcida */}
          <div className="space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Camadas &amp; Tecidos
            </p>

            <button
              type="button"
              onClick={onToggleMirrorDissection}
              className={`flex w-full items-center justify-between rounded-xl border px-2.5 py-2 text-left transition ${
                mirrorDissection
                  ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-100"
                  : "border-slate-800 bg-slate-950/60 text-slate-200 hover:border-slate-700 hover:bg-slate-800/70"
              }`}
              title="Oculta a camada muscular superficial apenas do lado esquerdo, mantendo o direito intacto"
            >
              <span className="flex items-center gap-2">
                <FlipHorizontal2
                  className={`h-3.5 w-3.5 shrink-0 ${
                    mirrorDissection ? "text-cyan-300" : "text-slate-400"
                  }`}
                />
                <span>
                  <span className="block text-[11.5px] font-semibold leading-tight">
                    Dissecação em Espelho
                  </span>
                  <span className="block text-[10px] text-slate-400">
                    Superficial Esq. oculta · Dir. intacta
                  </span>
                </span>
              </span>
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                  mirrorDissection
                    ? "bg-cyan-400 text-slate-950"
                    : "bg-slate-800 text-slate-400"
                }`}
              >
                {mirrorDissection
                  ? mirrorHiddenCount > 0
                    ? `-${mirrorHiddenCount}`
                    : "ON"
                  : "OFF"}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleAponeurosisTranslucent}
              className={`flex w-full items-center justify-between rounded-xl border px-2.5 py-2 text-left transition ${
                aponeurosisTranslucent
                  ? "border-amber-400/50 bg-amber-500/15 text-amber-100"
                  : "border-slate-800 bg-slate-950/60 text-slate-200 hover:border-slate-700 hover:bg-slate-800/70"
              }`}
              title="Reduz a opacidade apenas das regiões aponeuróticas (_TISSUE.r), revelando o reto do abdome sob a bainha"
            >
              <span className="flex items-center gap-2">
                <Layers
                  className={`h-3.5 w-3.5 shrink-0 ${
                    aponeurosisTranslucent ? "text-amber-300" : "text-slate-400"
                  }`}
                />
                <span>
                  <span className="block text-[11.5px] font-semibold leading-tight">
                    Aponeurose Translúcida
                  </span>
                  <span className="block text-[10px] text-slate-400">
                    Transparência seletiva em _TISSUE.r
                  </span>
                </span>
              </span>
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                  aponeurosisTranslucent
                    ? "bg-amber-400 text-slate-950"
                    : "bg-slate-800 text-slate-400"
                }`}
              >
                {aponeurosisTranslucent ? "ON" : "OFF"}
              </span>
            </button>
          </div>

          {/* 2. Modo Bisturi (Peel) */}
          <div className="space-y-1.5 border-t border-slate-800/90 pt-2.5">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Modo Bisturi (Peel)
              </p>
              {hiddenCount > 0 && (
                <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-300">
                  {hiddenCount} {hiddenCount === 1 ? "peça oculta" : "peças ocultas"}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onTogglePeelMode}
              className={`flex w-full items-center justify-between rounded-xl border px-2.5 py-2 text-left transition ${
                peelMode
                  ? "border-rose-400/60 bg-rose-500/20 text-rose-100"
                  : "border-slate-800 bg-slate-950/60 text-slate-200 hover:border-slate-700 hover:bg-slate-800/70"
              }`}
              title="Quando ativo, clicar em qualquer estrutura no 3D a oculta imediatamente"
            >
              <span className="flex items-center gap-2">
                <Scissors
                  className={`h-3.5 w-3.5 shrink-0 ${
                    peelMode ? "text-rose-300" : "text-slate-400"
                  }`}
                />
                <span className="text-[11.5px] font-semibold">
                  {peelMode ? "Bisturi Ativo (clique p/ ocultar)" : "Ativar Bisturi no clique 3D"}
                </span>
              </span>
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                  peelMode
                    ? "bg-rose-400 text-slate-950"
                    : "bg-slate-800 text-slate-400"
                }`}
              >
                {peelMode ? "ON" : "OFF"}
              </span>
            </button>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={onUndoPeel}
                disabled={hiddenCount === 0}
                title="Desfazer última estrutura ocultada (Ctrl+Z)"
                className="flex items-center justify-center gap-1 rounded-lg border border-slate-800 bg-slate-950/60 px-2 py-1.5 text-[11px] font-medium text-cyan-300 transition hover:border-slate-700 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Undo2 className="h-3 w-3" />
                Desfazer (Ctrl+Z)
              </button>

              <button
                type="button"
                onClick={onRestoreAllPeeled}
                disabled={hiddenCount === 0}
                className="flex items-center justify-center gap-1 rounded-lg border border-slate-800 bg-slate-950/60 px-2 py-1.5 text-[11px] font-medium text-slate-200 transition hover:border-slate-700 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <RotateCcw className="h-3 w-3" />
                Restaurar tudo
              </button>
            </div>
          </div>

          {/* 3. Cortes Anatômicos (Clipping Planes) */}
          <div className="space-y-2 border-t border-slate-800/90 pt-2.5">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <Slice className="h-3 w-3 text-cyan-400" />
                Cortes Anatômicos
              </p>
              <button
                type="button"
                onClick={onResetClipping}
                disabled={!anyClippingModified}
                className="rounded-md bg-slate-800/90 px-2 py-0.5 text-[10px] font-semibold text-slate-300 transition hover:bg-slate-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                Resetar
              </button>
            </div>

            <div className="space-y-2">
              {CLIPPING_AXES.map(({ key, label, minHint, maxHint }) => {
                const state = clippingConfig[key];
                return (
                  <div
                    key={key}
                    className={`rounded-xl border p-2 transition ${
                      state.enabled
                        ? "border-cyan-500/40 bg-slate-950/85"
                        : "border-slate-800/90 bg-slate-950/45"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateClippingAxis(key, { enabled: !state.enabled })
                        }
                        className="flex items-center gap-1.5 text-left"
                      >
                        <span
                          className={`inline-block h-2.5 w-2.5 rounded-full transition ${
                            state.enabled
                              ? "bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.85)]"
                              : "bg-slate-700"
                          }`}
                        />
                        <span
                          className={`text-[11.5px] font-semibold ${
                            state.enabled ? "text-cyan-100" : "text-slate-300"
                          }`}
                        >
                          {label}
                        </span>
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateClippingAxis(key, {
                              enabled: true,
                              inverted: !state.inverted
                            })
                          }
                          title={`Inverter sentido do plano ${label}`}
                          className={`flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold transition ${
                            state.inverted
                              ? "bg-cyan-500/25 text-cyan-200 ring-1 ring-cyan-400/40"
                              : "bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200"
                          }`}
                        >
                          <ArrowLeftRight className="h-2.5 w-2.5" />
                          Inverter
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onUpdateClippingAxis(key, { enabled: !state.enabled })
                          }
                          className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold transition ${
                            state.enabled
                              ? "bg-cyan-400 text-slate-950"
                              : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                          }`}
                        >
                          {state.enabled ? "ON" : "OFF"}
                        </button>
                      </div>
                    </div>

                    <div className="mt-1.5 flex items-center gap-1.5">
                      <span className="w-6 text-[9.5px] text-slate-500">{minHint}</span>
                      <input
                        type="range"
                        min={-100}
                        max={100}
                        step={1}
                        value={state.position}
                        aria-label={`Posição do corte ${label}`}
                        onChange={(e) =>
                          onUpdateClippingAxis(key, {
                            enabled: true,
                            position: Number(e.target.value)
                          })
                        }
                        className="h-1.5 flex-1 cursor-pointer accent-cyan-400"
                      />
                      <span className="w-6 text-right text-[9.5px] text-slate-500">
                        {maxHint}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 5. Navegação Rápida */}
          <div className="space-y-1.5 border-t border-slate-800/90 pt-2.5">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <Compass className="h-3 w-3 text-cyan-400" />
              Navegação Rápida
            </p>

            <div className="grid grid-cols-4 gap-1">
              {CAMERA_PRESETS.map(({ preset, shortcut, label, title }) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onTriggerCameraPreset(preset)}
                  title={title}
                  className="flex flex-col items-center rounded-lg border border-slate-800 bg-slate-950/65 px-1.5 py-1.5 transition hover:border-cyan-500/45 hover:bg-slate-800/90"
                >
                  <span className="rounded bg-slate-800 px-1 text-[9.5px] font-mono font-bold text-cyan-300">
                    {shortcut}
                  </span>
                  <span className="mt-0.5 text-[10.5px] font-medium text-slate-200">
                    {label}
                  </span>
                </button>
              ))}
            </div>

            <p className="text-[10px] leading-snug text-slate-400">
              Teclas <span className="font-mono text-slate-300">1–4</span> mudam a vista ·{" "}
              <span className="text-slate-300">Duplo clique</span> centraliza na peça.
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
