import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  Bone,
  Brain,
  Check,
  ClipboardCheck,
  Compass,
  Dumbbell,
  Eye,
  Focus,
  HeartPulse,
  Layers,
  LogOut,
  Menu,
  Moon,
  PanelLeftOpen,
  RotateCcw,
  Share2,
  ShieldPlus,
  Sparkles,
  Sun,
  Upload,
  X
} from "lucide-react";
import {
  AnatomyViewport,
  type AnatomyViewportHandle,
  type ModelStatus
} from "./components/AnatomyViewport";
import { PedSidebar } from "./components/PedSidebar";
import { StructureInspector } from "./components/StructureInspector";
import { ClinicalCaseModal } from "./components/ClinicalCaseModal";
import { Tools3DMenu } from "./components/Tools3DMenu";
import { LaahuPresetsDrawer } from "./components/LaahuPresetsDrawer";
import { FirstVisitHint } from "./components/FirstVisitHint";
import { resolvePresetIds, type LaahuPreset } from "./data/laahuPresets";
import { PracticalExamPanel } from "./modules/practicalExam/PracticalExamPanel";
import { usePracticalExam } from "./modules/practicalExam/usePracticalExam";
import { PED_CURRICULUM } from "./data/pedCurriculum";
import {
  getSystemsForIds,
  resolveFunctionalGroupIds,
  type FunctionalGroup
} from "./data/functionalGroups";
import { resolveNeurovascularTarget } from "./data/neurovascular";
import { isLeftSuperficialMuscle } from "./data/superficialMuscles";
import { getDisplayNamePtBr, normalizeSearchText } from "./lib/anatomyPtBr";
import {
  parseShareHash,
  serializeShareHash,
  type CameraSnapshot
} from "./utils/shareState";
import {
  DEFAULT_CLIPPING_CONFIG,
  type AnatomyNodeMeta,
  type AnatomySex,
  type AnatomySystem,
  type CameraViewPreset,
  type ClippingAxisKey,
  type ClippingConfig,
  type PedTopic,
  type SelectionFocusMode
} from "./types/anatomy";

const MODEL_URL_BY_SEX: Record<AnatomySex, string> = {
  male: "/models/human_anatomy.glb",
  female: "/models/human_anatomy_female.glb"
};

const DEFAULT_VISIBLE_SYSTEMS: Record<AnatomySystem, boolean> = {
  Skeletal: true,
  Muscular: true,
  Visceral: false,
  Vascular: false,
  Nervous: false,
  Lymphoid: false,
  Other: true
};

const EMPTY_HIGHLIGHT_IDS: string[] = [];

interface ActiveHighlightState {
  kind: "neurovascular" | "functional-group";
  id: string;
  label: string;
  ids: string[];
  breakdown?: string;
}

interface IsolatedGroupState {
  id: string;
  label: string;
  count: number;
}

interface NormalModeSnapshot {
  selectedIds: string[];
  activeSelectedId: string | null;
  selectionFocusMode: SelectionFocusMode;
  seeThroughSelected: boolean;
  multiSelectMode: boolean;
  visibleSystems: Record<AnatomySystem, boolean>;
  showAccessories: boolean;
  xrayMuscles: boolean;
  mirrorDissection: boolean;
  peelMode: boolean;
  aponeurosisTranslucent: boolean;
  clippingConfig: ClippingConfig;
  isolatedIds: string[] | null;
  hiddenIds: string[];
  casePrefixes: string[];
  activeHighlight: ActiveHighlightState | null;
  isolatedGroup: IsolatedGroupState | null;
  activeTopic: PedTopic | null;
}

interface ToastState {
  id: number;
  kind: "success" | "error";
  text: string;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Prossegue para o fallback com textarea
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.left = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function App() {
  const [initialShare] = useState(() => parseShareHash(window.location.hash));
  const viewportRef = useRef<AnatomyViewportHandle | null>(null);
  const [modelSex, setModelSex] = useState<AnatomySex>(() => initialShare?.sex ?? "male");
  const [modelUrl, setModelUrl] = useState(
    () => MODEL_URL_BY_SEX[initialShare?.sex ?? "male"]
  );
  const [catalog, setCatalog] = useState<AnatomyNodeMeta[]>([]);

  // Suporte a seleção simples e múltipla de estruturas
  const [selectedIds, setSelectedIds] = useState<string[]>(
    () => initialShare?.selectedIds ?? []
  );
  const [activeSelectedId, setActiveSelectedId] = useState<string | null>(
    () => initialShare?.activeSelectedId ?? null
  );
  const [selectionFocusMode, setSelectionFocusMode] = useState<SelectionFocusMode>(
    () => initialShare?.selectionFocusMode ?? "translucent"
  );
  const [seeThroughSelected, setSeeThroughSelected] = useState(
    () => initialShare?.seeThroughSelected ?? false
  );
  const [multiSelectMode, setMultiSelectMode] = useState(false);

  const [activeTopic, setActiveTopic] = useState<PedTopic | null>(null);
  const [activePreset, setActivePreset] = useState<LaahuPreset | null>(null);
  const [presetsDrawerOpen, setPresetsDrawerOpen] = useState(false);
  const pendingPresetRef = useRef<{ preset: LaahuPreset; mode: "context" | "isolate" } | null>(null);
  const pendingCasePrefixesRef = useRef<{ prefixes: string[]; mode: "context" | "isolate" } | null>(null);
  const [activeHighlight, setActiveHighlight] = useState<ActiveHighlightState | null>(null);
  const [isolatedGroup, setIsolatedGroup] = useState<IsolatedGroupState | null>(null);
  const [skeletonGuide, setSkeletonGuide] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [desktopSidebarCollapsed, setDesktopSidebarCollapsed] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    try {
      const saved = localStorage.getItem("laahu-theme");
      return saved === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("laahu-theme", theme);
    } catch {
      // ignora restrições de storage privado
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", theme === "light" ? "#f4efe6" : "#110c0d");
    }
  }, [theme]);

  const [visibleSystems, setVisibleSystems] = useState<Record<AnatomySystem, boolean>>(
    () => initialShare?.visibleSystems ?? DEFAULT_VISIBLE_SYSTEMS
  );
  const [showAccessories, setShowAccessories] = useState(
    () => initialShare?.showAccessories ?? false
  );
  const [xrayMuscles, setXrayMuscles] = useState(() => initialShare?.xrayMuscles ?? false);
  const [mirrorDissection, setMirrorDissection] = useState(
    () => initialShare?.mirrorDissection ?? false
  );
  const [peelMode, setPeelMode] = useState(false);
  const [aponeurosisTranslucent, setAponeurosisTranslucent] = useState(
    () => initialShare?.aponeurosisTranslucent ?? false
  );
  const [clippingConfig, setClippingConfig] = useState<ClippingConfig>(DEFAULT_CLIPPING_CONFIG);
  const [cameraPresetRequest, setCameraPresetRequest] = useState<{
    preset: CameraViewPreset;
    seq: number;
  } | null>(null);
  const [cameraRestoreRequest] = useState<(CameraSnapshot & { seq: number }) | null>(() =>
    initialShare?.camera ? { ...initialShare.camera, seq: 1 } : null
  );
  const [isolatedIds, setIsolatedIds] = useState<string[] | null>(null);
  const [hiddenIds, setHiddenIds] = useState<string[]>(() => initialShare?.hiddenIds ?? []);
  const [casePrefixes, setCasePrefixes] = useState<string[]>([]);
  const [focusSelectedTrigger, setFocusSelectedTrigger] = useState(0);
  const [resetCameraTrigger, setResetCameraTrigger] = useState(0);
  const [caseModalOpen, setCaseModalOpen] = useState(false);
  const [examActive, setExamActive] = useState(false);
  const [modelStatus, setModelStatus] = useState<ModelStatus>({
    mode: "glb",
    label: "Inicializando...",
    loading: true,
    progress: 0
  });

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const toastSeqRef = useRef(0);
  const normalSnapshotRef = useRef<NormalModeSnapshot | null>(null);

  const catalogById = useMemo(() => {
    const map = new Map<string, AnatomyNodeMeta>();
    catalog.forEach((item) => map.set(item.id, item));
    return map;
  }, [catalog]);

  const exam = usePracticalExam(catalog, examActive);

  const selectedItems = useMemo(() => {
    return selectedIds
      .map((id) => catalogById.get(id))
      .filter((x): x is AnatomyNodeMeta => Boolean(x));
  }, [selectedIds, catalogById]);

  const mirrorHiddenCount = useMemo(() => {
    return catalog.filter(isLeftSuperficialMuscle).length;
  }, [catalog]);

  const showToast = (kind: ToastState["kind"], text: string) => {
    toastSeqRef.current += 1;
    setToast({ id: toastSeqRef.current, kind, text });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((current) => (current && current.id === toast.id ? null : current));
    }, 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Modo Prova Prática: fixa a estrutura sorteada no viewport, garante o sistema visível e foca a câmera.
  useEffect(() => {
    if (!examActive) return;
    const request = exam.pinRequest;
    if (!request) return;
    const meta = catalogById.get(request.targetId);
    if (!meta) return;

    setSelectedIds([meta.id]);
    setActiveSelectedId(meta.id);
    setVisibleSystems((prev) =>
      prev[meta.system] ? prev : { ...prev, [meta.system]: true }
    );
    setHiddenIds((prev) =>
      prev.includes(meta.id) ? prev.filter((id) => id !== meta.id) : prev
    );
    setFocusSelectedTrigger((n) => n + 1);
  }, [examActive, exam.pinRequest, catalogById]);

  // Modo Prova Prática: limpa a seleção na configuração e no resumo sem erros.
  useEffect(() => {
    if (!examActive) return;
    if (
      exam.phase === "config" ||
      (exam.phase === "summary" && exam.mistakes.length === 0)
    ) {
      setSelectedIds([]);
      setActiveSelectedId(null);
    }
  }, [examActive, exam.phase, exam.mistakes.length]);

  // Descarta IDs restaurados da URL que não existam no catálogo carregado
  useEffect(() => {
    if (catalog.length === 0) return;
    const validIds = new Set(catalog.map((item) => item.id));
    setHiddenIds((prev) => {
      if (prev.length === 0) return prev;
      const next = prev.filter((id) => validIds.has(id));
      return next.length === prev.length ? prev : next;
    });
    setSelectedIds((prev) => {
      if (prev.length === 0) return prev;
      const next = prev.filter((id) => validIds.has(id));
      return next.length === prev.length ? prev : next;
    });
    setActiveSelectedId((prev) => (prev && validIds.has(prev) ? prev : null));
  }, [catalog]);

  const handleTriggerCameraPreset = (preset: CameraViewPreset) => {
    setCameraPresetRequest((prev) => ({ preset, seq: (prev?.seq ?? 0) + 1 }));
  };

  const handleClearHighlight = () => {
    setActiveHighlight(null);
  };

  const handleClearIsolatedGroup = () => {
    setIsolatedGroup(null);
    setIsolatedIds(null);
    setSkeletonGuide(false);
  };

  const handleRestoreIsolationView = () => {
    setIsolatedIds(null);
    setIsolatedGroup(null);
    setActiveTopic(null);
    setActivePreset(null);
    setSkeletonGuide(false);
    setSelectionFocusMode((mode) => (mode === "isolate" ? "translucent" : mode));
  };

  const enableSystemsForIds = (ids: string[]) => {
    const systems = getSystemsForIds(ids, catalog);
    if (systems.size === 0) return;
    setVisibleSystems((prev) => {
      let changed = false;
      const next = { ...prev };
      systems.forEach((system) => {
        if (!next[system]) {
          next[system] = true;
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  };

  const unhideIds = (ids: string[]) => {
    const idSet = new Set(ids);
    setHiddenIds((prev) =>
      prev.some((id) => idSet.has(id)) ? prev.filter((id) => !idSet.has(id)) : prev
    );
  };

  const handleHighlightNeurovascular = (targetId: string) => {
    const resolved = resolveNeurovascularTarget(targetId, catalog);
    if (!resolved || resolved.ids.length === 0) {
      showToast("error", "Estrutura não encontrada no modelo 3D carregado.");
      return;
    }

    setActiveHighlight({
      kind: "neurovascular",
      id: resolved.target.id,
      label: resolved.target.label,
      ids: resolved.ids,
      breakdown: `${resolved.muscleIds.length} estrutura(s) relacionada(s) e ${resolved.structureIds.length} do sistema ${resolved.target.system === "Nervous" ? "nervoso" : "vascular"}`
    });
    setActiveTopic(null);
    setIsolatedIds(null);
    setIsolatedGroup(null);
    setSkeletonGuide(false);
    setCasePrefixes([]);
    unhideIds(resolved.ids);
    enableSystemsForIds(resolved.ids);
    setSelectionFocusMode("translucent");
    requestAnimationFrame(() => {
      viewportRef.current?.focusOnIds(resolved.ids);
    });
  };

  const handleHighlightFunctionalGroup = (group: FunctionalGroup) => {
    if (activeHighlight?.kind === "functional-group" && activeHighlight.id === group.id) {
      setActiveHighlight(null);
      return;
    }

    const ids = resolveFunctionalGroupIds(group, catalog);
    if (ids.length === 0) {
      showToast("error", "Nenhum músculo do grupo foi encontrado no modelo 3D.");
      return;
    }

    setActiveHighlight({
      kind: "functional-group",
      id: group.id,
      label: group.label,
      ids,
      breakdown: group.subtitle
    });
    setActiveTopic(null);
    setIsolatedIds(null);
    setIsolatedGroup(null);
    setCasePrefixes([]);
    unhideIds(ids);
    enableSystemsForIds(ids);
    setSelectionFocusMode((mode) => (mode === "isolate" ? "translucent" : mode));
  };

  const handleIsolateFunctionalGroup = (group: FunctionalGroup) => {
    if (isolatedGroup?.id === group.id) {
      setIsolatedGroup(null);
      setIsolatedIds(null);
      return;
    }

    const ids = resolveFunctionalGroupIds(group, catalog);
    if (ids.length === 0) {
      showToast("error", "Nenhum músculo do grupo foi encontrado no modelo 3D.");
      return;
    }

    setIsolatedIds(ids);
    setIsolatedGroup({ id: group.id, label: group.label, count: ids.length });
    setActiveTopic(null);
    setActiveHighlight(null);
    setCasePrefixes([]);
    setSelectedIds([]);
    setActiveSelectedId(null);
    setSelectionFocusMode((mode) => (mode === "isolate" ? "translucent" : mode));
    setVisibleSystems((prev) => (prev.Muscular ? prev : { ...prev, Muscular: true }));
    unhideIds(ids);
  };

  const handleShare = async () => {
    const camera = viewportRef.current?.getCameraState() ?? null;
    const hash = serializeShareHash({
      sex: modelSex,
      camera,
      visibleSystems,
      hiddenIds,
      aponeurosisTranslucent,
      selectedIds,
      activeSelectedId,
      selectionFocusMode,
      seeThroughSelected,
      xrayMuscles,
      mirrorDissection,
      showAccessories
    });

    const url = new URL(window.location.href);
    url.search = "";
    url.hash = hash;
    try {
      window.history.replaceState(null, "", url.toString());
    } catch {
      // Mantém a URL atual mesmo se o histórico não puder ser atualizado
    }

    const copied = await copyTextToClipboard(url.toString());
    if (copied) {
      showToast("success", "Link de visualização copiado para a área de transferência!");
    } else {
      showToast("error", "Não foi possível copiar o link automaticamente.");
    }
  };

  // Atalhos globais: Esc (limpar seleção), Ctrl+Z (desfazer Bisturi/ocultação) e 1–4 (vistas rápidas)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (caseModalOpen) return;

      const target = e.target;
      const inEditable =
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable ||
          Boolean(target.closest("input, textarea, select, [contenteditable='true']")));

      if (!examActive && e.key === "Escape" && selectedIds.length > 0) {
        setSelectedIds([]);
        setActiveSelectedId(null);
        return;
      }

      if (inEditable) return;

      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "z") {
        if (!examActive && hiddenIds.length > 0) {
          e.preventDefault();
          setHiddenIds((prev) => prev.slice(0, -1));
        }
        return;
      }

      if (!e.ctrlKey && !e.metaKey && !e.altKey) {
        if (e.key === "1") {
          handleTriggerCameraPreset("anterior");
        } else if (e.key === "2") {
          handleTriggerCameraPreset("posterior");
        } else if (e.key === "3") {
          handleTriggerCameraPreset("right");
        } else if (e.key === "4") {
          handleTriggerCameraPreset("left");
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [caseModalOpen, selectedIds.length, hiddenIds.length, examActive]);

  const applyPresetToCatalog = (
    preset: LaahuPreset,
    targetCatalog: AnatomyNodeMeta[],
    mode: "context" | "isolate" = "context"
  ) => {
    const { highlightIds, hideIds } = resolvePresetIds(preset, targetCatalog);
    const matchedSystems = getSystemsForIds(highlightIds, targetCatalog);
    const mergedSystems: Record<AnatomySystem, boolean> = { ...preset.visibleSystems };
    matchedSystems.forEach((sys) => {
      mergedSystems[sys] = true;
    });

    setActivePreset(preset);
    setSelectedIds([]);
    setActiveSelectedId(null);
    setActiveTopic(null);
    setCasePrefixes([]);
    setMirrorDissection(false);
    setPeelMode(false);
    setClippingConfig(DEFAULT_CLIPPING_CONFIG);
    setVisibleSystems(mergedSystems);
    setShowAccessories(preset.showAccessories);
    setAponeurosisTranslucent(preset.aponeurosisTranslucent);
    setSkeletonGuide(false);

    if (mode === "isolate" && highlightIds.length > 0) {
      setXrayMuscles(false);
      setSelectionFocusMode("translucent");
      setHiddenIds([]);
      setActiveHighlight(null);
      setIsolatedIds(highlightIds);
      setIsolatedGroup({
        id: `preset:${preset.id}`,
        label: preset.title,
        count: highlightIds.length
      });
      requestAnimationFrame(() => {
        viewportRef.current?.focusOnIds(highlightIds);
      });
      return;
    }

    setIsolatedIds(null);
    setIsolatedGroup(null);
    setXrayMuscles(preset.xrayMuscles);
    setSelectionFocusMode("translucent");
    setHiddenIds(hideIds);
    if (highlightIds.length > 0) {
      setActiveHighlight({
        kind: "functional-group",
        id: `preset:${preset.id}`,
        label: preset.title,
        ids: highlightIds,
        breakdown: preset.didacticNote
      });
      requestAnimationFrame(() => {
        viewportRef.current?.focusOnIds(highlightIds);
      });
    } else {
      setActiveHighlight(null);
    }
  };

  const handleSelectPreset = (
    preset: LaahuPreset,
    mode: "context" | "isolate" = "context"
  ) => {
    const targetUrl = MODEL_URL_BY_SEX[preset.sex];
    if (preset.sex !== modelSex || modelUrl !== targetUrl) {
      pendingPresetRef.current = { preset, mode };
      setActivePreset(preset);
      setModelSex(preset.sex);
      setSelectedIds([]);
      setActiveSelectedId(null);
      setIsolatedIds(null);
      setHiddenIds([]);
      setActiveHighlight(null);
      setIsolatedGroup(null);
      setSkeletonGuide(false);
      setActiveTopic(null);
      setCasePrefixes([]);
      setModelUrl(targetUrl);
      return;
    }
    applyPresetToCatalog(preset, catalog, mode);
  };

  const applyCaseHighlightToCatalog = (
    prefixes: string[],
    targetCatalog: AnatomyNodeMeta[],
    mode: "context" | "isolate" = "context"
  ) => {
    setActiveTopic(null);
    setActivePreset(null);
    setActiveHighlight(null);
    setSkeletonGuide(false);
    setSelectedIds([]);
    setActiveSelectedId(null);

    const lower = prefixes.map((p) => p.toLowerCase());
    const matchedSystems = new Set<AnatomySystem>();
    const matchedIds: string[] = [];
    targetCatalog.forEach((item) => {
      const ptNorm = normalizeSearchText(
        getDisplayNamePtBr(item.name, {
          side: item.side,
          includeSide: false,
          fallbackName: item.anatomical_name
        })
      );
      if (
        lower.some(
          (p) =>
            item.id.toLowerCase() === p ||
            item.name.toLowerCase().includes(p) ||
            item.anatomical_name.toLowerCase().includes(p) ||
            ptNorm.includes(normalizeSearchText(p))
        )
      ) {
        matchedSystems.add(item.system);
        matchedIds.push(item.id);
      }
    });

    if (matchedSystems.size > 0) {
      setVisibleSystems((prev) => {
        const next = { ...prev };
        matchedSystems.forEach((s) => {
          next[s] = true;
        });
        return next;
      });
    }

    if (matchedIds.length > 0) {
      unhideIds(matchedIds);
    }

    if (mode === "isolate" && matchedIds.length > 0) {
      setCasePrefixes([]);
      setIsolatedIds(matchedIds);
      setIsolatedGroup({
        id: "clinical-case",
        label: "Caso Clínico IA",
        count: matchedIds.length
      });
      setSelectionFocusMode("translucent");
      requestAnimationFrame(() => {
        viewportRef.current?.focusOnIds(matchedIds);
      });
      return;
    }

    setIsolatedIds(null);
    setIsolatedGroup(null);
    setSelectionFocusMode("translucent");
    setCasePrefixes(prefixes);
    if (matchedIds.length > 0) {
      requestAnimationFrame(() => {
        viewportRef.current?.focusOnIds(matchedIds);
      });
    }
  };

  const handleCatalogLoaded = (items: AnatomyNodeMeta[]) => {
    setCatalog(items);
    const pending = pendingPresetRef.current;
    if (pending) {
      pendingPresetRef.current = null;
      applyPresetToCatalog(pending.preset, items, pending.mode);
      return;
    }
    const pendingCase = pendingCasePrefixesRef.current;
    if (pendingCase) {
      pendingCasePrefixesRef.current = null;
      applyCaseHighlightToCatalog(pendingCase.prefixes, items, pendingCase.mode);
    }
  };

  const handleSwitchSex = (nextSex: AnatomySex) => {
    if (nextSex === modelSex && modelUrl === MODEL_URL_BY_SEX[nextSex]) return;
    pendingPresetRef.current = null;
    setActivePreset(null);
    setModelSex(nextSex);
    setSelectedIds([]);
    setActiveSelectedId(null);
    setIsolatedIds(null);
    setHiddenIds([]);
    setActiveHighlight(null);
    setIsolatedGroup(null);
    setSkeletonGuide(false);
    setActiveTopic(null);
    setCasePrefixes([]);
    setMirrorDissection(false);
    setPeelMode(false);
    setAponeurosisTranslucent(false);
    setClippingConfig(DEFAULT_CLIPPING_CONFIG);
    setModelUrl(MODEL_URL_BY_SEX[nextSex]);
  };

  const handleLoadLocalGlb = (file: File | undefined) => {
    if (!file) return;
    const blobUrl = URL.createObjectURL(file);
    setSelectedIds([]);
    setActiveSelectedId(null);
    setIsolatedIds(null);
    setHiddenIds([]);
    setActiveHighlight(null);
    setIsolatedGroup(null);
    setSkeletonGuide(false);
    setActiveTopic(null);
    setCasePrefixes([]);
    setMirrorDissection(false);
    setPeelMode(false);
    setAponeurosisTranslucent(false);
    setClippingConfig(DEFAULT_CLIPPING_CONFIG);
    setModelUrl(blobUrl);
  };

  const handleSelectStructure = (meta: AnatomyNodeMeta | null, additive: boolean) => {
    if (!meta) {
      if (!additive) {
        setSelectedIds([]);
        setActiveSelectedId(null);
      }
      return;
    }

    if (meta.accessory) {
      setShowAccessories(true);
    }
    setVisibleSystems((prev) => (prev[meta.system] ? prev : { ...prev, [meta.system]: true }));

    if (additive) {
      setSelectedIds((prev) => {
        if (prev.includes(meta.id)) {
          const remaining = prev.filter((id) => id !== meta.id);
          setActiveSelectedId((curr) =>
            curr === meta.id ? remaining[remaining.length - 1] ?? null : curr
          );
          return remaining;
        }
        setActiveSelectedId(meta.id);
        return [...prev, meta.id];
      });
    } else {
      setSelectedIds([meta.id]);
      setActiveSelectedId(meta.id);
      if (selectionFocusMode === "isolate") {
        setSelectionFocusMode("translucent");
      }
    }
  };

  const handleRemoveSelectedItem = (idToRemove: string) => {
    setSelectedIds((prev) => {
      const remaining = prev.filter((id) => id !== idToRemove);
      setActiveSelectedId((curr) =>
        curr === idToRemove ? remaining[remaining.length - 1] ?? null : curr
      );
      if (remaining.length === 0 && selectionFocusMode === "isolate") {
        setSelectionFocusMode("translucent");
      }
      return remaining;
    });
  };

  const handleClearSelection = () => {
    setSelectedIds([]);
    setActiveSelectedId(null);
    if (selectionFocusMode === "isolate") {
      setSelectionFocusMode("translucent");
    }
  };

  const handleHideActive = () => {
    const targetId = activeSelectedId ?? selectedIds[0];
    if (!targetId) return;
    setHiddenIds((prev) => (prev.includes(targetId) ? prev : [...prev, targetId]));
    handleRemoveSelectedItem(targetId);
  };

  const handlePeelMesh = (meta: AnatomyNodeMeta) => {
    setHiddenIds((prev) => (prev.includes(meta.id) ? prev : [...prev, meta.id]));
    if (selectedIds.includes(meta.id)) {
      handleRemoveSelectedItem(meta.id);
    }
  };

  const handleIsolateSingleMesh = (meta: AnatomyNodeMeta) => {
    if (meta.accessory) {
      setShowAccessories(true);
    }
    setVisibleSystems((prev) => (prev[meta.system] ? prev : { ...prev, [meta.system]: true }));
    unhideIds([meta.id]);
    setActiveTopic(null);
    setActivePreset(null);
    setActiveHighlight(null);
    setCasePrefixes([]);
    setSelectedIds([meta.id]);
    setActiveSelectedId(meta.id);
    setIsolatedIds([meta.id]);
    setIsolatedGroup({
      id: `single:${meta.id}`,
      label: getDisplayNamePtBr(meta.name, {
        side: meta.side,
        includeSide: false,
        fallbackName: meta.anatomical_name
      }),
      count: 1
    });
    setSkeletonGuide(false);
    setSelectionFocusMode("translucent");
    requestAnimationFrame(() => {
      viewportRef.current?.focusOnIds([meta.id]);
    });
  };

  const handleUpdateClippingAxis = (
    axis: ClippingAxisKey,
    patch: Partial<ClippingConfig[ClippingAxisKey]>
  ) => {
    setClippingConfig((prev) => ({
      ...prev,
      [axis]: { ...prev[axis], ...patch }
    }));
  };

  const handleSelectTopic = (topic: PedTopic | null) => {
    setActiveTopic(topic);
    setActiveHighlight(null);
    setIsolatedGroup(null);
    setCasePrefixes([]);
    if (!topic) {
      setIsolatedIds(null);
      return;
    }

    const sysFilters: AnatomySystem[] | null = topic.systemFilter
      ? Array.isArray(topic.systemFilter)
        ? topic.systemFilter
        : [topic.systemFilter]
      : null;

    if (sysFilters) {
      setVisibleSystems((prev) => {
        const next = { ...prev };
        sysFilters.forEach((s) => {
          next[s] = true;
        });
        return next;
      });
    } else {
      setVisibleSystems({
        Skeletal: true,
        Muscular: true,
        Visceral: true,
        Vascular: true,
        Nervous: true,
        Lymphoid: true,
        Other: true
      });
    }

    const matching = catalog
      .filter((item) => {
        if (sysFilters && !sysFilters.includes(item.system)) return false;
        if (topic.regionFilter && !topic.regionFilter.includes(item.region)) return false;
        if (topic.structurePrefixes && topic.structurePrefixes.length > 0) {
          const hay = `${item.name} ${item.anatomical_name} ${item.group} ${item.subregion} ${item.kind_pt}`.toLowerCase();
          return topic.structurePrefixes.some((p) => hay.includes(p.toLowerCase()));
        }
        return true;
      })
      .map((item) => item.id);

    setIsolatedIds(matching.length > 0 ? matching : null);
  };

  const handleShowAll = () => {
    setActivePreset(null);
    setSelectedIds([]);
    setActiveSelectedId(null);
    setSelectionFocusMode("translucent");
    setSeeThroughSelected(false);
    setIsolatedIds(null);
    setHiddenIds([]);
    setActiveTopic(null);
    setActiveHighlight(null);
    setIsolatedGroup(null);
    setSkeletonGuide(false);
    setCasePrefixes([]);
    setVisibleSystems((prev) => ({
      ...prev,
      Skeletal: true,
      Muscular: true
    }));
    setXrayMuscles(false);
    setMirrorDissection(false);
    setPeelMode(false);
    setAponeurosisTranslucent(false);
    setClippingConfig(DEFAULT_CLIPPING_CONFIG);
    if (window.location.hash) {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}`
      );
    }
  };

  const handleEnterExam = () => {
    if (examActive) return;

    normalSnapshotRef.current = {
      selectedIds: [...selectedIds],
      activeSelectedId,
      selectionFocusMode,
      seeThroughSelected,
      multiSelectMode,
      visibleSystems: { ...visibleSystems },
      showAccessories,
      xrayMuscles,
      mirrorDissection,
      peelMode,
      aponeurosisTranslucent,
      clippingConfig: {
        sagittal: { ...clippingConfig.sagittal },
        coronal: { ...clippingConfig.coronal },
        axial: { ...clippingConfig.axial }
      },
      isolatedIds: isolatedIds ? [...isolatedIds] : null,
      hiddenIds: [...hiddenIds],
      casePrefixes: [...casePrefixes],
      activeHighlight: activeHighlight
        ? { ...activeHighlight, ids: [...activeHighlight.ids] }
        : null,
      isolatedGroup: isolatedGroup ? { ...isolatedGroup } : null,
      activeTopic
    };

    setExamActive(true);
    setMobileSidebarOpen(typeof window !== "undefined" && window.innerWidth < 768);
    setSelectedIds([]);
    setActiveSelectedId(null);
    setSelectionFocusMode("translucent");
    setSeeThroughSelected(false);
    setMultiSelectMode(false);
    setShowAccessories(false);
    setXrayMuscles(false);
    setMirrorDissection(false);
    setPeelMode(false);
    setAponeurosisTranslucent(false);
    setClippingConfig(DEFAULT_CLIPPING_CONFIG);
    setIsolatedIds(null);
    setHiddenIds([]);
    setCasePrefixes([]);
    setActiveHighlight(null);
    setIsolatedGroup(null);
    setActiveTopic(null);
  };

  const handleExitExam = () => {
    const snapshot = normalSnapshotRef.current;
    normalSnapshotRef.current = null;

    setExamActive(false);
    setMobileSidebarOpen(false);
    if (!snapshot) return;

    setSelectedIds(snapshot.selectedIds);
    setActiveSelectedId(snapshot.activeSelectedId);
    setSelectionFocusMode(snapshot.selectionFocusMode);
    setSeeThroughSelected(snapshot.seeThroughSelected);
    setMultiSelectMode(snapshot.multiSelectMode);
    setVisibleSystems(snapshot.visibleSystems);
    setShowAccessories(snapshot.showAccessories);
    setXrayMuscles(snapshot.xrayMuscles);
    setMirrorDissection(snapshot.mirrorDissection);
    setPeelMode(snapshot.peelMode);
    setAponeurosisTranslucent(snapshot.aponeurosisTranslucent);
    setClippingConfig(snapshot.clippingConfig);
    setIsolatedIds(snapshot.isolatedIds);
    setHiddenIds(snapshot.hiddenIds);
    setCasePrefixes(snapshot.casePrefixes);
    setActiveHighlight(snapshot.activeHighlight);
    setIsolatedGroup(snapshot.isolatedGroup);
    setActiveTopic(snapshot.activeTopic);
  };

  const toggleSystem = (sys: AnatomySystem) => {
    setVisibleSystems((s) => ({ ...s, [sys]: !s[sys] }));
  };

  const activeTopicItems = useMemo(() => {
    if (!isolatedIds) return [];
    const set = new Set(isolatedIds);
    return catalog
      .filter((c) => set.has(c.id))
      .sort((a, b) =>
        getDisplayNamePtBr(a.name, {
          side: a.side,
          includeSide: true,
          fallbackName: a.anatomical_name
        }).localeCompare(
          getDisplayNamePtBr(b.name, {
            side: b.side,
            includeSide: true,
            fallbackName: b.anatomical_name
          }),
          "pt-BR"
        )
      );
  }, [catalog, isolatedIds]);

  return (
    <div className="flex h-screen w-screen flex-col bg-[var(--laahu-app-bg)] text-[var(--laahu-text)]">
      {/* Barra Superior em 3 Zonas: Marca fixa à esquerda + Controles roláveis no mobile */}
      <header className="laahu-panel z-30 flex h-14 shrink-0 items-center gap-2 border-b px-2.5 md:px-4">
        {/* Zona Esquerda Fixa (nunca sai da tela ao rolar no mobile): Menu + Brasão + Título */}
        <div className="flex shrink-0 items-center gap-2 border-r border-[var(--laahu-border)] pr-2 md:border-r-0 md:pr-0">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            className="rounded-lg bg-[var(--laahu-surface-bg)] p-1.5 text-[var(--laahu-text-secondary)] hover:bg-[var(--laahu-surface-hover)] hover:text-[var(--laahu-text)] md:hidden"
            aria-label={examActive ? "Abrir painel da Prova Prática" : "Abrir menu da PED"}
          >
            <Menu className="h-4 w-4" />
          </button>

          <img
            src="/logo-laahu.png"
            alt="Brasão LAAHU"
            className="laahu-logo-badge h-8 w-8 shrink-0 md:h-9 md:w-9"
          />

          <div className="min-w-0">
            <h1 className="laahu-serif whitespace-nowrap text-sm font-bold leading-tight tracking-tight text-[var(--laahu-text)] md:text-base">
              LAAHU <span className="hidden font-sans text-xs font-semibold text-[var(--laahu-text-secondary)] sm:inline">Anatomia 3D</span>
            </h1>
            <p className="hidden whitespace-nowrap text-[10.5px] leading-tight text-[var(--laahu-text-secondary)] lg:block">
              {examActive
                ? "Modo Prova Prática · Alfinete"
                : `${modelStatus.label} ${catalog.length > 0 ? `· ${catalog.length} estruturas` : ""}`}
            </p>
          </div>
        </div>

        {/* Faixa de controles (Masc/Fem, Camadas, Ações) com rolagem horizontal limpa no mobile */}
        <div className="no-scrollbar flex min-w-0 flex-1 items-center justify-between gap-2 overflow-x-auto whitespace-nowrap">
          {!examActive && (
            <div
              className="flex shrink-0 items-center rounded-xl border border-[var(--laahu-border)] bg-[var(--laahu-surface-bg)] p-0.5"
              role="group"
              aria-label="Selecionar modelo anatômico por sexo"
            >
              <button
                type="button"
                onClick={() => handleSwitchSex("male")}
                className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                  modelSex === "male" && !modelUrl.startsWith("blob:")
                    ? "bg-[var(--laahu-accent)] text-[var(--laahu-accent-contrast)] shadow-xs"
                    : "text-[var(--laahu-text-secondary)] hover:text-[var(--laahu-text)]"
                }`}
                title="Carregar modelo anatômico masculino"
              >
                ♂ Masc
              </button>
              <button
                type="button"
                onClick={() => handleSwitchSex("female")}
                className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                  modelSex === "female" && !modelUrl.startsWith("blob:")
                    ? "bg-[var(--laahu-accent)] text-[var(--laahu-accent-contrast)] shadow-xs"
                    : "text-[var(--laahu-text-secondary)] hover:text-[var(--laahu-text)]"
                }`}
                title="Carregar modelo anatômico feminino (sob demanda)"
              >
                ♀ Fem
              </button>
            </div>
          )}

        {examActive ? (
          <div className="flex shrink-0 items-center gap-1.5">
            <div className="hidden items-center gap-2 rounded-xl border border-[var(--laahu-accent-ring)] bg-[var(--laahu-accent-soft)] px-2.5 py-1.5 text-xs sm:flex">
              <ClipboardCheck className="h-3.5 w-3.5 shrink-0 text-[var(--laahu-accent)]" />
              <span className="font-semibold text-[var(--laahu-text)]">Prova Prática</span>
              <span className="hidden text-[11px] text-[var(--laahu-text-secondary)] sm:inline">
                {exam.phase === "config"
                  ? "Configuração"
                  : exam.phase === "running"
                  ? `Questão ${exam.currentIndex + 1}/${exam.totalCount}`
                  : "Resumo"}
              </span>
              {exam.phase === "running" && (
                <span className="rounded-md bg-[var(--laahu-panel-solid)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--laahu-text)]">
                  {exam.correctCount}✓ · {exam.wrongCount}✗
                </span>
              )}
              {exam.phase === "summary" && (
                <span className="rounded-md bg-[var(--laahu-panel-solid)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--laahu-text)]">
                  {exam.correctCount}/{exam.totalCount}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              className="rounded-xl bg-[var(--laahu-surface-bg)] p-1.5 text-[var(--laahu-text-secondary)] hover:bg-[var(--laahu-surface-hover)] hover:text-[var(--laahu-text)]"
              title={theme === "dark" ? "Alternar para Tema Claro (Pergaminho)" : "Alternar para Tema Escuro (Estúdio)"}
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={handleExitExam}
              className="flex items-center gap-1.5 rounded-xl bg-[var(--laahu-accent)] px-2.5 py-1.5 text-xs font-semibold text-[var(--laahu-accent-contrast)] transition hover:bg-[var(--laahu-accent-hover)]"
              title="Sair do Modo Prova Prática e restaurar o modo normal"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sair da prova
            </button>
          </div>
        ) : (
          <>
            {/* Zona Central: Pílulas das Camadas Anatômicas */}
            <div className="flex shrink-0 items-center gap-1 rounded-xl border border-[var(--laahu-border)] bg-[var(--laahu-surface-bg)] p-0.5">
              {(
                [
                  ["Skeletal", "Ossos", Bone],
                  ["Muscular", "Músculos", Dumbbell],
                  ["Visceral", "Vísceras", Activity],
                  ["Vascular", "Vasos", HeartPulse],
                  ["Nervous", "Nervos", Brain],
                  ["Lymphoid", "Linfoide", ShieldPlus]
                ] as const
              ).map(([sys, label, Icon]) => {
                const active = visibleSystems[sys];
                return (
                  <button
                    key={sys}
                    type="button"
                    onClick={() => toggleSystem(sys)}
                    className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[11.5px] font-semibold transition ${
                      active
                        ? "bg-[var(--laahu-accent)] text-[var(--laahu-accent-contrast)] shadow-xs"
                        : "text-[var(--laahu-text-secondary)] hover:bg-[var(--laahu-surface-hover)] hover:text-[var(--laahu-text)]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            {/* Zona Direita: Ações de Estudo + Ícones Discretos (Tema, Compartilhar, Resetar) */}
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPresetsDrawerOpen(true)}
                className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                  activePreset
                    ? "border-[var(--laahu-accent)] bg-[var(--laahu-accent-soft)] text-[var(--laahu-accent)]"
                    : "border-[var(--laahu-border)] bg-[var(--laahu-surface-bg)] text-[var(--laahu-text)] hover:bg-[var(--laahu-surface-hover)]"
                }`}
                title="Roteiros Guiados da LAAHU (8 cenas prontas em 1 clique)"
              >
                <Compass className="h-3.5 w-3.5 text-[var(--laahu-accent)]" />
                Roteiros
              </button>

              <button
                type="button"
                onClick={handleEnterExam}
                className="flex items-center gap-1.5 rounded-xl border border-[var(--laahu-border)] bg-[var(--laahu-surface-bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--laahu-text)] transition hover:bg-[var(--laahu-surface-hover)]"
                title="Abrir o Modo Prova Prática (Alfinete)"
              >
                <ClipboardCheck className="h-3.5 w-3.5 text-[var(--laahu-gold)]" />
                Prova
              </button>

              <button
                type="button"
                onClick={() => setCaseModalOpen(true)}
                className="flex items-center gap-1.5 rounded-xl bg-[var(--laahu-accent)] px-2.5 py-1.5 text-xs font-semibold text-[var(--laahu-accent-contrast)] shadow-xs transition hover:bg-[var(--laahu-accent-hover)]"
                title="Leitor de Casos Clínicos com IA"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Casos IA
              </button>

              <div className="mx-0.5 h-5 w-px bg-[var(--laahu-border-strong)]" />

              <button
                type="button"
                onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
                className="rounded-xl bg-[var(--laahu-surface-bg)] p-1.5 text-[var(--laahu-text-secondary)] transition hover:bg-[var(--laahu-surface-hover)] hover:text-[var(--laahu-text)]"
                title={theme === "dark" ? "Tema Claro (Atlas Pergaminho)" : "Tema Escuro (Estúdio Anatômico)"}
                aria-label="Alternar tema claro ou escuro"
              >
                {theme === "dark" ? <Sun className="h-4 w-4 text-[var(--laahu-gold)]" /> : <Moon className="h-4 w-4 text-[var(--laahu-accent)]" />}
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="rounded-xl bg-[var(--laahu-surface-bg)] p-1.5 text-[var(--laahu-text-secondary)] transition hover:bg-[var(--laahu-surface-hover)] hover:text-[var(--laahu-text)]"
                title="Compartilhar estado atual por link"
                aria-label="Compartilhar cena"
              >
                <Share2 className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handleShowAll}
                className="rounded-xl bg-[var(--laahu-surface-bg)] p-1.5 text-[var(--laahu-text-secondary)] transition hover:bg-[var(--laahu-surface-hover)] hover:text-[var(--laahu-text)]"
                title="Resetar camadas, filtros e estruturas ocultas"
                aria-label="Resetar visualização"
              >
                <Eye className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setResetCameraTrigger((n) => n + 1)}
                className="rounded-xl bg-[var(--laahu-surface-bg)] p-1.5 text-[var(--laahu-text-secondary)] transition hover:bg-[var(--laahu-surface-hover)] hover:text-[var(--laahu-text)]"
                title="Centralizar câmera"
                aria-label="Centralizar câmera"
              >
                <RotateCcw className="h-4 w-4" />
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".glb,.gltf"
                className="hidden"
                onChange={(e) => handleLoadLocalGlb(e.target.files?.[0])}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="hidden rounded-xl bg-[var(--laahu-surface-bg)] p-1.5 text-[var(--laahu-text-secondary)] transition hover:bg-[var(--laahu-surface-hover)] hover:text-[var(--laahu-text)] sm:inline-flex"
                title="Abrir arquivo .glb local"
                aria-label="Abrir arquivo GLB local"
              >
                <Upload className="h-4 w-4" />
              </button>
            </div>
          </>
        )}
        </div>
      </header>

      {/* Corpo Principal */}
      <div className="relative flex flex-1 overflow-hidden">
        {examActive ? (
          <PracticalExamPanel
            controller={exam}
            mobileOpen={mobileSidebarOpen}
            onCloseMobile={() => setMobileSidebarOpen(false)}
            onExitExam={handleExitExam}
          />
        ) : (
          <PedSidebar
            modules={PED_CURRICULUM}
            catalog={catalog}
            activeTopic={activeTopic}
            activeTopicItems={activeTopicItems}
            selectedIds={selectedIds}
            activeSelectedId={activeSelectedId}
            searchQuery={searchQuery}
            activeFunctionalGroupId={
              activeHighlight?.kind === "functional-group" ? activeHighlight.id : null
            }
            isolatedFunctionalGroupId={isolatedGroup?.id ?? null}
            mobileOpen={mobileSidebarOpen}
            desktopCollapsed={desktopSidebarCollapsed}
            onToggleDesktopCollapsed={() => setDesktopSidebarCollapsed((c) => !c)}
            onCloseMobile={() => setMobileSidebarOpen(false)}
            onSearchChange={setSearchQuery}
            onSelectTopic={handleSelectTopic}
            onHighlightFunctionalGroup={handleHighlightFunctionalGroup}
            onIsolateFunctionalGroup={handleIsolateFunctionalGroup}
            onSelectStructure={(meta, additive) => {
              handleSelectStructure(meta, additive || multiSelectMode);
              setCasePrefixes([]);
              setFocusSelectedTrigger((n) => n + 1);
              setMobileSidebarOpen(false);
            }}
          />
        )}

        <main className="relative flex-1 overflow-hidden">
          <AnatomyViewport
            ref={viewportRef}
            modelUrl={modelUrl}
            visibleSystems={visibleSystems}
            showAccessories={showAccessories}
            xrayMuscles={xrayMuscles}
            isolatedIds={isolatedIds}
            hiddenIds={hiddenIds}
            highlightedPrefixes={casePrefixes}
            highlightedIds={activeHighlight?.ids ?? EMPTY_HIGHLIGHT_IDS}
            selectedIds={selectedIds}
            activeSelectedId={activeSelectedId}
            selectionFocusMode={selectionFocusMode}
            seeThroughSelected={seeThroughSelected}
            multiSelectMode={multiSelectMode}
            mirrorDissection={mirrorDissection}
            peelMode={peelMode}
            aponeurosisTranslucent={aponeurosisTranslucent}
            clippingConfig={clippingConfig}
            cameraPresetRequest={cameraPresetRequest}
            cameraRestoreRequest={cameraRestoreRequest}
            focusSelectedTrigger={focusSelectedTrigger}
            resetCameraTrigger={resetCameraTrigger}
            onSelectMesh={(meta, additive) => {
              if (examActive) return;
              handleSelectStructure(meta, additive);
            }}
            onPeelMesh={(meta) => {
              if (examActive) return;
              handlePeelMesh(meta);
            }}
            onIsolateMesh={(meta) => {
              if (examActive) return;
              handleIsolateSingleMesh(meta);
            }}
            onCatalogLoaded={handleCatalogLoaded}
            onStatusChange={setModelStatus}
            redactHoverNames={examActive}
            theme={theme}
            skeletonGuide={skeletonGuide}
          />

          {/* Canto superior esquerdo: botão expandir sidebar ("Modo Foco") + pílulas de filtro PED/Grupo */}
          {!examActive && (
            <div className="pointer-events-none absolute left-3 top-3 z-20 flex max-w-md flex-col items-start gap-2">
              {desktopSidebarCollapsed && (
                <button
                  type="button"
                  onClick={() => setDesktopSidebarCollapsed(false)}
                  className="laahu-panel pointer-events-auto hidden items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold text-[var(--laahu-text)] transition hover:bg-[var(--laahu-surface-hover)] md:inline-flex"
                  title="Expandir barra lateral de busca e PED (atalho: /)"
                >
                  <PanelLeftOpen className="h-3.5 w-3.5 text-[var(--laahu-accent)]" />
                  Catálogo &amp; PED
                </button>
              )}

              {activeTopic && (
                <div className="laahu-panel pointer-events-auto flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs">
                  <Layers className="h-3.5 w-3.5 shrink-0 text-[var(--laahu-accent)]" />
                  <span className="truncate font-medium text-[var(--laahu-text)]">{activeTopic.title}</span>
                  {isolatedIds && (
                    <span className="rounded bg-[var(--laahu-accent-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--laahu-accent)]">
                      {isolatedIds.length}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleSelectTopic(null)}
                    className="rounded p-0.5 text-[var(--laahu-text-secondary)] hover:bg-[var(--laahu-surface-hover)] hover:text-[var(--laahu-text)]"
                    title="Sair do filtro da PED"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {isolatedGroup && !(isolatedIds && isolatedIds.length > 0) && (
                <div className="laahu-panel pointer-events-auto flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs">
                  <Layers className="h-3.5 w-3.5 shrink-0 text-[var(--laahu-accent)]" />
                  <span className="truncate font-medium text-[var(--laahu-text)]">
                    {isolatedGroup.label}
                  </span>
                  <span className="rounded bg-[var(--laahu-accent-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--laahu-accent)]">
                    {isolatedGroup.count}
                  </span>
                  <button
                    type="button"
                    onClick={handleClearIsolatedGroup}
                    className="rounded p-0.5 text-[var(--laahu-text-secondary)] hover:bg-[var(--laahu-surface-hover)] hover:text-[var(--laahu-text)]"
                    title="Sair do isolamento do grupo funcional"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Dock flutuante inferior central com ferramentas rápidas 3D e vistas */}
          {!examActive && (
            <div
              className={`pointer-events-none absolute bottom-3 left-1/2 z-20 -translate-x-1/2 ${
                selectedItems.length > 0 ? "hidden lg:block" : ""
              }`}
            >
              <Tools3DMenu
                mirrorDissection={mirrorDissection}
                mirrorHiddenCount={mirrorHiddenCount}
                peelMode={peelMode}
                hiddenCount={hiddenIds.length}
                aponeurosisTranslucent={aponeurosisTranslucent}
                xrayMuscles={xrayMuscles}
                showAccessories={showAccessories}
                clippingConfig={clippingConfig}
                onToggleMirrorDissection={() => setMirrorDissection((m) => !m)}
                onTogglePeelMode={() => setPeelMode((p) => !p)}
                onUndoPeel={() => setHiddenIds((prev) => prev.slice(0, -1))}
                onRestoreAllPeeled={() => setHiddenIds([])}
                onToggleAponeurosisTranslucent={() => setAponeurosisTranslucent((a) => !a)}
                onToggleXrayMuscles={() => setXrayMuscles((x) => !x)}
                onToggleShowAccessories={() => setShowAccessories((a) => !a)}
                onUpdateClippingAxis={handleUpdateClippingAxis}
                onResetClipping={() => setClippingConfig(DEFAULT_CLIPPING_CONFIG)}
                onTriggerCameraPreset={handleTriggerCameraPreset}
              />
            </div>
          )}

          {/* Banner flutuante de Modo Isolado (Roteiros, Casos IA, Grupo Funcional, PED ou Seleção Isolada) */}
          {!examActive &&
            ((isolatedIds && isolatedIds.length > 0) ||
              (selectedIds.length > 0 && selectionFocusMode === "isolate")) && (
              <div
                role="status"
                className="laahu-panel pointer-events-auto absolute left-1/2 top-3 z-30 flex max-w-[calc(100%-1.5rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-2xl border border-amber-500/40 px-3 py-1.5 text-xs shadow-xl"
              >
                <span className="h-2 w-2 shrink-0 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.85)]" />
                <span className="font-semibold text-[var(--laahu-text)]">
                  Isolando{" "}
                  {selectedIds.length > 0 && selectionFocusMode === "isolate"
                    ? `${selectedIds.length} ${selectedIds.length === 1 ? "estrutura" : "estruturas"}`
                    : `${isolatedIds?.length ?? 0} ${
                        (isolatedIds?.length ?? 0) === 1 ? "estrutura" : "estruturas"
                      }`}
                </span>
                {(isolatedGroup?.label || activePreset?.title || activeTopic?.title) &&
                  !(selectedIds.length > 0 && selectionFocusMode === "isolate") && (
                    <span className="hidden truncate text-[11px] text-[var(--laahu-text-secondary)] sm:inline">
                      · {isolatedGroup?.label ?? activePreset?.title ?? activeTopic?.title}
                    </span>
                  )}

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSkeletonGuide((s) => !s)}
                    className={`flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                      skeletonGuide
                        ? "bg-[var(--laahu-accent)] text-[var(--laahu-accent-contrast)]"
                        : "border border-[var(--laahu-border-strong)] bg-[var(--laahu-surface-bg)] text-[var(--laahu-text)] hover:bg-[var(--laahu-surface-hover)]"
                    }`}
                    title="Exibe o esqueleto em baixa opacidade como referência espacial"
                  >
                    <Bone className="h-3 w-3" />
                    {skeletonGuide ? "Esqueleto guia ✓" : "+ Esqueleto guia"}
                  </button>
                  <button
                    type="button"
                    onClick={handleRestoreIsolationView}
                    className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200 transition hover:bg-amber-500/35 hover:text-white"
                    title="Restaurar visão completa do modelo"
                  >
                    Restaurar visão
                  </button>
                </div>
              </div>
            )}

          {/* Banner discreto quando um Caso IA está em modo Contexto */}
          {!examActive &&
            casePrefixes.length > 0 &&
            !activeHighlight &&
            !(isolatedIds && isolatedIds.length > 0) &&
            !(selectedIds.length > 0 && selectionFocusMode === "isolate") && (
              <div
                role="status"
                className="laahu-panel pointer-events-auto absolute left-1/2 top-3 z-30 flex max-w-[calc(100%-1.5rem)] -translate-x-1/2 items-center gap-2 rounded-2xl border border-amber-500/40 px-3 py-1.5 text-xs shadow-xl"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span className="truncate font-semibold text-[var(--laahu-text)]">
                  Caso Clínico IA (no contexto)
                </span>
                <button
                  type="button"
                  onClick={() => applyCaseHighlightToCatalog(casePrefixes, catalog, "isolate")}
                  className="flex shrink-0 items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200 transition hover:bg-amber-500/35 hover:text-white"
                  title="Isolar exclusivamente as estruturas deste caso"
                >
                  <Focus className="h-3 w-3" />
                  Isolar
                </button>
                <button
                  type="button"
                  onClick={() => setCasePrefixes([])}
                  className="shrink-0 rounded-full bg-[var(--laahu-surface-bg)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--laahu-text-secondary)] transition hover:bg-[var(--laahu-surface-hover)] hover:text-[var(--laahu-text)]"
                >
                  Limpar
                </button>
              </div>
            )}

          {/* Aviso discreto do destaque ativo (Roteiro LAAHU, neurovascular ou grupo funcional) */}
          {activeHighlight && !examActive && (
            <div
              role="status"
              title={activeHighlight.breakdown}
              className="pointer-events-auto absolute left-1/2 top-3 z-30 flex max-w-[calc(100%-1.5rem)] -translate-x-1/2 flex-col items-center gap-1 rounded-2xl border border-fuchsia-500/40 bg-slate-900/92 px-3 py-1.5 text-xs shadow-xl backdrop-blur-md"
            >
              <div className="flex w-full items-center gap-2">
                <span className="h-2 w-2 shrink-0 rounded-full bg-fuchsia-400 shadow-[0_0_8px_rgba(232,121,249,0.85)]" />
                <span className="truncate font-semibold text-slate-100">
                  {activeHighlight.label}
                </span>
                <span className="shrink-0 text-slate-300">
                  · {activeHighlight.ids.length}{" "}
                  {activeHighlight.ids.length === 1
                    ? "estrutura"
                    : "estruturas"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const ids = activeHighlight.ids;
                    const label = activeHighlight.label;
                    const id = activeHighlight.id;
                    enableSystemsForIds(ids);
                    unhideIds(ids);
                    setActiveHighlight(null);
                    setIsolatedIds(ids);
                    setIsolatedGroup({ id, label, count: ids.length });
                    setSkeletonGuide(false);
                    requestAnimationFrame(() => {
                      viewportRef.current?.focusOnIds(ids);
                    });
                  }}
                  className="ml-auto flex shrink-0 items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200 transition hover:bg-amber-500/35 hover:text-white"
                  title="Isolar apenas estas estruturas no 3D"
                >
                  <Focus className="h-3 w-3" />
                  Isolar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActivePreset(null);
                    handleClearHighlight();
                  }}
                  className="shrink-0 rounded-full bg-fuchsia-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-fuchsia-200 transition hover:bg-fuchsia-500/35 hover:text-white"
                  title="Limpar destaque"
                >
                  Limpar
                </button>
              </div>
              {activePreset && activeHighlight.id === `preset:${activePreset.id}` && (
                <p className="max-w-lg text-center text-[11px] leading-snug text-slate-300">
                  {activePreset.didacticNote}
                </p>
              )}
            </div>
          )}

          {/* Dica rápida de 1º acesso (exibida apenas uma vez via localStorage) */}
          <FirstVisitHint hidden={examActive || modelStatus.loading} />

          {/* Overlay de carregamento do GLB Draco com brasão oficial da LAAHU e progresso real (% / MB) */}
          {modelStatus.loading && (
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-[var(--laahu-app-bg)]/75 p-4 backdrop-blur-xs">
              <div className="laahu-panel flex w-full max-w-sm flex-col items-center rounded-2xl border p-6 text-center">
                <img
                  src="/logo-laahu.png"
                  alt="Brasão LAAHU"
                  className="laahu-logo-badge mb-3 h-16 w-16"
                />
                <p className="laahu-serif text-base font-semibold text-[var(--laahu-text)]">
                  LAAHU Anatomia 3D
                </p>
                <div className="mt-3 flex w-full items-center justify-between gap-2 text-xs font-semibold">
                  <span className="text-left text-[var(--laahu-accent)]">{modelStatus.label}</span>
                  <span className="shrink-0 font-mono text-[var(--laahu-gold)]">
                    {modelStatus.progress ?? 0}%
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--laahu-surface-bg)]">
                  <div
                    className="h-full rounded-full bg-[var(--laahu-accent)] transition-all duration-150"
                    style={{ width: `${Math.max(4, modelStatus.progress ?? 0)}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px] text-[var(--laahu-text-secondary)]">
                  Descompactando malhas Draco (6 sistemas)...
                </p>
              </div>
            </div>
          )}

          {/* Painel Flutuante de Inspeção Anatômica (Canto Superior Direito no Desktop / Bottom-Sheet no Mobile) */}
          <StructureInspector
            selectedItems={selectedItems}
            activeId={activeSelectedId}
            focusMode={selectionFocusMode}
            seeThroughSelected={seeThroughSelected}
            multiSelectMode={multiSelectMode}
            hideName={examActive && exam.redacted}
            hiddenField={
              examActive &&
              exam.redacted &&
              exam.currentQuestion &&
              exam.currentQuestion.mode === "advanced"
                ? exam.currentQuestion.field
                : null
            }
            lockSelectionControls={examActive}
            onSelectTab={setActiveSelectedId}
            onRemoveItem={handleRemoveSelectedItem}
            onClearAll={handleClearSelection}
            onChangeFocusMode={setSelectionFocusMode}
            onToggleSeeThrough={() => setSeeThroughSelected((v) => !v)}
            onToggleMultiSelectMode={() => setMultiSelectMode((m) => !m)}
            onFocusCamera={() => setFocusSelectedTrigger((n) => n + 1)}
            onHideActive={handleHideActive}
            onHighlightNeurovascular={handleHighlightNeurovascular}
          />
        </main>
      </div>

      <LaahuPresetsDrawer
        open={presetsDrawerOpen}
        activePresetId={activePreset?.id ?? null}
        onClose={() => setPresetsDrawerOpen(false)}
        onSelectPreset={handleSelectPreset}
      />

      <ClinicalCaseModal
        open={caseModalOpen}
        catalog={catalog}
        onClose={() => setCaseModalOpen(false)}
        onHighlightStructures={(prefixes, mode, suggestedSex) => {
          if (suggestedSex && suggestedSex !== modelSex) {
            pendingCasePrefixesRef.current = { prefixes, mode };
            pendingPresetRef.current = null;
            setActivePreset(null);
            setModelSex(suggestedSex);
            setSelectedIds([]);
            setActiveSelectedId(null);
            setIsolatedIds(null);
            setHiddenIds([]);
            setActiveHighlight(null);
            setIsolatedGroup(null);
            setSkeletonGuide(false);
            setActiveTopic(null);
            setModelUrl(MODEL_URL_BY_SEX[suggestedSex]);
            return;
          }
          applyCaseHighlightToCatalog(prefixes, catalog, mode);
        }}
      />

      {/* Toast de confirmação (ex.: link de compartilhamento copiado) */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed left-1/2 top-16 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium shadow-2xl backdrop-blur-md ${
            toast.kind === "success"
              ? "border-emerald-400/50 bg-slate-900/95 text-emerald-100"
              : "border-rose-400/50 bg-slate-900/95 text-rose-100"
          }`}
        >
          <span
            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
              toast.kind === "success"
                ? "bg-emerald-500/25 text-emerald-300"
                : "bg-rose-500/25 text-rose-300"
            }`}
          >
            {toast.kind === "success" ? (
              <Check className="h-3 w-3" />
            ) : (
              <X className="h-3 w-3" />
            )}
          </span>
          <span className="truncate">{toast.text}</span>
        </div>
      )}
    </div>
  );
}

export default App;
