import type { AnatomyNodeMeta } from "../types/anatomy";
import { MUSCLE_ANATOMY_DB, normalizeZAnatomyId } from "./muscleAnatomy";
import {
  VISCERA_ANATOMY_DB,
  formatVisceraInnervationSummary,
  formatVisceraVascularizationSummary,
  lookupVisceraAnatomy
} from "./visceraAnatomy";

export type NeurovascularSystem = "Nervous" | "Vascular";

export interface NeurovascularTarget {
  id: string;
  label: string;
  system: NeurovascularSystem;
  /** Termos exibidos na ficha anatômica que se tornam clicáveis. */
  textPatterns: string[];
  /** Termos procurados em `innervation` / `vascularization` da base MUSCLE_ANATOMY_DB. */
  musclePatterns: string[];
  /** Nomes normalizados (sem lado) das estruturas equivalentes no .glb. */
  glbNames: string[];
}

export interface NeurovascularTextSegment {
  text: string;
  targetId?: string;
  label?: string;
}

export interface NeurovascularHighlightResolution {
  target: NeurovascularTarget;
  ids: string[];
  muscleIds: string[];
  structureIds: string[];
}

export function foldAnatomyText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function foldWithIndexMap(text: string): { folded: string; map: number[] } {
  let folded = "";
  const map: number[] = [];

  for (let i = 0; i < text.length; i++) {
    const piece = foldAnatomyText(text[i]);
    for (let j = 0; j < piece.length; j++) {
      folded += piece[j];
      map.push(i);
    }
  }
  map.push(text.length);

  return { folded, map };
}

function isWordChar(char: string | undefined): boolean {
  return Boolean(char && /[a-z0-9]/.test(char));
}

function containsFoldedPhrase(haystack: string, needle: string): boolean {
  if (!needle) return false;
  let idx = haystack.indexOf(needle);
  while (idx !== -1) {
    const before = idx > 0 ? haystack[idx - 1] : undefined;
    const after = idx + needle.length < haystack.length ? haystack[idx + needle.length] : undefined;
    if (!isWordChar(before) && !isWordChar(after)) return true;
    idx = haystack.indexOf(needle, idx + 1);
  }
  return false;
}

/**
 * Dicionário de estruturas neurovasculares com nomes clicáveis na ficha anatômica.
 * `musclePatterns` liga cada estrutura aos músculos cuja inervação/vascularização
 * menciona o nervo/artéria na base local `MUSCLE_ANATOMY_DB`.
 */
export const NEUROVASCULAR_TARGETS: NeurovascularTarget[] = [
  // ============================ NERVOS ============================
  {
    id: "radial-nerve",
    label: "Nervo Radial",
    system: "Nervous",
    textPatterns: ["nervo radial", "radial"],
    musclePatterns: ["nervo radial", "do radial", "interosseo posterior"],
    glbNames: ["radial-nerve"]
  },
  {
    id: "median-nerve",
    label: "Nervo Mediano",
    system: "Nervous",
    textPatterns: ["nervo mediano", "mediano"],
    musclePatterns: ["nervo mediano", "mediano"],
    glbNames: ["median-nerve"]
  },
  {
    id: "ulnar-nerve",
    label: "Nervo Ulnar",
    system: "Nervous",
    textPatterns: ["nervo ulnar", "ulnar"],
    musclePatterns: ["nervo ulnar", "ulnar"],
    glbNames: ["ulnar-nerve"]
  },
  {
    id: "musculocutaneous-nerve",
    label: "Nervo Musculocutâneo",
    system: "Nervous",
    textPatterns: ["nervo musculocutâneo"],
    musclePatterns: ["nervo musculocutaneo"],
    glbNames: ["musculocutaneous-nerve"]
  },
  {
    id: "axillary-nerve",
    label: "Nervo Axilar",
    system: "Nervous",
    textPatterns: ["nervo axilar"],
    musclePatterns: ["nervo axilar"],
    glbNames: ["axillary-nerve"]
  },
  {
    id: "suprascapular-nerve",
    label: "Nervo Supraescapular",
    system: "Nervous",
    textPatterns: ["nervo supraescapular"],
    musclePatterns: ["nervo supraescapular"],
    glbNames: ["suprascapular-nerve"]
  },
  {
    id: "subscapular-nerve",
    label: "Nervos Subescapulares",
    system: "Nervous",
    textPatterns: ["nervos subescapulares", "nervo subescapular"],
    musclePatterns: ["subescapular"],
    glbNames: ["inferior-subscapular-nerve", "superior-subscapular-nerve"]
  },
  {
    id: "pectoral-nerve",
    label: "Nervos Peitorais",
    system: "Nervous",
    textPatterns: ["nervos peitorais", "nervo peitoral"],
    musclePatterns: ["peitoral"],
    glbNames: ["lateral-pectoral-nerve", "medial-pectoral-nerve"]
  },
  {
    id: "thoracodorsal-nerve",
    label: "Nervo Toracodorsal",
    system: "Nervous",
    textPatterns: ["nervo toracodorsal"],
    musclePatterns: ["nervo toracodorsal"],
    glbNames: ["thoracodorsal-nerve"]
  },
  {
    id: "long-thoracic-nerve",
    label: "Nervo Torácico Longo",
    system: "Nervous",
    textPatterns: ["nervo torácico longo"],
    musclePatterns: ["nervo toracico longo"],
    glbNames: ["long-thoracic-nerve"]
  },
  {
    id: "dorsal-scapular-nerve",
    label: "Nervo Dorsal da Escápula",
    system: "Nervous",
    textPatterns: ["nervo dorsal da escápula"],
    musclePatterns: ["nervo dorsal da escapula"],
    glbNames: ["dorsal-scapular-nerve"]
  },
  {
    id: "subcostal-nerve",
    label: "Nervo Subcostal",
    system: "Nervous",
    textPatterns: ["nervo subcostal"],
    musclePatterns: ["nervo subcostal"],
    glbNames: ["subcostal-nerve"]
  },
  {
    id: "intercostal-nerves",
    label: "Nervos Intercostais",
    system: "Nervous",
    textPatterns: ["nervos intercostais", "nervo intercostal"],
    musclePatterns: ["intercostais", "intercostal"],
    glbNames: ["intercostal-nerves"]
  },
  {
    id: "thoracoabdominal-nerves",
    label: "Nervos Toracoabdominais",
    system: "Nervous",
    textPatterns: ["nervos toracoabdominais"],
    musclePatterns: ["toracoabdominais"],
    glbNames: ["thoracoabdominal-nerves"]
  },
  {
    id: "phrenic-nerve",
    label: "Nervo Frênico",
    system: "Nervous",
    textPatterns: ["nervo frênico"],
    musclePatterns: ["nervo frenico"],
    glbNames: ["phrenic-nerve"]
  },
  {
    id: "femoral-nerve",
    label: "Nervo Femoral",
    system: "Nervous",
    textPatterns: ["nervo femoral"],
    musclePatterns: ["nervo femoral"],
    glbNames: ["femoral-nerve"]
  },
  {
    id: "obturator-nerve",
    label: "Nervo Obturatório",
    system: "Nervous",
    textPatterns: ["nervo obturatório"],
    musclePatterns: ["nervo obturatorio"],
    glbNames: ["obturator-nerve"]
  },
  {
    id: "sciatic-nerve",
    label: "Nervo Isquiático (Ciático)",
    system: "Nervous",
    textPatterns: ["nervo isquiático", "nervo ciático", "isquiático", "ciático"],
    musclePatterns: ["nervo isquiatico", "nervo ciatico"],
    glbNames: ["sciatic-nerve"]
  },
  {
    id: "tibial-nerve",
    label: "Nervo Tibial",
    system: "Nervous",
    textPatterns: ["nervo tibial", "tibial"],
    musclePatterns: ["nervo tibial"],
    glbNames: ["tibial-nerve"]
  },
  {
    id: "common-fibular-nerve",
    label: "Nervo Fibular Comum",
    system: "Nervous",
    textPatterns: ["nervo fibular comum", "fibular comum"],
    musclePatterns: ["fibular comum"],
    glbNames: ["common-fibular-nerve"]
  },
  {
    id: "deep-fibular-nerve",
    label: "Nervo Fibular Profundo",
    system: "Nervous",
    textPatterns: ["nervo fibular profundo", "fibular profundo"],
    musclePatterns: ["fibular profundo"],
    glbNames: ["deep-fibular-nerve"]
  },
  {
    id: "superficial-fibular-nerve",
    label: "Nervo Fibular Superficial",
    system: "Nervous",
    textPatterns: ["nervo fibular superficial", "fibular superficial"],
    musclePatterns: ["fibular superficial"],
    glbNames: ["superficial-fibular-nerve"]
  },
  {
    id: "saphenous-nerve",
    label: "Nervo Safeno",
    system: "Nervous",
    textPatterns: ["nervo safeno"],
    musclePatterns: ["nervo safeno"],
    glbNames: ["saphenous-nerve"]
  },
  {
    id: "superior-gluteal-nerve",
    label: "Nervo Glúteo Superior",
    system: "Nervous",
    textPatterns: ["nervo glúteo superior"],
    musclePatterns: ["gluteo superior"],
    glbNames: ["superior-gluteal-nerve"]
  },
  {
    id: "inferior-gluteal-nerve",
    label: "Nervo Glúteo Inferior",
    system: "Nervous",
    textPatterns: ["nervo glúteo inferior"],
    musclePatterns: ["gluteo inferior"],
    glbNames: ["inferior-gluteal-nerve"]
  },
  {
    id: "pudendal-nerve",
    label: "Nervo Pudendo",
    system: "Nervous",
    textPatterns: ["nervo pudendo"],
    musclePatterns: ["nervo pudendo"],
    glbNames: ["pudendal-nerve"]
  },
  {
    id: "medial-plantar-nerve",
    label: "Nervo Plantar Medial",
    system: "Nervous",
    textPatterns: ["nervo plantar medial"],
    musclePatterns: ["plantar medial"],
    glbNames: ["medial-plantar-nerve"]
  },
  {
    id: "lateral-plantar-nerve",
    label: "Nervo Plantar Lateral",
    system: "Nervous",
    textPatterns: ["nervo plantar lateral"],
    musclePatterns: ["plantar lateral"],
    glbNames: ["lateral-plantar-nerve"]
  },
  {
    id: "facial-nerve",
    label: "Nervo Facial (NC VII)",
    system: "Nervous",
    textPatterns: ["nervo facial", "nc vii"],
    musclePatterns: ["nervo facial", "nc vii"],
    glbNames: ["facial-nerve-vii"]
  },
  {
    id: "mandibular-nerve",
    label: "Nervo Mandibular (NC V3)",
    system: "Nervous",
    textPatterns: ["nervo mandibular", "nc v3"],
    musclePatterns: [
      "nervo mandibular",
      "nc v3",
      "nervo masseterico",
      "nervos temporais profundos",
      "nervo para o musculo pterigoideo",
      "nervo para o pterigoideo",
      "nervo milo-hioideo"
    ],
    glbNames: ["mandibular-nerve"]
  },
  {
    id: "maxillary-nerve",
    label: "Nervo Maxilar (NC V2)",
    system: "Nervous",
    textPatterns: ["nervo maxilar", "nc v2"],
    musclePatterns: ["nervo maxilar", "nc v2"],
    glbNames: ["maxillary-nerve"]
  },
  {
    id: "trigeminal-nerve",
    label: "Nervo Trigêmeo (NC V)",
    system: "Nervous",
    textPatterns: ["nervo trigêmeo"],
    musclePatterns: ["nervo trigemeo"],
    glbNames: ["trigeminal-nerve-v"]
  },
  {
    id: "accessory-nerve",
    label: "Nervo Acessório (NC XI)",
    system: "Nervous",
    textPatterns: ["nervo acessório", "nc xi"],
    musclePatterns: ["nervo acessorio", "nc xi"],
    glbNames: ["accessory-nerve-xi"]
  },
  {
    id: "hypoglossal-nerve",
    label: "Nervo Hipoglosso (NC XII)",
    system: "Nervous",
    textPatterns: ["nervo hipoglosso", "nc xii"],
    musclePatterns: ["nervo hipoglosso", "nc xii"],
    glbNames: ["hypoglossal-nerve-xii"]
  },
  {
    id: "anterior-interosseous-nerve",
    label: "Nervo Interósseo Anterior",
    system: "Nervous",
    textPatterns: ["nervo interósseo anterior"],
    musclePatterns: ["interosseo anterior"],
    glbNames: ["anterior-interosseous-nerve-of-forearm"]
  },
  {
    id: "posterior-interosseous-nerve",
    label: "Nervo Interósseo Posterior",
    system: "Nervous",
    textPatterns: ["nervo interósseo posterior"],
    musclePatterns: ["interosseo posterior"],
    glbNames: ["posterior-interosseous-nerve-of-forearm"]
  },

  // ============================ ARTÉRIAS ============================
  {
    id: "brachial-artery",
    label: "Artéria Braquial",
    system: "Vascular",
    textPatterns: ["artéria braquial", "artérias braquial"],
    musclePatterns: ["arteria braquial"],
    glbNames: ["brachial-artery"]
  },
  {
    id: "deep-brachial-artery",
    label: "Artéria Braquial Profunda",
    system: "Vascular",
    textPatterns: ["artéria braquial profunda"],
    musclePatterns: ["braquial profunda"],
    glbNames: ["deep-brachial-artery"]
  },
  {
    id: "radial-artery",
    label: "Artéria Radial",
    system: "Vascular",
    textPatterns: ["artéria radial", "artérias radial", "radial"],
    musclePatterns: ["radial"],
    glbNames: ["radial-artery"]
  },
  {
    id: "ulnar-artery",
    label: "Artéria Ulnar",
    system: "Vascular",
    textPatterns: ["artéria ulnar", "artérias ulnar", "ulnar"],
    musclePatterns: ["ulnar"],
    glbNames: ["ulnar-artery"]
  },
  {
    id: "axillary-artery",
    label: "Artéria Axilar",
    system: "Vascular",
    textPatterns: ["artéria axilar"],
    musclePatterns: ["arteria axilar"],
    glbNames: ["axillary-artery"]
  },
  {
    id: "subclavian-artery",
    label: "Artéria Subclávia",
    system: "Vascular",
    textPatterns: ["artéria subclávia", "artérias subclávia"],
    musclePatterns: ["subclavia"],
    glbNames: ["subclavian-artery"]
  },
  {
    id: "subscapular-artery",
    label: "Artéria Subescapular",
    system: "Vascular",
    textPatterns: ["artéria subescapular", "subescapular"],
    musclePatterns: ["subescapular"],
    glbNames: ["subscapular-artery"]
  },
  {
    id: "thoracodorsal-artery",
    label: "Artéria Toracodorsal",
    system: "Vascular",
    textPatterns: ["artéria toracodorsal", "toracodorsal"],
    musclePatterns: ["toracodorsal"],
    glbNames: ["thoracodorsal-artery"]
  },
  {
    id: "posterior-circumflex-humeral-artery",
    label: "Artéria Circunflexa Posterior do Úmero",
    system: "Vascular",
    textPatterns: ["artéria circunflexa posterior do úmero", "circunflexa posterior do úmero"],
    musclePatterns: ["circunflexa posterior do umero"],
    glbNames: ["posterior-circumflex-humeral-artery"]
  },
  {
    id: "circumflex-scapular-artery",
    label: "Artéria Circunflexa da Escápula",
    system: "Vascular",
    textPatterns: ["artéria circunflexa da escápula", "circunflexa da escápula"],
    musclePatterns: ["circunflexa da escapula"],
    glbNames: ["circumflex-scapular-artery"]
  },
  {
    id: "thoracoacromial-artery",
    label: "Artéria Toracoacromial",
    system: "Vascular",
    textPatterns: ["artéria toracoacromial", "toracoacromial"],
    musclePatterns: ["toracoacromial"],
    glbNames: ["thoraco-acromial-artery"]
  },
  {
    id: "internal-thoracic-artery",
    label: "Artéria Torácica Interna",
    system: "Vascular",
    textPatterns: ["artéria torácica interna", "torácica interna"],
    musclePatterns: ["toracica interna"],
    glbNames: ["internal-thoracic-artery"]
  },
  {
    id: "lateral-thoracic-artery",
    label: "Artéria Torácica Lateral",
    system: "Vascular",
    textPatterns: ["artéria torácica lateral", "torácica lateral"],
    musclePatterns: ["toracica lateral"],
    glbNames: ["lateral-thoracic-artery"]
  },
  {
    id: "intercostal-arteries",
    label: "Artérias Intercostais",
    system: "Vascular",
    textPatterns: ["artérias intercostais", "artéria intercostal", "intercostais", "intercostal"],
    musclePatterns: ["intercostais", "intercostal"],
    glbNames: [
      "posterior-intercostal-arteries",
      "first-posterior-intercostal-artery",
      "second-posterior-intercostal-artery",
      "supreme-intercostal-artery"
    ]
  },
  {
    id: "subcostal-artery",
    label: "Artéria Subcostal",
    system: "Vascular",
    textPatterns: ["artéria subcostal", "subcostal"],
    musclePatterns: ["subcostal"],
    glbNames: ["subcostal-artery"]
  },
  {
    id: "epigastric-arteries",
    label: "Artérias Epigástricas",
    system: "Vascular",
    textPatterns: [
      "artérias epigástricas",
      "artéria epigástrica superior",
      "artéria epigástrica inferior",
      "epigástrica"
    ],
    musclePatterns: ["epigastrica"],
    glbNames: ["superior-epigastric-artery", "inferior-epigastric-artery", "superficial-epigastric-artery"]
  },
  {
    id: "iliolumbar-artery",
    label: "Artéria Iliolombar",
    system: "Vascular",
    textPatterns: ["artéria iliolombar", "iliolombar"],
    musclePatterns: ["iliolombar"],
    glbNames: ["iliolumbar-artery"]
  },
  {
    id: "gluteal-arteries",
    label: "Artérias Glúteas",
    system: "Vascular",
    textPatterns: [
      "artéria glútea superior",
      "artéria glútea inferior",
      "artérias glúteas",
      "glúteas",
      "glútea"
    ],
    musclePatterns: ["glutea"],
    glbNames: ["superior-gluteal-artery", "inferior-gluteal-artery"]
  },
  {
    id: "obturator-artery",
    label: "Artéria Obturatória",
    system: "Vascular",
    textPatterns: ["artéria obturatória", "artérias obturatória", "obturatória"],
    musclePatterns: ["obturatoria"],
    glbNames: ["obturator-artery"]
  },
  {
    id: "medial-circumflex-femoral-artery",
    label: "Artéria Circunflexa Femoral Medial",
    system: "Vascular",
    textPatterns: ["artéria circunflexa femoral medial", "circunflexa femoral medial"],
    musclePatterns: ["circunflexa femoral medial"],
    glbNames: ["medial-circumflex-femoral-artery"]
  },
  {
    id: "lateral-circumflex-femoral-artery",
    label: "Artéria Circunflexa Femoral Lateral",
    system: "Vascular",
    textPatterns: ["artéria circunflexa femoral lateral", "circunflexa femoral lateral"],
    musclePatterns: ["circunflexa femoral lateral"],
    glbNames: ["lateral-circumflex-femoral-artery"]
  },
  {
    id: "deep-femoral-artery",
    label: "Artéria Femoral Profunda",
    system: "Vascular",
    textPatterns: ["artéria femoral profunda", "artérias femoral profunda", "femoral profunda"],
    musclePatterns: ["femoral profunda"],
    glbNames: ["deep-femoral-artery"]
  },
  {
    id: "femoral-artery",
    label: "Artéria Femoral",
    system: "Vascular",
    textPatterns: ["artéria femoral", "artérias femoral", "femoral"],
    musclePatterns: ["arteria femoral", "femoral"],
    glbNames: ["femoral-artery"]
  },
  {
    id: "popliteal-artery",
    label: "Artéria Poplítea",
    system: "Vascular",
    textPatterns: ["artéria poplítea", "artérias poplítea", "poplítea"],
    musclePatterns: ["poplitea"],
    glbNames: ["popliteal-artery"]
  },
  {
    id: "anterior-tibial-artery",
    label: "Artéria Tibial Anterior",
    system: "Vascular",
    textPatterns: ["artéria tibial anterior", "artérias tibial anterior", "tibial anterior"],
    musclePatterns: ["tibial anterior"],
    glbNames: ["anterior-tibial-artery"]
  },
  {
    id: "posterior-tibial-artery",
    label: "Artéria Tibial Posterior",
    system: "Vascular",
    textPatterns: ["artéria tibial posterior", "tibial posterior"],
    musclePatterns: ["tibial posterior"],
    glbNames: ["posterior-tibial-artery"]
  },
  {
    id: "fibular-artery",
    label: "Artéria Fibular",
    system: "Vascular",
    textPatterns: ["artéria fibular", "artérias fibular", "fibular"],
    musclePatterns: ["fibular"],
    glbNames: ["fibular-artery"]
  },
  {
    id: "facial-artery",
    label: "Artéria Facial",
    system: "Vascular",
    textPatterns: ["artéria facial", "artérias facial", "facial"],
    musclePatterns: ["arteria facial"],
    glbNames: ["facial-artery"]
  },
  {
    id: "maxillary-artery",
    label: "Artéria Maxilar",
    system: "Vascular",
    textPatterns: ["artéria maxilar", "artérias maxilar", "maxilar"],
    musclePatterns: ["maxilar"],
    glbNames: ["maxillary-artery"]
  },
  {
    id: "superficial-temporal-artery",
    label: "Artéria Temporal Superficial",
    system: "Vascular",
    textPatterns: ["artéria temporal superficial", "temporal superficial"],
    musclePatterns: ["temporal superficial"],
    glbNames: ["superficial-temporal-artery"]
  },
  {
    id: "occipital-artery",
    label: "Artéria Occipital",
    system: "Vascular",
    textPatterns: ["artéria occipital", "artérias occipital", "occipital"],
    musclePatterns: ["arteria occipital", "occipital"],
    glbNames: ["occipital-artery"]
  },
  {
    id: "superior-thyroid-artery",
    label: "Artéria Tireoidea Superior",
    system: "Vascular",
    textPatterns: ["artéria tireoidea superior", "artérias tireoidea superior", "tireoidea superior"],
    musclePatterns: ["tireoidea superior"],
    glbNames: ["superior-thyroid-artery"]
  },
  {
    id: "interosseous-arteries",
    label: "Artérias Interósseas",
    system: "Vascular",
    textPatterns: ["artéria interóssea anterior", "artéria interóssea posterior", "artérias interósseas", "interóssea"],
    musclePatterns: ["interossea"],
    glbNames: ["anterior-interosseous-artery", "posterior-interosseous-artery", "common-interosseous-artery"]
  },
  {
    id: "external-iliac-artery",
    label: "Artéria Ilíaca Externa",
    system: "Vascular",
    textPatterns: ["artéria ilíaca externa", "ilíaca externa"],
    musclePatterns: ["iliaca externa"],
    glbNames: ["external-iliac-artery"]
  },
  {
    id: "internal-iliac-artery",
    label: "Artéria Ilíaca Interna",
    system: "Vascular",
    textPatterns: ["artéria ilíaca interna", "ilíaca interna"],
    musclePatterns: ["iliaca interna"],
    glbNames: ["internal-iliac-artery"]
  },
  {
    id: "jejunal-arteries",
    label: "Artérias e Veias Jejunais (AMS)",
    system: "Vascular",
    textPatterns: [
      "artérias jejunais",
      "artéria jejunal",
      "veias jejunais",
      "jejunais"
    ],
    musclePatterns: ["arterias jejunais", "arteria jejunal", "jejunais"],
    glbNames: [
      "jejunal-artery",
      "jejunal-arteries",
      "jejunal-vein",
      "jejunal-veins",
      "superior-mesenteric-artery",
      "superior-mesenteric-vein"
    ]
  },
  {
    id: "ileal-arteries",
    label: "Artérias e Veias Ileais / Ileocólica (AMS)",
    system: "Vascular",
    textPatterns: [
      "artérias ileais",
      "artéria ileal",
      "veias ileais",
      "ramo ileal da artéria ileocólica",
      "artéria ileocólica",
      "ileocólica",
      "ileais"
    ],
    musclePatterns: ["arterias ileais", "arteria ileal", "ileais", "ileocolica"],
    glbNames: [
      "ileal-artery",
      "ileal-arteries",
      "ileal-vein",
      "ileal-veins",
      "ileal-branch-of-ileocolic-artery",
      "ileocolic-artery",
      "superior-mesenteric-artery",
      "superior-mesenteric-vein"
    ]
  },
  {
    id: "superior-mesenteric-artery",
    label: "Artéria Mesentérica Superior (AMS)",
    system: "Vascular",
    textPatterns: [
      "artéria mesentérica superior (ams)",
      "artéria mesentérica superior",
      "mesentérica superior"
    ],
    musclePatterns: ["arteria mesenterica superior", "mesenterica superior"],
    glbNames: ["superior-mesenteric-artery", "superior-mesenteric-vein"]
  },
  {
    id: "inferior-mesenteric-artery",
    label: "Artéria Mesentérica Inferior (AMI)",
    system: "Vascular",
    textPatterns: [
      "artéria mesentérica inferior (ami)",
      "artéria mesentérica inferior",
      "mesentérica inferior"
    ],
    musclePatterns: ["arteria mesenterica inferior", "mesenterica inferior"],
    glbNames: ["inferior-mesenteric-artery", "inferior-mesenteric-vein"]
  },
  {
    id: "coeliac-trunk",
    label: "Tronco Celíaco",
    system: "Vascular",
    textPatterns: ["tronco celíaco"],
    musclePatterns: ["tronco celiaco"],
    glbNames: ["coeliac-trunk"]
  },
  {
    id: "splenic-artery",
    label: "Artéria Esplênica",
    system: "Vascular",
    textPatterns: ["artéria esplênica", "esplênica"],
    musclePatterns: ["arteria esplenica"],
    glbNames: ["splenic-artery", "splenic-vein"]
  },
  {
    id: "left-gastric-artery",
    label: "Artéria Gástrica Esquerda",
    system: "Vascular",
    textPatterns: ["artéria gástrica esquerda", "gástrica esquerda"],
    musclePatterns: ["gastrica esquerda"],
    glbNames: ["left-gastric-artery"]
  },
  {
    id: "proper-hepatic-artery",
    label: "Artéria Hepática Própria",
    system: "Vascular",
    textPatterns: ["artéria hepática própria", "artéria hepática comum", "hepática própria"],
    musclePatterns: ["hepatica propria", "hepatica comum"],
    glbNames: ["proper-hepatic-artery", "common-hepatic-artery"]
  },
  {
    id: "hepatic-portal-vein",
    label: "Veia Porta Hepática",
    system: "Vascular",
    textPatterns: ["veia porta hepática", "veia porta"],
    musclePatterns: ["veia porta"],
    glbNames: ["hepatic-portal-vein"]
  },
  {
    id: "gastroduodenal-artery",
    label: "Artéria Gastroduodenal",
    system: "Vascular",
    textPatterns: ["artéria gastroduodenal", "gastroduodenal"],
    musclePatterns: ["gastroduodenal"],
    glbNames: ["gastroduodenal-artery"]
  },
  {
    id: "left-colic-artery",
    label: "Artéria Cólica Esquerda",
    system: "Vascular",
    textPatterns: ["artéria cólica esquerda"],
    musclePatterns: ["colica esquerda"],
    glbNames: ["left-colic-artery"]
  },
  {
    id: "middle-colic-artery",
    label: "Artéria Cólica Média",
    system: "Vascular",
    textPatterns: ["artéria cólica média"],
    musclePatterns: ["colica media"],
    glbNames: ["middle-colic-artery", "middle-colic-vein"]
  },
  {
    id: "right-colic-artery",
    label: "Artéria Cólica Direita",
    system: "Vascular",
    textPatterns: ["artéria cólica direita"],
    musclePatterns: ["colica direita"],
    glbNames: ["right-colic-artery", "right-colic-vein"]
  },
  {
    id: "sigmoid-arteries",
    label: "Artérias Sigmóideas",
    system: "Vascular",
    textPatterns: ["artérias sigmóideas", "sigmóideas"],
    musclePatterns: ["sigmoideas"],
    glbNames: ["sigmoid-arteries", "sigmoid-veins"]
  },
  {
    id: "renal-artery",
    label: "Artéria Renal",
    system: "Vascular",
    textPatterns: ["artéria renal", "artérias renais"],
    musclePatterns: ["arteria renal", "arterias renais"],
    glbNames: ["left-renal-artery", "right-renal-artery", "left-renal-vein", "right-renal-vein"]
  },
  {
    id: "uterine-artery",
    label: "Artéria Uterina",
    system: "Vascular",
    textPatterns: ["artérias uterinas", "artéria uterina"],
    musclePatterns: ["arteria uterina", "arterias uterinas"],
    glbNames: ["uterine-artery", "uterine-vein"]
  },
  {
    id: "ovarian-artery",
    label: "Artéria Ovárica",
    system: "Vascular",
    textPatterns: ["artérias ováricas", "artéria ovárica"],
    musclePatterns: ["arteria ovarica", "arterias ovaricas"],
    glbNames: ["left-ovarian-artery", "right-ovarian-artery", "left-ovarian-vein", "right-ovarian-vein"]
  },
  {
    id: "testicular-artery",
    label: "Artéria Testicular",
    system: "Vascular",
    textPatterns: ["artéria testicular", "artérias testiculares"],
    musclePatterns: ["arteria testicular"],
    glbNames: ["left-testicular-artery", "right-testicular-artery-r", "left-testicular-vein", "right-testicular-vein"]
  },
  {
    id: "internal-pudendal-artery",
    label: "Artéria Pudenda Interna",
    system: "Vascular",
    textPatterns: ["artéria pudenda interna", "pudenda interna"],
    musclePatterns: ["pudenda interna"],
    glbNames: ["internal-pudendal-artery", "internal-pudendal-vein"]
  },
  {
    id: "coronary-arteries",
    label: "Artérias Coronárias",
    system: "Vascular",
    textPatterns: [
      "artéria coronária direita",
      "artéria coronária esquerda",
      "ramo interventricular anterior",
      "ramo circunflexo"
    ],
    musclePatterns: ["coronaria direita", "coronaria esquerda"],
    glbNames: ["right-coronary-artery", "left-coronary-artery", "anterior-interventricular-artery", "circumflex-artery-of-heart"]
  },
  {
    id: "pulmonary-arteries",
    label: "Artérias Pulmonares",
    system: "Vascular",
    textPatterns: ["artérias pulmonares direita e esquerda", "artérias pulmonares", "tronco pulmonar"],
    musclePatterns: ["arterias pulmonares", "tronco pulmonar"],
    glbNames: ["pulmonary-trunk", "left-pulmonary-artery", "right-pulmonary-artery"]
  },
  {
    id: "vagus-nerve",
    label: "Nervo Vago (X)",
    system: "Nervous",
    textPatterns: ["nervo vago (x)", "nervos vagos (x)", "nervo vago", "nervos vagos"],
    musclePatterns: ["nervo vago", "nervos vagos"],
    glbNames: ["vagus-nerve"]
  },
  {
    id: "glossopharyngeal-nerve",
    label: "Nervo Glossofaríngeo (IX)",
    system: "Nervous",
    textPatterns: ["nervo glossofaríngeo (ix)", "nervo glossofaríngeo"],
    musclePatterns: ["glossofaringeo"],
    glbNames: ["glossopharyngeal-nerve"]
  },
  {
    id: "hypoglossal-nerve",
    label: "Nervo Hipoglosso (XII)",
    system: "Nervous",
    textPatterns: ["nervo hipoglosso (xii)", "nervo hipoglosso"],
    musclePatterns: ["hipoglosso"],
    glbNames: ["hypoglossal-nerve"]
  }
];

export const NEUROVASCULAR_TARGET_BY_ID = new Map<string, NeurovascularTarget>(
  NEUROVASCULAR_TARGETS.map((target) => [target.id, target])
);

interface CompiledPattern {
  folded: string;
  target: NeurovascularTarget;
}

const COMPILED_TEXT_PATTERNS: Record<NeurovascularSystem, CompiledPattern[]> = {
  Nervous: [],
  Vascular: []
};

for (const target of NEUROVASCULAR_TARGETS) {
  const seen = new Set<string>();
  for (const raw of target.textPatterns) {
    const folded = foldAnatomyText(raw).trim();
    if (!folded || seen.has(folded)) continue;
    seen.add(folded);
    COMPILED_TEXT_PATTERNS[target.system].push({ folded, target });
  }
}

for (const system of ["Nervous", "Vascular"] as const) {
  COMPILED_TEXT_PATTERNS[system].sort((a, b) => b.folded.length - a.folded.length);
}

/**
 * Divide um texto da ficha anatômica em segmentos comuns e segmentos clicáveis
 * correspondentes a nervos (Nervous) ou artérias (Vascular).
 */
export function segmentNeurovascularText(
  text: string,
  system: NeurovascularSystem
): NeurovascularTextSegment[] {
  if (!text) return [];

  const { folded, map } = foldWithIndexMap(text);
  const candidates = COMPILED_TEXT_PATTERNS[system];
  const spans: { start: number; end: number; target: NeurovascularTarget }[] = [];

  for (const candidate of candidates) {
    const needle = candidate.folded;
    let idx = folded.indexOf(needle);
    while (idx !== -1) {
      const end = idx + needle.length;
      const before = idx > 0 ? folded[idx - 1] : undefined;
      const after = end < folded.length ? folded[end] : undefined;
      const boundaryOk = !isWordChar(before) && !isWordChar(after);
      const overlaps = spans.some((s) => idx < s.end && end > s.start);

      if (boundaryOk && !overlaps) {
        spans.push({ start: idx, end, target: candidate.target });
      }
      idx = folded.indexOf(needle, idx + 1);
    }
  }

  spans.sort((a, b) => a.start - b.start);

  if (spans.length === 0) {
    return [{ text }];
  }

  const segments: NeurovascularTextSegment[] = [];
  let cursor = 0;

  for (const span of spans) {
    const startOrig = map[span.start];
    const endOrig = map[span.end];
    if (startOrig > cursor) {
      segments.push({ text: text.slice(cursor, startOrig) });
    }
    segments.push({
      text: text.slice(startOrig, endOrig),
      targetId: span.target.id,
      label: span.target.label
    });
    cursor = endOrig;
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor) });
  }

  return segments;
}

const relatedMuscleKeysCache = new Map<string, Set<string>>();

function getRelatedMuscleKeys(target: NeurovascularTarget): Set<string> {
  const cached = relatedMuscleKeysCache.get(target.id);
  if (cached) return cached;

  const patterns = target.musclePatterns.map(foldAnatomyText).filter(Boolean);
  const keys = new Set<string>();

  for (const [key, entry] of Object.entries(MUSCLE_ANATOMY_DB)) {
    const field = target.system === "Nervous" ? entry.innervation : entry.vascularization;
    const foldedField = foldAnatomyText(field);
    if (patterns.some((pattern) => containsFoldedPhrase(foldedField, pattern))) {
      keys.add(key);
    }
  }

  for (const [key, entry] of Object.entries(VISCERA_ANATOMY_DB)) {
    const field =
      target.system === "Nervous"
        ? formatVisceraInnervationSummary(entry)
        : formatVisceraVascularizationSummary(entry);
    const foldedField = foldAnatomyText(field);
    if (patterns.some((pattern) => containsFoldedPhrase(foldedField, pattern))) {
      keys.add(key);
    }
  }

  relatedMuscleKeysCache.set(target.id, keys);
  return keys;
}

/**
 * Resolve um alvo neurovascular em IDs reais do catálogo carregado:
 * músculos/vísceras relacionados pela base local + o próprio nervo/artéria quando presente no .glb.
 */
export function resolveNeurovascularTarget(
  targetId: string,
  catalog: AnatomyNodeMeta[]
): NeurovascularHighlightResolution | null {
  const target = NEUROVASCULAR_TARGET_BY_ID.get(targetId);
  if (!target) return null;

  const relatedMuscleKeys = getRelatedMuscleKeys(target);

  const muscleIds = catalog
    .filter((item) => {
      if (item.accessory) return false;
      if (item.system === "Muscular") {
        return relatedMuscleKeys.has(normalizeZAnatomyId(item.name));
      }
      if (item.system === "Visceral" || item.system === "Lymphoid") {
        const norm = normalizeZAnatomyId(item.name);
        if (relatedMuscleKeys.has(norm)) return true;
        const vLookup = lookupVisceraAnatomy(item.name, item.anatomical_name, item.system);
        return Boolean(vLookup.entry && relatedMuscleKeys.has(vLookup.key));
      }
      return false;
    })
    .map((item) => item.id);

  const exactNames = new Set(target.glbNames.map(normalizeZAnatomyId));
  let structureIds = catalog
    .filter(
      (item) => item.system === target.system && exactNames.has(normalizeZAnatomyId(item.name))
    )
    .map((item) => item.id);

  if (structureIds.length === 0 && target.glbNames.length > 0) {
    structureIds = catalog
      .filter((item) => {
        if (item.system !== target.system) return false;
        const normalized = normalizeZAnatomyId(item.name);
        return target.glbNames.some((name) => normalized.includes(normalizeZAnatomyId(name)));
      })
      .map((item) => item.id);
  }

  const ids = Array.from(new Set([...structureIds, ...muscleIds]));

  return {
    target,
    ids,
    muscleIds,
    structureIds
  };
}
