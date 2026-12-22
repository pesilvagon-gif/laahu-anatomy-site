import type {
  AnatomyNodeMeta,
  AnatomyRegion,
  AnatomySystem,
  MuscleAnatomyEntry
} from "../../types/anatomy";
import { lookupMuscleAnatomy } from "../../data/muscleAnatomy";
import {
  formatVisceraInnervationSummary,
  formatVisceraVascularizationSummary,
  lookupVisceraAnatomy
} from "../../data/visceraAnatomy";
import { getDisplayNamePtBr } from "../../lib/anatomyPtBr";
import { foldAnatomyText } from "../../data/neurovascular";
import type {
  AdvancedField,
  ExamAvailability,
  ExamConfig,
  ExamMistake,
  ExamMode,
  ExamQuestion,
  ExamQuestionCount,
  ExamRegionFilter
} from "./types";

export const EXAM_REGION_LABELS: Record<ExamRegionFilter, string> = {
  general: "Geral",
  abdomen: "Abdome",
  upperLimb: "MMSS",
  lowerLimb: "MMII",
  headNeck: "Cabeça/Pescoço"
};

export const EXAM_REGION_OPTIONS: {
  id: ExamRegionFilter;
  label: string;
  hint: string;
}[] = [
  { id: "general", label: "Geral", hint: "Todo o corpo" },
  { id: "abdomen", label: "Abdome", hint: "Vísceras, vasos e parede abdominal" },
  { id: "upperLimb", label: "MMSS", hint: "Membros superiores" },
  { id: "lowerLimb", label: "MMII", hint: "Membros inferiores" },
  { id: "headNeck", label: "Cabeça/Pescoço", hint: "Crânio, face, pescoço e encéfalo" }
];

export const EXAM_COUNT_OPTIONS: ExamQuestionCount[] = [5, 10, 20];

export const EXAM_MODE_LABELS: Record<ExamMode, string> = {
  basic: "Básico",
  advanced: "Avançado"
};

export const ADVANCED_FIELDS: AdvancedField[] = [
  "innervation",
  "vascularization",
  "origin",
  "insertion",
  "action"
];

export const ADVANCED_FIELD_META: Record<
  AdvancedField,
  { label: string; prompt: string }
> = {
  innervation: {
    label: "Inervação",
    prompt: "Qual é a inervação da estrutura destacada?"
  },
  vascularization: {
    label: "Vascularização",
    prompt: "Qual é a vascularização principal da estrutura destacada?"
  },
  origin: {
    label: "Origem",
    prompt: "Qual é a origem da estrutura destacada?"
  },
  insertion: {
    label: "Inserção",
    prompt: "Qual é a inserção da estrutura destacada?"
  },
  action: {
    label: "Função / Ação",
    prompt: "Qual é a função / ação principal da estrutura destacada?"
  }
};

export const EXAM_SYSTEM_LABELS: Record<AnatomySystem, string> = {
  Skeletal: "Esquelético",
  Muscular: "Muscular",
  Vascular: "Cardiovascular",
  Nervous: "Nervoso",
  Visceral: "Visceral",
  Lymphoid: "Linfoide",
  Other: "Outro"
};

export const ANATOMY_REGION_LABELS: Record<AnatomyRegion, string> = {
  HeadNeck: "Cabeça e Pescoço",
  Spine: "Coluna",
  Thorax: "Tórax",
  Abdomen: "Abdome",
  Pelvis: "Pelve",
  Torso: "Tronco",
  UpperLimb: "MMSS",
  LowerLimb: "MMII",
  Heart: "Coração",
  Accessory: "Acessórios",
  Other: "Outros"
};

const ABDOMINAL_TORSO_PATTERN =
  /\b(rectus abdominis|external abdominal oblique|internal abdominal oblique|transversus abdominis|pyramidalis|quadratus lumborum|diaphragm)\b/;

function isAbdominalTorsoItem(item: AnatomyNodeMeta): boolean {
  if (item.region !== "Torso") return false;
  const hay = foldAnatomyText(`${item.name} ${item.anatomical_name}`).replace(
    /[-_]+/g,
    " "
  );
  return ABDOMINAL_TORSO_PATTERN.test(hay);
}

/** Verifica se a estrutura pertence ao filtro de região/sistema da prova. */
export function matchesExamRegion(
  item: AnatomyNodeMeta,
  filter: ExamRegionFilter
): boolean {
  switch (filter) {
    case "general":
      return true;
    case "abdomen":
      return item.region === "Abdomen" || isAbdominalTorsoItem(item);
    case "upperLimb":
      return item.region === "UpperLimb";
    case "lowerLimb":
      return item.region === "LowerLimb";
    case "headNeck":
      return item.region === "HeadNeck";
  }
}

/** Nome em português exibido nas alternativas, no feedback e no resumo. */
export function getStructureDisplayLabel(item: AnatomyNodeMeta): string {
  return getDisplayNamePtBr(item.name, {
    side: item.side,
    includeSide: true,
    fallbackName: item.anatomical_name
  });
}

function shuffle<T>(input: readonly T[]): T[] {
  const copy = input.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function pickCyclic<T>(pool: readonly T[], count: number): T[] {
  if (pool.length === 0 || count <= 0) return [];
  const result: T[] = [];
  while (result.length < count) {
    const round = shuffle(pool);
    for (const item of round) {
      result.push(item);
      if (result.length >= count) break;
    }
  }
  return result;
}

function buildOptions(
  correct: string,
  distractors: string[]
): { options: string[]; correctIndex: number } {
  const options = shuffle([correct, ...distractors]);
  return { options, correctIndex: options.indexOf(correct) };
}

interface BasicCandidate {
  item: AnatomyNodeMeta;
  label: string;
}

function isBasicEligible(item: AnatomyNodeMeta): boolean {
  return !item.accessory && item.region !== "Accessory";
}

function buildBasicCandidates(
  catalog: AnatomyNodeMeta[],
  filter: ExamRegionFilter
): BasicCandidate[] {
  const seenLabels = new Set<string>();
  const list: BasicCandidate[] = [];

  for (const item of catalog) {
    if (!isBasicEligible(item)) continue;
    if (!matchesExamRegion(item, filter)) continue;
    const label = getStructureDisplayLabel(item);
    if (!label || seenLabels.has(label)) continue;
    seenLabels.add(label);
    list.push({ item, label });
  }

  return list;
}

function pickBasicDistractors(
  target: BasicCandidate,
  localPool: BasicCandidate[],
  allPool: BasicCandidate[]
): string[] | null {
  const picked: string[] = [];
  const seen = new Set<string>([target.label]);

  const addFrom = (source: BasicCandidate[]) => {
    for (const candidate of shuffle(source)) {
      if (picked.length >= 3) break;
      if (seen.has(candidate.label)) continue;
      seen.add(candidate.label);
      picked.push(candidate.label);
    }
  };

  // 1) Mesmo sistema e mesma região anatômica; 2) mesmo sistema; 3) mesmo filtro; 4) catálogo geral
  addFrom(
    localPool.filter(
      (candidate) =>
        candidate.item.system === target.item.system &&
        candidate.item.region === target.item.region
    )
  );
  if (picked.length < 3) {
    addFrom(
      localPool.filter((candidate) => candidate.item.system === target.item.system)
    );
  }
  if (picked.length < 3) addFrom(localPool);
  if (picked.length < 3) addFrom(allPool);

  return picked.length >= 3 ? picked.slice(0, 3) : null;
}

function buildBasicQuestions(
  catalog: AnatomyNodeMeta[],
  config: ExamConfig
): ExamQuestion[] {
  const localPool = buildBasicCandidates(catalog, config.region);
  if (localPool.length === 0) return [];

  const allPool =
    config.region === "general"
      ? localPool
      : buildBasicCandidates(catalog, "general");

  const targets = pickCyclic(localPool, config.count + 8);
  const questions: ExamQuestion[] = [];

  for (const target of targets) {
    if (questions.length >= config.count) break;
    const distractors = pickBasicDistractors(target, localPool, allPool);
    if (!distractors) continue;

    const { options, correctIndex } = buildOptions(target.label, distractors);
    const index = questions.length;
    questions.push({
      id: `basic-${index}-${target.item.id}`,
      mode: "basic",
      targetId: target.item.id,
      targetLabel: target.label,
      targetSystem: target.item.system,
      targetRegion: target.item.region,
      field: null,
      prompt: "Qual estrutura está destacada no modelo 3D?",
      options,
      correctIndex
    });
  }

  return questions;
}

interface AdvancedCandidateGroup {
  key: string;
  kind: "muscle" | "viscera";
  entry: MuscleAnatomyEntry;
  items: BasicCandidate[];
  fields: AdvancedField[];
}

function getAdvancedFieldValue(
  entry: MuscleAnatomyEntry,
  field: AdvancedField
): string {
  const raw = entry[field];
  return raw ? raw.trim() : "";
}

function buildAdvancedGroups(
  catalog: AnatomyNodeMeta[],
  filter: ExamRegionFilter
): AdvancedCandidateGroup[] {
  const byKey = new Map<string, AdvancedCandidateGroup>();

  for (const item of catalog) {
    if (!isBasicEligible(item)) continue;
    if (!matchesExamRegion(item, filter)) continue;

    if (item.system === "Muscular") {
      const { key, entry } = lookupMuscleAnatomy(item.name, item.anatomical_name);
      if (!entry) continue;

      const muscleFields: AdvancedField[] = ["innervation", "origin", "insertion", "action"];
      const fields = muscleFields.filter(
        (field) => getAdvancedFieldValue(entry, field).length > 0
      );
      if (fields.length === 0) continue;

      const groupKey = `m:${key}`;
      let group = byKey.get(groupKey);
      if (!group) {
        group = { key: groupKey, kind: "muscle", entry, items: [], fields };
        byKey.set(groupKey, group);
      }
      group.items.push({ item, label: getStructureDisplayLabel(item) });
      continue;
    }

    if (item.system === "Visceral" || item.system === "Lymphoid" || item.region === "Heart") {
      const vLookup = lookupVisceraAnatomy(item.name, item.anatomical_name, item.system);
      if (!vLookup.entry) continue;

      const syntheticEntry: MuscleAnatomyEntry = {
        namePt: vLookup.entry.namePt,
        latinName: vLookup.entry.latinName,
        origin: "",
        insertion: "",
        innervation: formatVisceraInnervationSummary(vLookup.entry),
        vascularization: formatVisceraVascularizationSummary(vLookup.entry),
        action: vLookup.entry.funcao
      };
      const visceraFields: AdvancedField[] = ["action", "vascularization", "innervation"];
      const fields = visceraFields.filter(
        (field) => getAdvancedFieldValue(syntheticEntry, field).length > 0
      );
      if (fields.length === 0) continue;

      const groupKey = `v:${vLookup.key}`;
      let group = byKey.get(groupKey);
      if (!group) {
        group = { key: groupKey, kind: "viscera", entry: syntheticEntry, items: [], fields };
        byKey.set(groupKey, group);
      }
      group.items.push({ item, label: getStructureDisplayLabel(item) });
    }
  }

  return Array.from(byKey.values());
}

interface AdvancedSlot {
  group: AdvancedCandidateGroup;
  field: AdvancedField;
}

function pickAdvancedSlots(
  groups: AdvancedCandidateGroup[],
  count: number
): AdvancedSlot[] {
  if (groups.length === 0 || count <= 0) return [];

  const remainingFields = new Map<string, AdvancedField[]>();
  groups.forEach((group) => {
    remainingFields.set(group.key, shuffle(group.fields));
  });

  const slots: AdvancedSlot[] = [];
  let active = shuffle(groups);

  // Primeiro ciclo: espalha as questões entre músculos diferentes antes de repetir um alvo.
  while (active.length > 0 && slots.length < count) {
    for (const group of active) {
      const fields = remainingFields.get(group.key);
      const field = fields?.shift();
      if (!field) continue;
      slots.push({ group, field });
      if (slots.length >= count) break;
    }
    active = active.filter(
      (group) => (remainingFields.get(group.key)?.length ?? 0) > 0
    );
  }

  // Fallback para catálogos pequenos: reutiliza combinações músculo × campo.
  if (slots.length < count) {
    const allSlots: AdvancedSlot[] = groups.flatMap((group) =>
      group.fields.map((field) => ({ group, field }))
    );
    while (slots.length < count) {
      const round = shuffle(allSlots);
      for (const slot of round) {
        slots.push(slot);
        if (slots.length >= count) break;
      }
    }
  }

  return slots;
}

function pickAdvancedDistractors(
  target: AdvancedCandidateGroup,
  targetValue: string,
  field: AdvancedField,
  localGroups: AdvancedCandidateGroup[],
  globalGroups: AdvancedCandidateGroup[]
): string[] | null {
  const picked: string[] = [];
  const seen = new Set<string>([targetValue]);

  const addFrom = (source: AdvancedCandidateGroup[]) => {
    for (const candidate of shuffle(source)) {
      if (picked.length >= 3) break;
      if (candidate.key === target.key) continue;
      const value = getAdvancedFieldValue(candidate.entry, field);
      if (!value || seen.has(value)) continue;
      seen.add(value);
      picked.push(value);
    }
  };

  // 1) Músculos da mesma região/filtro; 2) base global, se necessário
  addFrom(localGroups);
  if (picked.length < 3) addFrom(globalGroups);

  return picked.length >= 3 ? picked.slice(0, 3) : null;
}

function buildAdvancedQuestions(
  catalog: AnatomyNodeMeta[],
  config: ExamConfig
): ExamQuestion[] {
  const localGroups = buildAdvancedGroups(catalog, config.region);
  if (localGroups.length === 0) return [];

  const globalGroups =
    config.region === "general"
      ? localGroups
      : buildAdvancedGroups(catalog, "general");

  const slots = pickAdvancedSlots(localGroups, config.count + 8);
  const questions: ExamQuestion[] = [];

  for (const slot of slots) {
    if (questions.length >= config.count) break;
    const { group, field } = slot;
    const correctValue = getAdvancedFieldValue(group.entry, field);
    if (!correctValue) continue;

    const distractors = pickAdvancedDistractors(
      group,
      correctValue,
      field,
      localGroups,
      globalGroups
    );
    if (!distractors) continue;

    const representative = shuffle(group.items)[0];
    if (!representative) continue;

    const { options, correctIndex } = buildOptions(correctValue, distractors);
    const index = questions.length;
    questions.push({
      id: `advanced-${index}-${representative.item.id}-${field}`,
      mode: "advanced",
      targetId: representative.item.id,
      targetLabel: representative.label,
      targetSystem: representative.item.system,
      targetRegion: representative.item.region,
      field,
      prompt: ADVANCED_FIELD_META[field].prompt,
      options,
      correctIndex
    });
  }

  return questions;
}

/** Gera a prova completa (quantidade solicitada) para o catálogo carregado. */
export function generateExamQuestions(
  catalog: AnatomyNodeMeta[],
  config: ExamConfig
): ExamQuestion[] {
  if (catalog.length === 0) return [];
  return config.mode === "basic"
    ? buildBasicQuestions(catalog, config)
    : buildAdvancedQuestions(catalog, config);
}

/** Informa quantas estruturas/tópicos estão disponíveis para a configuração atual. */
export function getExamAvailability(
  catalog: AnatomyNodeMeta[],
  config: ExamConfig
): ExamAvailability {
  if (config.mode === "basic") {
    const count = buildBasicCandidates(catalog, config.region).length;
    return {
      targetCount: count,
      slotCount: count,
      canStart: count > 0,
      poolLabel:
        count === 1 ? "1 estrutura elegível" : `${count} estruturas elegíveis`
    };
  }

  const groups = buildAdvancedGroups(catalog, config.region);
  const slotCount = groups.reduce((sum, group) => sum + group.fields.length, 0);
  const muscleLabel =
    groups.length === 1 ? "1 músculo com ficha" : `${groups.length} músculos com ficha`;
  return {
    targetCount: groups.length,
    slotCount,
    canStart: groups.length > 0 && slotCount > 0,
    poolLabel: `${muscleLabel} · ${slotCount} tópicos`
  };
}

/** Consolida apenas as estruturas erradas (únicas) para a revisão no resumo. */
export function buildExamMistakes(
  questions: ExamQuestion[],
  answers: Record<string, number>
): ExamMistake[] {
  const byTarget = new Map<string, ExamMistake>();

  for (const question of questions) {
    const answer = answers[question.id];
    if (answer === undefined || answer === question.correctIndex) continue;

    const existing = byTarget.get(question.targetId);
    if (existing) {
      existing.count += 1;
      if (question.field && !existing.fields.includes(question.field)) {
        existing.fields.push(question.field);
      }
      continue;
    }

    byTarget.set(question.targetId, {
      targetId: question.targetId,
      targetLabel: question.targetLabel,
      system: question.targetSystem,
      region: question.targetRegion,
      fields: question.field ? [question.field] : [],
      count: 1
    });
  }

  return Array.from(byTarget.values());
}
