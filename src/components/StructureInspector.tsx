import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Crosshair,
  EyeOff,
  Focus,
  Info,
  Layers,
  Plus,
  ScanEye,
  X
} from "lucide-react";
import {
  extractLaterality,
  lookupMuscleAnatomy
} from "../data/muscleAnatomy";
import { lookupVisceraAnatomy } from "../data/visceraAnatomy";
import {
  lookupBoneAnatomy,
  lookupNerveAnatomy,
  lookupVesselAnatomy
} from "../data/neuroVascularBoneAnatomy";
import {
  getDisplayNamePtBr,
  translateRegionPtBr,
  translateSystemPtBr
} from "../lib/anatomyPtBr";
import {
  segmentNeurovascularText,
  type NeurovascularSystem
} from "../data/neurovascular";
import type {
  AnatomyNodeMeta,
  SelectionFocusMode
} from "../types/anatomy";

interface StructureInspectorProps {
  selectedItems: AnatomyNodeMeta[];
  activeId: string | null;
  focusMode: SelectionFocusMode;
  seeThroughSelected: boolean;
  multiSelectMode: boolean;
  hideName?: boolean;
  hiddenField?: "origin" | "insertion" | "innervation" | "vascularization" | "action" | null;
  lockSelectionControls?: boolean;
  onSelectTab: (id: string) => void;
  onRemoveItem: (id: string) => void;
  onClearAll: () => void;
  onChangeFocusMode: (mode: SelectionFocusMode) => void;
  onToggleSeeThrough: () => void;
  onToggleMultiSelectMode: () => void;
  onFocusCamera: () => void;
  onHideActive: () => void;
  onHighlightNeurovascular: (targetId: string) => void;
}

function NeurovascularRichText({
  text,
  system,
  onTargetClick,
  interactive = true
}: {
  text: string;
  system: NeurovascularSystem;
  onTargetClick: (targetId: string) => void;
  interactive?: boolean;
}) {
  const segments = segmentNeurovascularText(text, system);
  if (!interactive || (segments.length === 1 && !segments[0].targetId)) {
    return <>{text}</>;
  }

  const linkClass =
    system === "Nervous"
      ? "font-semibold text-amber-300 underline decoration-amber-400/70 decoration-dotted underline-offset-2 hover:text-amber-200 hover:decoration-solid"
      : "font-semibold text-rose-300 underline decoration-rose-400/70 decoration-dotted underline-offset-2 hover:text-rose-200 hover:decoration-solid";

  return (
    <>
      {segments.map((segment, index) =>
        segment.targetId ? (
          <button
            key={`${segment.targetId}-${index}`}
            type="button"
            onClick={() => onTargetClick(segment.targetId as string)}
            title={`Destacar no 3D: ${segment.label} e os músculos relacionados`}
            className={`inline cursor-pointer rounded-sm bg-transparent p-0 align-baseline focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${linkClass}`}
          >
            {segment.text}
          </button>
        ) : (
          <span key={`text-${index}`}>{segment.text}</span>
        )
      )}
    </>
  );
}

export function StructureInspector({
  selectedItems,
  activeId,
  focusMode,
  seeThroughSelected,
  multiSelectMode,
  hideName = false,
  hiddenField = null,
  lockSelectionControls = false,
  onSelectTab,
  onRemoveItem,
  onClearAll,
  onChangeFocusMode,
  onToggleSeeThrough,
  onToggleMultiSelectMode,
  onFocusCamera,
  onHideActive,
  onHighlightNeurovascular
}: StructureInspectorProps) {
  const [minimized, setMinimized] = useState(false);

  if (selectedItems.length === 0) {
    return null;
  }

  const activeItem =
    selectedItems.find((item) => item.id === activeId) ?? selectedItems[0];

  const visceraLookup =
    activeItem.system !== "Muscular"
      ? lookupVisceraAnatomy(activeItem.name, activeItem.anatomical_name, activeItem.system)
      : { key: "", entry: null };
  const visceraEntry = visceraLookup.entry;

  const nerveLookup =
    !visceraEntry && activeItem.system === "Nervous"
      ? lookupNerveAnatomy(activeItem.name)
      : { key: "", entry: null };
  const nerveEntry = nerveLookup.entry;

  const vesselLookup =
    !visceraEntry && activeItem.system === "Vascular"
      ? lookupVesselAnatomy(activeItem.name)
      : { key: "", entry: null };
  const vesselEntry = vesselLookup.entry;

  const boneLookup =
    !visceraEntry && activeItem.system === "Skeletal"
      ? lookupBoneAnatomy(activeItem.name)
      : { key: "", entry: null };
  const boneEntry = boneLookup.entry;

  const { entry } =
    visceraEntry || nerveEntry || vesselEntry || boneEntry
      ? { entry: null }
      : lookupMuscleAnatomy(activeItem.name, activeItem.anatomical_name);
  const laterality = extractLaterality(activeItem.name, activeItem.side);

  const displayNamePt = getDisplayNamePtBr(activeItem.name, {
    side: activeItem.side,
    includeSide: false,
    fallbackName: activeItem.anatomical_name
  });
  const displayLatin =
    visceraEntry?.latinName ??
    nerveEntry?.latinName ??
    vesselEntry?.latinName ??
    boneEntry?.latinName ??
    entry?.latinName ??
    (activeItem.latin_name && activeItem.latin_name !== "—" ? activeItem.latin_name : null);

  const isIsolatedMode = focusMode === "isolate";

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center p-2 lg:absolute lg:inset-x-auto lg:bottom-auto lg:right-4 lg:top-4 lg:z-20 lg:p-0">
      <aside
        aria-label="Painel de inspeção anatômica"
        className="laahu-panel animate-sheet-up lg:animate-panel-in pointer-events-auto flex max-h-[44vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border lg:max-h-[calc(100vh-8.5rem)] lg:w-[372px]"
      >
        {/* Barra de topo do card: contagem / modo multi-seleção + minimizar / fechar */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-800/90 bg-slate-950/45 px-3.5 py-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              {hideName
                ? "Estrutura em avaliação"
                : selectedItems.length === 1
                ? "Inspeção Anatômica"
                : `${selectedItems.length} Estruturas Selecionadas`}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {!lockSelectionControls && (
              <button
                type="button"
                onClick={onToggleMultiSelectMode}
                title="Modo multi-seleção (ou segure Shift/Ctrl ao clicar no 3D)"
                className={`flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold transition ${
                  multiSelectMode
                    ? "bg-cyan-500/25 text-cyan-200 ring-1 ring-cyan-400/50"
                    : "bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                }`}
              >
                <Plus className="h-3 w-3" />
                Multi
              </button>
            )}

            <button
              type="button"
              onClick={() => setMinimized((m) => !m)}
              title={minimized ? "Expandir painel" : "Minimizar painel"}
              className="rounded-md p-1 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
            >
              {minimized ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronUp className="h-4 w-4" />
              )}
            </button>

            {!lockSelectionControls && (
              <button
                type="button"
                onClick={() => {
                  setMinimized(false);
                  onClearAll();
                }}
                title="Limpar seleção e fechar (Esc)"
                className="rounded-md p-1 text-slate-400 transition hover:bg-rose-500/20 hover:text-rose-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Estado minimizado: exibe apenas o título ativo para liberar a visão do 3D */}
        {minimized ? (
          <div className="flex items-center justify-between px-3.5 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">
                {hideName ? "Estrutura em avaliação" : displayNamePt}
              </p>
              <p className="text-[10px] text-slate-400">
                {hideName ? "Nome oculto durante a prova" : laterality.badgePt}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMinimized(false)}
              className="ml-2 shrink-0 rounded-md bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-cyan-300 hover:bg-slate-700"
            >
              Ver ficha
            </button>
          </div>
        ) : (
          <>
            {/* Chips de seleção múltipla (quando 2+ estruturas estão selecionadas) */}
            {!lockSelectionControls && selectedItems.length > 1 && (
              <div className="flex shrink-0 flex-wrap gap-1.5 border-b border-slate-800/80 bg-slate-950/30 px-3.5 py-2.5 max-h-28 overflow-y-auto">
                {selectedItems.map((item) => {
                  const itemLat = extractLaterality(item.name, item.side);
                  const shortTitle = getDisplayNamePtBr(item.name, {
                    side: item.side,
                    includeSide: false,
                    fallbackName: item.anatomical_name
                  }).replace(/^Músculos?\s+/i, "");
                  const isCurrent = item.id === activeItem.id;

                  return (
                    <div
                      key={item.id}
                      className={`inline-flex max-w-full items-center gap-1 rounded-lg border px-2 py-1 text-[11px] transition ${
                        isCurrent
                          ? "border-cyan-400/60 bg-cyan-500/20 text-cyan-100 shadow-xs"
                          : "border-slate-700/80 bg-slate-800/70 text-slate-300 hover:border-slate-600 hover:text-white"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectTab(item.id)}
                        className="flex min-w-0 items-center gap-1 text-left"
                      >
                        <span className="max-w-[165px] truncate font-medium">{shortTitle}</span>
                        {itemLat.code !== "C" && (
                          <span className="shrink-0 text-[9px] opacity-75">({itemLat.shortPt})</span>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveItem(item.id);
                        }}
                        title="Remover da seleção"
                        className="ml-0.5 rounded p-0.5 text-slate-400 hover:bg-slate-700/80 hover:text-rose-300"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Controles visuais 3D: Destaque / Foco Translúcido / Isolar + Ver através */}
            <div className="shrink-0 space-y-2 border-b border-slate-800/80 px-3.5 py-2.5">
              <div className="grid grid-cols-3 gap-1 rounded-lg border border-slate-800 bg-slate-950/80 p-0.5">
                {(
                  [
                    ["highlight", "Destaque"],
                    ["translucent", "Foco Translúcido"],
                    ["isolate", "Isolar Seleção"]
                  ] as const
                ).map(([modeKey, label]) => (
                  <button
                    key={modeKey}
                    type="button"
                    onClick={() => onChangeFocusMode(modeKey)}
                    className={`rounded-md px-1.5 py-1 text-[10px] font-semibold transition ${
                      focusMode === modeKey
                        ? "bg-cyan-500 text-slate-950 shadow-xs"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onToggleSeeThrough}
                className={`flex w-full items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
                  seeThroughSelected
                    ? "border-sky-400/50 bg-sky-500/20 text-sky-200"
                    : "border-slate-800 bg-slate-950/50 text-slate-300 hover:border-slate-700 hover:bg-slate-800/70"
                }`}
              >
                <ScanEye className="h-3.5 w-3.5 text-sky-400" />
                Ver através (Raio-X do selecionado)
              </button>
            </div>

            {/* Corpo rolável da ficha anatômica */}
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3.5 space-y-3.5">
              <div>
                {hideName && !hiddenField ? (
                  <>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-[var(--laahu-accent-soft)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--laahu-accent)]">
                        Questão em andamento
                      </span>
                    </div>
                    <h3 className="laahu-serif mt-2 text-lg font-semibold leading-snug text-[var(--laahu-text)]">
                      Estrutura em avaliação
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--laahu-text-secondary)]">
                      Observe a estrutura destacada no modelo 3D e escolha a alternativa correta. A
                      ficha anatômica completa será revelada após responder.
                    </p>
                  </>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                          laterality.code === "R"
                            ? "bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/30"
                            : laterality.code === "L"
                            ? "bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/30"
                            : "bg-slate-800 text-slate-300 ring-1 ring-slate-700"
                        }`}
                      >
                        {laterality.badgePt}
                      </span>

                      <span className="rounded-md bg-slate-800/90 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                        {translateSystemPtBr(activeItem.system)}
                      </span>

                      {activeItem.region && (
                        <span className="rounded-md bg-slate-800/60 px-2 py-0.5 text-[10px] text-slate-400">
                          {translateRegionPtBr(activeItem.region)}
                        </span>
                      )}
                    </div>

                    {hideName ? (
                      <>
                        <h3 className="mt-2 text-[17px] font-bold leading-snug text-white">
                          Estrutura em avaliação
                        </h3>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
                          Nome, termo em latim e identificador ocultos durante a questão.
                        </p>
                      </>
                    ) : (
                      <>
                        <h3 className="laahu-serif mt-2 text-xl font-semibold leading-snug text-white">
                          {displayNamePt}
                        </h3>

                        <p className="mt-0.5 text-xs italic text-slate-400">
                          {displayLatin ? `${displayLatin} · ` : ""}
                          <span className="not-italic font-mono text-[10.5px] text-slate-500">
                            {activeItem.name}
                          </span>
                        </p>
                      </>
                    )}
                  </>
                )}
              </div>

              {hideName && !hiddenField ? null : visceraEntry ? (
                <dl className="space-y-2.5 border-t border-slate-800/90 pt-3 text-xs">
                  {visceraLookup.substructureNote && (
                    <div className="rounded-lg border border-cyan-500/25 bg-cyan-500/[0.07] px-2.5 py-1.5 text-[10.5px] leading-snug text-cyan-200">
                      {visceraLookup.substructureNote}
                    </div>
                  )}

                  <div className="flex items-start gap-1.5 px-0.5 text-[10px] leading-snug text-slate-400">
                    <Info className="mt-0.5 h-3 w-3 shrink-0 text-fuchsia-300" />
                    <span>
                      Vasos e nervos em destaque são clicáveis: realçam no 3D o trajeto e as
                      estruturas relacionadas.
                    </span>
                  </div>

                  {/* Função */}
                  {hiddenField === "action" ? (
                    <div className="rounded-lg border border-dashed border-fuchsia-500/40 bg-fuchsia-500/[0.06] p-2.5">
                      <dt className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                        Função
                      </dt>
                      <dd className="mt-0.5 text-[11px] italic leading-relaxed text-slate-400">
                        Oculto durante a questão — responda para revelar.
                      </dd>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-slate-800/80 bg-slate-950/50 p-2.5">
                      <dt className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                        Função
                      </dt>
                      <dd className="mt-1 leading-relaxed text-slate-100">
                        {visceraEntry.funcao}
                      </dd>
                    </div>
                  )}

                  {/* Vascularização (segmentada por porção/circulação + drenagem venosa) */}
                  {hiddenField === "vascularization" ? (
                    <div className="rounded-lg border border-dashed border-fuchsia-500/40 bg-fuchsia-500/[0.06] p-2.5">
                      <dt className="text-[10px] font-bold uppercase tracking-wider text-rose-300">
                        Vascularização
                      </dt>
                      <dd className="mt-0.5 text-[11px] italic leading-relaxed text-slate-400">
                        Oculto durante a questão — responda para revelar.
                      </dd>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-slate-800/80 bg-slate-950/50 p-2.5">
                      <dt className="text-[10px] font-bold uppercase tracking-wider text-rose-300">
                        Vascularização
                      </dt>
                      <dd className="mt-1.5 space-y-1.5 leading-relaxed text-slate-100">
                        <ul className="space-y-1.5">
                          {visceraEntry.vascularSegments.map((seg, idx) => (
                            <li
                              key={idx}
                              className="rounded-md border border-rose-500/15 bg-rose-500/[0.04] px-2 py-1.5"
                            >
                              <span className="block text-[10.5px] font-semibold text-rose-200">
                                {seg.portion}
                              </span>
                              <span className="mt-0.5 block text-[11.5px] text-slate-100">
                                <NeurovascularRichText
                                  text={seg.vessels}
                                  system="Vascular"
                                  onTargetClick={onHighlightNeurovascular}
                                  interactive={!lockSelectionControls}
                                />
                              </span>
                            </li>
                          ))}
                        </ul>
                        <div className="border-t border-slate-800/70 pt-1.5 text-[11px] text-slate-300">
                          <span className="font-semibold text-sky-300">Drenagem venosa: </span>
                          <NeurovascularRichText
                            text={visceraEntry.venousDrainage}
                            system="Vascular"
                            onTargetClick={onHighlightNeurovascular}
                            interactive={!lockSelectionControls}
                          />
                        </div>
                      </dd>
                    </div>
                  )}

                  {/* Inervação (Parassimpática + Simpática + Plexos) */}
                  {hiddenField === "innervation" ? (
                    <div className="rounded-lg border border-dashed border-fuchsia-500/40 bg-fuchsia-500/[0.06] p-2.5">
                      <dt className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        Inervação
                      </dt>
                      <dd className="mt-0.5 text-[11px] italic leading-relaxed text-slate-400">
                        Oculto durante a questão — responda para revelar.
                      </dd>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-slate-800/80 bg-slate-950/50 p-2.5">
                      <dt className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        Inervação Autonômica
                      </dt>
                      <dd className="mt-1.5 space-y-1.5 leading-relaxed text-slate-100">
                        <div className="rounded-md border border-emerald-500/20 bg-emerald-500/[0.05] px-2 py-1.5">
                          <span className="block text-[10.5px] font-semibold text-emerald-300">
                            Parassimpática
                          </span>
                          <span className="mt-0.5 block text-[11.5px] text-slate-100">
                            <NeurovascularRichText
                              text={visceraEntry.innervation.parasympathetic}
                              system="Nervous"
                              onTargetClick={onHighlightNeurovascular}
                              interactive={!lockSelectionControls}
                            />
                          </span>
                        </div>
                        <div className="rounded-md border border-amber-500/20 bg-amber-500/[0.05] px-2 py-1.5">
                          <span className="block text-[10.5px] font-semibold text-amber-300">
                            Simpática
                          </span>
                          <span className="mt-0.5 block text-[11.5px] text-slate-100">
                            <NeurovascularRichText
                              text={visceraEntry.innervation.sympathetic}
                              system="Nervous"
                              onTargetClick={onHighlightNeurovascular}
                              interactive={!lockSelectionControls}
                            />
                          </span>
                        </div>
                        {visceraEntry.innervation.plexus && (
                          <div className="border-t border-slate-800/70 pt-1.5 text-[11px] text-slate-300">
                            <span className="font-semibold text-slate-200">
                              Plexo / Sensibilidade:{" "}
                            </span>
                            <NeurovascularRichText
                              text={visceraEntry.innervation.plexus}
                              system="Nervous"
                              onTargetClick={onHighlightNeurovascular}
                              interactive={!lockSelectionControls}
                            />
                          </div>
                        )}
                      </dd>
                    </div>
                  )}
                </dl>
              ) : nerveEntry ? (
                <dl className="space-y-2.5 border-t border-slate-800/90 pt-3 text-xs">
                  {nerveLookup.substructureNote && (
                    <div className="rounded-lg border border-amber-500/25 bg-amber-500/[0.07] px-2.5 py-1.5 text-[10.5px] leading-snug text-amber-200">
                      {nerveLookup.substructureNote}
                    </div>
                  )}

                  <div className="rounded-lg border border-slate-800/80 bg-slate-950/50 p-2.5">
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                      Origem / Raízes
                    </dt>
                    <dd className="mt-1 leading-relaxed text-slate-100">{nerveEntry.origem}</dd>
                  </div>

                  <div className="rounded-lg border border-slate-800/80 bg-slate-950/50 p-2.5">
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                      Trajeto Anatômico
                    </dt>
                    <dd className="mt-1 leading-relaxed text-slate-100">{nerveEntry.trajeto}</dd>
                  </div>

                  <div className="rounded-lg border border-slate-800/80 bg-slate-950/50 p-2.5">
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-rose-300">
                      Território Motor
                    </dt>
                    <dd className="mt-1 leading-relaxed text-slate-100">
                      {nerveEntry.territorioMotor}
                    </dd>
                  </div>

                  <div className="rounded-lg border border-slate-800/80 bg-slate-950/50 p-2.5">
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                      Território Sensitivo
                    </dt>
                    <dd className="mt-1 leading-relaxed text-slate-100">
                      {nerveEntry.territorioSensitivo}
                    </dd>
                  </div>

                  <div className="rounded-lg border border-amber-500/30 bg-amber-500/[0.08] p-2.5">
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                      Lesão Clássica (Correlação Clínica)
                    </dt>
                    <dd className="mt-1 leading-relaxed text-[var(--laahu-text)]">
                      {nerveEntry.lesaoClassica}
                    </dd>
                  </div>
                </dl>
              ) : vesselEntry ? (
                <dl className="space-y-2.5 border-t border-slate-800/90 pt-3 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                        vesselEntry.tipo === "arteria"
                          ? "bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/35"
                          : "bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/35"
                      }`}
                    >
                      {vesselEntry.tipo === "arteria" ? "Artéria" : "Veia"}
                    </span>
                    {vesselLookup.substructureNote && (
                      <span className="text-[10.5px] text-slate-400">
                        {vesselLookup.substructureNote}
                      </span>
                    )}
                  </div>

                  <div className="rounded-lg border border-slate-800/80 bg-slate-950/50 p-2.5">
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-rose-300">
                      {vesselEntry.tipo === "arteria" ? "Origem" : "Formação e Drenagem"}
                    </dt>
                    <dd className="mt-1 leading-relaxed text-slate-100">{vesselEntry.origem}</dd>
                  </div>

                  <div className="rounded-lg border border-slate-800/80 bg-slate-950/50 p-2.5">
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                      {vesselEntry.tipo === "arteria"
                        ? "Ramos Principais"
                        : "Tributárias Principais"}
                    </dt>
                    <dd className="mt-1 leading-relaxed text-slate-100">
                      <NeurovascularRichText
                        text={vesselEntry.ramosPrincipais}
                        system="Vascular"
                        onTargetClick={onHighlightNeurovascular}
                        interactive={!lockSelectionControls}
                      />
                    </dd>
                  </div>

                  <div className="rounded-lg border border-slate-800/80 bg-slate-950/50 p-2.5">
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                      {vesselEntry.tipo === "arteria"
                        ? "Território de Irrigação"
                        : "Território de Drenagem"}
                    </dt>
                    <dd className="mt-1 leading-relaxed text-slate-100">
                      {vesselEntry.territorio}
                    </dd>
                  </div>
                </dl>
              ) : boneEntry ? (
                <dl className="space-y-2.5 border-t border-slate-800/90 pt-3 text-xs">
                  {boneLookup.substructureNote && (
                    <div className="rounded-lg border border-cyan-500/25 bg-cyan-500/[0.07] px-2.5 py-1.5 text-[10.5px] leading-snug text-cyan-200">
                      {boneLookup.substructureNote}
                    </div>
                  )}

                  <div className="rounded-lg border border-slate-800/80 bg-slate-950/50 p-2.5">
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                      Classificação Morfológica
                    </dt>
                    <dd className="mt-1 leading-relaxed text-slate-100">
                      {boneEntry.classificacao}
                    </dd>
                  </div>

                  <div className="rounded-lg border border-slate-800/80 bg-slate-950/50 p-2.5">
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                      Articulações
                    </dt>
                    <dd className="mt-1 leading-relaxed text-slate-100">
                      {boneEntry.articulacoes}
                    </dd>
                  </div>

                  <div className="rounded-lg border border-slate-800/80 bg-slate-950/50 p-2.5">
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-rose-300">
                      Acidentes Ósseos Principais
                    </dt>
                    <dd className="mt-1 leading-relaxed text-slate-100">
                      {boneEntry.acidentesOsseos}
                    </dd>
                  </div>
                </dl>
              ) : entry ? (
                <dl className="space-y-2.5 border-t border-slate-800/90 pt-3 text-xs">
                  <div className="flex items-start gap-1.5 px-0.5 text-[10px] leading-snug text-slate-400">
                    <Info className="mt-0.5 h-3 w-3 shrink-0 text-fuchsia-300" />
                    <span>
                      Nervos e artérias em destaque são clicáveis: realçam no 3D os
                      músculos relacionados.
                    </span>
                  </div>

                  {hiddenField === "origin" ? (
                    <div className="rounded-lg border border-dashed border-fuchsia-500/40 bg-fuchsia-500/[0.06] p-2.5">
                      <dt className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                        Origem
                      </dt>
                      <dd className="mt-0.5 text-[11px] italic leading-relaxed text-slate-400">
                        Oculto durante a questão — responda para revelar.
                      </dd>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-slate-800/80 bg-slate-950/50 p-2.5">
                      <dt className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                        Origem
                      </dt>
                      <dd className="mt-0.5 leading-relaxed text-slate-100">{entry.origin}</dd>
                    </div>
                  )}

                  {hiddenField === "insertion" ? (
                    <div className="rounded-lg border border-dashed border-fuchsia-500/40 bg-fuchsia-500/[0.06] p-2.5">
                      <dt className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                        Inserção
                      </dt>
                      <dd className="mt-0.5 text-[11px] italic leading-relaxed text-slate-400">
                        Oculto durante a questão — responda para revelar.
                      </dd>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-slate-800/80 bg-slate-950/50 p-2.5">
                      <dt className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                        Inserção
                      </dt>
                      <dd className="mt-0.5 leading-relaxed text-slate-100">{entry.insertion}</dd>
                    </div>
                  )}

                  {hiddenField === "innervation" ? (
                    <div className="rounded-lg border border-dashed border-fuchsia-500/40 bg-fuchsia-500/[0.06] p-2.5">
                      <dt className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        Inervação
                      </dt>
                      <dd className="mt-0.5 text-[11px] italic leading-relaxed text-slate-400">
                        Oculto durante a questão — responda para revelar.
                      </dd>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-slate-800/80 bg-slate-950/50 p-2.5">
                      <dt className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        Inervação
                      </dt>
                      <dd className="mt-0.5 leading-relaxed text-slate-100">
                        <NeurovascularRichText
                          text={entry.innervation}
                          system="Nervous"
                          onTargetClick={onHighlightNeurovascular}
                          interactive={!lockSelectionControls}
                        />
                      </dd>
                    </div>
                  )}

                  <div className="rounded-lg border border-slate-800/80 bg-slate-950/50 p-2.5">
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-rose-300">
                      Vascularização
                    </dt>
                    <dd className="mt-0.5 leading-relaxed text-slate-100">
                      <NeurovascularRichText
                        text={entry.vascularization}
                        system="Vascular"
                        onTargetClick={onHighlightNeurovascular}
                        interactive={!lockSelectionControls}
                      />
                    </dd>
                  </div>

                  {hiddenField === "action" ? (
                    <div className="rounded-lg border border-dashed border-fuchsia-500/40 bg-fuchsia-500/[0.06] p-2.5">
                      <dt className="text-[10px] font-bold uppercase tracking-wider text-rose-300">
                        Ação Principal
                      </dt>
                      <dd className="mt-0.5 text-[11px] italic leading-relaxed text-slate-400">
                        Oculto durante a questão — responda para revelar.
                      </dd>
                    </div>
                  ) : (
                    entry.action && (
                      <div className="px-1 pt-0.5">
                        <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Ação Principal
                        </dt>
                        <dd className="mt-0.5 leading-relaxed text-slate-300">{entry.action}</dd>
                      </div>
                    )
                  )}
                </dl>
              ) : (
                <div className="space-y-2.5 border-t border-slate-800/90 pt-3">
                  <div className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-950/65 p-3 text-xs text-slate-300">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                    <div>
                      <p className="font-medium text-slate-200">
                        Ficha detalhada ainda não cadastrada para esta estrutura
                      </p>
                      {!hideName && activeItem.action && activeItem.action !== "—" && (
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                          {activeItem.action}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Rodapé compacto de ações rápidas */}
            {!lockSelectionControls && (
              <div className="grid shrink-0 grid-cols-3 gap-1.5 border-t border-[var(--laahu-border)] bg-[var(--laahu-surface-bg)] px-3.5 py-2.5">
              <button
                type="button"
                onClick={onFocusCamera}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-slate-800/90 px-2.5 py-1.5 text-xs font-medium text-cyan-300 transition hover:bg-slate-700"
              >
                <Crosshair className="h-3.5 w-3.5" />
                Focar
              </button>

              <button
                type="button"
                onClick={() =>
                  onChangeFocusMode(isIsolatedMode ? "translucent" : "isolate")
                }
                className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  isIsolatedMode
                    ? "bg-cyan-500 text-slate-950"
                    : "bg-slate-800/90 text-slate-200 hover:bg-slate-700"
                }`}
              >
                {isIsolatedMode ? (
                  <>
                    <Layers className="h-3.5 w-3.5" />
                    Contexto
                  </>
                ) : (
                  <>
                    <Focus className="h-3.5 w-3.5" />
                    Isolar
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onHideActive}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-slate-800/90 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
              >
                <EyeOff className="h-3.5 w-3.5" />
                Ocultar
              </button>
              </div>
            )}
          </>
        )}
      </aside>
    </div>
  );
}
