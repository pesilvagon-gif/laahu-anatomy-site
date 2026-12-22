import type { AnatomySex, AnatomySystem, SelectionFocusMode } from "../types/anatomy";

export type Vec3Tuple = [number, number, number];

export interface CameraSnapshot {
  position: Vec3Tuple;
  target: Vec3Tuple;
}

export interface ShareStateInput {
  sex?: AnatomySex;
  camera: CameraSnapshot | null;
  visibleSystems: Record<AnatomySystem, boolean>;
  hiddenIds: string[];
  aponeurosisTranslucent: boolean;
  selectedIds: string[];
  activeSelectedId: string | null;
  selectionFocusMode: SelectionFocusMode;
  seeThroughSelected: boolean;
  xrayMuscles: boolean;
  mirrorDissection: boolean;
  showAccessories: boolean;
}

export interface ParsedShareState {
  sex: AnatomySex | null;
  camera: CameraSnapshot | null;
  visibleSystems: Record<AnatomySystem, boolean> | null;
  hiddenIds: string[] | null;
  aponeurosisTranslucent: boolean | null;
  selectedIds: string[] | null;
  activeSelectedId: string | null;
  selectionFocusMode: SelectionFocusMode | null;
  seeThroughSelected: boolean | null;
  xrayMuscles: boolean | null;
  mirrorDissection: boolean | null;
  showAccessories: boolean | null;
}

export const SYSTEM_BIT_ORDER: AnatomySystem[] = [
  "Skeletal",
  "Muscular",
  "Visceral",
  "Vascular",
  "Nervous",
  "Lymphoid",
  "Other"
];

const FOCUS_MODE_TO_KEY: Record<SelectionFocusMode, string> = {
  highlight: "h",
  translucent: "t",
  isolate: "i"
};

const FOCUS_KEY_TO_MODE: Record<string, SelectionFocusMode> = {
  h: "highlight",
  t: "translucent",
  i: "isolate"
};

const LIST_SEPARATOR = "~";

function roundCoord(value: number): number {
  const rounded = Math.round(value * 1000) / 1000;
  return Number.isFinite(rounded) ? rounded : 0;
}

function encodeIds(ids: string[]): string {
  return ids.map((id) => encodeURIComponent(id)).join(LIST_SEPARATOR);
}

function decodeIds(raw: string | null): string[] | null {
  if (raw === null) return null;
  if (!raw) return [];
  return raw
    .split(LIST_SEPARATOR)
    .map((part) => {
      try {
        return decodeURIComponent(part);
      } catch {
        return part;
      }
    })
    .filter(Boolean);
}

function encodeVec3(vector: Vec3Tuple): string {
  return `${roundCoord(vector[0])},${roundCoord(vector[1])},${roundCoord(vector[2])}`;
}

function decodeVec3(raw: string | undefined): Vec3Tuple | null {
  if (!raw) return null;
  const parts = raw.split(",");
  if (parts.length !== 3) return null;
  const nums = parts.map((part) => Number(part));
  if (nums.some((n) => !Number.isFinite(n))) return null;
  return [nums[0], nums[1], nums[2]];
}

export function encodeSystemsMask(systems: Record<AnatomySystem, boolean>): number {
  let mask = 0;
  SYSTEM_BIT_ORDER.forEach((system, index) => {
    if (systems[system]) mask |= 1 << index;
  });
  return mask;
}

export function decodeSystemsMask(mask: number): Record<AnatomySystem, boolean> {
  const result = {} as Record<AnatomySystem, boolean>;
  SYSTEM_BIT_ORDER.forEach((system, index) => {
    result[system] = Boolean(mask & (1 << index));
  });
  return result;
}

function parseBoolFlag(raw: string | undefined): boolean | null {
  if (raw === "1") return true;
  if (raw === "0") return false;
  return null;
}

/**
 * Serializa o estado da visualização em um hash curto, por exemplo:
 * `#cam=0.85,1.3,2.25&tgt=0,0.92,0&s=99&h=mesh-a~mesh-b&a=1&sel=mesh-c&act=mesh-c`
 */
export function serializeShareHash(input: ShareStateInput): string {
  const parts: string[] = [];

  if (input.sex === "female") {
    parts.push("sex=f");
  }

  if (input.camera) {
    parts.push(`cam=${encodeVec3(input.camera.position)}`);
    parts.push(`tgt=${encodeVec3(input.camera.target)}`);
  }

  parts.push(`s=${encodeSystemsMask(input.visibleSystems)}`);

  if (input.hiddenIds.length > 0) {
    parts.push(`h=${encodeIds(input.hiddenIds)}`);
  }
  if (input.aponeurosisTranslucent) {
    parts.push("a=1");
  }
  if (input.selectedIds.length > 0) {
    parts.push(`sel=${encodeIds(input.selectedIds)}`);
  }
  if (input.activeSelectedId) {
    parts.push(`act=${encodeURIComponent(input.activeSelectedId)}`);
  }
  if (input.selectionFocusMode !== "translucent") {
    parts.push(`f=${FOCUS_MODE_TO_KEY[input.selectionFocusMode]}`);
  }
  if (input.seeThroughSelected) {
    parts.push("st=1");
  }
  if (input.xrayMuscles) {
    parts.push("x=1");
  }
  if (input.mirrorDissection) {
    parts.push("m=1");
  }
  if (input.showAccessories) {
    parts.push("acc=1");
  }

  return `#${parts.join("&")}`;
}

/** Lê o hash compartilhado; retorna null quando não há parâmetros reconhecíveis. */
export function parseShareHash(rawHash: string): ParsedShareState | null {
  const hash = rawHash.startsWith("#") ? rawHash.slice(1) : rawHash;
  if (!hash) return null;

  const params = new Map<string, string>();
  hash.split("&").forEach((pair) => {
    if (!pair) return;
    const eq = pair.indexOf("=");
    if (eq === -1) {
      params.set(pair, "");
    } else {
      params.set(pair.slice(0, eq), pair.slice(eq + 1));
    }
  });

  const position = decodeVec3(params.get("cam"));
  const target = decodeVec3(params.get("tgt"));
  const camera: CameraSnapshot | null =
    position && target ? { position, target } : null;

  const systemsRaw = params.get("s");
  let visibleSystems: Record<AnatomySystem, boolean> | null = null;
  if (systemsRaw !== undefined) {
    const mask = Number(systemsRaw);
    if (Number.isInteger(mask) && mask >= 0 && mask < 1 << SYSTEM_BIT_ORDER.length) {
      visibleSystems = decodeSystemsMask(mask);
    }
  }

  const selectedIds = decodeIds(params.get("sel") ?? null);
  const rawActive = params.get("act");
  let activeSelectedId: string | null = null;
  if (rawActive) {
    try {
      activeSelectedId = decodeURIComponent(rawActive);
    } catch {
      activeSelectedId = rawActive;
    }
  }
  if (
    activeSelectedId &&
    selectedIds &&
    selectedIds.length > 0 &&
    !selectedIds.includes(activeSelectedId)
  ) {
    activeSelectedId = selectedIds[selectedIds.length - 1] ?? null;
  }
  if (selectedIds && selectedIds.length === 0) {
    activeSelectedId = null;
  }

  const focusKey = params.get("f");
  const selectionFocusMode = focusKey ? FOCUS_KEY_TO_MODE[focusKey] ?? null : null;

  const rawSex = params.get("sex")?.toLowerCase();
  const sex: AnatomySex | null =
    rawSex === "f" || rawSex === "female"
      ? "female"
      : rawSex === "m" || rawSex === "male"
      ? "male"
      : null;

  const parsed: ParsedShareState = {
    sex,
    camera,
    visibleSystems,
    hiddenIds: decodeIds(params.get("h") ?? null),
    aponeurosisTranslucent: parseBoolFlag(params.get("a")),
    selectedIds,
    activeSelectedId,
    selectionFocusMode,
    seeThroughSelected: parseBoolFlag(params.get("st")),
    xrayMuscles: parseBoolFlag(params.get("x")),
    mirrorDissection: parseBoolFlag(params.get("m")),
    showAccessories: parseBoolFlag(params.get("acc"))
  };

  const hasRecognizedParam =
    sex !== null ||
    camera !== null ||
    visibleSystems !== null ||
    parsed.hiddenIds !== null ||
    parsed.selectedIds !== null ||
    parsed.aponeurosisTranslucent !== null ||
    parsed.selectionFocusMode !== null ||
    parsed.seeThroughSelected !== null ||
    parsed.xrayMuscles !== null ||
    parsed.mirrorDissection !== null ||
    parsed.showAccessories !== null;

  return hasRecognizedParam ? parsed : null;
}
