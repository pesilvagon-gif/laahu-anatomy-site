import type {
  AnatomyNodeMeta,
  AnatomySex,
  AnatomySystem,
  SelectionFocusMode
} from "../types/anatomy";

export interface LaahuPreset {
  id: string;
  title: string;
  subtitle: string;
  category: "Locomotor" | "Esplancnologia" | "Neurovascular" | "Pelve";
  sex: AnatomySex;
  visibleSystems: Record<AnatomySystem, boolean>;
  showAccessories: boolean;
  xrayMuscles: boolean;
  aponeurosisTranslucent: boolean;
  selectionFocusMode: SelectionFocusMode;
  /** Padrões de ID/nome de malha para destacar e enquadrar automaticamente. */
  highlightPatterns: string[];
  /** Padrões opcionais de malhas a ocultar para revelar planos profundos. */
  hidePatterns?: string[];
  /** Nota didática curta (1–2 linhas) exibida no banner da cena. */
  didacticNote: string;
}

const BASE_SYSTEMS: Record<AnatomySystem, boolean> = {
  Skeletal: true,
  Muscular: false,
  Visceral: false,
  Vascular: false,
  Nervous: false,
  Lymphoid: false,
  Other: false
};

export const LAAHU_PRESETS: LaahuPreset[] = [
  {
    id: "abdominal-wall-layers",
    title: "Parede Abdominal em Camadas",
    subtitle: "Reto do abdome, oblíquos, transverso e aponeurose translúcida",
    category: "Locomotor",
    sex: "male",
    visibleSystems: { ...BASE_SYSTEMS, Muscular: true },
    showAccessories: false,
    xrayMuscles: false,
    aponeurosisTranslucent: true,
    selectionFocusMode: "translucent",
    highlightPatterns: [
      "rectus-abdominis",
      "external-oblique",
      "internal-oblique",
      "transversus-abdominis",
      "pyramidalis",
      "linea-alba",
      "inguinal-ligament"
    ],
    didacticNote:
      "Bainha do reto e linha alba em translucidez para visualizar a sobreposição de oblíquo externo, oblíquo interno, transverso e reto do abdome."
  },
  {
    id: "rotator-cuff",
    title: "Manguito Rotador",
    subtitle: "Supraespinal, infraespinal, redondo menor e subescapular",
    category: "Locomotor",
    sex: "male",
    visibleSystems: { ...BASE_SYSTEMS, Muscular: true },
    showAccessories: false,
    xrayMuscles: false,
    aponeurosisTranslucent: false,
    selectionFocusMode: "translucent",
    highlightPatterns: [
      "supraspinatus",
      "infraspinatus",
      "teres-minor",
      "subscapularis"
    ],
    hidePatterns: ["deltoid", "trapezius"],
    didacticNote:
      "Deltoide e trapézio ocultos para expor os 4 estabilizadores dinâmicos da articulação glenoumeral (SITS)."
  },
  {
    id: "brachial-plexus-mmss",
    title: "Plexo Braquial e MMSS",
    subtitle: "Plexo braquial, nervos terminais e principais músculos do braço",
    category: "Neurovascular",
    sex: "male",
    visibleSystems: { ...BASE_SYSTEMS, Muscular: true, Nervous: true },
    showAccessories: false,
    xrayMuscles: true,
    aponeurosisTranslucent: false,
    selectionFocusMode: "translucent",
    highlightPatterns: [
      "brachial-plexus",
      "musculocutaneous-nerve",
      "axillary-nerve",
      "median-nerve",
      "ulnar-nerve",
      "radial-nerve",
      "biceps-brachii",
      "brachialis",
      "coracobrachialis",
      "deltoid",
      "triceps-brachii"
    ],
    didacticNote:
      "Raio-X muscular ativo para acompanhar a emergência do plexo braquial (C5–T1) e seus ramos terminais ao longo do membro superior."
  },
  {
    id: "gi-tract-vascularization",
    title: "Irrigação do Trato GI",
    subtitle: "Tronco celíaco, AMS, AMI + estômago, duodeno, jejuno, íleo e cólons",
    category: "Esplancnologia",
    sex: "male",
    visibleSystems: { ...BASE_SYSTEMS, Visceral: true, Vascular: true },
    showAccessories: false,
    xrayMuscles: false,
    aponeurosisTranslucent: false,
    selectionFocusMode: "translucent",
    highlightPatterns: [
      "coeliac-trunk",
      "left-gastric-artery",
      "splenic-artery",
      "common-hepatic-artery",
      "proper-hepatic-artery",
      "gastroduodenal-artery",
      "superior-mesenteric-artery",
      "superior-mesenteric-vein",
      "ileocolic-artery",
      "ileal-branch-of-ileocolic-artery",
      "right-colic-artery",
      "middle-colic-artery",
      "inferior-mesenteric-artery",
      "left-colic-artery",
      "sigmoid-arteries",
      "stomach",
      "duodenum",
      "jejunum",
      "ileum",
      "ascending-colon",
      "transverse-colon",
      "descending-colon",
      "sigmoid-colon"
    ],
    didacticNote:
      "Territórios embriológicos do tubo digestório: intestino anterior (tronco celíaco), médio (AMS) e posterior (AMI)."
  },
  {
    id: "heart-coronaries",
    title: "Coração e Coronárias",
    subtitle: "Câmaras, valvas, grandes vasos e artérias coronárias",
    category: "Neurovascular",
    sex: "male",
    visibleSystems: { ...BASE_SYSTEMS, Vascular: true },
    showAccessories: false,
    xrayMuscles: false,
    aponeurosisTranslucent: false,
    selectionFocusMode: "translucent",
    highlightPatterns: [
      "right-atrium",
      "left-atrium",
      "right-ventricle",
      "left-ventricle",
      "ascending-aorta",
      "arch-of-aorta",
      "pulmonary-trunk",
      "superior-vena-cava",
      "right-coronary-artery",
      "left-coronary-artery",
      "anterior-interventricular-artery",
      "circumflex-artery-of-heart",
      "coronary-sinus",
      "great-cardiac-vein"
    ],
    didacticNote:
      "Circulação coronariana (ACD, IVA/DA e ACx) e emergência dos grandes vasos da base em relação às câmaras cardíacas."
  },
  {
    id: "femoral-triangle",
    title: "Triângulo Femoral e Coxa Anterior",
    subtitle: "Sartório, adutor longo, ligamento inguinal, reto femoral e feixe VAN",
    category: "Neurovascular",
    sex: "male",
    visibleSystems: {
      ...BASE_SYSTEMS,
      Muscular: true,
      Vascular: true,
      Nervous: true
    },
    showAccessories: false,
    xrayMuscles: false,
    aponeurosisTranslucent: false,
    selectionFocusMode: "translucent",
    highlightPatterns: [
      "sartorius",
      "adductor-longus",
      "inguinal-ligament",
      "rectus-femoris",
      "pectineus",
      "iliopsoas",
      "femoral-artery",
      "deep-femoral-artery",
      "femoral-vein",
      "femoral-nerve"
    ],
    didacticNote:
      "Limites do trígono femoral (ligamento inguinal, sartório e adutor longo) e ordem medial→lateral do feixe neurovascular: Veia, Artéria e Nervo (VAN)."
  },
  {
    id: "female-pelvis",
    title: "Pelve Feminina",
    subtitle: "Útero, ovários, tubas, vagina e vasos uterinos e ováricos",
    category: "Pelve",
    sex: "female",
    visibleSystems: { ...BASE_SYSTEMS, Visceral: true, Vascular: true },
    showAccessories: false,
    xrayMuscles: false,
    aponeurosisTranslucent: false,
    selectionFocusMode: "translucent",
    highlightPatterns: [
      "uterus",
      "cervix-of-uterus",
      "ovary",
      "uterine-tube",
      "vagina",
      "ligament-of-ovary",
      "round-ligament-of-uterus",
      "uterine-artery",
      "uterine-vein",
      "left-ovarian-artery",
      "right-ovarian-artery",
      "left-ovarian-vein",
      "right-ovarian-vein",
      "urinary-bladder"
    ],
    didacticNote:
      "Modelo feminino carregado sob demanda: relações entre útero antevertido, anexos, vagina, bexiga e dupla irrigação (artérias uterinas e ováricas)."
  },
  {
    id: "retroperitoneum",
    title: "Retroperitônio",
    subtitle: "Rins, suprarrenais, ureteres, aorta abdominal e VCI",
    category: "Esplancnologia",
    sex: "male",
    visibleSystems: { ...BASE_SYSTEMS, Visceral: true, Vascular: true },
    showAccessories: false,
    xrayMuscles: false,
    aponeurosisTranslucent: false,
    selectionFocusMode: "translucent",
    highlightPatterns: [
      "kidney",
      "renal-pelvis",
      "suprarenal-gland",
      "ureter",
      "abdominal-aorta",
      "inferior-vena-cava-abdominal-part",
      "left-renal-artery",
      "right-renal-artery",
      "left-renal-vein",
      "right-renal-vein"
    ],
    didacticNote:
      "Estruturas retroperitoneais primárias: observe a veia renal esquerda mais longa cruzando anteriormente a aorta abdominal até a VCI."
  }
];

function matchesPatternList(item: AnatomyNodeMeta, patterns: string[]): boolean {
  const name = item.name.toLowerCase();
  return patterns.some((pat) => {
    const p = pat.toLowerCase();
    return name === p || name.startsWith(`${p}-`) || name.includes(p);
  });
}

export function resolvePresetIds(
  preset: LaahuPreset,
  catalog: AnatomyNodeMeta[]
): { highlightIds: string[]; hideIds: string[] } {
  const highlightIds: string[] = [];
  const hideIds: string[] = [];

  for (const item of catalog) {
    if (preset.hidePatterns && matchesPatternList(item, preset.hidePatterns)) {
      hideIds.push(item.id);
      continue;
    }
    if (matchesPatternList(item, preset.highlightPatterns)) {
      highlightIds.push(item.id);
    }
  }

  return { highlightIds, hideIds };
}
