import type { AnatomyNodeMeta, AnatomyRegion } from "../types/anatomy";
import { normalizeZAnatomyId } from "./muscleAnatomy";
import { foldAnatomyText } from "./neurovascular";

export interface FunctionalGroup {
  id: string;
  label: string;
  subtitle: string;
  /** Termos de busca (sem acento, minúsculos) que exibem o card do grupo. */
  aliases: string[];
  /** Nomes normalizados (sem lado, sem sufixo -muscle) que compõem o grupo no catálogo. */
  patterns: string[];
  regions?: AnatomyRegion[];
}

export const FUNCTIONAL_GROUPS: FunctionalGroup[] = [
  {
    id: "rotator-cuff",
    label: "Manguito Rotador",
    subtitle: "Supraespinal, infraespinal, redondo menor e subescapular",
    aliases: ["manguito rotador", "manguito", "rotador", "rotadores", "musculos do manguito"],
    patterns: ["supraspinatus", "infraspinatus", "teres-minor", "subscapularis"],
    regions: ["UpperLimb"]
  },
  {
    id: "pes-anserinus",
    label: "Pata de Ganso (Pes Anserinus)",
    subtitle: "Sartório, grácil e semitendíneo — tendões na face medial do joelho",
    aliases: ["pata de ganso", "pes anserinus", "pes anserino", "anserinus", "anserino"],
    patterns: ["sartorius", "gracilis", "semitendinosus"],
    regions: ["LowerLimb"]
  },
  {
    id: "quadriceps-femoris",
    label: "Quadríceps Femoral",
    subtitle: "Reto femoral, vasto lateral, vasto medial e vasto intermédio",
    aliases: [
      "quadriceps femoral",
      "quadriceps",
      "quadriceps femorais",
      "quadriceps da coxa"
    ],
    patterns: ["rectus-femoris", "vastus-lateralis", "vastus-medialis", "vastus-intermedius"],
    regions: ["LowerLimb"]
  },
  {
    id: "hamstrings",
    label: "Músculos Isquiotibiais",
    subtitle: "Bíceps femoral (cabeças longa e curta), semitendíneo e semimembranáceo",
    aliases: [
      "isquiotibiais",
      "isquiotibial",
      "musculos isquiotibiais",
      "hamstrings",
      "biceps femoral",
      "semitendineo",
      "semimembranaceo",
      "jarrete"
    ],
    patterns: [
      "long-head-of-biceps-femoris",
      "short-head-of-biceps-femoris",
      "semitendinosus",
      "semimembranosus"
    ],
    regions: ["LowerLimb"]
  },
  {
    id: "triceps-surae",
    label: "Tríceps Sural",
    subtitle: "Gastrocnêmio (cabeças medial e lateral) e sóleo",
    aliases: [
      "triceps sural",
      "triceps da perna",
      "gastrocnemio",
      "soleo",
      "panturrilha",
      "musculos da panturrilha"
    ],
    patterns: ["medial-head-of-gastrocnemius", "lateral-head-of-gastrocnemius", "soleus"],
    regions: ["LowerLimb"]
  },
  {
    id: "anterolateral-abdominal-wall",
    label: "Parede Anterolateral do Abdome",
    subtitle: "Reto do abdome, oblíquos externo e interno, transverso e piramidal",
    aliases: [
      "parede anterolateral do abdome",
      "parede anterolateral",
      "parede abdominal",
      "musculos abdominais",
      "obliquo externo",
      "obliquo interno",
      "transverso do abdome",
      "reto do abdome",
      "reto abdominal"
    ],
    patterns: [
      "rectus-abdominis",
      "external-abdominal-oblique",
      "internal-abdominal-oblique",
      "transversus-abdominis",
      "pyramidalis"
    ],
    regions: ["Torso", "Abdomen"]
  },
  {
    id: "arm-anterior-compartment",
    label: "Compartimento Anterior do Braço",
    subtitle: "Flexores: bíceps braquial, braquial e coracobraquial",
    aliases: [
      "compartimento anterior do braco",
      "compartimentos do braco",
      "compartimento do braco",
      "loja anterior do braco",
      "flexores do braco"
    ],
    patterns: [
      "long-head-of-biceps-brachii",
      "short-head-of-biceps-brachii",
      "brachialis",
      "coracobrachialis"
    ],
    regions: ["UpperLimb"]
  },
  {
    id: "arm-posterior-compartment",
    label: "Compartimento Posterior do Braço",
    subtitle: "Extensores: tríceps braquial (três cabeças) e ancôneo",
    aliases: [
      "compartimento posterior do braco",
      "compartimentos do braco",
      "compartimento do braco",
      "loja posterior do braco",
      "extensores do braco"
    ],
    patterns: [
      "long-head-of-triceps-brachii",
      "lateral-head-of-triceps-brachii",
      "medial-head-of-triceps-brachii",
      "anconeus"
    ],
    regions: ["UpperLimb"]
  },
  {
    id: "forearm-anterior-compartment",
    label: "Compartimento Anterior do Antebraço",
    subtitle: "Flexopronadores: pronadores, flexores do carpo/dedos/polegar e palmar longo",
    aliases: [
      "compartimento anterior do antebraco",
      "compartimentos do antebraco",
      "compartimento do antebraco",
      "loja anterior do antebraco",
      "flexores do antebraco",
      "flexopronadores"
    ],
    patterns: [
      "superficial-head-of-pronator-teres",
      "deep-head-of-pronator-teres",
      "pronator-quadratus",
      "flexor-carpi-radialis",
      "palmaris-longus",
      "humeral-head-of-flexor-carpi-ulnaris",
      "ulnar-head-of-flexor-carpi-ulnaris",
      "humero-ulnar-head-of-flexor-digitorum-superficialis",
      "radial-head-of-flexor-digitorum-superficialis",
      "flexor-digitorum-profundus",
      "flexor-pollicis-longus"
    ],
    regions: ["UpperLimb"]
  },
  {
    id: "forearm-posterior-compartment",
    label: "Compartimento Posterior do Antebraço",
    subtitle: "Extensores e supinador: braquiorradial, extensores do carpo/dedos/polegar",
    aliases: [
      "compartimento posterior do antebraco",
      "compartimentos do antebraco",
      "compartimento do antebraco",
      "loja posterior do antebraco",
      "extensores do antebraco"
    ],
    patterns: [
      "brachioradialis",
      "extensor-carpi-radialis-longus",
      "extensor-carpi-radialis-brevis",
      "humeral-head-of-extensor-carpi-ulnaris",
      "ulnar-head-of-extensor-carpi-ulnaris",
      "extensor-digitorum",
      "extensor-digiti-minimi",
      "supinator",
      "abductor-pollicis-longus",
      "extensor-pollicis-longus",
      "extensor-pollicis-brevis",
      "extensor-indicis"
    ],
    regions: ["UpperLimb"]
  },
  {
    id: "mastication",
    label: "Músculos da Mastigação",
    subtitle: "Masseter, temporal e pterigóideos medial e lateral",
    aliases: ["mastigacao", "musculos da mastigacao", "mastigatorios", "masseter", "pterigoideos"],
    patterns: ["masseter", "temporalis", "medial-pterygoid", "lateral-pterygoid"],
    regions: ["HeadNeck"]
  },
  {
    id: "facial-expression",
    label: "Músculos da Mímica Facial",
    subtitle: "Expressão facial: occipitofrontal, orbiculares, zigomáticos, risório, bucinador e platisma",
    aliases: [
      "mimica facial",
      "musculos da mimica facial",
      "mimica",
      "expressao facial",
      "musculos faciais",
      "musculos da face"
    ],
    patterns: [
      "frontalis",
      "occipitalis",
      "temporoparietalis",
      "orbicularis-oculi",
      "orbicularis-oris",
      "corrugator-supercilii",
      "procerus",
      "nasalis",
      "depressor-septi-nasi",
      "levator-nasolabialis",
      "levator-labii-superioris",
      "levator-anguli-oris",
      "depressor-anguli-oris",
      "depressor-labii-inferioris",
      "mentalis",
      "risorius",
      "zygomaticus-major",
      "zygomaticus-minor",
      "bucinator",
      "buccinator",
      "platysma"
    ],
    regions: ["HeadNeck"]
  }
];

const GROUP_ALIASES: { group: FunctionalGroup; aliases: string[] }[] = FUNCTIONAL_GROUPS.map(
  (group) => ({
    group,
    aliases: Array.from(new Set([group.label, ...group.aliases].map(foldAnatomyText)))
  })
);

function aliasContainsQuery(alias: string, query: string): boolean {
  let idx = alias.indexOf(query);
  while (idx !== -1) {
    const beforeOk = idx === 0 || alias[idx - 1] === " ";
    const afterIdx = idx + query.length;
    const afterOk = afterIdx === alias.length || alias[afterIdx] === " ";
    if (beforeOk && afterOk) return true;
    idx = alias.indexOf(query, idx + 1);
  }
  return false;
}

/** Retorna os grupos funcionais cujos termos batem com a busca digitada na barra esquerda. */
export function matchFunctionalGroups(rawQuery: string): FunctionalGroup[] {
  const query = foldAnatomyText(rawQuery.trim());
  if (!query) return [];

  return GROUP_ALIASES.filter(({ aliases }) =>
    aliases.some((alias) => {
      if (query.includes(alias)) return true;
      return query.length >= 4 && aliasContainsQuery(alias, query);
    })
  ).map(({ group }) => group);
}

export function getFunctionalGroupById(id: string | null | undefined): FunctionalGroup | null {
  if (!id) return null;
  return FUNCTIONAL_GROUPS.find((group) => group.id === id) ?? null;
}

function normalizedNameMatches(normalized: string, pattern: string): boolean {
  if (!pattern) return false;
  let idx = normalized.indexOf(pattern);
  while (idx !== -1) {
    const beforeOk = idx === 0 || normalized[idx - 1] === "-";
    const afterIdx = idx + pattern.length;
    const afterOk = afterIdx === normalized.length || normalized[afterIdx] === "-";
    if (beforeOk && afterOk) return true;
    idx = normalized.indexOf(pattern, idx + 1);
  }
  return false;
}

/** Resolve o grupo funcional em IDs de músculos presentes no catálogo carregado do .glb. */
export function resolveFunctionalGroupIds(
  group: FunctionalGroup,
  catalog: AnatomyNodeMeta[]
): string[] {
  const patterns = group.patterns.map(normalizeZAnatomyId).filter(Boolean);

  return catalog
    .filter((item) => {
      if (item.system !== "Muscular" || item.accessory) return false;
      if (group.regions && !group.regions.includes(item.region)) return false;
      const normalized = normalizeZAnatomyId(item.name);
      return patterns.some((pattern) => normalizedNameMatches(normalized, pattern));
    })
    .map((item) => item.id);
}

/** Agrupa os IDs resolvidos por sistema anatômico para ativar as camadas necessárias. */
export function getSystemsForIds(
  ids: string[],
  catalog: AnatomyNodeMeta[]
): Set<AnatomyNodeMeta["system"]> {
  const byId = new Map(catalog.map((item) => [item.id, item]));
  const systems = new Set<AnatomyNodeMeta["system"]>();
  ids.forEach((id) => {
    const item = byId.get(id);
    if (item) systems.add(item.system);
  });
  return systems;
}
