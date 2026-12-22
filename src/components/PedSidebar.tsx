import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Focus,
  Layers,
  ListTree,
  PanelLeftClose,
  Search,
  Sparkles,
  X
} from "lucide-react";
import { lookupMuscleAnatomy } from "../data/muscleAnatomy";
import {
  getDisplayNamePtBr,
  normalizeSearchText,
  translateRegionPtBr,
  translateSystemPtBr
} from "../lib/anatomyPtBr";
import {
  matchFunctionalGroups,
  resolveFunctionalGroupIds,
  type FunctionalGroup
} from "../data/functionalGroups";
import type {
  AnatomyNodeMeta,
  AnatomySystem,
  PedCategory,
  PedModule,
  PedTopic
} from "../types/anatomy";

const SYS_SHORT: Record<AnatomySystem, string> = {
  Skeletal: "Osso",
  Muscular: "Músculo",
  Vascular: "Vaso",
  Nervous: "Nervo",
  Visceral: "Víscera",
  Lymphoid: "Linfo",
  Other: "Outro"
};

function getDisplayLabel(item: AnatomyNodeMeta): string {
  return getDisplayNamePtBr(item.name, {
    side: item.side,
    includeSide: true,
    fallbackName: item.anatomical_name
  });
}

interface PedSidebarProps {
  modules: PedModule[];
  catalog: AnatomyNodeMeta[];
  activeTopic: PedTopic | null;
  activeTopicItems: AnatomyNodeMeta[];
  selectedIds: string[];
  activeSelectedId: string | null;
  searchQuery: string;
  activeFunctionalGroupId: string | null;
  isolatedFunctionalGroupId: string | null;
  mobileOpen: boolean;
  desktopCollapsed?: boolean;
  onToggleDesktopCollapsed?: () => void;
  onCloseMobile: () => void;
  onSearchChange: (q: string) => void;
  onSelectTopic: (topic: PedTopic | null) => void;
  onSelectStructure: (meta: AnatomyNodeMeta, additive: boolean) => void;
  onHighlightFunctionalGroup: (group: FunctionalGroup) => void;
  onIsolateFunctionalGroup: (group: FunctionalGroup) => void;
}

export function PedSidebar({
  modules,
  catalog,
  activeTopic,
  activeTopicItems,
  selectedIds,
  activeSelectedId,
  searchQuery,
  activeFunctionalGroupId,
  isolatedFunctionalGroupId,
  mobileOpen,
  desktopCollapsed = false,
  onToggleDesktopCollapsed,
  onCloseMobile,
  onSearchChange,
  onSelectTopic,
  onSelectStructure,
  onHighlightFunctionalGroup,
  onIsolateFunctionalGroup
}: PedSidebarProps) {
  const [openModuleIds, setOpenModuleIds] = useState<string[]>(modules.map((m) => m.id));
  const [categoryTab, setCategoryTab] = useState<"Todos" | PedCategory | "Catálogo">("Todos");
  const [catalogSysFilter, setCatalogSysFilter] = useState<"ALL" | AnatomySystem>("ALL");
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Atalho de teclado '/' foca a busca instantaneamente
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      e.preventDefault();
      if (desktopCollapsed && onToggleDesktopCollapsed) {
        onToggleDesktopCollapsed();
      }
      requestAnimationFrame(() => searchInputRef.current?.focus());
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [desktopCollapsed, onToggleDesktopCollapsed]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const toggleModule = (id: string) => {
    setOpenModuleIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const visibleModules =
    categoryTab === "Todos"
      ? modules
      : categoryTab === "Catálogo"
      ? []
      : modules.filter((m) => m.category === categoryTab);

  // Índice pré-computado com nomes em PT-BR, Latim e Inglês sem acentos para busca bilíngue instantânea
  const enrichedCatalog = useMemo(() => {
    return catalog.map((item) => {
      const { entry } = lookupMuscleAnatomy(item.name, item.anatomical_name);
      const label = getDisplayLabel(item);
      const baseLabel = getDisplayNamePtBr(item.name, {
        side: item.side,
        includeSide: false,
        fallbackName: item.anatomical_name
      });
      const sideTag =
        item.side === "R" ? "(Dir.)" : item.side === "L" ? "(Esq.)" : null;
      const searchIndex = normalizeSearchText(
        `${label} ${entry?.latinName ?? ""} ${item.anatomical_name} ${item.latin_name} ${item.name} ${item.kind_pt} ${translateRegionPtBr(item.region)} ${translateSystemPtBr(item.system)}`
      );
      return { item, label, baseLabel, sideTag, searchIndex };
    });
  }, [catalog]);

  const qNorm = normalizeSearchText(searchQuery);

  const searchResults = useMemo(() => {
    if (!qNorm) return [];
    return enrichedCatalog
      .filter((row) => row.searchIndex.includes(qNorm))
      .sort((a, b) => a.label.localeCompare(b.label, "pt-BR"));
  }, [enrichedCatalog, qNorm]);

  // Grupos funcionais clássicos (manguito rotador, pata de ganso, quadríceps, etc.)
  const matchedGroupEntries = useMemo(() => {
    if (!qNorm) return [];
    return matchFunctionalGroups(qNorm)
      .map((group) => ({ group, ids: resolveFunctionalGroupIds(group, catalog) }))
      .filter((entry) => entry.ids.length > 0);
  }, [qNorm, catalog]);

  const fullCatalogList = useMemo(() => {
    const filtered =
      catalogSysFilter === "ALL"
        ? enrichedCatalog
        : enrichedCatalog.filter((r) => r.item.system === catalogSysFilter);
    return [...filtered].sort((a, b) => a.label.localeCompare(b.label, "pt-BR"));
  }, [enrichedCatalog, catalogSysFilter]);

  const countsBySys = useMemo(() => {
    const acc: Record<string, number> = { ALL: catalog.length };
    catalog.forEach((c) => {
      acc[c.system] = (acc[c.system] ?? 0) + 1;
    });
    return acc;
  }, [catalog]);

  const handleRowClick = (e: MouseEvent, item: AnatomyNodeMeta) => {
    const additive = e.shiftKey || e.ctrlKey || e.metaKey;
    onSelectStructure(item, additive);
  };

  const QUICK_CHIPS = [
    { label: "Manguito rotador", query: "manguito" },
    { label: "Abdome", query: "abdome" },
    { label: "Jejuno/Íleo", query: "jejuno" },
    { label: "Pelve", query: "pelve" }
  ];

  const sidebarContent = (
    <aside className="flex h-full w-80 shrink-0 flex-col border-r border-slate-800/90 bg-slate-900/95">
      <div className="space-y-2 border-b border-slate-800/90 p-3">
        <div className="flex items-center gap-1.5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar estrutura (PT, Latim, EN)..."
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950 py-2 pl-9 pr-8 text-xs text-slate-100 placeholder:text-slate-500 focus:border-[var(--laahu-accent)] focus:outline-none"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-2 top-2 rounded p-0.5 text-slate-400 hover:text-white"
                title="Limpar busca"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-2 top-2 rounded border border-slate-700/80 px-1 font-mono text-[9.5px] text-slate-400">
                /
              </kbd>
            )}
          </div>
          {onToggleDesktopCollapsed && (
            <button
              type="button"
              onClick={onToggleDesktopCollapsed}
              className="hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white md:inline-flex"
              title="Recolher barra lateral (Modo Foco no 3D)"
              aria-label="Recolher barra lateral"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white md:hidden"
            aria-label="Fechar menu lateral"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Chips rápidos de estudo */}
        <div className="flex flex-wrap gap-1">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={() => onSearchChange(chip.query)}
              className="rounded-full border border-slate-800 bg-slate-950/70 px-2 py-0.5 text-[10px] font-medium text-slate-300 transition hover:border-[var(--laahu-accent-ring)] hover:text-white"
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {qNorm ? (
          <div className="space-y-2">
            {matchedGroupEntries.length > 0 && (
              <div className="space-y-2">
                {matchedGroupEntries.map(({ group, ids }) => {
                  const isHighlighted = activeFunctionalGroupId === group.id;
                  const isIsolated = isolatedFunctionalGroupId === group.id;
                  return (
                    <div
                      key={group.id}
                      className={`rounded-xl border p-2.5 transition ${
                        isHighlighted
                          ? "border-fuchsia-400/70 bg-fuchsia-500/12 shadow-[0_0_18px_-6px_rgba(232,121,249,0.55)]"
                          : isIsolated
                          ? "border-cyan-400/70 bg-cyan-500/12 shadow-[0_0_18px_-6px_rgba(34,211,238,0.55)]"
                          : "border-fuchsia-500/35 bg-fuchsia-500/[0.06]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <Layers
                              className={`h-3.5 w-3.5 shrink-0 ${
                                isIsolated
                                  ? "text-cyan-300"
                                  : isHighlighted
                                  ? "text-fuchsia-300"
                                  : "text-fuchsia-300/80"
                              }`}
                            />
                            <p className="truncate text-xs font-semibold text-slate-100">
                              {group.label}
                            </p>
                          </div>
                          <p className="mt-1 text-[10.5px] leading-relaxed text-slate-400">
                            {group.subtitle}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-md bg-slate-950/70 px-1.5 py-0.5 text-[10px] font-semibold text-slate-200 ring-1 ring-slate-700/80">
                          {ids.length}
                        </span>
                      </div>

                      <div className="mt-2 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onHighlightFunctionalGroup(group)}
                          title={
                            isHighlighted
                              ? "Clique novamente para limpar o destaque"
                              : "Destacar todo o grupo no modelo 3D"
                          }
                          className={`flex flex-1 items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition ${
                            isHighlighted
                              ? "bg-fuchsia-500 text-slate-950 hover:bg-fuchsia-400"
                              : "bg-fuchsia-500/20 text-fuchsia-200 ring-1 ring-fuchsia-400/40 hover:bg-fuchsia-500/30"
                          }`}
                        >
                          <Sparkles className="h-3 w-3" />
                          {isHighlighted ? "Destacado" : "Destacar"}
                        </button>
                        <button
                          type="button"
                          onClick={() => onIsolateFunctionalGroup(group)}
                          title={
                            isIsolated
                              ? "Clique novamente para sair do isolamento"
                              : "Isolar apenas este grupo no modelo 3D"
                          }
                          className={`flex flex-1 items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition ${
                            isIsolated
                              ? "bg-cyan-500 text-slate-950 hover:bg-cyan-400"
                              : "bg-cyan-500/15 text-cyan-200 ring-1 ring-cyan-400/35 hover:bg-cyan-500/25"
                          }`}
                        >
                          <Focus className="h-3 w-3" />
                          {isIsolated ? "Isolado" : "Isolar"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="space-y-1">
            <div className="flex items-center justify-between px-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Encontrados: {searchResults.length}
              </p>
              <span className="hidden text-[10px] text-slate-500 md:inline">
                Shift+clique p/ somar
              </span>
            </div>
            {searchResults.length === 0 && (
              <p className="px-1 py-4 text-xs text-slate-500">
                {matchedGroupEntries.length > 0
                  ? "Nenhuma estrutura individual com esse termo — use o grupo acima."
                  : "Nenhuma estrutura encontrada."}
              </p>
            )}
            {searchResults.slice(0, 250).map(({ item, baseLabel, sideTag }) => {
              const isSel = selectedSet.has(item.id);
              const isAct = activeSelectedId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={(e) => handleRowClick(e, item)}
                  className={`flex w-full items-center justify-between gap-1.5 rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                    isAct
                      ? "bg-cyan-500/25 text-cyan-100 ring-1 ring-cyan-400/50"
                      : isSel
                      ? "bg-teal-500/15 text-teal-200"
                      : "text-slate-200 hover:bg-slate-800"
                  }`}
                >
                  <span className="flex min-w-0 flex-1 items-center gap-1">
                    <span className="truncate font-medium">{baseLabel}</span>
                    {sideTag && (
                      <span className="shrink-0 text-[10.5px] font-semibold opacity-75">
                        {sideTag}
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-cyan-300">
                    {SYS_SHORT[item.system]}
                  </span>
                </button>
              );
            })}
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between px-1">
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-400">
                <BookOpen className="h-3.5 w-3.5" />
                PED &amp; Catálogo
              </span>
              {activeTopic && (
                <button
                  type="button"
                  onClick={() => onSelectTopic(null)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Limpar filtro
                </button>
              )}
            </div>

            <div className="grid grid-cols-4 gap-1 rounded-lg bg-slate-950 p-1">
              {(["Todos", "Sistemas", "Regiões", "Catálogo"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setCategoryTab(tab)}
                  className={`rounded-md py-1 text-[11px] font-semibold transition ${
                    categoryTab === tab
                      ? "bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-500/40"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {categoryTab === "Catálogo" ? (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-1">
                  {(
                    [
                      ["ALL", "Todos"],
                      ["Skeletal", "Ossos"],
                      ["Muscular", "Músculos"],
                      ["Visceral", "Vísceras"],
                      ["Vascular", "Vasos"],
                      ["Nervous", "Nervos"],
                      ["Lymphoid", "Linfoide"]
                    ] as const
                  ).map(([sysKey, label]) => (
                    <button
                      key={sysKey}
                      type="button"
                      onClick={() => setCatalogSysFilter(sysKey)}
                      className={`rounded px-2 py-1 text-[10px] font-semibold transition ${
                        catalogSysFilter === sysKey
                          ? "bg-cyan-500 text-slate-950"
                          : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                      }`}
                    >
                      {label} ({countsBySys[sysKey] ?? 0})
                    </button>
                  ))}
                </div>

                <div className="space-y-0.5 rounded-xl border border-slate-800 bg-slate-950/60 p-1.5">
                  {fullCatalogList.map(({ item, baseLabel, sideTag }) => {
                    const isSel = selectedSet.has(item.id);
                    const isAct = activeSelectedId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={(e) => handleRowClick(e, item)}
                        className={`flex w-full items-center justify-between gap-1.5 rounded-md px-2 py-1.5 text-left text-xs transition ${
                          isAct
                            ? "bg-cyan-500/25 text-cyan-100"
                            : isSel
                            ? "bg-teal-500/15 text-teal-200"
                            : "text-slate-300 hover:bg-slate-800/70"
                        }`}
                      >
                        <span className="flex min-w-0 flex-1 items-center gap-1">
                          <span className="truncate">{baseLabel}</span>
                          {sideTag && (
                            <span className="shrink-0 text-[10.5px] opacity-75">
                              {sideTag}
                            </span>
                          )}
                        </span>
                        <span className="shrink-0 text-[10px] text-slate-500">
                          {SYS_SHORT[item.system]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              visibleModules.map((mod) => {
                const isOpen = openModuleIds.includes(mod.id);
                return (
                  <div key={mod.id} className="rounded-xl border border-slate-800 bg-slate-950/60">
                    <button
                      type="button"
                      onClick={() => toggleModule(mod.id)}
                      className="flex w-full items-center justify-between p-2.5 text-left hover:bg-slate-800/40"
                    >
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                          {mod.code}
                        </span>
                        <h3 className="text-sm font-semibold text-slate-100">{mod.title}</h3>
                      </div>
                      {isOpen ? (
                        <ChevronDown className="h-4 w-4 text-slate-400" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-slate-400" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="space-y-1 border-t border-slate-800/80 p-2">
                        {mod.topics.map((topic) => {
                          const active = activeTopic?.id === topic.id;
                          return (
                            <div key={topic.id} className="space-y-1">
                              <button
                                type="button"
                                onClick={() => onSelectTopic(active ? null : topic)}
                                className={`w-full rounded-lg p-2 text-left transition ${
                                  active
                                    ? "bg-cyan-500/20 ring-1 ring-cyan-500/60"
                                    : "hover:bg-slate-800/60"
                                }`}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-medium text-slate-100">
                                    {topic.title}
                                  </span>
                                  <span className="ml-1 shrink-0 text-[10px] text-slate-400">
                                    {topic.week}
                                  </span>
                                </div>
                              </button>

                              {active && activeTopicItems.length > 0 && (
                                <div className="ml-2 max-h-56 overflow-y-auto rounded-lg border border-slate-800 bg-slate-900/80 p-1.5 space-y-0.5">
                                  <div className="flex items-center justify-between px-1.5 py-1 text-[10px] font-semibold uppercase text-cyan-400">
                                    <span className="flex items-center gap-1">
                                      <ListTree className="h-3 w-3" />
                                      {activeTopicItems.length} estruturas
                                    </span>
                                    <span className="font-normal lowercase text-slate-500">
                                      shift+clique
                                    </span>
                                  </div>
                                  {activeTopicItems.map((item) => {
                                    const isSel = selectedSet.has(item.id);
                                    const isAct = activeSelectedId === item.id;
                                    return (
                                      <button
                                        key={item.id}
                                        type="button"
                                        onClick={(e) => handleRowClick(e, item)}
                                        className={`flex w-full items-center justify-between rounded px-2 py-1 text-left text-[11px] transition ${
                                          isAct
                                            ? "bg-cyan-500/25 text-cyan-100"
                                            : isSel
                                            ? "bg-teal-500/15 text-teal-200"
                                            : "text-slate-300 hover:bg-slate-800"
                                        }`}
                                      >
                                        <span className="truncate">{getDisplayLabel(item)}</span>
                                        <span className="ml-1 shrink-0 text-[9px] text-slate-500">
                                          {SYS_SHORT[item.system]}
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </>
        )}
      </div>
    </aside>
  );

  return (
    <>
      {!desktopCollapsed && <div className="hidden h-full md:block">{sidebarContent}</div>}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
