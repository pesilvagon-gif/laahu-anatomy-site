import { lookupMuscleAnatomy } from "../data/muscleAnatomy";
import type { AnatomyRegion, AnatomySystem } from "../types/anatomy";

export type GrammaticalGender = "m" | "f" | "mp" | "fp";

export interface LateralityPtBr {
  code: "L" | "R" | "C";
  shortPt: string;
  fullMasc: string;
  fullFem: string;
  cleanId: string;
}

export interface DisplayNameOptions {
  side?: "L" | "R" | "C";
  /** Se true, anexa `(Esq.)` / `(Dir.)` quando houver lateralidade. Padrão: false. */
  includeSide?: boolean;
  fallbackName?: string;
}

export const SYSTEM_LABELS_PT: Record<AnatomySystem, string> = {
  Skeletal: "Esquelético",
  Muscular: "Muscular",
  Vascular: "Cardiovascular",
  Nervous: "Nervoso",
  Visceral: "Visceral",
  Lymphoid: "Linfoide",
  Other: "Outro"
};

export const REGION_LABELS_PT: Record<AnatomyRegion, string> = {
  HeadNeck: "Cabeça e Pescoço",
  Spine: "Coluna Vertebral",
  Thorax: "Tórax",
  Abdomen: "Abdome",
  Pelvis: "Pelve",
  Torso: "Tronco",
  UpperLimb: "Membros Superiores",
  LowerLimb: "Membros Inferiores",
  Heart: "Coração",
  Accessory: "Acessórios",
  Other: "Outros"
};

export function translateSystemPtBr(system: AnatomySystem): string {
  return SYSTEM_LABELS_PT[system] ?? system;
}

export function translateRegionPtBr(region: AnatomyRegion): string {
  return REGION_LABELS_PT[region] ?? region;
}

/** Normaliza texto para busca bilíngue sem acentos, minúscula e sem separadores. */
export function normalizeSearchText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Extrai lateralidade de um ID de malha (e opcionalmente do campo `side`). */
export function extractLateralityPtBr(
  rawId: string,
  sideHint?: "L" | "R" | "C"
): LateralityPtBr {
  const trimmed = rawId.trim();
  const suffixMatch = trimmed.match(/^(.*?)[.\-_](l|r|left|right)$/i);
  if (suffixMatch) {
    const cleanId = suffixMatch[1];
    const isLeft = /^l/i.test(suffixMatch[2]);
    return isLeft
      ? { code: "L", shortPt: "Esq.", fullMasc: "Esquerdo", fullFem: "Esquerda", cleanId }
      : { code: "R", shortPt: "Dir.", fullMasc: "Direito", fullFem: "Direita", cleanId };
  }
  const parenMatch = trimmed.match(/^(.*?)\s*\((l|r|left|right)\)$/i);
  if (parenMatch) {
    const cleanId = parenMatch[1].trim();
    const isLeft = /^l/i.test(parenMatch[2]);
    return isLeft
      ? { code: "L", shortPt: "Esq.", fullMasc: "Esquerdo", fullFem: "Esquerda", cleanId }
      : { code: "R", shortPt: "Dir.", fullMasc: "Direito", fullFem: "Direita", cleanId };
  }

  if (sideHint === "L") {
    return { code: "L", shortPt: "Esq.", fullMasc: "Esquerdo", fullFem: "Esquerda", cleanId: trimmed };
  }
  if (sideHint === "R") {
    return { code: "R", shortPt: "Dir.", fullMasc: "Direito", fullFem: "Direita", cleanId: trimmed };
  }

  return { code: "C", shortPt: "", fullMasc: "Mediano", fullFem: "Mediana", cleanId: trimmed };
}

// ============================================================================
// CAMADA 1 — DICIONÁRIO EXATO CURADO (Terminologia Anatômica Brasileira)
// Chaves sem sufixo de lateralidade (-l/-r), em minúsculas com hífen.
// ============================================================================
const EXACT_ANATOMY_PT_BR: Record<string, string> = {
  // --- Correções de concordância e ordem sintática anatômica ---
  "obliquus-inferior-capitis-muscle": "Músculo oblíquo inferior da cabeça",
  "obliquus-superior-capitis-muscle": "Músculo oblíquo superior da cabeça",
  "rectus-anterior-capitis-muscle": "Músculo reto anterior da cabeça",
  "rectus-lateralis-capitis-muscle": "Músculo reto lateral da cabeça",
  "rectus-posterior-major-capitis-muscle": "Músculo reto posterior maior da cabeça",
  "rectus-posterior-minor-capitis-muscle": "Músculo reto posterior menor da cabeça",
  "ary-epiglottic-part-of-oblique-arytenoid-muscle": "Parte ariepiglótica do músculo aritenóideo oblíquo",
  "thyro-epiglottic-part-of-thyro-arytenoid-muscle": "Parte tireoepiglótica do músculo tireoaritenóideo",
  "inferior-oblique-muscle": "Músculo oblíquo inferior",
  "superior-oblique-muscle": "Músculo oblíquo superior",

  // --- Esqueleto (Ossos, Cartilagens, Dentes) ---
  "atlas-c1": "Atlas (C1)",
  "axis-c2": "Áxis (C2)",
  sacrum: "Sacro",
  coccyx: "Cóccix",
  sternum: "Esterno",
  "manubrium-of-sternum": "Manúbrio do esterno",
  "body-of-sternum": "Corpo do esterno",
  "xiphoid-process": "Processo xifoide",
  clavicle: "Clavícula",
  scapula: "Escápula",
  humerus: "Úmero",
  radius: "Rádio",
  ulna: "Ulna",
  scaphoid: "Osso escafoide",
  "scaphoid-bone": "Osso escafoide",
  lunate: "Osso semilunar",
  "lunate-bone": "Osso semilunar",
  triquetrum: "Osso piramidal",
  "triquetrum-bone": "Osso piramidal",
  pisiform: "Osso pisiforme",
  "pisiform-bone": "Osso pisiforme",
  trapezium: "Osso trapézio",
  "trapezium-bone": "Osso trapézio",
  trapezoid: "Osso trapezoide",
  "trapezoid-bone": "Osso trapezoide",
  capitate: "Osso capitato",
  "capitate-bone": "Osso capitato",
  hamate: "Osso hamato",
  "hamate-bone": "Osso hamato",
  "navicular-bone": "Osso navicular",
  "hip-bone": "Osso do quadril",
  femur: "Fêmur",
  patella: "Patela",
  tibia: "Tíbia",
  fibula: "Fíbula",
  talus: "Tálus",
  calcaneus: "Calcâneo",
  navicular: "Osso navicular",
  "cuboid-bone": "Osso cuboide",
  cuboid: "Osso cuboide",
  "medial-cuneiform": "Osso cuneiforme medial",
  "intermediate-cuneiform": "Osso cuneiforme intermédio",
  "lateral-cuneiform": "Osso cuneiforme lateral",
  mandible: "Mandíbula",
  maxilla: "Maxila",
  "zygomatic-bone": "Osso zigomático",
  "nasal-bone": "Osso nasal",
  "lacrimal-bone": "Osso lacrimal",
  "palatine-bone": "Osso palatino",
  "frontal-bone": "Osso frontal",
  "parietal-bone": "Osso parietal",
  "occipital-bone": "Osso occipital",
  "temporal-bone": "Osso temporal",
  "sphenoid-bone": "Osso esfenoide",
  "ethmoid-bone": "Osso etmoide",
  vomer: "Vômer",
  "hyoid-bone": "Osso hioide",
  "inferior-nasal-concha": "Concha nasal inferior",
  malleus: "Martelo",
  incus: "Bigorna",
  stapes: "Estribo",
  "thyroid-cartilage": "Cartilagem tireóidea",
  "cricoid-cartilage": "Cartilagem cricóidea",
  "arytenoid-cartilage": "Cartilagem aritenóidea",
  "corniculate-cartilage": "Cartilagem corniculada",
  "cuneiform-cartilage": "Cartilagem cuneiforme",
  epiglottis: "Epiglote",

  // --- Vísceras Digestórias ---
  tongue: "Língua",
  gingiva: "Gengiva",
  "soft-palate": "Palato mole",
  "uvula-of-palate": "Úvula palatina",
  nasopharynx: "Nasofaringe",
  oropharynx: "Orofaringe",
  laryngopharynx: "Laringofaringe",
  oesophagus: "Esôfago",
  stomach: "Estômago",
  "mucosa-of-stomach": "Mucosa gástrica",
  duodenum: "Duodeno",
  jejunum: "Jejuno",
  ileum: "Íleo",
  "vermiform-appendix": "Apêndice vermiforme",
  "meso-appendix": "Mesoapêndice",
  "ascending-colon": "Cólon ascendente",
  "transverse-colon": "Cólon transverso",
  "descending-colon": "Cólon descendente",
  "sigmoid-colon": "Cólon sigmoide",
  "free-taenia": "Tênia livre",
  "mesocolic-taenia": "Tênia mesocólica",
  "omental-taenia": "Tênia omental",
  mesocolon: "Mesocólon",
  "greater-omentum": "Omento maior",
  "lesser-omentum": "Omento menor",
  liver: "Fígado",
  gallbladder: "Vesícula biliar",
  "bile-duct": "Ducto colédoco",
  pancreas: "Pâncreas",
  "pancreatic-duct": "Ducto pancreático principal",
  "accessory-pancreatic-duct": "Ducto pancreático acessório",
  "parotid-gland": "Glândula parótida",
  "accessory-parotid-gland": "Glândula parótida acessória",
  "parotid-duct": "Ducto parotídeo",
  "submandibular-gland": "Glândula submandibular",
  "submandibular-duct": "Ducto submandibular",
  "sublingual-gland": "Glândula sublingual",

  // --- Vísceras Respiratórias ---
  "mucosa-of-nasal-cavity": "Mucosa da cavidade nasal",
  trachea: "Traqueia",
  pleura: "Pleura",
  "left-main-bronchus": "Brônquio principal esquerdo",
  "right-main-bronchus": "Brônquio principal direito",
  "intermediate-bronchus": "Brônquio intermédio",
  "superior-lobe-of-left-lung": "Lobo superior do pulmão esquerdo",
  "inferior-lobe-of-left-lung": "Lobo inferior do pulmão esquerdo",
  "superior-lobe-of-right-lung": "Lobo superior do pulmão direito",
  "middle-lobe-of-right-lung": "Lobo médio do pulmão direito",
  "inferior-lobe-of-right-lung": "Lobo inferior do pulmão direito",

  // --- Vísceras Urinárias & Endócrinas ---
  kidney: "Rim",
  "renal-pelvis": "Pelve renal",
  ureter: "Ureter",
  "urinary-bladder": "Bexiga urinária",
  urethra: "Uretra",
  "thyroid-gland": "Glândula tireoide",
  "superior-parathyroid-gland": "Glândula paratireoide superior",
  "inferior-parathyroid-gland": "Glândula paratireoide inferior",
  "suprarenal-gland": "Glândula suprarrenal",
  adenohypophysis: "Adeno-hipófise",
  neurohypophysis: "Neuro-hipófise",
  "pineal-gland": "Glândula pineal",

  // --- Sistema Reprodutor Masculino ---
  testis: "Testículo",
  epididymis: "Epidídimo",
  "ductus-deferens": "Ducto deferente",
  "ejaculatory-duct": "Ducto ejaculatório",
  "seminal-gland": "Glândula seminal",
  prostate: "Próstata",
  "corpus-cavernosum-of-penis": "Corpo cavernoso do pênis",
  "corpus-spongiosum-of-penis": "Corpo esponjoso do pênis",
  "glans-penis": "Glande do pênis",
  "deep-artery-of-penis": "Artéria profunda do pênis",
  "dorsal-artery-of-penis": "Artéria dorsal do pênis",
  "deep-dorsal-vein-of-penis": "Veia dorsal profunda do pênis",
  "superficial-dorsal-veins-of-penis": "Veias dorsais superficiais do pênis",
  "left-testicular-artery": "Artéria testicular esquerda",
  "right-testicular-artery": "Artéria testicular direita",
  "left-testicular-vein": "Veia testicular esquerda",
  "right-testicular-vein": "Veia testicular direita",

  // --- Sistema Reprodutor Feminino ---
  uterus: "Útero (corpo e fundo)",
  "cervix-of-uterus": "Colo do útero",
  vagina: "Vagina",
  ovary: "Ovário",
  "uterine-tube": "Tuba uterina",
  "ligament-of-ovary": "Ligamento próprio do ovário",
  "round-ligament-of-uterus": "Ligamento redondo do útero",
  "uterine-artery": "Artéria uterina",
  "uterine-vein": "Veia uterina",
  "left-ovarian-artery": "Artéria ovárica esquerda",
  "right-ovarian-artery": "Artéria ovárica direita",
  "left-ovarian-vein": "Veia ovárica esquerda",
  "right-ovarian-vein": "Veia ovárica direita",
  clitoris: "Clitóris (glande e corpo)",
  "crus-of-clitoris": "Ramo do clitóris",
  "bulb-of-vestibule": "Bulbo do vestíbulo",
  "greater-vestibular-gland": "Glândula vestibular maior (de Bartholin)",
  "labium-majus": "Lábio maior do pudendo",
  "labium-minus": "Lábio menor do pudendo",
  "adipose-body-of-breast": "Corpo adiposo da mama",
  "mammary-gland": "Glândula mamária",
  "lactiferous-ducts": "Ductos lactíferos",
  "nipple-and-areola": "Papila mamária e aréola",

  // --- Linfoide ---
  spleen: "Baço",
  thymus: "Timo",
  "palatine-tonsil": "Tonsila palatina",
  "pharyngeal-tonsil": "Tonsila faríngea",
  "lingual-tonsil": "Tonsila lingual",

  // --- Sistema Nervoso Central, Meninges e Sentidos ---
  "corpus-callosum": "Corpo caloso",
  "falx-cerebri": "Foice do cérebro",
  "tentorium-cerebelli": "Tenda do cerebelo",
  "spinal-dura-mater": "Dura-máter espinal",
  "spinal-cord": "Medula espinal",
  "cauda-equina": "Cauda equina",
  "medulla-oblongata": "Bulbo (medula oblonga)",
  pons: "Ponte",
  midbrain: "Mesencéfalo",
  cerebellum: "Cerebelo",
  thalamus: "Tálamo",
  hypothalamus: "Hipotálamo",
  hippocampus: "Hipocampo",
  "hippocampal-commissure": "Comissura do hipocampo",
  fornix: "Fórnice",
  putamen: "Putâmen",
  "globus-pallidus": "Globo pálido",
  "caudate-nucleus": "Núcleo caudado",
  "lentiform-nucleus": "Núcleo lentiforme",
  "amygdaloid-body": "Corpo amigdaloide",
  "mamillary-body": "Corpo mamilar",
  "red-nucleus": "Núcleo rubro",
  "septum-pellucidum": "Septo pelúcido",
  "optic-chiasm": "Quiasma óptico",
  "chorda-tympani": "Corda do tímpano",
  "aqueduct-of-midbrain": "Aqueduto do mesencéfalo",
  "central-nervous-system": "Sistema nervoso central",
  "straight-gyrus-gyrus-rectus": "Giro reto",
  "orbital-sulci-h-shaped-orbital-sulci": "Sulcos orbitais (em H)",
  "lat-fis-ant-horizont": "Ramo horizontal anterior do sulco lateral",
  "lat-fis-ant-vertical": "Ramo ascendente anterior do sulco lateral",
  "lat-fis-post": "Ramo posterior do sulco lateral",
  "insula-subcentral-gyrus-and-ant-and-post-sulci": "Giro subcentral e sulcos subcentrais anterior e posterior",
  "infra-auricular-nodes": "Linfonodos infra-auriculares",
  "juxta-oesophageal-nodes": "Linfonodos justaesofágicos",
  "pre-aortic-nodes": "Linfonodos pré-aórticos",
  "retro-aortic-nodes": "Linfonodos retroaórticos",
  "common-flexor-tendon-sheath": "Bainha comum dos tendões flexores",
  "tendon-sheath-abd-pollicis-longus-ext-pollicis-brevis": "Bainha tendínea do abdutor longo e extensor curto do polegar",
  "stria-medullaris-of-thalamus": "Estria medular do tálamo",
  "stria-medullaris-thalami": "Estria medular do tálamo",
  "stria-terminalis": "Estria terminal",
  "nucleus-ambiguus": "Núcleo ambíguo",
  "solitary-nucleus": "Núcleo do trato solitário",
  cornea: "Córnea",
  sclera: "Esclera",
  iris: "Íris",
  lens: "Lente (cristalino)",
  retina: "Retina",
  "vitreous-body": "Corpo vítreo",
  "zonular-fibres": "Fibras zonulares",
  cochlea: "Cóclea",
  "tympanic-membrane": "Membrana timpânica",
  "linea-alba": "Linha alba",
  "ligamentum-arteriosum": "Ligamento arterioso",
  "iliotibial-tract": "Trato iliotibial",
  "inguinal-ligament": "Ligamento inguinal",
  "fascia-lata": "Fáscia lata",
  "thoracolumbar-fascia": "Fáscia toracolombar",
  "pectoral-fascia": "Fáscia peitoral",
  "clavipectoral-fascia": "Fáscia clavipeitoral",
  "epicranial-aponeurosis": "Aponeurose epicrânica",
  "palmar-aponeurosis": "Aponeurose palmar",
  "plantar-aponeurosis": "Aponeurose plantar",

  // --- Vasos Principais ---
  "ascending-aorta": "Aorta ascendente",
  "arch-of-aorta": "Arco da aorta",
  "thoracic-aorta": "Aorta torácica",
  "abdominal-aorta": "Aorta abdominal",
  "bifurcation-of-aorta": "Bifurcação da aorta",
  "superior-vena-cava": "Veia cava superior",
  "inferior-vena-cava": "Veia cava inferior",
  "inferior-vena-cava-abdominal-part": "Veia cava inferior (parte abdominal)",
  "inferior-vena-cava-thoracic-part": "Veia cava inferior (parte torácica)",
  "hepatic-portal-vein": "Veia porta hepática",
  "coeliac-trunk": "Tronco celíaco",
  "superior-mesenteric-artery": "Artéria mesentérica superior",
  "superior-mesenteric-vein": "Veia mesentérica superior",
  "inferior-mesenteric-artery": "Artéria mesentérica inferior",
  "inferior-mesenteric-vein": "Veia mesentérica inferior",
  "ileocolic-artery": "Artéria ileocólica",
  "ileal-branch-of-ileocolic-artery": "Ramo ileal da artéria ileocólica",
  "colic-branch-of-ileocolic-artery": "Ramo cólico da artéria ileocólica",
  "dorsalis-pedis-artery": "Artéria dorsal do pé",
  "azygos-vein": "Veia ázigo",
  "hemiazygos-vein": "Veia hemiázigo",
  "accessory-hemiazygos-vein": "Veia hemiázigo acessória",
  "brachiocephalic-trunk": "Tronco braquiocefálico",
  "pulmonary-trunk": "Tronco pulmonar",
  "great-saphenous-vein": "Veia safena magna",
  "small-saphenous-vein": "Veia safena parva",
  "great-cardiac-vein": "Veia cardíaca magna",
  "middle-cardiac-vein": "Veia cardíaca média",
  "small-cardiac-vein": "Veia cardíaca parva",
  "coronary-sinus": "Seio coronário",
  "left-atrium": "Átrio esquerdo",
  "right-atrium": "Átrio direito",
  "left-ventricle": "Ventrículo esquerdo",
  "right-ventricle": "Ventrículo direito",
  "vagus-nerve": "Nervo vago (X)",
  "phrenic-nerve": "Nervo frênico",
  "sciatic-nerve": "Nervo isquiático",
  "femoral-nerve": "Nervo femoral",
  "obturator-nerve": "Nervo obturatório",
  "pudendal-nerve": "Nervo pudendo",
  "median-nerve": "Nervo mediano",
  "ulnar-nerve": "Nervo ulnar",
  "radial-nerve": "Nervo radial",
  "axillary-nerve": "Nervo axilar",
  "musculocutaneous-nerve": "Nervo musculocutâneo",
  "tibial-nerve": "Nervo tibial",
  "common-fibular-nerve": "Nervo fibular comum",
  "deep-fibular-nerve": "Nervo fibular profundo",
  "superficial-fibular-nerve": "Nervo fibular superficial",
  "sural-nerve": "Nervo sural",
  "saphenous-nerve": "Nervo safeno",
  "optic-nerve": "Nervo óptico (II)",
  "oculomotor-nerve": "Nervo oculomotor (III)",
  "trochlear-nerve": "Nervo troclear (IV)",
  "trigeminal-nerve": "Nervo trigêmeo (V)",
  "abducens-nerve": "Nervo abducente (VI)",
  "facial-nerve": "Nervo facial (VII)",
  "vestibulocochlear-nerve": "Nervo vestibulococlear (VIII)",
  "glossopharyngeal-nerve": "Nervo glossofaríngeo (IX)",
  "accessory-nerve": "Nervo acessório (XI)",
  "hypoglossal-nerve": "Nervo hipoglosso (XII)",
  "olfactory-nerve": "Nervo olfatório (I)",
  "brachial-plexus": "Plexo braquial",
  "cervical-plexus": "Plexo cervical",
  "lumbar-plexus": "Plexo lombar",
  "sacral-plexus": "Plexo sacral"
};

// ============================================================================
// CAMADA 2 — TRADUTOR COMPOSICIONAL ANATÔMICO (100% de cobertura dos .glb)
// ============================================================================

interface NounDef {
  pt: string;
  gender: GrammaticalGender;
}

interface AdjDef {
  m: string;
  f?: string;
  mp?: string;
  fp?: string;
  /** Se true, precede o substantivo em português (ex.: ordinais: "Primeiro", "Segunda"). */
  before?: boolean;
}

function inflectAdj(adj: AdjDef, g: GrammaticalGender): string {
  if (g === "m") return adj.m;
  if (g === "f") return adj.f ?? adj.m;
  if (g === "mp") return adj.mp ?? pluralizePt(adj.m);
  return adj.fp ?? pluralizePt(adj.f ?? adj.m);
}

function pluralizePt(word: string): string {
  if (word.endsWith("s")) return word;
  if (word.endsWith("al") || word.endsWith("el") || word.endsWith("ol") || word.endsWith("ul")) {
    return word.slice(0, -1) + "is";
  }
  if (word.endsWith("il")) return word.slice(0, -2) + "is";
  if (word.endsWith("r") || word.endsWith("z")) return word + "es";
  if (word.endsWith("m")) return word.slice(0, -1) + "ns";
  return word + "s";
}

function ofPreposition(gender: GrammaticalGender): string {
  if (gender === "m") return "do";
  if (gender === "f") return "da";
  if (gender === "mp") return "dos";
  return "das";
}

// Substantivos anatômicos principais (head nouns) com gênero gramatical
const HEAD_NOUNS: Record<string, NounDef> = {
  artery: { pt: "artéria", gender: "f" },
  arteries: { pt: "artérias", gender: "fp" },
  vein: { pt: "veia", gender: "f" },
  veins: { pt: "veias", gender: "fp" },
  nerve: { pt: "nervo", gender: "m" },
  nerves: { pt: "nervos", gender: "mp" },
  muscle: { pt: "músculo", gender: "m" },
  muscles: { pt: "músculos", gender: "mp" },
  bone: { pt: "osso", gender: "m" },
  bones: { pt: "ossos", gender: "mp" },
  branch: { pt: "ramo", gender: "m" },
  branches: { pt: "ramos", gender: "mp" },
  node: { pt: "linfonodo", gender: "m" },
  nodes: { pt: "linfonodos", gender: "mp" },
  bursa: { pt: "bolsa", gender: "f" },
  bursae: { pt: "bolsas", gender: "fp" },
  tendon: { pt: "tendão", gender: "m" },
  sheath: { pt: "bainha", gender: "f" },
  sheaths: { pt: "bainhas", gender: "fp" },
  fascia: { pt: "fáscia", gender: "f" },
  ligament: { pt: "ligamento", gender: "m" },
  retinaculum: { pt: "retináculo", gender: "m" },
  aponeurosis: { pt: "aponeurose", gender: "f" },
  cartilage: { pt: "cartilagem", gender: "f" },
  sulcus: { pt: "sulco", gender: "m" },
  sulci: { pt: "sulcos", gender: "mp" },
  gyrus: { pt: "giro", gender: "m" },
  gyri: { pt: "giros", gender: "mp" },
  nucleus: { pt: "núcleo", gender: "m" },
  nuclei: { pt: "núcleos", gender: "mp" },
  plexus: { pt: "plexo", gender: "m" },
  ganglion: { pt: "gânglio", gender: "m" },
  ganglia: { pt: "gânglios", gender: "mp" },
  trunk: { pt: "tronco", gender: "m" },
  division: { pt: "divisão", gender: "f" },
  root: { pt: "raiz", gender: "f" },
  roots: { pt: "raízes", gender: "fp" },
  tract: { pt: "trato", gender: "m" },
  fasciculus: { pt: "fascículo", gender: "m" },
  cord: { pt: "medula", gender: "f" },
  sinus: { pt: "seio", gender: "m" },
  gland: { pt: "glândula", gender: "f" },
  duct: { pt: "ducto", gender: "m" },
  ducts: { pt: "ductos", gender: "mp" },
  bronchus: { pt: "brônquio", gender: "m" },
  lung: { pt: "pulmão", gender: "m" },
  lobe: { pt: "lobo", gender: "m" },
  lobule: { pt: "lóbulo", gender: "m" },
  segment: { pt: "segmento", gender: "m" },
  phalanx: { pt: "falange", gender: "f" },
  rib: { pt: "costela", gender: "f" },
  vertebra: { pt: "vértebra", gender: "f" },
  part: { pt: "parte", gender: "f" },
  parts: { pt: "partes", gender: "fp" },
  head: { pt: "cabeça", gender: "f" },
  body: { pt: "corpo", gender: "m" },
  belly: { pt: "ventre", gender: "m" },
  arch: { pt: "arco", gender: "m" },
  septum: { pt: "septo", gender: "m" },
  layer: { pt: "camada", gender: "f" },
  ventricle: { pt: "ventrículo", gender: "m" },
  atrium: { pt: "átrio", gender: "m" },
  valve: { pt: "valva", gender: "f" },
  leaflet: { pt: "válvula", gender: "f" },
  tooth: { pt: "dente", gender: "m" },
  finger: { pt: "dedo", gender: "m" },
  digit: { pt: "dedo", gender: "m" },
  digits: { pt: "dedos", gender: "mp" },
  hand: { pt: "mão", gender: "f" },
  foot: { pt: "pé", gender: "m" },
  arm: { pt: "braço", gender: "m" },
  forearm: { pt: "antebraço", gender: "m" },
  leg: { pt: "perna", gender: "f" },
  wrist: { pt: "punho", gender: "m" },
  ankle: { pt: "tornozelo", gender: "m" },
  hip: { pt: "quadril", gender: "m" },
  pelvis: { pt: "pelve", gender: "f" },
  liver: { pt: "fígado", gender: "m" },
  kidney: { pt: "rim", gender: "m" },
  stomach: { pt: "estômago", gender: "m" },
  colon: { pt: "cólon", gender: "m" },
  appendix: { pt: "apêndice", gender: "m" },
  omentum: { pt: "omento", gender: "m" },
  mesocolon: { pt: "mesocólon", gender: "m" },
  mucosa: { pt: "mucosa", gender: "f" },
  cavity: { pt: "cavidade", gender: "f" },
  palate: { pt: "palato", gender: "m" },
  uvula: { pt: "úvula", gender: "f" },
  tonsil: { pt: "tonsila", gender: "f" },
  taenia: { pt: "tênia", gender: "f" },
  bladder: { pt: "bexiga", gender: "f" },
  urethra: { pt: "uretra", gender: "f" },
  ureter: { pt: "ureter", gender: "m" },
  penis: { pt: "pênis", gender: "m" },
  testis: { pt: "testículo", gender: "m" },
  epididymis: { pt: "epidídimo", gender: "m" },
  prostate: { pt: "próstata", gender: "f" },
  uterus: { pt: "útero", gender: "m" },
  cervix: { pt: "colo", gender: "m" },
  vagina: { pt: "vagina", gender: "f" },
  ovary: { pt: "ovário", gender: "m" },
  tube: { pt: "tuba", gender: "f" },
  clitoris: { pt: "clitóris", gender: "m" },
  crus: { pt: "ramo", gender: "m" },
  bulb: { pt: "bulbo", gender: "m" },
  vestibule: { pt: "vestíbulo", gender: "m" },
  labium: { pt: "lábio", gender: "m" },
  breast: { pt: "mama", gender: "f" },
  nipple: { pt: "papila mamária", gender: "f" },
  areola: { pt: "aréola", gender: "f" },
  eyeball: { pt: "bulbo do olho", gender: "m" },
  cornea: { pt: "córnea", gender: "f" },
  sclera: { pt: "esclera", gender: "f" },
  iris: { pt: "íris", gender: "f" },
  lens: { pt: "lente", gender: "f" },
  retina: { pt: "retina", gender: "f" },
  cochlea: { pt: "cóclea", gender: "f" },
  membrane: { pt: "membrana", gender: "f" },
  chamber: { pt: "câmara", gender: "f" },
  sac: { pt: "saco", gender: "m" },
  canal: { pt: "canal", gender: "m" },
  canaliculus: { pt: "canalículo", gender: "m" },
  process: { pt: "processo", gender: "m" },
  tuberosity: { pt: "tuberosidade", gender: "f" },
  malleolus: { pt: "maléolo", gender: "m" },
  fossa: { pt: "fossa", gender: "f" },
  horn: { pt: "corno", gender: "m" },
  pole: { pt: "polo", gender: "m" },
  ring: { pt: "anel", gender: "m" },
  network: { pt: "rede", gender: "f" },
  anastomosis: { pt: "anastomose", gender: "f" },
  bifurcation: { pt: "bifurcação", gender: "f" },
  commissure: { pt: "comissura", gender: "f" },
  peduncle: { pt: "pedúnculo", gender: "m" },
  colliculus: { pt: "colículo", gender: "m" },
  stria: { pt: "estria", gender: "f" },
  vermis: { pt: "vérmis", gender: "m" },
  flocculus: { pt: "flóculo", gender: "m" },
  nodule: { pt: "nódulo", gender: "m" },
  pyramid: { pt: "pirâmide", gender: "f" },
  pyramis: { pt: "pirâmide", gender: "f" },
  olive: { pt: "oliva", gender: "f" },
  pons: { pt: "ponte", gender: "f" },
  midbrain: { pt: "mesencéfalo", gender: "m" },
  cerebellum: { pt: "cerebelo", gender: "m" },
  thalamus: { pt: "tálamo", gender: "m" },
  hypothalamus: { pt: "hipotálamo", gender: "m" },
  telencephalon: { pt: "telencéfalo", gender: "m" },
  insula: { pt: "ínsula", gender: "f" },
  hippocampus: { pt: "hipocampo", gender: "m" },
  fornix: { pt: "fórnice", gender: "m" },
  cuneus: { pt: "cúneo", gender: "m" },
  precuneus: { pt: "pré-cúneo", gender: "m" },
  lingula: { pt: "língula", gender: "f" },
  culmen: { pt: "cúlmen", gender: "m" },
  declive: { pt: "declive", gender: "m" },
  folium: { pt: "fólio", gender: "m" },
  tuber: { pt: "túber", gender: "m" },
  habenula: { pt: "habênula", gender: "f" },
  aqueduct: { pt: "aqueduto", gender: "m" },
  matter: { pt: "substância", gender: "f" },
  substance: { pt: "substância", gender: "f" },
  cells: { pt: "células", gender: "fp" },
  fibres: { pt: "fibras", gender: "fp" },
  base: { pt: "base", gender: "f" },
  wing: { pt: "asa", gender: "f" },
  plane: { pt: "plano", gender: "m" },
  ampulla: { pt: "ampola", gender: "f" },
  concha: { pt: "concha", gender: "f" },
  tarsus: { pt: "tarso", gender: "m" },
  trochlea: { pt: "tróclea", gender: "f" },
  sphincter: { pt: "esfíncter", gender: "m" },
  heart: { pt: "coração", gender: "m" },
  aorta: { pt: "aorta", gender: "f" },
  sternum: { pt: "esterno", gender: "m" },
  clavicle: { pt: "clavícula", gender: "f" },
  scapula: { pt: "escápula", gender: "f" },
  humerus: { pt: "úmero", gender: "m" },
  radius: { pt: "rádio", gender: "m" },
  ulna: { pt: "ulna", gender: "f" },
  femur: { pt: "fêmur", gender: "m" },
  patella: { pt: "patela", gender: "f" },
  tibia: { pt: "tíbia", gender: "f" },
  fibula: { pt: "fíbula", gender: "f" },
  talus: { pt: "tálus", gender: "m" },
  calcaneus: { pt: "calcâneo", gender: "m" },
  maxilla: { pt: "maxila", gender: "f" },
  mandible: { pt: "mandíbula", gender: "f" },
  manubrium: { pt: "manúbrio", gender: "m" },
  sacrum: { pt: "sacro", gender: "m" },
  coccyx: { pt: "cóccix", gender: "m" },
  thymus: { pt: "timo", gender: "m" },
  spleen: { pt: "baço", gender: "m" },
  pancreas: { pt: "pâncreas", gender: "m" },
  trachea: { pt: "traqueia", gender: "f" },
  pleura: { pt: "pleura", gender: "f" },
  tongue: { pt: "língua", gender: "f" },
  gingiva: { pt: "gengiva", gender: "f" },
  oesophagus: { pt: "esôfago", gender: "m" },
  duodenum: { pt: "duodeno", gender: "m" },
  jejunum: { pt: "jejuno", gender: "m" },
  ileum: { pt: "íleo", gender: "m" },
  gallbladder: { pt: "vesícula biliar", gender: "f" },
  epiglottis: { pt: "epiglote", gender: "f" },
  vomer: { pt: "vômer", gender: "m" },
  chiasm: { pt: "quiasma", gender: "m" },
  extensors: { pt: "extensores", gender: "mp" },
  interossei: { pt: "músculos interósseos", gender: "mp" },
  interspinales: { pt: "músculos interespinhais", gender: "mp" },
  intertransversarii: { pt: "músculos intertransversários", gender: "mp" },
  rotatores: { pt: "músculos rotadores", gender: "mp" },
  levatores: { pt: "músculos levantadores", gender: "mp" },
  multifidus: { pt: "músculo multífido", gender: "m" },
  masseter: { pt: "músculo masseter", gender: "m" },
  platysma: { pt: "platisma", gender: "m" },
  diaphragm: { pt: "diafragma", gender: "m" },
  sartorius: { pt: "músculo sartório", gender: "m" },
  gracilis: { pt: "músculo grácil", gender: "m" },
  soleus: { pt: "músculo sóleo", gender: "m" },
  plantaris: { pt: "músculo plantar", gender: "m" },
  popliteus: { pt: "músculo poplíteo", gender: "m" },
  pectineus: { pt: "músculo pectíneo", gender: "m" },
  piriformis: { pt: "músculo piriforme", gender: "m" },
  iliacus: { pt: "músculo ilíaco", gender: "m" },
  iliopsoas: { pt: "músculo iliopsoas", gender: "m" },
  psoas: { pt: "músculo psoas", gender: "m" },
  anconeus: { pt: "músculo ancôneo", gender: "m" },
  brachialis: { pt: "músculo braquial", gender: "m" },
  brachioradialis: { pt: "músculo braquiorradial", gender: "m" },
  coracobrachialis: { pt: "músculo coracobraquial", gender: "m" },
  supinator: { pt: "músculo supinador", gender: "m" },
  subclavius: { pt: "músculo subclávio", gender: "m" },
  subscapularis: { pt: "músculo subescapular", gender: "m" },
  supraspinatus: { pt: "músculo supraespinal", gender: "m" },
  infraspinatus: { pt: "músculo infraespinal", gender: "m" },
  trapezius: { pt: "músculo trapézio", gender: "m" },
  deltoid: { pt: "músculo deltoide", gender: "m" },
  gastrocnemius: { pt: "músculo gastrocnêmio", gender: "m" },
  semimembranosus: { pt: "músculo semimembranáceo", gender: "m" },
  semitendinosus: { pt: "músculo semitendíneo", gender: "m" },
  temporalis: { pt: "músculo temporal", gender: "m" },
  temporoparietalis: { pt: "músculo temporoparietal", gender: "m" },
  mentalis: { pt: "músculo mentual", gender: "m" },
  nasalis: { pt: "músculo nasal", gender: "m" },
  procerus: { pt: "músculo prócero", gender: "m" },
  risorius: { pt: "músculo risório", gender: "m" },
  bucinator: { pt: "músculo bucinador", gender: "m" },
  occipitalis: { pt: "músculo occipital", gender: "m" },
  frontalis: { pt: "músculo frontal", gender: "m" },
  genioglossus: { pt: "músculo genioglosso", gender: "m" },
  hyoglossus: { pt: "músculo hioglosso", gender: "m" },
  geniohyoid: { pt: "músculo gênio-hióideo", gender: "m" },
  mylohyoid: { pt: "músculo milo-hióideo", gender: "m" },
  omohyoid: { pt: "músculo omo-hióideo", gender: "m" },
  sternohyoid: { pt: "músculo esterno-hióideo", gender: "m" },
  sternothyroid: { pt: "músculo esternotireóideo", gender: "m" },
  thyrohyoid: { pt: "músculo tíreo-hióideo", gender: "m" },
  stylohyoid: { pt: "músculo estilo-hióideo", gender: "m" },
  stylopharyngeus: { pt: "músculo estilofaríngeo", gender: "m" },
  palatopharyngeus: { pt: "músculo palatofaríngeo", gender: "m" },
  cricothyroid: { pt: "músculo cricotireóideo", gender: "m" },
  sternocleidomastoid: { pt: "músculo esternocleidomastoideo", gender: "m" },
  coccygeus: { pt: "músculo coccígeo", gender: "m" },
  iliococcygeus: { pt: "músculo iliococcígeo", gender: "m" },
  pubococcygeus: { pt: "músculo pubococcígeo", gender: "m" },
  pyramidalis: { pt: "músculo piramidal", gender: "m" },
  splenius: { pt: "músculo esplênio", gender: "m" },
  semispinalis: { pt: "músculo semiespinal", gender: "m" },
  spinalis: { pt: "músculo espinal", gender: "m" },
  longissimus: { pt: "músculo longuíssimo", gender: "m" },
  iliocostalis: { pt: "músculo iliocostal", gender: "m" },
  serratus: { pt: "músculo serrátil", gender: "m" },
  scalenus: { pt: "músculo escaleno", gender: "m" },
  gluteus: { pt: "músculo glúteo", gender: "m" },
  gemellus: { pt: "músculo gêmeo", gender: "m" },
  vastus: { pt: "músculo vasto", gender: "m" },
  palmaris: { pt: "músculo palmar", gender: "m" },
  tibialis: { pt: "músculo tibial", gender: "m" },
  fibularis: { pt: "músculo fibular", gender: "m" },
  pectoralis: { pt: "músculo peitoral", gender: "m" },
  biceps: { pt: "músculo bíceps", gender: "m" },
  triceps: { pt: "músculo tríceps", gender: "m" },
  quadratus: { pt: "músculo quadrado", gender: "m" },
  rectus: { pt: "músculo reto", gender: "m" },
  obliquus: { pt: "músculo oblíquo", gender: "m" },
  transversus: { pt: "músculo transverso", gender: "m" },
  extensor: { pt: "músculo extensor", gender: "m" },
  flexor: { pt: "músculo flexor", gender: "m" },
  abductor: { pt: "músculo abdutor", gender: "m" },
  adductor: { pt: "músculo adutor", gender: "m" },
  opponens: { pt: "músculo oponente", gender: "m" },
  levator: { pt: "músculo levantador", gender: "m" },
  depressor: { pt: "músculo abaixador", gender: "m" },
  pronator: { pt: "músculo pronador", gender: "m" },
  constrictor: { pt: "músculo constritor", gender: "m" },
  orbicularis: { pt: "músculo orbicular", gender: "m" },
  tensor: { pt: "músculo tensor", gender: "m" },
  corrugator: { pt: "músculo corrugador", gender: "m" },
  zygomaticus: { pt: "músculo zigomático", gender: "m" },
  digastric: { pt: "músculo digástrico", gender: "m" },
  lumbrical: { pt: "músculo lumbrical", gender: "m" },
  latissimus: { pt: "músculo latíssimo", gender: "m" },
  rhomboid: { pt: "músculo romboide", gender: "m" },
  obturator: { pt: "músculo obturador", gender: "m" },
  teres: { pt: "músculo redondo", gender: "m" }
};

// Adjetivos e qualificadores anatômicos (com flexão de gênero/número)
const ADJECTIVES: Record<string, AdjDef> = {
  // Direções e posições
  superior: { m: "superior", f: "superior", mp: "superiores", fp: "superiores" },
  inferior: { m: "inferior", f: "inferior", mp: "inferiores", fp: "inferiores" },
  anterior: { m: "anterior", f: "anterior", mp: "anteriores", fp: "anteriores" },
  posterior: { m: "posterior", f: "posterior", mp: "posteriores", fp: "posteriores" },
  medial: { m: "medial", f: "medial", mp: "mediais", fp: "mediais" },
  lateral: { m: "lateral", f: "lateral", mp: "laterais", fp: "laterais" },
  middle: { m: "médio", f: "média", mp: "médios", fp: "médias" },
  median: { m: "mediano", f: "mediana", mp: "medianos", fp: "medianas" },
  intermediate: { m: "intermédio", f: "intermédia", mp: "intermédios", fp: "intermédias" },
  central: { m: "central", f: "central", mp: "centrais", fp: "centrais" },
  proximal: { m: "proximal", f: "proximal", mp: "proximais", fp: "proximais" },
  distal: { m: "distal", f: "distal", mp: "distais", fp: "distais" },
  superficial: { m: "superficial", f: "superficial", mp: "superficiais", fp: "superficiais" },
  deep: { m: "profundo", f: "profunda", mp: "profundos", fp: "profundas" },
  external: { m: "externo", f: "externa", mp: "externos", fp: "externas" },
  internal: { m: "interno", f: "interna", mp: "internos", fp: "internas" },
  innermost: { m: "íntimo", f: "íntima", mp: "íntimos", fp: "íntimas" },
  dorsal: { m: "dorsal", f: "dorsal", mp: "dorsais", fp: "dorsais" },
  ventral: { m: "ventral", f: "ventral", mp: "ventrais", fp: "ventrais" },
  palmar: { m: "palmar", f: "palmar", mp: "palmares", fp: "palmares" },
  plantar: { m: "plantar", f: "plantar", mp: "plantares", fp: "plantares" },
  upper: { m: "superior", f: "superior", mp: "superiores", fp: "superiores" },
  lower: { m: "inferior", f: "inferior", mp: "inferiores", fp: "inferiores" },
  left: { m: "esquerdo", f: "esquerda", mp: "esquerdos", fp: "esquerdas" },
  right: { m: "direito", f: "direita", mp: "direitos", fp: "direitas" },
  ascending: { m: "ascendente", f: "ascendente", mp: "ascendentes", fp: "ascendentes" },
  descending: { m: "descendente", f: "descendente", mp: "descendentes", fp: "descendentes" },
  transverse: { m: "transverso", f: "transversa", mp: "transversos", fp: "transversas" },
  oblique: { m: "oblíquo", f: "oblíqua", mp: "oblíquos", fp: "oblíquas" },
  straight: { m: "reto", f: "reta", mp: "retos", fp: "retas" },
  vertical: { m: "vertical", f: "vertical", mp: "verticais", fp: "verticais" },
  horizont: { m: "horizontal", f: "horizontal", mp: "horizontais", fp: "horizontais" },
  horizontal: { m: "horizontal", f: "horizontal", mp: "horizontais", fp: "horizontais" },
  circular: { m: "circular", f: "circular", mp: "circulares", fp: "circulares" },
  circumflex: { m: "circunflexo", f: "circunflexa", mp: "circunflexos", fp: "circunflexas" },
  recurrent: { m: "recorrente", f: "recorrente", mp: "recorrentes", fp: "recorrentes" },
  perforating: { m: "perfurante", f: "perfurante", mp: "perfurantes", fp: "perfurantes" },
  communicating: { m: "comunicante", f: "comunicante", mp: "comunicantes", fp: "comunicantes" },
  collateral: { m: "colateral", f: "colateral", mp: "colaterais", fp: "colaterais" },
  marginal: { m: "marginal", f: "marginal", mp: "marginais", fp: "marginais" },
  superolateral: { m: "superolateral", f: "superolateral", mp: "superolaterais", fp: "superolaterais" },
  superomedial: { m: "superomedial", f: "superomedial", mp: "superomediais", fp: "superomediais" },
  anteromedial: { m: "anteromedial", f: "anteromedial", mp: "anteromediais", fp: "anteromediais" },
  posterolateral: { m: "posterolateral", f: "posterolateral", mp: "posterolaterais", fp: "posterolaterais" },
  posteroventral: { m: "posteroventral", f: "posteroventral", mp: "posteroventrais", fp: "posteroventrais" },
  inferolateral: { m: "inferolateral", f: "inferolateral", mp: "inferolaterais", fp: "inferolaterais" },
  apicoposterior: { m: "apicoposterior", f: "apicoposterior", mp: "apicoposteriores", fp: "apicoposteriores" },
  intermediolateral: { m: "intermediolateral", f: "intermediolateral", mp: "intermediolaterais", fp: "intermediolaterais" },
  intermediomedial: { m: "intermediomedial", f: "intermediomedial", mp: "intermediomediais", fp: "intermediomediais" },

  // Tamanho / grau / forma
  major: { m: "maior", f: "maior", mp: "maiores", fp: "maiores" },
  minor: { m: "menor", f: "menor", mp: "menores", fp: "menores" },
  greater: { m: "maior", f: "maior", mp: "maiores", fp: "maiores" },
  lesser: { m: "menor", f: "menor", mp: "menores", fp: "menores" },
  great: { m: "magno", f: "magna", mp: "magnos", fp: "magnas" },
  small: { m: "parvo", f: "parva", mp: "parvos", fp: "parvas" },
  long: { m: "longo", f: "longa", mp: "longos", fp: "longas" },
  short: { m: "curto", f: "curta", mp: "curtos", fp: "curtas" },
  longus: { m: "longo", f: "longa", mp: "longos", fp: "longas" },
  longi: { m: "longos", f: "longas", mp: "longos", fp: "longas" },
  brevis: { m: "curto", f: "curta", mp: "curtos", fp: "curtas" },
  breves: { m: "curtos", f: "curtas", mp: "curtos", fp: "curtas" },
  maximus: { m: "máximo", f: "máxima", mp: "máximos", fp: "máximas" },
  medius: { m: "médio", f: "média", mp: "médios", fp: "médias" },
  minimus: { m: "mínimo", f: "mínima", mp: "mínimos", fp: "mínimas" },
  magnus: { m: "magno", f: "magna", mp: "magnos", fp: "magnas" },
  majus: { m: "maior", f: "maior", mp: "maiores", fp: "maiores" },
  minus: { m: "menor", f: "menor", mp: "menores", fp: "menores" },
  tertius: { m: "terceiro", f: "terceira", mp: "terceiros", fp: "terceiras" },
  profundus: { m: "profundo", f: "profunda", mp: "profundos", fp: "profundas" },
  superficialis: { m: "superficial", f: "superficial", mp: "superficiais", fp: "superficiais" },
  internus: { m: "interno", f: "interna", mp: "internos", fp: "internas" },
  externus: { m: "externo", f: "externa", mp: "externos", fp: "externas" },
  lateralis: { m: "lateral", f: "lateral", mp: "laterais", fp: "laterais" },
  medialis: { m: "medial", f: "medial", mp: "mediais", fp: "mediais" },
  intermedius: { m: "intermédio", f: "intermédia", mp: "intermédios", fp: "intermédias" },
  proprius: { m: "próprio", f: "própria", mp: "próprios", fp: "próprias" },
  proper: { m: "próprio", f: "própria", mp: "próprios", fp: "próprias" },
  common: { m: "comum", f: "comum", mp: "comuns", fp: "comuns" },
  main: { m: "principal", f: "principal", mp: "principais", fp: "principais" },
  accessory: { m: "acessório", f: "acessória", mp: "acessórios", fp: "acessórias" },
  supreme: { m: "supremo", f: "suprema", mp: "supremos", fp: "supremas" },
  free: { m: "livre", f: "livre", mp: "livres", fp: "livres" },
  soft: { m: "mole", f: "mole", mp: "moles", fp: "moles" },
  white: { m: "branco", f: "branca", mp: "brancos", fp: "brancas" },
  red: { m: "rubro", f: "rubra", mp: "rubros", fp: "rubras" },
  round: { m: "redondo", f: "redonda", mp: "redondos", fp: "redondas" },
  triangular: { m: "triangular", f: "triangular", mp: "triangulares", fp: "triangulares" },
  quadrangular: { m: "quadrangular", f: "quadrangular", mp: "quadrangulares", fp: "quadrangulares" },
  cruciform: { m: "cruciforme", f: "cruciforme", mp: "cruciformes", fp: "cruciformes" },
  semilunar: { m: "semilunar", f: "semilunar", mp: "semilunares", fp: "semilunares" },
  arcuate: { m: "arqueado", f: "arqueada", mp: "arqueados", fp: "arqueadas" },
  vermiform: { m: "vermiforme", f: "vermiforme", mp: "vermiformes", fp: "vermiformes" },
  biventral: { m: "biventral", f: "biventral", mp: "biventrais", fp: "biventrais" },
  solitary: { m: "solitário", f: "solitária", mp: "solitários", fp: "solitárias" },
  ambiguus: { m: "ambíguo", f: "ambígua", mp: "ambíguos", fp: "ambíguas" },
  gracile: { m: "grácil", f: "grácil", mp: "gráceis", fp: "gráceis" },
  cuneate: { m: "cuneiforme", f: "cuneiforme", mp: "cuneiformes", fp: "cuneiformes" },
  lentiform: { m: "lentiforme", f: "lentiforme", mp: "lentiformes", fp: "lentiformes" },
  caudate: { m: "caudado", f: "caudada", mp: "caudados", fp: "caudadas" },
  amygdaloid: { m: "amigdaloide", f: "amigdaloide", mp: "amigdaloides", fp: "amigdaloides" },
  mamillary: { m: "mamilar", f: "mamilar", mp: "mamilares", fp: "mamilares" },
  papillary: { m: "papilar", f: "papilar", mp: "papilares", fp: "papilares" },
  striate: { m: "estriado", f: "estriada", mp: "estriados", fp: "estriadas" },
  reticular: { m: "reticular", f: "reticular", mp: "reticulares", fp: "reticulares" },
  pellucidum: { m: "pelúcido", f: "pelúcida", mp: "pelúcidos", fp: "pelúcidas" },
  sesamoid: { m: "sesamoide", f: "sesamoide", mp: "sesamoides", fp: "sesamoides" },
  cuneiform: { m: "cuneiforme", f: "cuneiforme", mp: "cuneiformes", fp: "cuneiformes" },
  cuboid: { m: "cuboide", f: "cuboide", mp: "cuboides", fp: "cuboides" },
  corniculate: { m: "corniculado", f: "corniculada", mp: "corniculados", fp: "corniculadas" },
  shaped: { m: "em forma de", f: "em forma de", mp: "em forma de", fp: "em forma de" },

  // Ordinais (precedem o substantivo em português)
  first: { m: "primeiro", f: "primeira", mp: "primeiros", fp: "primeiras", before: true },
  second: { m: "segundo", f: "segunda", mp: "segundos", fp: "segundas", before: true },
  third: { m: "terceiro", f: "terceira", mp: "terceiros", fp: "terceiras", before: true },
  fourth: { m: "quarto", f: "quarta", mp: "quartos", fp: "quartas", before: true },
  fifth: { m: "quinto", f: "quinta", mp: "quintos", fp: "quintais", before: true },
  sixth: { m: "sexto", f: "sexta", mp: "sextos", fp: "sextas", before: true },
  seventh: { m: "sétimo", f: "sétima", mp: "sétimos", fp: "sétimas", before: true },
  eighth: { m: "oitavo", f: "oitava", mp: "oitavos", fp: "oitavas", before: true },
  ninth: { m: "nono", f: "nona", mp: "nonos", fp: "nonas", before: true },
  tenth: { m: "décimo", f: "décima", mp: "décimos", fp: "décimas", before: true },
  eleventh: { m: "décimo primeiro", f: "décima primeira", mp: "décimos primeiros", fp: "décimas primeiras", before: true },
  twelfth: { m: "décimo segundo", f: "décima segunda", mp: "décimos segundos", fp: "décimas segundas", before: true },

  // Adjetivos anatômicos regionais e sistêmicos
  abdominal: { m: "abdominal", f: "abdominal", mp: "abdominais", fp: "abdominais" },
  acromial: { m: "acromial", f: "acromial", mp: "acromiais", fp: "acromiais" },
  adipose: { m: "adiposo", f: "adiposa", mp: "adiposos", fp: "adiposas" },
  alar: { m: "alar", f: "alar", mp: "alares", fp: "alares" },
  alveolar: { m: "alveolar", f: "alveolar", mp: "alveolares", fp: "alveolares" },
  anal: { m: "anal", f: "anal", mp: "anais", fp: "anais" },
  angular: { m: "angular", f: "angular", mp: "angulares", fp: "angulares" },
  anorectal: { m: "anorretal", f: "anorretal", mp: "anorretais", fp: "anorretais" },
  anserine: { m: "anserino", f: "anserina", mp: "anserinos", fp: "anserinas" },
  antebrachial: { m: "antebraquial", f: "antebraquial", mp: "antebraquiais", fp: "antebraquiais" },
  aortic: { m: "aórtico", f: "aórtica", mp: "aórticos", fp: "aórticas" },
  apical: { m: "apical", f: "apical", mp: "apicais", fp: "apicais" },
  appendicular: { m: "apendicular", f: "apendicular", mp: "apendiculares", fp: "apendiculares" },
  arterial: { m: "arterial", f: "arterial", mp: "arteriais", fp: "arteriais" },
  arytenoid: { m: "aritenóideo", f: "aritenóidea", mp: "aritenóideos", fp: "aritenóideas" },
  atrioventricular: { m: "atrioventricular", f: "atrioventricular", mp: "atrioventriculares", fp: "atrioventriculares" },
  auditory: { m: "auditivo", f: "auditiva", mp: "auditivos", fp: "auditivas" },
  auricular: { m: "auricular", f: "auricular", mp: "auriculares", fp: "auriculares" },
  axillary: { m: "axilar", f: "axilar", mp: "axilares", fp: "axilares" },
  azygos: { m: "ázigo", f: "ázigo", mp: "ázigos", fp: "ázigos" },
  basal: { m: "basal", f: "basal", mp: "basais", fp: "basais" },
  basilar: { m: "basilar", f: "basilar", mp: "basilares", fp: "basilares" },
  basilic: { m: "basílico", f: "basílica", mp: "basílicos", fp: "basílicas" },
  bicipitoradial: { m: "bicipitorradial", f: "bicipitorradial", mp: "bicipitorradiais", fp: "bicipitorradiais" },
  bile: { m: "biliar", f: "biliar", mp: "biliares", fp: "biliares" },
  brachial: { m: "braquial", f: "braquial", mp: "braquiais", fp: "braquiais" },
  brachiocephalic: { m: "braquiocefálico", f: "braquiocefálica", mp: "braquiocefálicos", fp: "braquiocefálicas" },
  buccal: { m: "bucal", f: "bucal", mp: "bucais", fp: "bucais" },
  calcaneal: { m: "calcâneo", f: "calcânea", mp: "calcâneos", fp: "calcâneas" },
  calcarine: { m: "calcarino", f: "calcarina", mp: "calcarinos", fp: "calcarinas" },
  callosomarginal: { m: "calosomarginal", f: "calosomarginal", mp: "calosomarginais", fp: "calosomarginais" },
  canine: { m: "canino", f: "canina", mp: "caninos", fp: "caninas" },
  cardiac: { m: "cardíaco", f: "cardíaca", mp: "cardíacos", fp: "cardíacas" },
  carotid: { m: "carótico", f: "carótida", mp: "caróticos", fp: "carótidas" },
  carpal: { m: "carpal", f: "carpal", mp: "carpais", fp: "carpais" },
  caval: { m: "caval", f: "caval", mp: "cavais", fp: "cavais" },
  cavernous: { m: "cavernoso", f: "cavernosa", mp: "cavernosos", fp: "cavernosas" },
  cavernosum: { m: "cavernoso", f: "cavernosa", mp: "cavernosos", fp: "cavernosas" },
  cephalic: { m: "cefálico", f: "cefálica", mp: "cefálicos", fp: "cefálicas" },
  cerebellar: { m: "cerebelar", f: "cerebelar", mp: "cerebelares", fp: "cerebelares" },
  cerebral: { m: "cerebral", f: "cerebral", mp: "cerebrais", fp: "cerebrais" },
  cervical: { m: "cervical", f: "cervical", mp: "cervicais", fp: "cervicais" },
  choroid: { m: "corióideo", f: "corióidea", mp: "corióideos", fp: "corióideas" },
  ciliary: { m: "ciliar", f: "ciliar", mp: "ciliares", fp: "ciliares" },
  cingulate: { m: "do cíngulo", f: "do cíngulo", mp: "do cíngulo", fp: "do cíngulo" },
  clavicular: { m: "clavicular", f: "clavicular", mp: "claviculares", fp: "claviculares" },
  clavipectoral: { m: "clavipeitoral", f: "clavipeitoral", mp: "clavipeitorais", fp: "clavipeitorais" },
  cochlear: { m: "coclear", f: "coclear", mp: "cocleares", fp: "cocleares" },
  coeliac: { m: "celíaco", f: "celíaca", mp: "celíacos", fp: "celíacas" },
  colic: { m: "cólico", f: "cólica", mp: "cólicos", fp: "cólicas" },
  coracobrachial: { m: "coracobraquial", f: "coracobraquial", mp: "coracobraquiais", fp: "coracobraquiais" },
  coronary: { m: "coronário", f: "coronária", mp: "coronários", fp: "coronárias" },
  corticospinal: { m: "corticospinal", f: "corticospinal", mp: "corticospinais", fp: "corticospinais" },
  costal: { m: "costal", f: "costal", mp: "costais", fp: "costais" },
  costocervical: { m: "costocervical", f: "costocervical", mp: "costocervicais", fp: "costocervicais" },
  cricoid: { m: "cricóideo", f: "cricóidea", mp: "cricóideos", fp: "cricóideas" },
  crural: { m: "crural", f: "crural", mp: "crurais", fp: "crurais" },
  cubital: { m: "cubital", f: "cubital", mp: "cubitais", fp: "cubitais" },
  cutaneous: { m: "cutâneo", f: "cutânea", mp: "cutâneos", fp: "cutâneas" },
  cystic: { m: "cístico", f: "cística", mp: "císticos", fp: "císticas" },
  diaphragmatic: { m: "diafragmático", f: "diafragmática", mp: "diafragmáticos", fp: "diafragmáticas" },
  digital: { m: "digital", f: "digital", mp: "digitais", fp: "digitais" },
  ejaculatory: { m: "ejaculatório", f: "ejaculatória", mp: "ejaculatórios", fp: "ejaculatórias" },
  epicranial: { m: "epicrânico", f: "epicrânica", mp: "epicrânicos", fp: "epicrânicas" },
  epigastric: { m: "epigástrico", f: "epigástrica", mp: "epigástricos", fp: "epigástricas" },
  epiglottic: { m: "epiglótico", f: "epiglótica", mp: "epiglóticos", fp: "epiglóticas" },
  ethmoid: { m: "etmoidal", f: "etmoidal", mp: "etmoidais", fp: "etmoidais" },
  ethmoidal: { m: "etmoidal", f: "etmoidal", mp: "etmoidais", fp: "etmoidais" },
  facial: { m: "facial", f: "facial", mp: "faciais", fp: "faciais" },
  femoral: { m: "femoral", f: "femoral", mp: "femorais", fp: "femorais" },
  fibrous: { m: "fibroso", f: "fibrosa", mp: "fibrosos", fp: "fibrosas" },
  fibular: { m: "fibular", f: "fibular", mp: "fibulares", fp: "fibulares" },
  frontal: { m: "frontal", f: "frontal", mp: "frontais", fp: "frontais" },
  frontobasal: { m: "frontobasal", f: "frontobasal", mp: "frontobasais", fp: "frontobasais" },
  frontomarginal: { m: "frontomarginal", f: "frontomarginal", mp: "frontomarginais", fp: "frontomarginais" },
  frontopolar: { m: "frontopolar", f: "frontopolar", mp: "frontopolares", fp: "frontopolares" },
  gastric: { m: "gástrico", f: "gástrica", mp: "gástricos", fp: "gástricas" },
  gastroduodenal: { m: "gastroduodenal", f: "gastroduodenal", mp: "gastroduodenais", fp: "gastroduodenais" },
  geniculate: { m: "geniculado", f: "geniculada", mp: "geniculados", fp: "geniculadas" },
  genicular: { m: "genicular", f: "genicular", mp: "geniculares", fp: "geniculares" },
  genital: { m: "genital", f: "genital", mp: "genitais", fp: "genitais" },
  genitofemoral: { m: "genitofemoral", f: "genitofemoral", mp: "genitofemorais", fp: "genitofemorais" },
  glossopharyngeal: { m: "glossofaríngeo", f: "glossofaríngea", mp: "glossofaríngeos", fp: "glossofaríngeas" },
  gluteal: { m: "glúteo", f: "glútea", mp: "glúteos", fp: "glúteas" },
  hepatic: { m: "hepático", f: "hepática", mp: "hepáticos", fp: "hepáticas" },
  hippocampal: { m: "hipocampal", f: "hipocampal", mp: "hipocampais", fp: "hipocampais" },
  humeral: { m: "umeral", f: "umeral", mp: "umerais", fp: "umerais" },
  hyoid: { m: "hióideo", f: "hióidea", mp: "hióideos", fp: "hióideas" },
  hypoglossal: { m: "hipoglosso", f: "hipoglossa", mp: "hipoglossos", fp: "hipoglossas" },
  ileal: { m: "ileal", f: "ileal", mp: "ileais", fp: "ileais" },
  ileocolic: { m: "ileocólico", f: "ileocólica", mp: "ileocólicos", fp: "ileocólicas" },
  iliac: { m: "ilíaco", f: "ilíaca", mp: "ilíacos", fp: "ilíacas" },
  iliohypogastric: { m: "ílio-hipogástrico", f: "ílio-hipogástrica", mp: "ílio-hipogástricos", fp: "ílio-hipogástricas" },
  iliolumbar: { m: "iliolombar", f: "iliolombar", mp: "iliolombares", fp: "iliolombares" },
  iliopectineal: { m: "iliopectíneo", f: "iliopectínea", mp: "iliopectíneos", fp: "iliopectíneas" },
  iliotibial: { m: "iliotibial", f: "iliotibial", mp: "iliotibiais", fp: "iliotibiais" },
  incisor: { m: "incisivo", f: "incisiva", mp: "incisivos", fp: "incisivas" },
  infraclavicular: { m: "infraclavicular", f: "infraclavicular", mp: "infraclaviculares", fp: "infraclaviculares" },
  infrapatellar: { m: "infrapatelar", f: "infrapatelar", mp: "infrapatelares", fp: "infrapatelares" },
  inguinal: { m: "inguinal", f: "inguinal", mp: "inguinais", fp: "inguinais" },
  insular: { m: "insular", f: "insular", mp: "insulares", fp: "insulares" },
  intercapitular: { m: "intercapitular", f: "intercapitular", mp: "intercapitulares", fp: "intercapitulares" },
  intercavernous: { m: "intercavernoso", f: "intercavernosa", mp: "intercavernosos", fp: "intercavernosas" },
  intercostal: { m: "intercostal", f: "intercostal", mp: "intercostais", fp: "intercostais" },
  intermuscular: { m: "intermuscular", f: "intermuscular", mp: "intermusculares", fp: "intermusculares" },
  interosseous: { m: "interósseo", f: "interóssea", mp: "interósseos", fp: "interósseas" },
  interpectoral: { m: "interpeitoral", f: "interpeitoral", mp: "interpeitorais", fp: "interpeitorais" },
  interpeduncular: { m: "interpeduncular", f: "interpeduncular", mp: "interpedunculares", fp: "interpedunculares" },
  intertubercular: { m: "intertubercular", f: "intertubercular", mp: "intertuberculares", fp: "intertuberculares" },
  interventricular: { m: "interventricular", f: "interventricular", mp: "interventriculares", fp: "interventriculares" },
  intestinal: { m: "intestinal", f: "intestinal", mp: "intestinais", fp: "intestinais" },
  intraglandular: { m: "intraglandular", f: "intraglandular", mp: "intraglandulares", fp: "intraglandulares" },
  intraparietal: { m: "intraparietal", f: "intraparietal", mp: "intraparietais", fp: "intraparietais" },
  intrapulmonary: { m: "intrapulmonar", f: "intrapulmonar", mp: "intrapulmonares", fp: "intrapulmonares" },
  intrarenal: { m: "intrarrenal", f: "intrarrenal", mp: "intrarrenais", fp: "intrarrenais" },
  investing: { m: "de revestimento", f: "de revestimento", mp: "de revestimento", fp: "de revestimento" },
  jugular: { m: "jugular", f: "jugular", mp: "jugulares", fp: "jugulares" },
  jugulodigastric: { m: "jugulodigástrico", f: "jugulodigástrica", mp: "jugulodigástricos", fp: "jugulodigástricas" },
  labial: { m: "labial", f: "labial", mp: "labiais", fp: "labiais" },
  lacrimal: { m: "lacrimal", f: "lacrimal", mp: "lacrimais", fp: "lacrimais" },
  lactiferous: { m: "lactífero", f: "lactífera", mp: "lactíferos", fp: "lactíferas" },
  lacunar: { m: "lacunar", f: "lacunar", mp: "lacunares", fp: "lacunares" },
  lingual: { m: "lingual", f: "lingual", mp: "linguais", fp: "linguais" },
  lingular: { m: "lingular", f: "lingular", mp: "lingulares", fp: "lingulares" },
  lobar: { m: "lobar", f: "lobar", mp: "lobares", fp: "lobares" },
  lumbar: { m: "lombar", f: "lombar", mp: "lombares", fp: "lombares" },
  lunate: { m: "semilunar", f: "semilunar", mp: "semilunares", fp: "semilunares" },
  mammary: { m: "mamário", f: "mamária", mp: "mamários", fp: "mamárias" },
  mandibular: { m: "mandibular", f: "mandibular", mp: "mandibulares", fp: "mandibulares" },
  masseteric: { m: "massetérico", f: "massetérica", mp: "massetéricos", fp: "massetéricas" },
  mastoid: { m: "mastoideo", f: "mastoidea", mp: "mastoideos", fp: "mastoideas" },
  maxillary: { m: "maxilar", f: "maxilar", mp: "maxilares", fp: "maxilares" },
  medullaris: { m: "medular", f: "medular", mp: "medulares", fp: "medulares" },
  meningeal: { m: "meníngeo", f: "meníngea", mp: "meníngeos", fp: "meníngeas" },
  mental: { m: "mentual", f: "mentual", mp: "mentuais", fp: "mentuais" },
  mesenteric: { m: "mesentérico", f: "mesentérica", mp: "mesentéricos", fp: "mesentéricas" },
  mesocolic: { m: "mesocólico", f: "mesocólica", mp: "mesocólicos", fp: "mesocólicas" },
  metacarpal: { m: "metacarpal", f: "metacarpal", mp: "metacarpais", fp: "metacarpais" },
  metatarsal: { m: "metatarsal", f: "metatarsal", mp: "metatarsais", fp: "metatarsais" },
  molar: { m: "molar", f: "molar", mp: "molares", fp: "molares" },
  motor: { m: "motor", f: "motora", mp: "motores", fp: "motoras" },
  muscular: { m: "muscular", f: "muscular", mp: "musculares", fp: "musculares" },
  musculocutaneous: { m: "musculocutâneo", f: "musculocutânea", mp: "musculocutâneos", fp: "musculocutâneas" },
  musculophrenic: { m: "musculofrênico", f: "musculofrênica", mp: "musculofrênicos", fp: "musculofrênicas" },
  nasal: { m: "nasal", f: "nasal", mp: "nasais", fp: "nasais" },
  nasolabial: { m: "nasolabial", f: "nasolabial", mp: "nasolabiais", fp: "nasolabiais" },
  nasolacrimal: { m: "nasolacrimal", f: "nasolacrimal", mp: "nasolacrimais", fp: "nasolacrimais" },
  nervous: { m: "nervoso", f: "nervosa", mp: "nervosos", fp: "nervosas" },
  occipital: { m: "occipital", f: "occipital", mp: "occipitais", fp: "occipitais" },
  occipitotemporal: { m: "occipitotemporal", f: "occipitotemporal", mp: "occipitotemporais", fp: "occipitotemporais" },
  oculomotor: { m: "oculomotor", f: "oculomotora", mp: "oculomotores", fp: "oculomotoras" },
  oesophageal: { m: "esofágico", f: "esofágica", mp: "esofágicos", fp: "esofágicas" },
  olfactory: { m: "olfatório", f: "olfatória", mp: "olfatórios", fp: "olfatórias" },
  omental: { m: "omental", f: "omental", mp: "omentais", fp: "omentais" },
  opercular: { m: "opercular", f: "opercular", mp: "operculares", fp: "operculares" },
  ophthalmic: { m: "oftálmico", f: "oftálmica", mp: "oftálmicos", fp: "oftálmicas" },
  optic: { m: "óptico", f: "óptica", mp: "ópticos", fp: "ópticas" },
  orbital: { m: "orbital", f: "orbital", mp: "orbitais", fp: "orbitais" },
  orbitofrontal: { m: "orbitofrontal", f: "orbitofrontal", mp: "orbitofrontais", fp: "orbitofrontais" },
  ovarian: { m: "ovárico", f: "ovárica", mp: "ováricos", fp: "ováricas" },
  palatine: { m: "palatino", f: "palatina", mp: "palatinos", fp: "palatinas" },
  palpebral: { m: "palpebral", f: "palpebral", mp: "palpebrais", fp: "palpebrais" },
  pancreatic: { m: "pancreático", f: "pancreática", mp: "pancreáticos", fp: "pancreáticas" },
  pancreaticoduodenal: { m: "pancreaticoduodenal", f: "pancreaticoduodenal", mp: "pancreaticoduodenais", fp: "pancreaticoduodenais" },
  paracentral: { m: "paracentral", f: "paracentral", mp: "paracentrais", fp: "paracentrais" },
  paracolic: { m: "paracólico", f: "paracólica", mp: "paracólicos", fp: "paracólicas" },
  parahippocampal: { m: "para-hipocampal", f: "para-hipocampal", mp: "para-hipocampais", fp: "para-hipocampais" },
  pararectal: { m: "pararretal", f: "pararretal", mp: "pararretais", fp: "pararretais" },
  parasternal: { m: "paraesternal", f: "paraesternal", mp: "paraesternais", fp: "paraesternais" },
  parathyroid: { m: "paratireóideo", f: "paratireóidea", mp: "paratireóideos", fp: "paratireóideas" },
  paratracheal: { m: "paratraqueal", f: "paratraqueal", mp: "paratraqueais", fp: "paratraqueais" },
  parietal: { m: "parietal", f: "parietal", mp: "parietais", fp: "parietais" },
  parotid: { m: "parotídeo", f: "parotídea", mp: "parotídeos", fp: "parotídeas" },
  patellar: { m: "patelar", f: "patelar", mp: "patelares", fp: "patelares" },
  pectoral: { m: "peitoral", f: "peitoral", mp: "peitorais", fp: "peitorais" },
  pericallosal: { m: "pericaloso", f: "pericalosa", mp: "pericalosos", fp: "pericalosas" },
  pericardial: { m: "pericárdico", f: "pericárdica", mp: "pericárdicos", fp: "pericárdicas" },
  petrosal: { m: "petroso", f: "petrosa", mp: "petrosos", fp: "petrosas" },
  pharyngeal: { m: "faríngeo", f: "faríngea", mp: "faríngeos", fp: "faríngeas" },
  phrenic: { m: "frênico", f: "frênica", mp: "frênicos", fp: "frênicas" },
  pineal: { m: "pineal", f: "pineal", mp: "pineais", fp: "pineais" },
  pontine: { m: "pontino", f: "pontina", mp: "pontinos", fp: "pontinas" },
  popliteal: { m: "poplíteo", f: "poplítea", mp: "poplíteos", fp: "poplíteas" },
  portal: { m: "porta", f: "porta", mp: "porta", fp: "porta" },
  postcentral: { m: "pós-central", f: "pós-central", mp: "pós-centrais", fp: "pós-centrais" },
  postvesical: { m: "pós-vesical", f: "pós-vesical", mp: "pós-vesicais", fp: "pós-vesicais" },
  precaecal: { m: "pré-cecal", f: "pré-cecal", mp: "pré-cecais", fp: "pré-cecais" },
  precaval: { m: "pré-caval", f: "pré-caval", mp: "pré-cavais", fp: "pré-cavais" },
  precentral: { m: "pré-central", f: "pré-central", mp: "pré-centrais", fp: "pré-centrais" },
  prefrontal: { m: "pré-frontal", f: "pré-frontal", mp: "pré-frontais", fp: "pré-frontais" },
  premolar: { m: "pré-molar", f: "pré-molar", mp: "pré-molares", fp: "pré-molares" },
  prepatellar: { m: "pré-patelar", f: "pré-patelar", mp: "pré-patelares", fp: "pré-patelares" },
  prepericardial: { m: "pré-pericárdico", f: "pré-pericárdica", mp: "pré-pericárdicos", fp: "pré-pericárdicas" },
  pretracheal: { m: "pré-traqueal", f: "pré-traqueal", mp: "pré-traqueais", fp: "pré-traqueais" },
  prevertebral: { m: "pré-vertebral", f: "pré-vertebral", mp: "pré-vertebrais", fp: "pré-vertebrais" },
  prevesical: { m: "pré-vesical", f: "pré-vesical", mp: "pré-vesicais", fp: "pré-vesicais" },
  pterygoid: { m: "pterigóideo", f: "pterigóidea", mp: "pterigóideos", fp: "pterigóideas" },
  pudendal: { m: "pudendo", f: "pudenda", mp: "pudendos", fp: "pudendas" },
  pulmonary: { m: "pulmonar", f: "pulmonar", mp: "pulmonares", fp: "pulmonares" },
  radial: { m: "radial", f: "radial", mp: "radiais", fp: "radiais" },
  radialis: { m: "radial", f: "radial", mp: "radiais", fp: "radiais" },
  renal: { m: "renal", f: "renal", mp: "renais", fp: "renais" },
  reticulospinal: { m: "reticulospinal", f: "reticulospinal", mp: "reticulospinais", fp: "reticulospinais" },
  retinal: { m: "retiniano", f: "retiniana", mp: "retinianos", fp: "retinianas" },
  retrocaecal: { m: "retrocecal", f: "retrocecal", mp: "retrocecais", fp: "retrocecais" },
  retrocaval: { m: "retrocaval", f: "retrocaval", mp: "retrocavais", fp: "retrocavais" },
  retromandibular: { m: "retromandibular", f: "retromandibular", mp: "retromandibulares", fp: "retromandibulares" },
  retropharyngeal: { m: "retrofaríngeo", f: "retrofaríngea", mp: "retrofaríngeos", fp: "retrofaríngeas" },
  retropyloric: { m: "retropilórico", f: "retropilórica", mp: "retropilóricos", fp: "retropilóricas" },
  rubrospinal: { m: "rubrospinal", f: "rubrospinal", mp: "rubrospinais", fp: "rubrospinais" },
  sacral: { m: "sacral", f: "sacral", mp: "sacrais", fp: "sacrais" },
  sagittal: { m: "sagital", f: "sagital", mp: "sagitais", fp: "sagitais" },
  salivatory: { m: "salivatório", f: "salivatória", mp: "salivatórios", fp: "salivatórias" },
  saphenous: { m: "safeno", f: "safena", mp: "safenos", fp: "safenas" },
  scapular: { m: "escapular", f: "escapular", mp: "escapulares", fp: "escapulares" },
  sciatic: { m: "isquiático", f: "isquiática", mp: "isquiáticos", fp: "isquiáticas" },
  segmental: { m: "segmentar", f: "segmentar", mp: "segmentares", fp: "segmentares" },
  seminal: { m: "seminal", f: "seminal", mp: "seminais", fp: "seminais" },
  sensory: { m: "sensitivo", f: "sensitiva", mp: "sensitivos", fp: "sensitivas" },
  septal: { m: "septal", f: "septal", mp: "septais", fp: "septais" },
  sigmoid: { m: "sigmoide", f: "sigmoidea", mp: "sigmoideos", fp: "sigmoideas" },
  sphenoid: { m: "esfenoidal", f: "esfenoidal", mp: "esfenoidais", fp: "esfenoidais" },
  sphenopalatine: { m: "esfenopalatino", f: "esfenopalatina", mp: "esfenopalatinos", fp: "esfenopalatinas" },
  spinal: { m: "espinal", f: "espinal", mp: "espinais", fp: "espinais" },
  spinocerebellar: { m: "espinocerebelar", f: "espinocerebelar", mp: "espinocerebelares", fp: "espinocerebelares" },
  spinotectal: { m: "espinotectal", f: "espinotectal", mp: "espinotectais", fp: "espinotectais" },
  spinothalamic: { m: "espinotalâmico", f: "espinotalâmica", mp: "espinotalâmicos", fp: "espinotalâmicas" },
  splenic: { m: "esplênico", f: "esplênica", mp: "esplênicos", fp: "esplênicas" },
  spongiosum: { m: "esponjoso", f: "esponjosa", mp: "esponjosos", fp: "esponjosas" },
  sternocostal: { m: "esternocostal", f: "esternocostal", mp: "esternocostais", fp: "esternocostais" },
  subacromial: { m: "subacromial", f: "subacromial", mp: "subacromiais", fp: "subacromiais" },
  subaortic: { m: "subaórtico", f: "subaórtica", mp: "subaórticos", fp: "subaórticas" },
  subcentral: { m: "subcentral", f: "subcentral", mp: "subcentrais", fp: "subcentrais" },
  subclavian: { m: "subclávio", f: "subclávia", mp: "subclávios", fp: "subclávias" },
  subcostal: { m: "subcostal", f: "subcostal", mp: "subcostais", fp: "subcostais" },
  subcutaneous: { m: "subcutâneo", f: "subcutânea", mp: "subcutâneos", fp: "subcutâneas" },
  subdeltoid: { m: "subdeltóideo", f: "subdeltóidea", mp: "subdeltóideos", fp: "subdeltóideas" },
  subfacial: { m: "subfascial", f: "subfascial", mp: "subfasciais", fp: "subfasciais" },
  sublingual: { m: "sublingual", f: "sublingual", mp: "sublinguais", fp: "sublinguais" },
  submandibular: { m: "submandibular", f: "submandibular", mp: "submandibulares", fp: "submandibulares" },
  submental: { m: "submentual", f: "submentual", mp: "submentuais", fp: "submentuais" },
  subparietal: { m: "subparietal", f: "subparietal", mp: "subparietais", fp: "subparietais" },
  subpyloric: { m: "subpilórico", f: "subpilórica", mp: "subpilóricos", fp: "subpilóricas" },
  subscapular: { m: "subescapular", f: "subescapular", mp: "subescapulares", fp: "subescapulares" },
  subtendinous: { m: "subtendíneo", f: "subtendínea", mp: "subtendíneos", fp: "subtendíneas" },
  supraclavicular: { m: "supraclavicular", f: "supraclavicular", mp: "supraclaviculares", fp: "supraclaviculares" },
  supramarginal: { m: "supramarginal", f: "supramarginal", mp: "supramarginais", fp: "supramarginais" },
  suprapatellar: { m: "suprapatelar", f: "suprapatelar", mp: "suprapatelares", fp: "suprapatelares" },
  suprapyloric: { m: "suprapilórico", f: "suprapilórica", mp: "suprapilóricos", fp: "suprapilóricas" },
  suprarenal: { m: "suprarrenal", f: "suprarrenal", mp: "suprarrenais", fp: "suprarrenais" },
  suprascapular: { m: "supraescapular", f: "supraescapular", mp: "supraescapulares", fp: "supraescapulares" },
  supratrochlear: { m: "supratroclear", f: "supratroclear", mp: "supratrocleares", fp: "supratrocleares" },
  sural: { m: "sural", f: "sural", mp: "surais", fp: "surais" },
  suspensory: { m: "suspensor", f: "suspensora", mp: "suspensores", fp: "suspensoras" },
  sympathetic: { m: "simpático", f: "simpática", mp: "simpáticos", fp: "simpáticas" },
  synovial: { m: "sinovial", f: "sinovial", mp: "sinoviais", fp: "sinoviais" },
  tarsal: { m: "tarsal", f: "tarsal", mp: "tarsais", fp: "tarsais" },
  tectospinal: { m: "tectospinal", f: "tectospinal", mp: "tectospinais", fp: "tectospinais" },
  temporal: { m: "temporal", f: "temporal", mp: "temporais", fp: "temporais" },
  tendinous: { m: "tendíneo", f: "tendínea", mp: "tendíneos", fp: "tendíneas" },
  terminalis: { m: "terminal", f: "terminal", mp: "terminais", fp: "terminais" },
  testicular: { m: "testicular", f: "testicular", mp: "testiculares", fp: "testiculares" },
  thoracic: { m: "torácico", f: "torácica", mp: "torácicos", fp: "torácicas" },
  thoracodorsal: { m: "toracodorsal", f: "toracodorsal", mp: "toracodorsais", fp: "toracodorsais" },
  thoracolumbar: { m: "toracolombar", f: "toracolombar", mp: "toracolombares", fp: "toracolombares" },
  thyrocervical: { m: "tireocervical", f: "tireocervical", mp: "tireocervicais", fp: "tireocervicais" },
  thyroid: { m: "tireóideo", f: "tireóidea", mp: "tireóideos", fp: "tireóideas" },
  tibial: { m: "tibial", f: "tibial", mp: "tibiais", fp: "tibiais" },
  tracheobronchial: { m: "traqueobronquial", f: "traqueobronquial", mp: "traqueobronquiais", fp: "traqueobronquiais" },
  transversalis: { m: "transversal", f: "transversal", mp: "transversais", fp: "transversais" },
  trigeminal: { m: "trigeminal", f: "trigeminal", mp: "trigeminais", fp: "trigeminais" },
  trochanteric: { m: "trocantérico", f: "trocantérica", mp: "trocantéricos", fp: "trocantéricas" },
  trochlear: { m: "troclear", f: "troclear", mp: "trocleares", fp: "trocleares" },
  tympanic: { m: "timpânico", f: "timpânica", mp: "timpânicos", fp: "timpânicas" },
  ulnar: { m: "ulnar", f: "ulnar", mp: "ulnares", fp: "ulnares" },
  ulnaris: { m: "ulnar", f: "ulnar", mp: "ulnares", fp: "ulnares" },
  urinary: { m: "urinário", f: "urinária", mp: "urinários", fp: "urinárias" },
  uterine: { m: "uterino", f: "uterina", mp: "uterinos", fp: "uterinas" },
  vagus: { m: "vago", f: "vaga", mp: "vagos", fp: "vagas" },
  venous: { m: "venoso", f: "venosa", mp: "venosos", fp: "venosas" },
  vertebral: { m: "vertebral", f: "vertebral", mp: "vertebrais", fp: "vertebrais" },
  vesical: { m: "vesical", f: "vesical", mp: "vesicais", fp: "vesicais" },
  vestibular: { m: "vestibular", f: "vestibular", mp: "vestibulares", fp: "vestibulares" },
  vestibulocochlear: { m: "vestibulococlear", f: "vestibulococlear", mp: "vestibulococleares", fp: "vestibulococleares" },
  vestibulospinal: { m: "vestibulospinal", f: "vestibulospinal", mp: "vestibulospinais", fp: "vestibulospinais" },
  vitreous: { m: "vítreo", f: "vítrea", mp: "vítreos", fp: "vítreas" },
  xiphoid: { m: "xifoide", f: "xifoide", mp: "xifoides", fp: "xifoides" },
  zonular: { m: "zonular", f: "zonular", mp: "zonulares", fp: "zonulares" },
  zygomatic: { m: "zigomático", f: "zigomática", mp: "zigomáticos", fp: "zigomáticas" },
  abducens: { m: "abducente", f: "abducente", mp: "abducentes", fp: "abducentes" }
};

// Genitivos latinos / qualificadores pós-nominais fixos
const LATIN_GENITIVES: Record<string, string> = {
  pollicis: "do polegar",
  hallucis: "do hálux",
  digitorum: "dos dedos",
  indicis: "do indicador",
  carpi: "do carpo",
  capitis: "da cabeça",
  colli: "do pescoço",
  cervicis: "do pescoço",
  thoracis: "do tórax",
  lumborum: "do lombo",
  abdominis: "do abdome",
  brachii: "do braço",
  femoris: "da coxa",
  dorsi: "do dorso",
  oris: "da boca",
  oculi: "do olho",
  nasi: "do nariz",
  ani: "do ânus",
  analis: "do ânus",
  scapulae: "da escápula",
  palpebrae: "da pálpebra",
  costarum: "das costelas",
  plantae: "da planta do pé",
  pedis: "do pé",
  manus: "da mão",
  supercilii: "do supercílio",
  tympani: "do tímpano",
  thalami: "do tálamo",
  cerebri: "do cérebro",
  cerebelli: "do cerebelo",
  latae: "lata",
  lata: "lata",
  fasciae: "da fáscia",
  labii: "do lábio",
  anguli: "do ângulo",
  septi: "do septo",
  nasolabialis: "nasolabial",
  deferens: "deferente",
  arteriosum: "arterioso",
  callosum: "caloso",
  equina: "equina",
  alba: "alba",
  cava: "cava",
  oblongata: "oblonga",
  pallidus: "pálido",
  dura: "dura-máter"
};

// Substituições de sequências compostas ANTES da análise por tokens
const PHRASE_REWRITES: [RegExp, string][] = [
  // Hifens de prefixos que vieram separados em tokens
  [/\bthyro-epiglottic\b/g, "tireoepiglótico"],
  [/\bthyro-arytenoid\b/g, "tireoaritenóideo"],
  [/\bcrico-arytenoid\b/g, "cricoaritenóideo"],
  [/\bary-epiglottic\b/g, "ariepiglótico"],
  [/\bthoraco-acromial\b/g, "toracoacromial"],
  [/\bthoraco-epigastric\b/g, "toracoepigástrico"],
  [/\bilio-inguinal\b/g, "ilioinguinal"],
  [/\bparieto-occipital\b/g, "parieto-occipital"],
  [/\btemporo-occipital\b/g, "temporo-occipital"],
  [/\bgastro-omental\b/g, "gastromental"],
  [/\bhemi-azygos\b/g, "hemiázigo"],
  [/\bhumero-ulnar\b/g, "umeroulnar"],
  [/\bpubo-analis\b/g, "puboanal"],
  [/\bjuxta-intestinal\b/g, "justaintestinal"],
  [/\bmeso-appendix\b/g, "mesoapêndice"],
  [/\binfra-orbital\b/g, "infraorbital"],
  [/\binfra-auricular\b/g, "infra-auricular"],
  [/\bsupra-orbital\b/g, "supraorbital"],
  [/\bpre-auricular\b/g, "pré-auricular"],
  [/\bpost-auricular\b/g, "pós-auricular"],
  [/\bretro-auricular\b/g, "retroauricular"],
  [/\bnon-coronary\b/g, "não coronária"],
  // Abreviações específicas do Z-Anatomy
  [/\bant-lat-fis\b/g, "fissura anterolateral"],
  [/\bpost-lat-fis\b/g, "fissura posterolateral"],
  [/\binterm-prim-jensen\b/g, "intermédio primário (de Jensen)"],
  [/\babd-ext-manus\b/g, "abdutor e extensor da mão"],
  [/\bh-shaped\b/g, "em H"],
  // Expressões compostas clássicas
  [/\bdigiti-minimi\b/g, "do dedo mínimo"],
  [/\bvena-cava\b/g, "veia cava"],
  [/\bmedulla-oblongata\b/g, "bulbo"],
  [/\bglobus-pallidus\b/g, "globo pálido"],
  [/\bchorda-tympani\b/g, "corda do tímpano"],
  [/\bcauda-equina\b/g, "cauda equina"],
  [/\bcorpus-callosum\b/g, "corpo caloso"],
  [/\bfalx-cerebri\b/g, "foice do cérebro"],
  [/\btentorium-cerebelli\b/g, "tenda do cerebelo"],
  [/\blinea-alba\b/g, "linha alba"],
  [/\bductus-deferens\b/g, "ducto deferente"],
  [/\bglans-penis\b/g, "glande do pênis"],
  [/\bfascia-lata\b/g, "fáscia lata"],
  [/\bfasciae-latae\b/g, "da fáscia lata"],
  [/\bwhite-matter\b/g, "substância branca"],
  [/\bsoft-palate\b/g, "palato mole"],
  [/\bdorsalis-pedis\b/g, "dorsal do pé"],
  [/\bdepressor-anguli-oris\b/g, "músculo abaixador do ângulo da boca"],
  [/\blevator-anguli-oris\b/g, "músculo levantador do ângulo da boca"],
  [/\bdepressor-labii-inferioris\b/g, "músculo abaixador do lábio inferior"],
  [/\blevator-labii-superioris\b/g, "músculo levantador do lábio superior"],
  [/\bdepressor-septi-nasi\b/g, "músculo abaixador do septo nasal"],
  [/\bcorrugator-supercilii\b/g, "músculo corrugador do supercílio"],
  [/\blevator-palpebrae-superioris\b/g, "músculo levantador da pálpebra superior"],
  [/\blevator-scapulae\b/g, "músculo levantador da escápula"],
  [/\blevator-ani\b/g, "músculo levantador do ânus"],
  [/\blevator-nasolabialis\b/g, "músculo levantador do lábio superior e da asa do nariz"],
  [/\blatissimus-dorsi\b/g, "músculo latíssimo do dorso"],
  [/\btensor-fasciae-latae\b/g, "músculo tensor da fáscia lata"],
  [/\bquadratus-plantae\b/g, "músculo quadrado plantar"],
  [/\bligamentum-arteriosum\b/g, "ligamento arterioso"],
  [/\bseptum-pellucidum\b/g, "septo pelúcido"],
  [/\bcentral-nervous\b/g, "nervoso central"]
];

// Códigos técnicos que permanecem em maiúsculas (segmentos broncopulmonares, vértebras, ramos M1/M2/M3, numerais romanos)
const UPPERCASE_CODES = new Set([
  "c1", "c2", "c3", "c4", "c5", "c6", "c7",
  "t1", "t2", "t3", "t4", "t5", "t6", "t7", "t8", "t9", "t10", "t11", "t12",
  "l1", "l2", "l3", "l4", "l5",
  "m1", "m2", "m3",
  "bi", "bii", "biii", "biv", "bv", "bvi", "bvii", "bviii", "bix", "bx",
  "i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii"
]);

function formatCodeToken(tok: string): string {
  if (/^b(i|ii|iii|iv|v|vi|vii|viii|ix|x)$/.test(tok)) {
    return "B" + tok.slice(1).toUpperCase();
  }
  return tok.toUpperCase();
}

/** Traduz um segmento nominal (sem preposições `of`/`to`/`with`/`and`) para Português BR. */
function translateNounPhrase(phrase: string): { text: string; gender: GrammaticalGender } {
  const rawTokens = phrase.split(/[\s-]+/).filter(Boolean);
  if (rawTokens.length === 0) return { text: "", gender: "m" };

  // Se o segmento já veio traduzido de PHRASE_REWRITES (contém acentos ou palavras-chave PT)
  if (
    rawTokens.some((t) => /[áàâãéêíóôõúç]/.test(t)) &&
    rawTokens.every((t) => !HEAD_NOUNS[t] && !ADJECTIVES[t])
  ) {
    const first = rawTokens[0];
    const g: GrammaticalGender =
      first === "veia" || first === "artéria" || first === "fáscia" || first === "fissura" || first === "corda" || first === "cauda" || first === "foice" || first === "tenda" || first === "linha" || first === "substância" || first === "glande"
        ? "f"
        : "m";
    return { text: rawTokens.join(" "), gender: g };
  }

  // Encontra o substantivo núcleo (head noun) — em inglês costuma ser o último substantivo do sintagma
  let headIdx = -1;
  for (let i = rawTokens.length - 1; i >= 0; i--) {
    if (HEAD_NOUNS[rawTokens[i]]) {
      headIdx = i;
      break;
    }
  }

  // Caso especial: "biceps brachii muscle" -> se houver "muscle" no fim E um nome de músculo antes, evita "Músculo músculo bíceps"
  const headDef: NounDef =
    headIdx >= 0
      ? HEAD_NOUNS[rawTokens[headIdx]]
      : { pt: rawTokens[rawTokens.length - 1], gender: "m" };

  const gender = headDef.gender;
  const beforeAdjs: string[] = [];
  const afterAdjs: string[] = [];
  const genitives: string[] = [];
  const codes: string[] = [];

  for (let i = 0; i < rawTokens.length; i++) {
    if (i === headIdx) continue;
    const tok = rawTokens[i];

    if (UPPERCASE_CODES.has(tok)) {
      codes.push(formatCodeToken(tok));
      continue;
    }
    if (LATIN_GENITIVES[tok]) {
      genitives.push(LATIN_GENITIVES[tok]);
      continue;
    }
    if (ADJECTIVES[tok]) {
      const adj = ADJECTIVES[tok];
      const inflected = inflectAdj(adj, gender);
      if (adj.before) beforeAdjs.push(inflected);
      else afterAdjs.push(inflected);
      continue;
    }
    if (HEAD_NOUNS[tok]) {
      const n = HEAD_NOUNS[tok];
      // Evita duplicar "músculo" quando já é um músculo (ex: "biceps ... muscle")
      const cleanPt =
        headDef.pt === "músculo" || headDef.pt === "músculos"
          ? n.pt.replace(/^músculos?\s+/i, "")
          : n.pt;
      afterAdjs.push(cleanPt);
      continue;
    }
    // Token já traduzido por PHRASE_REWRITES ou nome próprio
    afterAdjs.push(tok);
  }

  // Monta ordem natural em português: [ordinais] + [núcleo] + [adjetivos invertidos: mais próximo do núcleo primeiro] + [genitivos] + [códigos]
  afterAdjs.reverse();
  const parts: string[] = [];
  if (beforeAdjs.length > 0) parts.push(...beforeAdjs);
  parts.push(headDef.pt);
  if (afterAdjs.length > 0) parts.push(...afterAdjs);
  if (genitives.length > 0) parts.push(...genitives);
  if (codes.length > 0) parts.push(`(${codes.join("-")})`);

  // Limpa duplicações triviais ("músculo músculo ...")
  const text = parts
    .join(" ")
    .replace(/\bmúsculo músculo\b/gi, "músculo")
    .replace(/\bmúsculos músculos\b/gi, "músculos")
    .replace(/\s+/g, " ")
    .trim();

  return { text, gender };
}

/** Traduz qualquer identificador anatômico em inglês/Z-Anatomy via composição gramatical. */
function translateCompositional(cleanId: string): string {
  let working = cleanId.toLowerCase().trim().replace(/[_\s]+/g, "-");

  // Aplica substituições de frases compostas
  for (const [pattern, replacement] of PHRASE_REWRITES) {
    working = working.replace(pattern, replacement);
  }

  // Divide preservando preposições / conjunções: of, to, with, and
  const segments = working.split(/-(of|to|with|and)-/);
  const rendered: string[] = [];
  let i = 0;

  while (i < segments.length) {
    const seg = segments[i];
    if (seg === "of" || seg === "to" || seg === "with" || seg === "and") {
      const nextRaw = segments[i + 1] ?? "";
      const next = translateNounPhrase(nextRaw);
      if (seg === "of") {
        // Se o próximo já começa com preposição (ex: "do dedo mínimo"), não duplica "do do"
        if (/^(do|da|dos|das|de)\b/.test(next.text)) {
          rendered.push(next.text);
        } else {
          rendered.push(`${ofPreposition(next.gender)} ${next.text}`);
        }
      } else if (seg === "to") {
        rendered.push(
          next.gender === "f"
            ? `para a ${next.text}`
            : next.gender === "fp"
            ? `para as ${next.text}`
            : next.gender === "mp"
            ? `para os ${next.text}`
            : `para o ${next.text}`
        );
      } else if (seg === "with") {
        rendered.push(`com ${next.text}`);
      } else {
        rendered.push(`e ${next.text}`);
      }
      i += 2;
    } else {
      const np = translateNounPhrase(seg);
      if (np.text) rendered.push(np.text);
      i += 1;
    }
  }

  const joined = rendered.join(" ").replace(/\s+/g, " ").trim();
  if (!joined) return cleanId;
  return joined.charAt(0).toUpperCase() + joined.slice(1);
}

const displayNameCache = new Map<string, string>();

/**
 * Retorna o nome anatômico em Português do Brasil (Terminologia Anatômica Brasileira)
 * para qualquer estrutura 3D do modelo, sem alterar o ID interno da malha.
 */
export function getDisplayNamePtBr(
  rawId: string,
  options: DisplayNameOptions = {}
): string {
  const { side, includeSide = false, fallbackName } = options;
  const lat = extractLateralityPtBr(rawId, side);
  const cacheKey = `${lat.cleanId}|${lat.code}|${includeSide ? "1" : "0"}|${fallbackName ?? ""}`;
  const cached = displayNameCache.get(cacheKey);
  if (cached) return cached;

  const cleanLower = lat.cleanId
    .toLowerCase()
    .replace(/[_\s]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  let basePt: string | undefined = EXACT_ANATOMY_PT_BR[cleanLower];

  // Se não estiver no dicionário exato, verifica MUSCLE_ANATOMY_DB (músculos + jejuno/íleo)
  if (!basePt) {
    const { entry } = lookupMuscleAnatomy(rawId, fallbackName);
    if (entry?.namePt) {
      basePt = entry.namePt;
    }
  }

  // Camada 2: tradutor composicional anatômico
  if (!basePt) {
    basePt = translateCompositional(cleanLower);
  }

  let finalLabel = basePt;
  if (includeSide && lat.code !== "C") {
    // Não duplica lateralidade se o nome já termina em esquerdo/esquerda/direito/direita
    if (!/\b(esquerd[oa]s?|direit[oa]s?)\b/i.test(finalLabel)) {
      finalLabel = `${finalLabel} (${lat.shortPt})`;
    }
  }

  displayNameCache.set(cacheKey, finalLabel);
  return finalLabel;
}
