import type { MuscleAnatomyEntry } from "../types/anatomy";

/**
 * Extrai a lateralidade ("L" | "R" | "C") a partir do identificador bruto da malha do Z-Anatomy.
 */
export function extractLaterality(
  rawId: string,
  fallbackSide?: "L" | "R" | "C"
): { code: "L" | "R" | "C"; badgePt: "Esquerdo" | "Direito" | "Mediano"; shortPt: "Esq." | "Dir." | "Med." } {
  const cleaned = rawId
    .trim()
    .replace(/_mesh$/i, "")
    .replace(/[._]\d+$/, "");

  let code: "L" | "R" | "C" | null = null;
  if (/(?:[.\-_](?:l|left)|\((?:l|left)\)|\bleft)$/i.test(cleaned)) {
    code = "L";
  } else if (/(?:[.\-_](?:r|right)|\((?:r|right)\)|\bright)$/i.test(cleaned)) {
    code = "R";
  } else if (fallbackSide === "L" || fallbackSide === "R" || fallbackSide === "C") {
    code = fallbackSide;
  } else {
    code = "C";
  }

  if (code === "L") return { code: "L", badgePt: "Esquerdo", shortPt: "Esq." };
  if (code === "R") return { code: "R", badgePt: "Direito", shortPt: "Dir." };
  return { code: "C", badgePt: "Mediano", shortPt: "Med." };
}

/**
 * Normaliza identificadores do Z-Anatomy/Blender removendo acentos, sufixos numéricos,
 * sufixos `_mesh` e indicadores de lado (`.l`, `.r`, `_L`, `_R`, `-l`, `-r`, `left`, `right`),
 * além de sufixos genéricos `-muscle` / `-muscles` para unificar lados direito e esquerdo.
 */
export function normalizeZAnatomyId(rawId: string): string {
  let s = rawId
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

  // Remove sufixos técnicos de exportação Blender/glTF
  s = s.replace(/_mesh$/i, "").replace(/[._]\d+$/, "");

  // Remove marcadores de lateralidade no final ou entre parênteses
  s = s
    .replace(/\s*\((?:l|r|left|right|esq|dir)\)\s*$/i, "")
    .replace(/(?:[.\-_\s]+(?:l|r|left|right))+$/i, "")
    .replace(/^(?:left|right)[.\-_\s]+/i, "");

  // Padroniza separadores em hífen
  s = s.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

  // Remove sufixo redundante -muscle / -muscles mantendo o qualificador regional se houver depois
  s = s
    .replace(/-muscles-of-/g, "-of-")
    .replace(/-muscle-of-/g, "-of-")
    .replace(/-muscles$/g, "")
    .replace(/-muscle$/g, "");

  return s;
}

/**
 * Formata um identificador técnico como título limpo caso não exista tradução cadastrada.
 */
export function formatFallbackStructureName(rawName: string): string {
  const cleaned = rawName
    .replace(/_mesh$/i, "")
    .replace(/[._]\d+$/, "")
    .replace(/\s*\((?:L|R|Left|Right)\)\s*$/i, "")
    .replace(/(?:[.\-_](?:l|r|left|right))$/i, "")
    .replace(/[-_]+/g, " ")
    .trim();
  if (!cleaned) return "Estrutura Anatômica";
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

/**
 * Base de dados anatômica clássica (referências: Moore, Sobotta, Netter).
 * Chaves já estão no formato canônico retornado por `normalizeZAnatomyId`.
 */
export const MUSCLE_ANATOMY_DB: Record<string, MuscleAnatomyEntry> = {
  // ================= PAREDE ABDOMINAL E POSTERIOR DO ABDOME =================
  "rectus-abdominis": {
    namePt: "Músculo Reto do Abdome",
    latinName: "Musculus rectus abdominis",
    origin: "Sínfise púbica e crista púbica",
    insertion: "Processo xifoide e cartilagens costais da 5ª à 7ª costelas",
    innervation: "Nervos toracoabdominais (ramos anteriores de T6–T11) e nervo subcostal (T12)",
    vascularization: "Artérias epigástricas superior (ramo da torácica interna) e inferior (ramo da ilíaca externa)",
    action: "Flexiona o tronco (coluna lombar), comprime as vísceras abdominais e estabiliza a inclinação pélvica"
  },
  "external-abdominal-oblique": {
    namePt: "Músculo Oblíquo Externo do Abdome",
    latinName: "Musculus obliquus externus abdominis",
    origin: "Faces externas da 5ª à 12ª costelas",
    insertion: "Linha alba, tubérculo púbico e metade anterior da crista ilíaca",
    innervation: "Nervos toracoabdominais (T7–T11) e nervo subcostal (T12)",
    vascularization: "Artérias intercostais posteriores inferiores, subcostal, epigástricas superior/inferior e circunflexa ilíaca profunda",
    action: "Comprime e sustenta as vísceras abdominais; flexiona e roda o tronco para o lado oposto"
  },
  "internal-abdominal-oblique": {
    namePt: "Músculo Oblíquo Interno do Abdome",
    latinName: "Musculus obliquus internus abdominis",
    origin: "Fáscia toracolombar, dois terços anteriores da crista ilíaca e metade lateral do ligamento inguinal",
    insertion: "Margens inferiores da 10ª à 12ª costelas, linha alba e púbis (via foice inguinal / tendão conjunto)",
    innervation: "Nervos toracoabdominais (T6–T12) e primeiros nervos lombares (ílio-hipogástrico e ilioinguinal, L1)",
    vascularization: "Artérias epigástricas superior e inferior, subcostal e circunflexa ilíaca profunda",
    action: "Comprime e sustenta as vísceras abdominais; flexiona e roda o tronco para o mesmo lado"
  },
  "transversus-abdominis": {
    namePt: "Músculo Transverso do Abdome",
    latinName: "Musculus transversus abdominis",
    origin: "Faces internas das cartilagens costais da 7ª à 12ª, fáscia toracolombar, crista ilíaca e terço lateral do ligamento inguinal",
    insertion: "Linha alba (com aponeurose do oblíquo interno), crista púbica e linha pectínea via foice inguinal",
    innervation: "Nervos toracoabdominais (T6–T12) e nervos ílio-hipogástrico e ilioinguinal (L1)",
    vascularization: "Artérias circunflexa ilíaca profunda, epigástricas superior e inferior e intercostais posteriores",
    action: "Comprime as vísceras abdominais (aumentando a pressão intra-abdominal e estabilizando o core)"
  },
  pyramidalis: {
    namePt: "Músculo Piramidal",
    latinName: "Musculus pyramidalis",
    origin: "Corpo do púbis e sínfise púbica",
    insertion: "Linha alba (inferiormente ao umbigo)",
    innervation: "Nervo subcostal (T12)",
    vascularization: "Artéria epigástrica inferior",
    action: "Tensiona a linha alba"
  },
  "quadratus-lumborum": {
    namePt: "Músculo Quadrado do Lombo",
    latinName: "Musculus quadratus lumborum",
    origin: "Metade medial da margem inferior da 12ª costela e extremidades dos processos transversos lombares",
    insertion: "Ligamento iliolombar e lábio interno da crista ilíaca",
    innervation: "Ramos anteriores de T12 e L1–L4",
    vascularization: "Artérias iliolombar, subcostal e lombares",
    action: "Estende e flete lateralmente a coluna vertebral; fixa a 12ª costela durante a inspiração"
  },
  "psoas-major": {
    namePt: "Músculo Psoas Maior",
    latinName: "Musculus psoas major",
    origin: "Processos transversos de L1–L5, corpos vertebrais e discos intervertebrais de T12 a L5",
    insertion: "Trocânter menor do fêmur (em conjunto com o ilíaco como iliopsoas)",
    innervation: "Ramos anteriores dos nervos lombares (L1, L2, L3)",
    vascularization: "Ramos lombares da artéria iliolombar e artérias lombares",
    action: "Principal flexor da coxa no quadril e estabilizador postural da coluna lombar"
  },
  iliacus: {
    namePt: "Músculo Ilíaco",
    latinName: "Musculus iliacus",
    origin: "Dois terços superiores da fossa ilíaca, asa do sacro e ligamentos sacroilíacos anteriores",
    insertion: "Trocânter menor do fêmur e diáfise logo abaixo (junto ao tendão do psoas maior)",
    innervation: "Nervo femoral (L2–L4)",
    vascularization: "Ramos ilíacos da artéria iliolombar e artéria circunflexa femoral medial",
    action: "Flexiona a coxa no quadril e estabiliza a articulação coxofemoral"
  },
  diaphragm: {
    namePt: "Diafragma",
    latinName: "Diaphragma",
    origin: "Processo xifoide, 6 cartilagens costais e costelas inferiores, e vértebras L1–L3 (pilares direito e esquerdo)",
    insertion: "Centro tendíneo do diafragma",
    innervation: "Nervo frênico (C3–C5, motor e sensitivo central) e nervos intercostais inferiores (sensibilidade periférica)",
    vascularization: "Artérias pericardicofrênica, musculofrênica e frênicas superiores e inferiores",
    action: "Principal músculo da inspiração (expande o volume vertical do tórax)"
  },

  // ================= TÓRAX E CINTURA ESCAPULAR ANTERIOR =================
  "pectoralis-major": {
    namePt: "Músculo Peitoral Maior",
    latinName: "Musculus pectoralis major",
    origin: "Metade medial da clavícula, face anterior do esterno, 1ª–6ª cartilagens costais e aponeurose do oblíquo externo",
    insertion: "Lábio lateral do sulco intertubercular do úmero",
    innervation: "Nervos peitorais lateral e medial (C5–T1)",
    vascularization: "Ramo peitoral da artéria toracoacromial e ramos perfurantes da artéria torácica interna",
    action: "Aduz e roda medialmente o úmero; flete o braço (parte clavicular) e o estende a partir da flexão (esternocostal)"
  },
  "clavicular-head-of-pectoralis-major": {
    namePt: "Músculo Peitoral Maior (Parte Clavicular)",
    latinName: "M. pectoralis major (pars clavicularis)",
    origin: "Face anterior da metade medial da clavícula",
    insertion: "Lábio lateral do sulco intertubercular do úmero",
    innervation: "Nervo peitoral lateral (C5, C6)",
    vascularization: "Ramo peitoral da artéria toracoacromial",
    action: "Flexão, adução horizontal e rotação medial do úmero"
  },
  "sternocostal-head-of-pectoralis-major": {
    namePt: "Músculo Peitoral Maior (Parte Esternocostal)",
    latinName: "M. pectoralis major (pars sternocostalis)",
    origin: "Face anterior do manúbrio e corpo do esterno e 1ª a 6ª cartilagens costais",
    insertion: "Lábio lateral do sulco intertubercular do úmero",
    innervation: "Nervos peitorais lateral e medial (C7, C8, T1)",
    vascularization: "Ramo peitoral da artéria toracoacromial e ramos perfurantes da artéria torácica interna",
    action: "Adução, rotação medial e extensão do braço a partir da posição fletida"
  },
  "abdominal-part-of-pectoralis-major": {
    namePt: "Músculo Peitoral Maior (Parte Abdominal)",
    latinName: "M. pectoralis major (pars abdominalis)",
    origin: "Lâmina anterior da bainha do músculo reto do abdome / aponeurose do oblíquo externo",
    insertion: "Lábio lateral do sulco intertubercular do úmero",
    innervation: "Nervo peitoral medial (C8, T1)",
    vascularization: "Ramo peitoral da artéria toracoacromial e artéria torácica lateral",
    action: "Adução oblíqua inferior e rotação medial do braço; depressão do ombro"
  },
  "pectoralis-minor": {
    namePt: "Músculo Peitoral Menor",
    latinName: "Musculus pectoralis minor",
    origin: "Faces externas da 3ª à 5ª costelas próximo às suas cartilagens costais",
    insertion: "Margem medial e face superior do processo coracoide da escápula",
    innervation: "Nervo peitoral medial (C8, T1)",
    vascularization: "Ramo peitoral da artéria toracoacromial e artéria torácica lateral",
    action: "Estabiliza, deprime e protrai a escápula; acessório da inspiração"
  },
  subclavius: {
    namePt: "Músculo Subclávio",
    latinName: "Musculus subclavius",
    origin: "Junção da 1ª costela com sua cartilagem costal",
    insertion: "Face inferior do terço médio da clavícula (sulco do músculo subclávio)",
    innervation: "Nervo para o músculo subclávio (C5, C6)",
    vascularization: "Ramo clavicular da artéria toracoacromial",
    action: "Fixa e deprime a clavícula, estabilizando a articulação esternoclavicular"
  },
  "serratus-anterior": {
    namePt: "Músculo Serrátil Anterior",
    latinName: "Musculus serratus anterior",
    origin: "Faces externas das partes laterais da 1ª à 8ª (ou 9ª) costelas",
    insertion: "Face anterior da margem medial da escápula (do ângulo superior ao inferior)",
    innervation: "Nervo torácico longo (C5, C6, C7)",
    vascularization: "Artéria torácica lateral e artéria toracodorsal",
    action: "Protrai a escápula, mantém-na aplicada à parede torácica e roda-a superiormente na abdução acima de 90°"
  },
  "external-intercostal": {
    namePt: "Músculos Intercostais Externos",
    latinName: "Musculi intercostales externi",
    origin: "Margem inferior das costelas (1ª à 11ª)",
    insertion: "Margem superior da costela imediatamente abaixo (fibras oblíquas anteroinferiormente)",
    innervation: "Nervos intercostais (T1–T11)",
    vascularization: "Artérias intercostais posteriores (ramos da aorta) e anteriores (ramos da torácica interna)",
    action: "Elevam as costelas durante a inspiração forçada e estabilizam os espaços intercostais"
  },
  "internal-intercostal": {
    namePt: "Músculos Intercostais Internos",
    latinName: "Musculi intercostales interni",
    origin: "Sulco costal e margem inferior das costelas e cartilagens costais",
    insertion: "Margem superior da costela subjacente (fibras perpendiculares aos externos)",
    innervation: "Nervos intercostais (T1–T11)",
    vascularization: "Artérias intercostais anteriores e posteriores e musculofrênica",
    action: "Abaixam as costelas na expiração forçada (parte interóssea) e elevam na inspiração (parte intercondral)"
  },
  "innermost-intercostal": {
    namePt: "Músculos Intercostais Íntimos",
    latinName: "Musculi intercostales intimi",
    origin: "Face interna da margem inferior das costelas (separados dos internos pelo feixe vasculonervoso)",
    insertion: "Margem superior da costela subjacente",
    innervation: "Nervos intercostais (T1–T11)",
    vascularization: "Artérias intercostais posteriores e anteriores",
    action: "Atuam sinergicamente com os intercostais internos na mecânica respiratória"
  },
  "transversus-thoracis": {
    namePt: "Músculo Transverso do Tórax",
    latinName: "Musculus transversus thoracis",
    origin: "Face posterior da parte inferior do esterno e processo xifoide",
    insertion: "Faces internas da 2ª à 6ª cartilagens costais",
    innervation: "Nervos intercostais adjacentes (T2–T6)",
    vascularization: "Artéria torácica interna e artérias intercostais anteriores",
    action: "Abaixa levemente as costelas na expiração e fornece aferência proprioceptiva"
  },

  // ================= DORSO =================
  trapezius: {
    namePt: "Músculo Trapézio",
    latinName: "Musculus trapezius",
    origin: "Linha nucal superior, protuberância occipital externa, ligamento nucal e processos espinhosos de C7–T12",
    insertion: "Terço lateral da clavícula, acrômio e espinha da escápula",
    innervation: "Nervo acessório (NC XI, motor) e ramos de C3 e C4 (propriocepção/dor)",
    vascularization: "Artéria cervical transversa (ramo superficial) e ramos dorsais das intercostais posteriores",
    action: "Eleva, retrai, deprime e roda superiormente a escápula"
  },
  "descending-part-of-trapezius": {
    namePt: "Músculo Trapézio (Parte Descendente / Superior)",
    latinName: "M. trapezius (pars descendens)",
    origin: "Terço medial da linha nucal superior, protuberância occipital externa e ligamento nucal",
    insertion: "Terço lateral da clavícula",
    innervation: "Nervo acessório (NC XI) e plexo cervical (C3–C4)",
    vascularization: "Artéria cervical transversa",
    action: "Eleva a escápula e auxilia na rotação superior da cavidade glenoide"
  },
  "transverse-part-of-trapezius": {
    namePt: "Músculo Trapézio (Parte Transversa / Média)",
    latinName: "M. trapezius (pars transversa)",
    origin: "Processos espinhosos de C7 a T3 e ligamentos supraespinais",
    insertion: "Margem medial do acrômio e lábio superior da espinha da escápula",
    innervation: "Nervo acessório (NC XI) e plexo cervical (C3–C4)",
    vascularization: "Artéria cervical transversa",
    action: "Retrai (aduz) fortemente a escápula"
  },
  "ascending-part-of-trapezius": {
    namePt: "Músculo Trapézio (Parte Ascendente / Inferior)",
    latinName: "M. trapezius (pars ascendens)",
    origin: "Processos espinhosos de T4 a T12",
    insertion: "Tubérculo na extremidade medial da espinha da escápula",
    innervation: "Nervo acessório (NC XI) e plexo cervical (C3–C4)",
    vascularization: "Artéria cervical transversa e ramos dorsais das intercostais posteriores",
    action: "Deprime a escápula e auxilia na rotação superior da glenoide"
  },
  "latissimus-dorsi": {
    namePt: "Músculo Latíssimo do Dorso (Grande Dorsal)",
    latinName: "Musculus latissimus dorsi",
    origin: "Processos espinhosos de T7–T12, fáscia toracolombar, crista ilíaca e 3 ou 4 últimas costelas",
    insertion: "Assoalho do sulco intertubercular do úmero",
    innervation: "Nervo toracodorsal (C6, C7, C8)",
    vascularization: "Artéria toracodorsal (ramo da subescapular) e ramos perfurantes dorsais",
    action: "Estende, aduz e roda medialmente o úmero; eleva o tronco em direção aos braços fixos"
  },
  "levator-scapulae": {
    namePt: "Músculo Levantador da Escápula",
    latinName: "Musculus levator scapulae",
    origin: "Tubérculos posteriores dos processos transversos de C1 a C4",
    insertion: "Parte superior da margem medial da escápula (do ângulo superior à espinha)",
    innervation: "Nervo dorsal da escápula (C5) e nervos cervicais (C3, C4)",
    vascularization: "Artéria dorsal da escápula e artéria cervical transversa",
    action: "Eleva a escápula e inclina a cavidade glenoide inferiormente"
  },
  "rhomboid-major": {
    namePt: "Músculo Romboide Maior",
    latinName: "Musculus rhomboideus major",
    origin: "Processos espinhosos das vértebras T2 a T5",
    insertion: "Margem medial da escápula, da espinha ao ângulo inferior",
    innervation: "Nervo dorsal da escápula (C4, C5)",
    vascularization: "Artéria dorsal da escápula",
    action: "Retrai a escápula, roda-a para abaixar a cavidade glenoide e fixa-a à parede torácica"
  },
  "rhomboid-minor": {
    namePt: "Músculo Romboide Menor",
    latinName: "Musculus rhomboideus minor",
    origin: "Ligamento nucal e processos espinhosos de C7 e T1",
    insertion: "Área triangular lisa na extremidade medial da espinha da escápula",
    innervation: "Nervo dorsal da escápula (C4, C5)",
    vascularization: "Artéria dorsal da escápula",
    action: "Retrai a escápula e auxilia na sua rotação inferior"
  },
  "serratus-posterior-superior": {
    namePt: "Músculo Serrátil Posterior Superior",
    latinName: "Musculus serratus posterior superior",
    origin: "Ligamento nucal e processos espinhosos de C7 a T3",
    insertion: "Margens superiores da 2ª à 4ª costelas",
    innervation: "2º ao 5º nervos intercostais",
    vascularization: "Artérias intercostais posteriores",
    action: "Propriocepção e discreta elevação das costelas superiores"
  },
  "serratus-posterior-inferior": {
    namePt: "Músculo Serrátil Posterior Inferior",
    latinName: "Musculus serratus posterior inferior",
    origin: "Processos espinhosos de T11 a L2",
    insertion: "Margens inferiores da 8ª à 12ª costelas próximo aos seus ângulos",
    innervation: "Ramos anteriores de T9 a T12",
    vascularization: "Artérias intercostais posteriores inferiores e subcostal",
    action: "Propriocepção e estabilização/abaixamento das costelas inferiores"
  },
  "splenius-capitis": {
    namePt: "Músculo Esplênio da Cabeça",
    latinName: "Musculus splenius capitis",
    origin: "Metade inferior do ligamento nucal e processos espinhosos de C7 a T3/T4",
    insertion: "Processo mastoide do temporal e terço lateral da linha nucal superior",
    innervation: "Ramos posteriores dos nervos espinais cervicais médios",
    vascularization: "Ramo descendente da artéria occipital e artéria cervical profunda",
    action: "Estende a cabeça e o pescoço (bilateral); flete e roda a cabeça para o mesmo lado (unilateral)"
  },
  "splenius-colli": {
    namePt: "Músculo Esplênio do Pescoço",
    latinName: "Musculus splenius cervicis",
    origin: "Processos espinhosos de T3 a T6",
    insertion: "Tubérculos dos processos transversos de C1 a C3/C4",
    innervation: "Ramos posteriores dos nervos espinais cervicais inferiores",
    vascularization: "Artérias occipital e cervical profunda",
    action: "Extensão cervical (bilateral) e rotação/inclinação ipsilateral do pescoço"
  },
  "iliocostalis-lumborum": {
    namePt: "Músculo Iliocostal do Lombo (Eretor da Espinha)",
    latinName: "Musculus iliocostalis lumborum",
    origin: "Crista sacral mediana, crista ilíaca posterior e fáscia toracolombar",
    insertion: "Ângulos das 6 ou 7 costelas inferiores",
    innervation: "Ramos posteriores dos nervos espinais adjacentes",
    vascularization: "Artérias intercostais posteriores, subcostal e lombares",
    action: "Estende e inclina lateralmente a coluna vertebral"
  },
  "iliocostalis-thoracis": {
    namePt: "Músculo Iliocostal do Tórax (Eretor da Espinha)",
    latinName: "Musculus iliocostalis thoracis",
    origin: "Ângulos das 6 costelas inferiores",
    insertion: "Ângulos das 6 costelas superiores e processo transverso de C7",
    innervation: "Ramos posteriores dos nervos espinais torácicos",
    vascularization: "Ramos dorsais das artérias intercostais posteriores",
    action: "Estende e estabiliza a coluna torácica"
  },
  "iliocostalis-colli": {
    namePt: "Músculo Iliocostal do Pescoço (Eretor da Espinha)",
    latinName: "Musculus iliocostalis cervicis",
    origin: "Ângulos da 3ª à 6ª costelas",
    insertion: "Processos transversos de C4 a C6",
    innervation: "Ramos posteriores dos nervos espinais cervicais inferiores e torácicos superiores",
    vascularization: "Artérias cervical profunda e intercostais posteriores superiores",
    action: "Estende e inclina lateralmente a coluna cervical"
  },
  "longissimus-thoracis": {
    namePt: "Músculo Longuíssimo do Tórax (Eretor da Espinha)",
    latinName: "Musculus longissimus thoracis",
    origin: "Tendão comum do eretor da espinha (sacro, crista ilíaca e processos lombares)",
    insertion: "Processos transversos de todas as vértebras torácicas e 9–10 costelas inferiores",
    innervation: "Ramos posteriores dos nervos espinais torácicos e lombares",
    vascularization: "Ramos dorsais das artérias intercostais posteriores e lombares",
    action: "Estende e flete lateralmente a coluna toracolombar"
  },
  "longissimus-colli": {
    namePt: "Músculo Longuíssimo do Pescoço",
    latinName: "Musculus longissimus cervicis",
    origin: "Processos transversos de T1 a T5",
    insertion: "Processos transversos de C2 a C6",
    innervation: "Ramos posteriores dos nervos espinais cervicais e torácicos superiores",
    vascularization: "Artéria cervical profunda e vertebral",
    action: "Estende e inclina lateralmente o pescoço"
  },
  "longissimus-capitis": {
    namePt: "Músculo Longuíssimo da Cabeça",
    latinName: "Musculus longissimus capitis",
    origin: "Processos transversos de T1–T5 e processos articulares de C4–C7",
    insertion: "Margem posterior do processo mastoide do osso temporal",
    innervation: "Ramos posteriores dos nervos espinais cervicais médios e inferiores",
    vascularization: "Artérias occipital e cervical profunda",
    action: "Estende a cabeça e roda a face para o mesmo lado"
  },
  "spinalis-thoracis": {
    namePt: "Músculo Espinal do Tórax (Eretor da Espinha)",
    latinName: "Musculus spinalis thoracis",
    origin: "Processos espinhosos de T11 a L2",
    insertion: "Processos espinhosos das vértebras torácicas superiores (T2–T8)",
    innervation: "Ramos posteriores dos nervos espinais torácicos",
    vascularization: "Ramos dorsais das artérias intercostais posteriores",
    action: "Estende a coluna vertebral torácica"
  },
  "multifidus-lumborum": {
    namePt: "Músculo Multífido Lombar",
    latinName: "Musculus multifidus lumborum",
    origin: "Face posterior do sacro, EIPS e processos mamilares lombares",
    insertion: "Processos espinhosos de vértebras situadas 2 a 4 segmentos acima",
    innervation: "Ramos posteriores dos nervos espinais lombares",
    vascularization: "Ramos dorsais das artérias lombares e sacrais laterais",
    action: "Estabilização segmentar profunda e rotação contralateral da coluna lombar"
  },
  "multifidus-thoracis": {
    namePt: "Músculo Multífido Torácico",
    latinName: "Musculus multifidus thoracis",
    origin: "Processos transversos das vértebras torácicas",
    insertion: "Processos espinhosos de vértebras situadas 2 a 4 segmentos acima",
    innervation: "Ramos posteriores dos nervos espinais torácicos",
    vascularization: "Ramos dorsais das artérias intercostais posteriores",
    action: "Estabilização segmentar da coluna torácica"
  },
  "multifidus-colli": {
    namePt: "Músculo Multífido Cervical",
    latinName: "Musculus multifidus cervicis",
    origin: "Processos articulares de C4 a C7",
    insertion: "Processos espinhosos de C2 a C5",
    innervation: "Ramos posteriores dos nervos espinais cervicais",
    vascularization: "Artéria cervical profunda e vertebral",
    action: "Estabilização e extensão segmentar cervical"
  },

  // ================= CABEÇA E PESCOÇO =================
  sternocleidomastoid: {
    namePt: "Músculo Esternocleidomastoideo",
    latinName: "Musculus sternocleidomastoideus",
    origin: "Face anterior do manúbrio do esterno (cabeça esternal) e terço medial da clavícula (cabeça clavicular)",
    insertion: "Face lateral do processo mastoide do temporal e metade lateral da linha nucal superior",
    innervation: "Nervo acessório (NC XI, motor) e nervos C2 e C3 (dor e propriocepção)",
    vascularization: "Ramos das artérias occipital, auricular posterior e tireoidea superior",
    action: "Inclina a cabeça para o mesmo lado e roda-a para o lado oposto (unilateral); flete o pescoço (bilateral)"
  },
  platysma: {
    namePt: "Músculo Platisma",
    latinName: "Platysma",
    origin: "Fáscia superficial sobre as partes superiores dos músculos peitoral maior e deltoide",
    insertion: "Margem inferior da mandíbula, pele e tecido subcutâneo da parte inferior da face",
    innervation: "Ramo cervical do nervo facial (NC VII)",
    vascularization: "Ramos da artéria submentual e artéria supraescapular",
    action: "Tensiona a pele do pescoço e abaixa os ângulos da boca e a mandíbula"
  },
  "superficial-part-of-masseter": {
    namePt: "Músculo Masseter (Parte Superficial)",
    latinName: "Musculus masseter (pars superficialis)",
    origin: "Processo maxilar do zigomático e dois terços anteriores da margem inferior do arco zigomático",
    insertion: "Ângulo e metade inferior da face lateral do ramo da mandíbula",
    innervation: "Nervo massetérico (ramo do nervo mandibular, NC V3)",
    vascularization: "Artéria massetérica (ramo da artéria maxilar), artéria facial e transversa da face",
    action: "Eleva e protrai discretamente a mandíbula na oclusão mastigatória"
  },
  "deep-part-of-masseter": {
    namePt: "Músculo Masseter (Parte Profunda)",
    latinName: "Musculus masseter (pars profunda)",
    origin: "Terço posterior da margem inferior e face medial do arco zigomático",
    insertion: "Face lateral do ramo da mandíbula e processo coronoide",
    innervation: "Nervo massetérico (NC V3)",
    vascularization: "Artéria massetérica (ramo da artéria maxilar)",
    action: "Eleva e estabiliza/retrai discretamente a mandíbula"
  },
  temporalis: {
    namePt: "Músculo Temporal",
    latinName: "Musculus temporalis",
    origin: "Assoalho da fossa temporal e face profunda da fáscia temporal",
    insertion: "Ápice e face medial do processo coronoide e margem anterior do ramo da mandíbula",
    innervation: "Nervos temporais profundos (ramos do tronco anterior do nervo mandibular, NC V3)",
    vascularization: "Artérias temporais profundas anterior e posterior (ramos da maxilar) e temporal média",
    action: "Eleva a mandíbula (fechamento) e retrai a mandíbula protruída (fibras posteriores)"
  },
  "medial-pterygoid": {
    namePt: "Músculo Pterigoideo Medial",
    latinName: "Musculus pterygoideus medialis",
    origin: "Face medial da lâmina lateral do processo pterigoide, processo piramidal do palatino e túber da maxila",
    insertion: "Face medial do ramo e ângulo da mandíbula (tuberosidade pterigoidea)",
    innervation: "Nervo para o músculo pterigoideo medial (NC V3)",
    vascularization: "Ramos pterigoideos da artéria maxilar e ramos da artéria facial",
    action: "Eleva a mandíbula, auxilia na protrusão e em movimentos de didução (lateralidade)"
  },
  "superior-head-of-lateral-pterygoid": {
    namePt: "Músculo Pterigoideo Lateral (Cabeça Superior)",
    latinName: "M. pterygoideus lateralis (caput superius)",
    origin: "Face infratemporal e crista infratemporal da asa maior do osso esfenoide",
    insertion: "Cápsula e disco articular da ATM e fóvea pterigoidea do colo da mandíbula",
    innervation: "Nervo para o pterigoideo lateral (NC V3)",
    vascularization: "Ramos pterigoideos da artéria maxilar",
    action: "Estabiliza o disco articular da ATM durante o fechamento mandibular"
  },
  "inferior-head-of-lateral-pterygoid": {
    namePt: "Músculo Pterigoideo Lateral (Cabeça Inferior)",
    latinName: "M. pterygoideus lateralis (caput inferius)",
    origin: "Face lateral da lâmina lateral do processo pterigoide",
    insertion: "Fóvea pterigoidea na face anteromedial do colo do côndilo da mandíbula",
    innervation: "Nervo para o pterigoideo lateral (NC V3)",
    vascularization: "Ramos pterigoideos da artéria maxilar",
    action: "Protrai e deprime a mandíbula (abertura da boca); produz lateralidade quando unilateral"
  },
  frontalis: {
    namePt: "Músculo Occipitofrontal (Ventre Frontal)",
    latinName: "Musculus occipitofrontalis (venter frontalis)",
    origin: "Aponeurose epicrânica (gálea aponeurótica)",
    insertion: "Pele e tela subcutânea das sobrancelhas e da fronte",
    innervation: "Ramos temporais do nervo facial (NC VII)",
    vascularization: "Artérias supraorbital, supratroclear e ramo frontal da temporal superficial",
    action: "Eleva os supercílios e enruga transversalmente a pele da fronte"
  },
  occipitalis: {
    namePt: "Músculo Occipitofrontal (Ventre Occipital)",
    latinName: "Musculus occipitofrontalis (venter occipitalis)",
    origin: "Dois terços laterais da linha nucal suprema e processo mastoide",
    insertion: "Aponeurose epicrânica",
    innervation: "Nervo auricular posterior (ramo do nervo facial, NC VII)",
    vascularization: "Artérias occipital e auricular posterior",
    action: "Retrai o couro cabeludo"
  },
  "orbital-part-of-orbicularis-oculi": {
    namePt: "Músculo Orbicular do Olho (Parte Orbital)",
    latinName: "Musculus orbicularis oculi (pars orbitalis)",
    origin: "Margem orbital medial, processo frontal da maxila e osso nasal",
    insertion: "Fibras elípticas contínuas ao redor da órbita sem interrupção lateral",
    innervation: "Ramos temporais e zigomáticos do nervo facial (NC VII)",
    vascularization: "Artérias facial, temporal superficial, supraorbital e infraorbital",
    action: "Fecha com força as pálpebras (proteção ocular)"
  },
  "palpebral-part-of-orbicularis-oculi": {
    namePt: "Músculo Orbicular do Olho (Parte Palpebral)",
    latinName: "Musculus orbicularis oculi (pars palpebralis)",
    origin: "Ligamento palpebral medial",
    insertion: "Rafe palpebral lateral",
    innervation: "Ramos temporais e zigomáticos do nervo facial (NC VII)",
    vascularization: "Artérias palpebrais mediais e laterais",
    action: "Fecha suavemente as pálpebras (piscar involuntário)"
  },
  "orbicularis-oris": {
    namePt: "Músculo Orbicular da Boca",
    latinName: "Musculus orbicularis oris",
    origin: "Face medial da maxila, mandíbula, modíolo e face profunda da pele perioral",
    insertion: "Túnica mucosa e pele dos lábios",
    innervation: "Ramos bucais e marginal da mandíbula do nervo facial (NC VII)",
    vascularization: "Artérias labiais superior e inferior (ramos da artéria facial)",
    action: "Fecha a rima da boca, comprime e protrai os lábios (fala, sucção e assobio)"
  },
  "zygomaticus-major": {
    namePt: "Músculo Zigomático Maior",
    latinName: "Musculus zygomaticus major",
    origin: "Face lateral do osso zigomático",
    insertion: "Ângulo da boca (modíolo)",
    innervation: "Ramos zigomáticos e bucais do nervo facial (NC VII)",
    vascularization: "Ramo labial superior da artéria facial",
    action: "Traciona o ângulo da boca superolateralmente (sorriso)"
  },
  "zygomaticus-minor": {
    namePt: "Músculo Zigomático Menor",
    latinName: "Musculus zygomaticus minor",
    origin: "Face anterior do osso zigomático",
    insertion: "Pele do lábio superior",
    innervation: "Ramos zigomáticos e bucais do nervo facial (NC VII)",
    vascularization: "Ramo labial superior da artéria facial",
    action: "Eleva o lábio superior"
  },
  bucinator: {
    namePt: "Músculo Bucinador",
    latinName: "Musculus buccinator",
    origin: "Processos alveolares da maxila e mandíbula e rafe pterigomandibular",
    insertion: "Ângulo da boca (modíolo) e fibras do orbicular da boca",
    innervation: "Ramos bucais do nervo facial (NC VII)",
    vascularization: "Artéria bucal (ramo da maxilar) e ramos da artéria facial",
    action: "Pressiona a bochecha contra os dentes molares (auxiliando a mastigação e o sopro)"
  },
  "scalenus-anterior": {
    namePt: "Músculo Escaleno Anterior",
    latinName: "Musculus scalenus anterior",
    origin: "Tubérculos anteriores dos processos transversos de C3 a C6",
    insertion: "Tubérculo do músculo escaleno anterior na 1ª costela",
    innervation: "Ramos anteriores dos nervos espinais cervicais C4 a C6",
    vascularization: "Artéria cervical ascendente (ramo da tireoidea inferior)",
    action: "Flete lateralmente e roda o pescoço; eleva a 1ª costela na inspiração forçada"
  },
  "scalenus-medius": {
    namePt: "Músculo Escaleno Médio",
    latinName: "Musculus scalenus medius",
    origin: "Tubérculos posteriores dos processos transversos de C2 a C7",
    insertion: "Face superior da 1ª costela (posteriormente ao sulco da artéria subclávia)",
    innervation: "Ramos anteriores dos nervos espinais cervicais C3 a C8",
    vascularization: "Artéria cervical ascendente e cervical transversa",
    action: "Flete lateralmente o pescoço e eleva a 1ª costela na inspiração forçada"
  },
  "scalenus-posterior": {
    namePt: "Músculo Escaleno Posterior",
    latinName: "Musculus scalenus posterior",
    origin: "Tubérculos posteriores dos processos transversos de C5 a C7",
    insertion: "Face externa da 2ª costela",
    innervation: "Ramos anteriores dos nervos cervicais C6 a C8",
    vascularization: "Artéria cervical ascendente e ramo superficial da cervical transversa",
    action: "Flete lateralmente o pescoço e eleva a 2ª costela na inspiração forçada"
  },
  sternohyoid: {
    namePt: "Músculo Esterno-Hioideo",
    latinName: "Musculus sternohyoideus",
    origin: "Face posterior do manúbrio do esterno e extremidade medial da clavícula",
    insertion: "Corpo do osso hioide",
    innervation: "Alça cervical (C1–C3)",
    vascularization: "Artéria tireoidea superior",
    action: "Deprime o osso hioide após sua elevação na deglutição"
  },
  omohyoid: {
    namePt: "Músculo Omo-Hioideo",
    latinName: "Musculus omohyoideus",
    origin: "Margem superior da escápula próximo à incisura escapular",
    insertion: "Margem inferior do corpo do osso hioide",
    innervation: "Alça cervical (C1–C3)",
    vascularization: "Artérias tireoidea superior e supraescapular",
    action: "Deprime, retrai e estabiliza o osso hioide"
  },
  sternothyroid: {
    namePt: "Músculo Esternotireoideo",
    latinName: "Musculus sternothyroideus",
    origin: "Face posterior do manúbrio do esterno",
    insertion: "Linha oblíqua da cartilagem tireoidea",
    innervation: "Alça cervical (C1–C3)",
    vascularization: "Artérias tireoideas superior e inferior",
    action: "Deprime o osso hioide e a laringe"
  },
  thyrohyoid: {
    namePt: "Músculo Tireo-Hioideo",
    latinName: "Musculus thyrohyoideus",
    origin: "Linha oblíqua da lâmina da cartilagem tireoidea",
    insertion: "Margem inferior do corpo e corno maior do osso hioide",
    innervation: "Fibras de C1 conduzidas pelo nervo hipoglosso (NC XII)",
    vascularization: "Artéria tireoidea superior",
    action: "Deprime o hioide e eleva a laringe"
  },
  mylohyoid: {
    namePt: "Músculo Milo-Hioideo",
    latinName: "Musculus mylohyoideus",
    origin: "Linha milo-hioidea da mandíbula",
    insertion: "Rafe milo-hioidea e corpo do osso hioide",
    innervation: "Nervo milo-hioideo (ramo do alveolar inferior, NC V3)",
    vascularization: "Ramo sublingual da artéria lingual e ramo submentual da artéria facial",
    action: "Eleva o hioide, o assoalho da boca e a língua durante a deglutição e a fala"
  },
  "anterior-belly-of-digastric": {
    namePt: "Músculo Digástrico (Ventre Anterior)",
    latinName: "Musculus digastricus (venter anterior)",
    origin: "Fossa digástrica da mandíbula",
    insertion: "Tendão intermediário preso ao corpo e corno maior do hioide",
    innervation: "Nervo milo-hioideo (ramo do nervo mandibular, NC V3)",
    vascularization: "Artéria submentual (ramo da facial)",
    action: "Deprime a mandíbula contra resistência e eleva/estabiliza o osso hioide"
  },
  "posterior-belly-of-digastric": {
    namePt: "Músculo Digástrico (Ventre Posterior)",
    latinName: "Musculus digastricus (venter posterior)",
    origin: "Incisura mastoidea do osso temporal",
    insertion: "Tendão intermediário preso ao osso hioide",
    innervation: "Ramo digástrico do nervo facial (NC VII)",
    vascularization: "Artérias auricular posterior e occipital",
    action: "Eleva e retrai o osso hioide durante a deglutição"
  },

  // ================= MEMBRO SUPERIOR (OMBRO, BRAÇO, ANTEBRAÇO E MÃO) =================
  deltoid: {
    namePt: "Músculo Deltoide",
    latinName: "Musculus deltoideus",
    origin: "Terço lateral da clavícula, acrômio e espinha da escápula",
    insertion: "Tuberosidade para o músculo deltoide no úmero",
    innervation: "Nervo axilar (C5, C6)",
    vascularization: "Artéria circunflexa posterior do úmero e ramo deltoideo da toracoacromial",
    action: "Principal abdutor do braço (acima de 15°); flete/roda medialmente (clavicular) e estende/roda lateralmente (espinal)"
  },
  "clavicular-part-of-deltoid": {
    namePt: "Músculo Deltoide (Parte Clavicular / Anterior)",
    latinName: "Musculus deltoideus (pars clavicularis)",
    origin: "Terço lateral da margem anterior da clavícula",
    insertion: "Tuberosidade para o músculo deltoide no úmero",
    innervation: "Nervo axilar (C5, C6)",
    vascularization: "Ramo deltoideo da artéria toracoacromial e circunflexa posterior do úmero",
    action: "Flete e roda medialmente o braço"
  },
  "acromial-part-of-deltoid": {
    namePt: "Músculo Deltoide (Parte Acromial / Média)",
    latinName: "Musculus deltoideus (pars acromialis)",
    origin: "Margem lateral do acrômio da escápula",
    insertion: "Tuberosidade para o músculo deltoide no úmero",
    innervation: "Nervo axilar (C5, C6)",
    vascularization: "Artéria circunflexa posterior do úmero e ramo deltoideo da toracoacromial",
    action: "Abduz o braço além dos 15° iniciais iniciados pelo supraespinal"
  },
  "scapular-spinal-part-of-deltoid": {
    namePt: "Músculo Deltoide (Parte Espinal / Posterior)",
    latinName: "Musculus deltoideus (pars spinalis)",
    origin: "Lábio inferior da margem posterior da espinha da escápula",
    insertion: "Tuberosidade para o músculo deltoide no úmero",
    innervation: "Nervo axilar (C5, C6)",
    vascularization: "Artéria circunflexa posterior do úmero",
    action: "Estende e roda lateralmente o braço"
  },
  supraspinatus: {
    namePt: "Músculo Supraespinal (Manguito Rotador)",
    latinName: "Musculus supraspinatus",
    origin: "Fossa supraespinal da escápula",
    insertion: "Faceta superior do tubérculo maior do úmero",
    innervation: "Nervo supraescapular (C4, C5, C6)",
    vascularization: "Artéria supraescapular",
    action: "Inicia a abdução do braço (primeiros 15°) e estabiliza a cabeça do úmero na glenoide"
  },
  infraspinatus: {
    namePt: "Músculo Infraespinal (Manguito Rotador)",
    latinName: "Musculus infraspinatus",
    origin: "Fossa infraespinal da escápula",
    insertion: "Faceta média do tubérculo maior do úmero",
    innervation: "Nervo supraescapular (C5, C6)",
    vascularization: "Artérias supraescapular e circunflexa da escápula",
    action: "Roda lateralmente o braço e estabiliza a articulação glenoumeral"
  },
  "teres-minor": {
    namePt: "Músculo Redondo Menor (Manguito Rotador)",
    latinName: "Musculus teres minor",
    origin: "Parte média da margem lateral da escápula",
    insertion: "Faceta inferior do tubérculo maior do úmero",
    innervation: "Nervo axilar (C5, C6)",
    vascularization: "Artéria circunflexa da escápula e circunflexa posterior do úmero",
    action: "Roda lateralmente o braço e estabiliza a cabeça do úmero"
  },
  subscapularis: {
    namePt: "Músculo Subescapular (Manguito Rotador)",
    latinName: "Musculus subscapularis",
    origin: "Fossa subescapular (face costal da escápula)",
    insertion: "Tubérculo menor do úmero",
    innervation: "Nervos subescapulares superior e inferior (C5, C6, C7)",
    vascularization: "Artéria subescapular e artéria torácica lateral",
    action: "Roda medialmente e aduz o braço; estabiliza anteriormente o ombro"
  },
  "teres-major": {
    namePt: "Músculo Redondo Maior",
    latinName: "Musculus teres major",
    origin: "Face posterior do ângulo inferior da escápula",
    insertion: "Lábio medial do sulco intertubercular do úmero",
    innervation: "Nervo subescapular inferior (C5, C6)",
    vascularization: "Artéria circunflexa da escápula e subescapular",
    action: "Aduz e roda medialmente o braço"
  },
  "long-head-of-biceps-brachii": {
    namePt: "Músculo Bíceps Braquial (Cabeça Longa)",
    latinName: "Musculus biceps brachii (caput longum)",
    origin: "Tubérculo supraglenoidal da escápula",
    insertion: "Tuberosidade do rádio e fáscia do antebraço via aponeurose bicipital",
    innervation: "Nervo musculocutâneo (C5, C6)",
    vascularization: "Ramos musculares da artéria braquial",
    action: "Supina o antebraço, flete o cotovelo e estabiliza superiormente a cabeça do úmero"
  },
  "short-head-of-biceps-brachii": {
    namePt: "Músculo Bíceps Braquial (Cabeça Curta)",
    latinName: "Musculus biceps brachii (caput breve)",
    origin: "Ápice do processo coracoide da escápula",
    insertion: "Tuberosidade do rádio e aponeurose bicipital",
    innervation: "Nervo musculocutâneo (C5, C6)",
    vascularization: "Ramos musculares da artéria braquial",
    action: "Supina o antebraço, flete o cotovelo e auxilia na flexão do ombro"
  },
  brachialis: {
    namePt: "Músculo Braquial",
    latinName: "Musculus brachialis",
    origin: "Metade distal da face anterior do úmero",
    insertion: "Processo coronoide e tuberosidade da ulna",
    innervation: "Nervo musculocutâneo (C5, C6) e pequena contribuição lateral do nervo radial (C7)",
    vascularization: "Artéria recorrente radial e ramos musculares da artéria braquial",
    action: "Principal flexor do antebraço em todas as posições (pronado ou supinado)"
  },
  coracobrachialis: {
    namePt: "Músculo Coracobraquial",
    latinName: "Musculus coracobrachialis",
    origin: "Ápice do processo coracoide da escápula",
    insertion: "Terço médio da face medial do úmero",
    innervation: "Nervo musculocutâneo (C5, C6, C7)",
    vascularization: "Ramos musculares da artéria braquial",
    action: "Auxilia na flexão e adução do braço e resiste à luxação inferior do ombro"
  },
  "long-head-of-triceps-brachii": {
    namePt: "Músculo Tríceps Braquial (Cabeça Longa)",
    latinName: "Musculus triceps brachii (caput longum)",
    origin: "Tubérculo infraglenoidal da escápula",
    insertion: "Extremidade proximal do olécrano da ulna e fáscia do antebraço",
    innervation: "Nervo radial (C6, C7, C8)",
    vascularization: "Ramos da artéria braquial profunda e circunflexa posterior do úmero",
    action: "Estende o antebraço no cotovelo; estende e aduz o braço no ombro"
  },
  "lateral-head-of-triceps-brachii": {
    namePt: "Músculo Tríceps Braquial (Cabeça Lateral)",
    latinName: "Musculus triceps brachii (caput laterale)",
    origin: "Face posterior do úmero, superiormente ao sulco do nervo radial",
    insertion: "Extremidade proximal do olécrano da ulna",
    innervation: "Nervo radial (C6, C7, C8)",
    vascularization: "Artéria braquial profunda",
    action: "Principal extensor de força do antebraço contra resistência"
  },
  "medial-head-of-triceps-brachii": {
    namePt: "Músculo Tríceps Braquial (Cabeça Medial)",
    latinName: "Musculus triceps brachii (caput mediale)",
    origin: "Face posterior do úmero, inferiormente ao sulco do nervo radial",
    insertion: "Extremidade proximal do olécrano da ulna",
    innervation: "Nervo radial (C7, C8)",
    vascularization: "Artéria braquial profunda e colateral ulnar superior",
    action: "Estende o antebraço em todas as velocidades e amplitudes"
  },
  anconeus: {
    namePt: "Músculo Ancôneo",
    latinName: "Musculus anconeus",
    origin: "Epicôndilo lateral do úmero",
    insertion: "Face lateral do olécrano e parte superior da face posterior da ulna",
    innervation: "Nervo radial (C7, C8, T1)",
    vascularization: "Artéria braquial profunda (via artéria interóssea recorrente)",
    action: "Auxilia o tríceps na extensão do antebraço e estabiliza a articulação do cotovelo"
  },
  brachioradialis: {
    namePt: "Músculo Braquiorradial",
    latinName: "Musculus brachioradialis",
    origin: "Dois terços proximais da crista supraepicondilar lateral do úmero",
    insertion: "Face lateral da extremidade distal do rádio (proximal ao processo estiloide)",
    innervation: "Nervo radial (C5, C6, C7)",
    vascularization: "Artéria recorrente radial",
    action: "Flexiona o antebraço, especialmente na posição semipronada (neutra)"
  },
  "superficial-head-of-pronator-teres": {
    namePt: "Músculo Pronador Redondo (Cabeça Umeral)",
    latinName: "Musculus pronator teres (caput humerale)",
    origin: "Epicôndilo medial do úmero (tendão flexor comum)",
    insertion: "Meio da convexidade da face lateral do rádio",
    innervation: "Nervo mediano (C6, C7)",
    vascularization: "Artérias ulnar e radial (ramos recorrentes)",
    action: "Prona e auxilia na flexão do antebraço"
  },
  "deep-head-of-pronator-teres": {
    namePt: "Músculo Pronador Redondo (Cabeça Ulnar)",
    latinName: "Musculus pronator teres (caput ulnare)",
    origin: "Processo coronoide da ulna",
    insertion: "Meio da convexidade da face lateral do rádio",
    innervation: "Nervo mediano (C6, C7)",
    vascularization: "Artéria recorrente ulnar anterior",
    action: "Prona o antebraço"
  },
  "flexor-carpi-radialis": {
    namePt: "Músculo Flexor Radial do Carpo",
    latinName: "Musculus flexor carpi radialis",
    origin: "Epicôndilo medial do úmero",
    insertion: "Base do 2º (e 3º) osso metacarpal",
    innervation: "Nervo mediano (C6, C7)",
    vascularization: "Artéria radial",
    action: "Flete e abduz (desvio radial) a mão no punho"
  },
  "palmaris-longus": {
    namePt: "Músculo Palmar Longo",
    latinName: "Musculus palmaris longus",
    origin: "Epicôndilo medial do úmero",
    insertion: "Metade distal do retináculo dos flexores e ápice da aponeurose palmar",
    innervation: "Nervo mediano (C7, C8)",
    vascularization: "Artéria recorrente ulnar posterior e ulnar",
    action: "Flete a mão no punho e tensiona a aponeurose palmar"
  },
  "humeral-head-of-flexor-carpi-ulnaris": {
    namePt: "Músculo Flexor Ulnar do Carpo (Cabeça Umeral)",
    latinName: "M. flexor carpi ulnaris (caput humerale)",
    origin: "Epicôndilo medial do úmero",
    insertion: "Osso pisiforme, hâmulo do hamato e base do 5º metacarpo",
    innervation: "Nervo ulnar (C7, C8, T1)",
    vascularization: "Artéria ulnar e recorrente ulnar posterior",
    action: "Flete e aduz (desvio ulnar) a mão no punho"
  },
  "ulnar-head-of-flexor-carpi-ulnaris": {
    namePt: "Músculo Flexor Ulnar do Carpo (Cabeça Ulnar)",
    latinName: "M. flexor carpi ulnaris (caput ulnare)",
    origin: "Olécrano e margem posterior da ulna via aponeurose",
    insertion: "Osso pisiforme, hâmulo do hamato e 5º metacarpo",
    innervation: "Nervo ulnar (C7, C8, T1)",
    vascularization: "Artéria ulnar",
    action: "Flete e aduz a mão no punho"
  },
  "humero-ulnar-head-of-flexor-digitorum-superficialis": {
    namePt: "Músculo Flexor Superficial dos Dedos (Cabeça Umeroulnar)",
    latinName: "M. flexor digitorum superficialis (caput humeroulnare)",
    origin: "Epicôndilo medial do úmero e processo coronoide da ulna",
    insertion: "Corpos das falanges médias do 2º ao 5º dedos",
    innervation: "Nervo mediano (C7, C8, T1)",
    vascularization: "Artérias ulnar e radial",
    action: "Flete as articulações interfalângicas proximais (IFP) e metacarpofalângicas do 2º ao 5º dedos"
  },
  "radial-head-of-flexor-digitorum-superficialis": {
    namePt: "Músculo Flexor Superficial dos Dedos (Cabeça Radial)",
    latinName: "M. flexor digitorum superficialis (caput radiale)",
    origin: "Metade superior da margem anterior do rádio",
    insertion: "Corpos das falanges médias do 2º ao 5º dedos",
    innervation: "Nervo mediano (C7, C8, T1)",
    vascularization: "Artéria radial e ulnar",
    action: "Flete as articulações IFP e MCF do 2º ao 5º dedos"
  },
  "flexor-digitorum-profundus": {
    namePt: "Músculo Flexor Profundo dos Dedos",
    latinName: "Musculus flexor digitorum profundus",
    origin: "Três quartos proximais das faces medial e anterior da ulna e membrana interóssea",
    insertion: "Bases das falanges distais do 2º ao 5º dedos",
    innervation: "Parte lateral (2º e 3º dedos): nervo interósseo anterior (mediano); parte medial (4º e 5º): nervo ulnar (C8, T1)",
    vascularization: "Artéria interóssea anterior e ramos musculares da artéria ulnar",
    action: "Flete as falanges distais (IFD) do 2º ao 5º dedos e auxilia na flexão do punho"
  },
  "flexor-pollicis-longus": {
    namePt: "Músculo Flexor Longo do Polegar",
    latinName: "Musculus flexor pollicis longus",
    origin: "Face anterior do rádio e membrana interóssea adjacente",
    insertion: "Base da falange distal do polegar",
    innervation: "Nervo interósseo anterior (ramo do nervo mediano, C8, T1)",
    vascularization: "Artéria interóssea anterior e artéria radial",
    action: "Flete as falanges do polegar (especialmente a falange distal)"
  },
  "pronator-quadratus": {
    namePt: "Músculo Pronador Quadrado",
    latinName: "Musculus pronator quadratus",
    origin: "Quarto distal da face anterior da ulna",
    insertion: "Quarto distal da face anterior do rádio",
    innervation: "Nervo interósseo anterior (ramo do nervo mediano, C8, T1)",
    vascularization: "Artéria interóssea anterior",
    action: "Principal motor da pronação do antebraço e coaptação radioulnar distal"
  },
  "extensor-carpi-radialis-longus": {
    namePt: "Músculo Extensor Radial Longo do Carpo",
    latinName: "Musculus extensor carpi radialis longus",
    origin: "Crista supraepicondilar lateral do úmero",
    insertion: "Face dorsal da base do 2º osso metacarpal",
    innervation: "Nervo radial (C6, C7)",
    vascularization: "Artéria radial e recorrente radial",
    action: "Estende e abduz a mão no punho"
  },
  "extensor-carpi-radialis-brevis": {
    namePt: "Músculo Extensor Radial Curto do Carpo",
    latinName: "Musculus extensor carpi radialis brevis",
    origin: "Epicôndilo lateral do úmero",
    insertion: "Face dorsal da base do 3º osso metacarpal",
    innervation: "Ramo profundo do nervo radial (C7, C8)",
    vascularization: "Artéria radial e recorrente radial",
    action: "Estende e abduz a mão no punho (estabilizador durante o fechamento do punho)"
  },
  "extensor-digitorum": {
    namePt: "Músculo Extensor dos Dedos",
    latinName: "Musculus extensor digitorum",
    origin: "Epicôndilo lateral do úmero",
    insertion: "Expansões extensoras dos 4 dedos mediais (2º ao 5º)",
    innervation: "Nervo interósseo posterior (ramo profundo do radial, C7, C8)",
    vascularization: "Artéria interóssea posterior",
    action: "Estende os 4 dedos mediais nas articulações MCF e auxilia na extensão do punho"
  },
  "extensor-digiti-minimi": {
    namePt: "Músculo Extensor do Dedo Mínimo",
    latinName: "Musculus extensor digiti minimi",
    origin: "Epicôndilo lateral do úmero",
    insertion: "Expansão extensora do 5º dedo",
    innervation: "Nervo interósseo posterior (C7, C8)",
    vascularization: "Artéria interóssea posterior",
    action: "Estende o 5º dedo nas articulações MCF e interfalângicas"
  },
  "humeral-head-of-extensor-carpi-ulnaris": {
    namePt: "Músculo Extensor Ulnar do Carpo (Cabeça Umeral)",
    latinName: "M. extensor carpi ulnaris (caput humerale)",
    origin: "Epicôndilo lateral do úmero",
    insertion: "Face dorsal da base do 5º metacarpo",
    innervation: "Nervo interósseo posterior (C7, C8)",
    vascularization: "Artéria interóssea posterior",
    action: "Estende e aduz a mão no punho"
  },
  "ulnar-head-of-extensor-carpi-ulnaris": {
    namePt: "Músculo Extensor Ulnar do Carpo (Cabeça Ulnar)",
    latinName: "M. extensor carpi ulnaris (caput ulnare)",
    origin: "Margem posterior da ulna via aponeurose",
    insertion: "Face dorsal da base do 5º metacarpo",
    innervation: "Nervo interósseo posterior (C7, C8)",
    vascularization: "Artéria interóssea posterior",
    action: "Estende e aduz a mão no punho"
  },
  supinator: {
    namePt: "Músculo Supinador",
    latinName: "Musculus supinator",
    origin: "Epicôndilo lateral do úmero, ligamentos colateral radial/anular e crista do supinador da ulna",
    insertion: "Faces lateral, posterior e anterior do terço proximal do rádio",
    innervation: "Ramo profundo do nervo radial (C6, C7)",
    vascularization: "Artéria recorrente radial e interóssea posterior",
    action: "Supina o antebraço"
  },
  "abductor-pollicis-longus": {
    namePt: "Músculo Abdutor Longo do Polegar",
    latinName: "Musculus abductor pollicis longus",
    origin: "Faces posteriores da ulna, rádio e membrana interóssea",
    insertion: "Base do 1º osso metacarpal",
    innervation: "Nervo interósseo posterior (C7, C8)",
    vascularization: "Artéria interóssea posterior",
    action: "Abduz e estende o polegar na articulação carpometacarpal"
  },
  "extensor-pollicis-brevis": {
    namePt: "Músculo Extensor Curto do Polegar",
    latinName: "Musculus extensor pollicis brevis",
    origin: "Faces posteriores do terço distal do rádio e membrana interóssea",
    insertion: "Face dorsal da base da falange proximal do polegar",
    innervation: "Nervo interósseo posterior (C7, C8)",
    vascularization: "Artéria interóssea posterior",
    action: "Estende a falange proximal do polegar na articulação MCF"
  },
  "extensor-pollicis-longus": {
    namePt: "Músculo Extensor Longo do Polegar",
    latinName: "Musculus extensor pollicis longus",
    origin: "Face posterior do terço médio da ulna e membrana interóssea",
    insertion: "Face dorsal da base da falange distal do polegar",
    innervation: "Nervo interósseo posterior (C7, C8)",
    vascularization: "Artérias interósseas posterior e anterior",
    action: "Estende a falange distal do polegar e as articulações MCF e CMC"
  },
  "extensor-indicis": {
    namePt: "Músculo Extensor do Indicador",
    latinName: "Musculus extensor indicis",
    origin: "Face posterior do terço distal da ulna e membrana interóssea",
    insertion: "Expansão extensora do 2º dedo",
    innervation: "Nervo interósseo posterior (C7, C8)",
    vascularization: "Artéria interóssea posterior",
    action: "Estende independentemente o 2º dedo (indicador)"
  },
  "abductor-pollicis-brevis": {
    namePt: "Músculo Abdutor Curto do Polegar (Tenar)",
    latinName: "Musculus abductor pollicis brevis",
    origin: "Retináculo dos flexores e tubérculos dos ossos escafoide e trapézio",
    insertion: "Lado lateral da base da falange proximal do polegar",
    innervation: "Ramo recorrente do nervo mediano (C8, T1)",
    vascularization: "Ramo palmar superficial da artéria radial",
    action: "Abduz o polegar e auxilia na oposição"
  },
  "opponens-pollicis": {
    namePt: "Músculo Oponente do Polegar (Tenar)",
    latinName: "Musculus opponens pollicis",
    origin: "Retináculo dos flexores e tubérculo do trapézio",
    insertion: "Lado lateral do 1º osso metacarpal",
    innervation: "Ramo recorrente do nervo mediano (C8, T1)",
    vascularization: "Ramo palmar superficial da artéria radial",
    action: "Opõe o polegar (trazendo o 1º metacarpo medialmente e rodando-o)"
  },
  "superficial-head-of-flexor-pollicis-brevis": {
    namePt: "Músculo Flexor Curto do Polegar (Cabeça Superficial)",
    latinName: "M. flexor pollicis brevis (caput superficiale)",
    origin: "Retináculo dos flexores e tubérculo do trapézio",
    insertion: "Lado lateral da base da falange proximal do polegar",
    innervation: "Ramo recorrente do nervo mediano (C8, T1)",
    vascularization: "Ramo palmar superficial da artéria radial",
    action: "Flexiona o polegar na articulação MCF"
  },
  "deep-head-of-flexor-pollicis-brevis": {
    namePt: "Músculo Flexor Curto do Polegar (Cabeça Profunda)",
    latinName: "M. flexor pollicis brevis (caput profundum)",
    origin: "Ossos trapezoide e capitato",
    insertion: "Lado lateral da base da falange proximal do polegar",
    innervation: "Ramo profundo do nervo ulnar (C8, T1)",
    vascularization: "Arco palmar profundo (artéria radial)",
    action: "Flexiona o polegar na articulação MCF"
  },
  "oblique-head-of-adductor-pollicis": {
    namePt: "Músculo Adutor do Polegar (Cabeça Oblíqua)",
    latinName: "M. adductor pollicis (caput obliquum)",
    origin: "Bases do 2º e 3º metacarpos, capitato e carpos adjacentes",
    insertion: "Lado medial da base da falange proximal do polegar",
    innervation: "Ramo profundo do nervo ulnar (C8, T1)",
    vascularization: "Arco palmar profundo",
    action: "Aduz o polegar (pinça de força)"
  },
  "transverse-head-of-adductor-pollicis": {
    namePt: "Músculo Adutor do Polegar (Cabeça Transversa)",
    latinName: "M. adductor pollicis (caput transversum)",
    origin: "Face anterior do corpo do 3º metacarpo",
    insertion: "Lado medial da base da falange proximal do polegar",
    innervation: "Ramo profundo do nervo ulnar (C8, T1)",
    vascularization: "Arco palmar profundo",
    action: "Aduz o polegar em direção à palma"
  },
  "abductor-digiti-minimi-of-hand": {
    namePt: "Músculo Abdutor do Dedo Mínimo (Hipotenar)",
    latinName: "Musculus abductor digiti minimi manus",
    origin: "Osso pisiforme",
    insertion: "Lado medial da base da falange proximal do 5º dedo",
    innervation: "Ramo profundo do nervo ulnar (C8, T1)",
    vascularization: "Ramo palmar profundo da artéria ulnar",
    action: "Abduz o 5º dedo e auxilia na flexão de sua falange proximal"
  },
  "flexor-digiti-minimi-of-hand": {
    namePt: "Músculo Flexor Curto do Dedo Mínimo (Hipotenar)",
    latinName: "Musculus flexor digiti minimi brevis manus",
    origin: "Hâmulo do osso hamato e retináculo dos flexores",
    insertion: "Lado medial da base da falange proximal do 5º dedo",
    innervation: "Ramo profundo do nervo ulnar (C8, T1)",
    vascularization: "Ramo palmar profundo da artéria ulnar",
    action: "Flete a falange proximal do 5º dedo"
  },
  "opponens-digiti-minimi-of-hand": {
    namePt: "Músculo Oponente do Dedo Mínimo (Hipotenar)",
    latinName: "Musculus opponens digiti minimi",
    origin: "Hâmulo do osso hamato e retináculo dos flexores",
    insertion: "Margem medial do 5º osso metacarpal",
    innervation: "Ramo profundo do nervo ulnar (C8, T1)",
    vascularization: "Ramo palmar profundo da artéria ulnar",
    action: "Traciona o 5º metacarpo anteriormente e o roda em oposição ao polegar"
  },
  "lumbrical-of-hand": {
    namePt: "Músculos Lumbricais da Mão (1º ao 4º)",
    latinName: "Musculi lumbricales manus",
    origin: "Tendões do músculo flexor profundo dos dedos",
    insertion: "Lados laterais das expansões extensoras do 2º ao 5º dedos",
    innervation: "1º e 2º (laterais): nervo mediano; 3º e 4º (mediais): ramo profundo do nervo ulnar (C8, T1)",
    vascularization: "Arcos palmares superficial e profundo",
    action: "Fletem as articulações metacarpofalângicas e estendem as interfalângicas"
  },
  "dorsal-interossei-of-hand": {
    namePt: "Músculos Interósseos Dorsais da Mão (1º ao 4º)",
    latinName: "Musculi interossei dorsales manus",
    origin: "Lados adjacentes de dois ossos metacarpais (bipenados)",
    insertion: "Bases das falanges proximais e expansões extensoras do 2º ao 4º dedos",
    innervation: "Ramo profundo do nervo ulnar (C8, T1)",
    vascularization: "Arco palmar profundo e artérias metacarpais dorsais",
    action: "Abduzem o 2º ao 4º dedos a partir da linha axial (3º dedo) e auxiliam os lumbricais"
  },
  "palmar-interossei": {
    namePt: "Músculos Interósseos Palmares (1º ao 3º)",
    latinName: "Musculi interossei palmares",
    origin: "Faces palmares do 2º, 4º e 5º ossos metacarpais",
    insertion: "Bases das falanges proximais e expansões extensoras do 2º, 4º e 5º dedos",
    innervation: "Ramo profundo do nervo ulnar (C8, T1)",
    vascularization: "Arco palmar profundo",
    action: "Aduzem os dedos (2º, 4º e 5º) em direção ao eixo do 3º dedo"
  },

  // ================= MEMBRO INFERIOR (GLÚTEO, COXA, PERNA E PÉ) =================
  "gluteus-maximus": {
    namePt: "Músculo Glúteo Máximo",
    latinName: "Musculus gluteus maximus",
    origin: "Ílio (posterior à linha glútea posterior), face dorsal do sacro/cóccix e ligamento sacrotuberal",
    insertion: "Maioria das fibras no trato iliotibial (côndilo lateral da tíbia) e algumas na tuberosidade glútea do fêmur",
    innervation: "Nervo glúteo inferior (L5, S1, S2)",
    vascularization: "Artérias glúteas inferior e superior",
    action: "Principal extensor da coxa a partir da posição fletida (levantar-se, subir escadas) e rotador lateral"
  },
  "gluteus-medius": {
    namePt: "Músculo Glúteo Médio",
    latinName: "Musculus gluteus medius",
    origin: "Face externa do ílio entre as linhas glúteas anterior e posterior",
    insertion: "Face lateral do trocânter maior do fêmur",
    innervation: "Nervo glúteo superior (L4, L5, S1)",
    vascularization: "Artéria glútea superior",
    action: "Abduz e roda medialmente a coxa; mantém o nível da pelve durante o apoio unipodal na marcha"
  },
  "gluteus-minimus": {
    namePt: "Músculo Glúteo Mínimo",
    latinName: "Musculus gluteus minimus",
    origin: "Face externa do ílio entre as linhas glúteas anterior e inferior",
    insertion: "Face anterior do trocânter maior do fêmur",
    innervation: "Nervo glúteo superior (L4, L5, S1)",
    vascularization: "Artéria glútea superior",
    action: "Abduz e roda medialmente a coxa; estabiliza a pelve na marcha"
  },
  "tensor-fasciae-latae": {
    namePt: "Músculo Tensor da Fáscia Lata",
    latinName: "Musculus tensor fasciae latae",
    origin: "Espinha ilíaca anterossuperior (EIAS) e parte anterior da crista ilíaca",
    insertion: "Trato iliotibial, que se fixa ao côndilo lateral da tíbia (tubérculo de Gerdy)",
    innervation: "Nervo glúteo superior (L4, L5, S1)",
    vascularization: "Ramo ascendente da artéria circunflexa femoral lateral e glútea superior",
    action: "Abduz, roda medialmente e flete a coxa; tensiona o trato iliotibial estabilizando o joelho estendido"
  },
  piriformis: {
    namePt: "Músculo Piriforme",
    latinName: "Musculus piriformis",
    origin: "Face anterior do sacro (S2–S4) e ligamento sacrotuberal",
    insertion: "Margem superior do trocânter maior do fêmur",
    innervation: "Ramos dos ramos anteriores de S1 e S2",
    vascularization: "Artérias glúteas superior e inferior e pudenda interna",
    action: "Roda lateralmente a coxa estendida, abduz a coxa fletida e estabiliza a cabeça femoral"
  },
  "obturator-internus": {
    namePt: "Músculo Obturador Interno",
    latinName: "Musculus obturatorius internus",
    origin: "Face pélvica da membrana obturatória e ossos circundantes",
    insertion: "Face medial do trocânter maior do fêmur (fossa trocantérica)",
    innervation: "Nervo para o músculo obturador interno (L5, S1)",
    vascularization: "Artérias pudenda interna e obturatória",
    action: "Roda lateralmente a coxa estendida e abduz a coxa fletida"
  },
  "obturator-externus": {
    namePt: "Músculo Obturador Externo",
    latinName: "Musculus obturatorius externus",
    origin: "Margens do forame obturado e face externa da membrana obturatória",
    insertion: "Fossa trocantérica do fêmur",
    innervation: "Nervo obturatório (L3, L4)",
    vascularization: "Artéria obturatória e artéria circunflexa femoral medial",
    action: "Roda lateralmente a coxa e estabiliza a cabeça do fêmur no acetábulo"
  },
  "superior-gemellus": {
    namePt: "Músculo Gêmeo Superior",
    latinName: "Musculus gemellus superior",
    origin: "Espinha isquiática",
    insertion: "Face medial do trocânter maior (junto ao tendão do obturador interno)",
    innervation: "Nervo para o músculo obturador interno (L5, S1)",
    vascularization: "Artérias glútea inferior e pudenda interna",
    action: "Roda lateralmente a coxa estendida e estabiliza o quadril"
  },
  "inferior-gemellus": {
    namePt: "Músculo Gêmeo Inferior",
    latinName: "Musculus gemellus inferior",
    origin: "Túber isquiático",
    insertion: "Face medial do trocânter maior (junto ao tendão do obturador interno)",
    innervation: "Nervo para o músculo quadrado femoral (L5, S1)",
    vascularization: "Artéria circunflexa femoral medial e glútea inferior",
    action: "Roda lateralmente a coxa estendida e estabiliza o quadril"
  },
  "quadratus-femoris": {
    namePt: "Músculo Quadrado Femoral",
    latinName: "Musculus quadratus femoris",
    origin: "Margem lateral do túber isquiático",
    insertion: "Tubérculo quadrado na crista intertrocantérica do fêmur",
    innervation: "Nervo para o músculo quadrado femoral (L5, S1)",
    vascularization: "Artéria circunflexa femoral medial",
    action: "Potente rotador lateral da coxa e estabilizador do colo femoral"
  },
  "rectus-femoris": {
    namePt: "Músculo Reto Femoral (Quadríceps)",
    latinName: "Musculus rectus femoris",
    origin: "Espinha ilíaca anteroinferior (EIAI) e ílio superior ao acetábulo",
    insertion: "Base da patela e, pelo ligamento da patela, na tuberosidade da tíbia",
    innervation: "Nervo femoral (L2, L3, L4)",
    vascularization: "Ramos da artéria circunflexa femoral lateral e artéria femoral profunda",
    action: "Estende a perna no joelho e flete a coxa no quadril"
  },
  "vastus-lateralis": {
    namePt: "Músculo Vasto Lateral (Quadríceps)",
    latinName: "Musculus vastus lateralis",
    origin: "Trocânter maior e lábio lateral da linha áspera do fêmur",
    insertion: "Base e margem lateral da patela e tuberosidade da tíbia via ligamento patelar",
    innervation: "Nervo femoral (L2, L3, L4)",
    vascularization: "Ramo descendente da artéria circunflexa femoral lateral e ramos perfurantes da femoral profunda",
    action: "Estende a perna na articulação do joelho"
  },
  "vastus-medialis": {
    namePt: "Músculo Vasto Medial (Quadríceps)",
    latinName: "Musculus vastus medialis",
    origin: "Linha intertrocantérica e lábio medial da linha áspera do fêmur",
    insertion: "Base e margem medial da patela e tuberosidade da tíbia via ligamento patelar",
    innervation: "Nervo femoral (L2, L3, L4)",
    vascularization: "Artéria femoral e artéria femoral profunda",
    action: "Estende a perna no joelho e estabiliza medialmente o deslizamento patelar"
  },
  "vastus-intermedius": {
    namePt: "Músculo Vasto Intermédio (Quadríceps)",
    latinName: "Musculus vastus intermedius",
    origin: "Faces anterior e lateral do corpo do fêmur",
    insertion: "Base da patela (profundamente ao reto femoral) e tuberosidade da tíbia",
    innervation: "Nervo femoral (L2, L3, L4)",
    vascularization: "Ramo descendente da artéria circunflexa femoral lateral e femoral profunda",
    action: "Estende a perna na articulação do joelho"
  },
  sartorius: {
    namePt: "Músculo Sartório",
    latinName: "Musculus sartorius",
    origin: "Espinha ilíaca anterossuperior (EIAS) e incisura logo abaixo",
    insertion: "Parte superior da face medial da tíbia (pata de ganso / pes anserinus)",
    innervation: "Nervo femoral (L2, L3)",
    vascularization: "Ramos musculares da artéria femoral",
    action: "Flete, abduz e roda lateralmente a coxa no quadril; flete e roda medialmente a perna no joelho"
  },
  pectineus: {
    namePt: "Músculo Pectíneo",
    latinName: "Musculus pectineus",
    origin: "Ramo superior do púbis (linha pectínea)",
    insertion: "Linha pectínea do fêmur (inferiormente ao trocânter menor)",
    innervation: "Nervo femoral (L2, L3) e frequentemente ramo do nervo obturatório",
    vascularization: "Artéria circunflexa femoral medial e artéria obturatória",
    action: "Aduz e flete a coxa"
  },
  "adductor-longus": {
    namePt: "Músculo Adutor Longo",
    latinName: "Musculus adductor longus",
    origin: "Corpo do púbis, inferiormente à crista púbica",
    insertion: "Terço médio da linha áspera do fêmur",
    innervation: "Ramo anterior do nervo obturatório (L2, L3, L4)",
    vascularization: "Artérias femoral profunda e obturatória",
    action: "Aduz a coxa e auxilia na sua flexão"
  },
  "adductor-brevis": {
    namePt: "Músculo Adutor Curto",
    latinName: "Musculus adductor brevis",
    origin: "Corpo e ramo inferior do púbis",
    insertion: "Linha pectínea e parte proximal da linha áspera do fêmur",
    innervation: "Nervo obturatório (L2, L3, L4)",
    vascularization: "Artérias femoral profunda e obturatória",
    action: "Aduz a coxa e auxilia parcialmente na flexão"
  },
  "adductor-magnus": {
    namePt: "Músculo Adutor Magno",
    latinName: "Musculus adductor magnus",
    origin: "Parte adutora: ramo inferior do púbis e ramo do ísquio; parte jarrete: túber isquiático",
    insertion: "Parte adutora: tuberosidade glútea, linha áspera e linha supracondilar medial; parte jarrete: tubérculo do adutor",
    innervation: "Parte adutora: nervo obturatório (L2–L4); parte jarrete: divisão tibial do nervo isquiático (L4)",
    vascularization: "Artérias femoral profunda (ramos perfurantes), obturatória e circunflexa femoral medial",
    action: "Aduz poderosamente a coxa; a parte adutora flete e a parte isquiotibial estende a coxa"
  },
  "adductor-minimus": {
    namePt: "Músculo Adutor Mínimo",
    latinName: "Musculus adductor minimus",
    origin: "Ramo inferior do púbis (porção superoanterior do adutor magno)",
    insertion: "Tuberosidade glútea e parte superior da linha áspera do fêmur",
    innervation: "Ramo posterior do nervo obturatório (L2–L4)",
    vascularization: "Artéria circunflexa femoral medial e 1ª artéria perfurante",
    action: "Aduz e roda lateralmente discretamente a coxa"
  },
  gracilis: {
    namePt: "Músculo Grácil",
    latinName: "Musculus gracilis",
    origin: "Corpo e ramo inferior do púbis",
    insertion: "Parte superior da face medial da tíbia (pata de ganso)",
    innervation: "Nervo obturatório (L2, L3)",
    vascularization: "Artéria femoral profunda e artéria circunflexa femoral medial",
    action: "Aduz a coxa, flete a perna e ajuda a rodá-la medialmente"
  },
  "long-head-of-biceps-femoris": {
    namePt: "Músculo Bíceps Femoral (Cabeça Longa)",
    latinName: "Musculus biceps femoris (caput longum)",
    origin: "Túber isquiático",
    insertion: "Lado lateral da cabeça da fíbula",
    innervation: "Divisão tibial do nervo isquiático (L5, S1, S2)",
    vascularization: "Ramos perfurantes da artéria femoral profunda, glútea inferior e circunflexa femoral medial",
    action: "Flete a perna, roda-a lateralmente quando o joelho está fletido e estende a coxa"
  },
  "short-head-of-biceps-femoris": {
    namePt: "Músculo Bíceps Femoral (Cabeça Curta)",
    latinName: "Musculus biceps femoris (caput breve)",
    origin: "Lábio lateral da linha áspera e linha supracondilar lateral do fêmur",
    insertion: "Lado lateral da cabeça da fíbula",
    innervation: "Divisão fibular comum do nervo isquiático (L5, S1, S2)",
    vascularization: "Ramos perfurantes da artéria femoral profunda e artéria poplítea",
    action: "Flete a perna e a roda lateralmente com o joelho fletido"
  },
  semitendinosus: {
    namePt: "Músculo Semitendíneo",
    latinName: "Musculus semitendinosus",
    origin: "Túber isquiático",
    insertion: "Face medial da parte superior da tíbia (pata de ganso)",
    innervation: "Divisão tibial do nervo isquiático (L5, S1, S2)",
    vascularization: "Ramos perfurantes da artéria femoral profunda e circunflexa femoral medial",
    action: "Estende a coxa, flete a perna e roda-a medialmente com o joelho fletido"
  },
  semimembranosus: {
    namePt: "Músculo Semimembranáceo",
    latinName: "Musculus semimembranosus",
    origin: "Túber isquiático",
    insertion: "Parte posterior do côndilo medial da tíbia e ligamento poplíteo oblíquo",
    innervation: "Divisão tibial do nervo isquiático (L5, S1, S2)",
    vascularization: "Ramos perfurantes da artéria femoral profunda e artéria poplítea",
    action: "Estende a coxa, flete a perna e roda-a medialmente com o joelho fletido"
  },
  "tibialis-anterior": {
    namePt: "Músculo Tibial Anterior",
    latinName: "Musculus tibialis anterior",
    origin: "Côndilo lateral e metade superior da face lateral da tíbia e membrana interóssea",
    insertion: "Faces medial e inferior do cuneiforme medial e base do 1º metatarso",
    innervation: "Nervo fibular profundo (L4, L5)",
    vascularization: "Artéria tibial anterior",
    action: "Dorsiflexão do tornozelo e inversão do pé"
  },
  "extensor-hallucis-longus": {
    namePt: "Músculo Extensor Longo do Hálux",
    latinName: "Musculus extensor hallucis longus",
    origin: "Parte média da face anterior da fíbula e membrana interóssea",
    insertion: "Face dorsal da base da falange distal do hálux",
    innervation: "Nervo fibular profundo (L5, S1)",
    vascularization: "Artéria tibial anterior",
    action: "Estende o hálux e auxilia na dorsiflexão do tornozelo"
  },
  "extensor-digitorum-longus": {
    namePt: "Músculo Extensor Longo dos Dedos",
    latinName: "Musculus extensor digitorum longus",
    origin: "Côndilo lateral da tíbia, três quartos superiores da fíbula e membrana interóssea",
    insertion: "Falanges médias e distais dos 4 dedos laterais (2º ao 5º)",
    innervation: "Nervo fibular profundo (L5, S1)",
    vascularization: "Artéria tibial anterior",
    action: "Estende os 4 dedos laterais e faz dorsiflexão do tornozelo"
  },
  "fibularis-tertius": {
    namePt: "Músculo Fibular Terceiro",
    latinName: "Musculus fibularis tertius",
    origin: "Terço inferior da face anterior da fíbula e membrana interóssea",
    insertion: "Dorso da base do 5º osso metatarsal",
    innervation: "Nervo fibular profundo (L5, S1)",
    vascularization: "Artéria tibial anterior",
    action: "Dorsiflexão do tornozelo e auxílio na eversão do pé"
  },
  "fibularis-longus": {
    namePt: "Músculo Fibular Longo",
    latinName: "Musculus fibularis longus",
    origin: "Cabeça e dois terços superiores da face lateral da fíbula",
    insertion: "Base do 1º osso metatarsal e cuneiforme medial (face plantar)",
    innervation: "Nervo fibular superficial (L5, S1, S2)",
    vascularization: "Artérias tibial anterior e fibular",
    action: "Everte o pé, realiza fraca flexão plantar e sustenta os arcos transverso e longitudinal do pé"
  },
  "fibularis-brevis": {
    namePt: "Músculo Fibular Curto",
    latinName: "Musculus fibularis brevis",
    origin: "Dois terços inferiores da face lateral da fíbula",
    insertion: "Face dorsal da tuberosidade na base do 5º metatarso",
    innervation: "Nervo fibular superficial (L5, S1, S2)",
    vascularization: "Artéria fibular e tibial anterior",
    action: "Everte o pé e realiza discreta flexão plantar do tornozelo"
  },
  "medial-head-of-gastrocnemius": {
    namePt: "Músculo Gastrocnêmio (Cabeça Medial)",
    latinName: "Musculus gastrocnemius (caput mediale)",
    origin: "Face poplítea do fêmur, superiormente ao côndilo medial",
    insertion: "Face posterior do calcâneo via tendão do calcâneo (de Aquiles)",
    innervation: "Nervo tibial (S1, S2)",
    vascularization: "Artéria sural medial (ramo da artéria poplítea) e tibial posterior",
    action: "Flexão plantar do tornozelo com o joelho estendido, impulsão na corrida/salto e flexão do joelho"
  },
  "lateral-head-of-gastrocnemius": {
    namePt: "Músculo Gastrocnêmio (Cabeça Lateral)",
    latinName: "Musculus gastrocnemius (caput laterale)",
    origin: "Face lateral do côndilo lateral do fêmur",
    insertion: "Face posterior do calcâneo via tendão do calcâneo (de Aquiles)",
    innervation: "Nervo tibial (S1, S2)",
    vascularization: "Artéria sural lateral (ramo da artéria poplítea) e tibial posterior",
    action: "Flexão plantar potente do tornozelo e auxílio na flexão da perna"
  },
  soleus: {
    namePt: "Músculo Sóleo",
    latinName: "Musculus soleus",
    origin: "Face posterior da cabeça e quarto superior da fíbula, linha para o músculo sóleo e margem medial da tíbia",
    insertion: "Face posterior do calcâneo via tendão do calcâneo (de Aquiles)",
    innervation: "Nervo tibial (S1, S2)",
    vascularization: "Artérias poplítea, tibial posterior e fibular",
    action: "Flexão plantar do tornozelo independentemente da posição do joelho e manutenção postural antigravitacional"
  },
  plantaris: {
    namePt: "Músculo Plantar",
    latinName: "Musculus plantaris",
    origin: "Extremidade inferior da linha supracondilar lateral do fêmur e ligamento poplíteo oblíquo",
    insertion: "Face posterior do calcâneo via tendão do calcâneo",
    innervation: "Nervo tibial (S1, S2)",
    vascularization: "Artéria poplítea (artéria sural lateral)",
    action: "Auxilia fracamente o gastrocnêmio e atua como órgão proprioceptivo para os flexores plantares"
  },
  popliteus: {
    namePt: "Músculo Poplíteo",
    latinName: "Musculus popliteus",
    origin: "Face lateral do côndilo lateral do fêmur e menisco lateral",
    insertion: "Face posterior da tíbia, superiormente à linha para o músculo sóleo",
    innervation: "Nervo tibial (L4, L5, S1)",
    vascularization: "Artérias inferiores medial e lateral do joelho (ramos da poplítea)",
    action: "Destrava o joelho estendido (rodando o fêmur 5° lateralmente sobre a tíbia fixa) e flete fracamente o joelho"
  },
  "tibialis-posterior": {
    namePt: "Músculo Tibial Posterior",
    latinName: "Musculus tibialis posterior",
    origin: "Membrana interóssea, face posterior da tíbia (abaixo da linha do sóleo) e face posterior da fíbula",
    insertion: "Tuberosidade do navicular, cuneiformes, cuboide e bases do 2º ao 4º metatarsos",
    innervation: "Nervo tibial (L4, L5)",
    vascularization: "Artéria fibular e tibial posterior",
    action: "Inverte o pé, faz flexão plantar do tornozelo e sustenta o arco longitudinal medial"
  },
  "flexor-digitorum-longus": {
    namePt: "Músculo Flexor Longo dos Dedos",
    latinName: "Musculus flexor digitorum longus",
    origin: "Parte medial da face posterior da tíbia (inferiormente à linha do sóleo)",
    insertion: "Bases das falanges distais dos 4 dedos laterais",
    innervation: "Nervo tibial (S2, S3)",
    vascularization: "Artéria tibial posterior",
    action: "Flete os 4 dedos laterais, faz flexão plantar do tornozelo e sustenta os arcos longitudinais"
  },
  "flexor-hallucis-longus": {
    namePt: "Músculo Flexor Longo do Hálux",
    latinName: "Musculus flexor hallucis longus",
    origin: "Dois terços inferiores da face posterior da fíbula e parte inferior da membrana interóssea",
    insertion: "Base da falange distal do hálux",
    innervation: "Nervo tibial (S2, S3)",
    vascularization: "Artéria fibular",
    action: "Flete todas as articulações do hálux (impulso final da marcha) e sustenta o arco longitudinal medial"
  },
  "extensor-digitorum-brevis": {
    namePt: "Músculo Extensor Curto dos Dedos",
    latinName: "Musculus extensor digitorum brevis",
    origin: "Face superolateral do calcâneo e retináculo inferior dos extensores",
    insertion: "Tendões do extensor longo dos dedos para o 2º ao 4º dedos",
    innervation: "Nervo fibular profundo (L5 ou S1)",
    vascularization: "Artéria dorsal do pé (ramo tarsal lateral)",
    action: "Auxilia o extensor longo dos dedos na extensão do 2º ao 4º dedos"
  },
  "extensor-hallucis-brevis": {
    namePt: "Músculo Extensor Curto do Hálux",
    latinName: "Musculus extensor hallucis brevis",
    origin: "Face superolateral do calcâneo",
    insertion: "Face dorsal da base da falange proximal do hálux",
    innervation: "Nervo fibular profundo (L5 ou S1)",
    vascularization: "Artéria dorsal do pé",
    action: "Auxilia na extensão do hálux na articulação metatarsofalângica"
  },
  "abductor-hallucis": {
    namePt: "Músculo Abdutor do Hálux",
    latinName: "Musculus abductor hallucis",
    origin: "Processo medial da tuberosidade do calcâneo, retináculo dos flexores e aponeurose plantar",
    insertion: "Lado medial da base da falange proximal do hálux",
    innervation: "Nervo plantar medial (S2, S3)",
    vascularization: "Artéria plantar medial",
    action: "Abduz e flete o hálux (1ª camada plantar)"
  },
  "flexor-digitorum-brevis": {
    namePt: "Músculo Flexor Curto dos Dedos",
    latinName: "Musculus flexor digitorum brevis",
    origin: "Processo medial da tuberosidade do calcâneo e aponeurose plantar",
    insertion: "Ambos os lados das falanges médias dos 4 dedos laterais",
    innervation: "Nervo plantar medial (S2, S3)",
    vascularization: "Artérias plantares medial e lateral",
    action: "Flete os 4 dedos laterais (1ª camada plantar)"
  },
  "abductor-digiti-minimi-of-foot": {
    namePt: "Músculo Abdutor do Dedo Mínimo do Pé",
    latinName: "Musculus abductor digiti minimi pedis",
    origin: "Processos medial e lateral da tuberosidade do calcâneo e aponeurose plantar",
    insertion: "Lado lateral da base da falange proximal do 5º dedo",
    innervation: "Nervo plantar lateral (S2, S3)",
    vascularization: "Artéria plantar lateral",
    action: "Abduz e flete o 5º dedo (1ª camada plantar)"
  },
  "quadratus-plantae": {
    namePt: "Músculo Quadrado Plantar",
    latinName: "Musculus quadratus plantae",
    origin: "Margens medial e lateral da face plantar do calcâneo",
    insertion: "Margem posterolateral do tendão do flexor longo dos dedos",
    innervation: "Nervo plantar lateral (S2, S3)",
    vascularization: "Artéria plantar lateral",
    action: "Corrige a tração oblíqua do flexor longo dos dedos para fletir os artelhos no plano sagital"
  },
  "lumbrical-of-foot": {
    namePt: "Músculos Lumbricais do Pé (1º ao 4º)",
    latinName: "Musculi lumbricales pedis",
    origin: "Tendões do músculo flexor longo dos dedos",
    insertion: "Lado medial das expansões extensoras dos 4 dedos laterais",
    innervation: "1º (medial): nervo plantar medial; 2º ao 4º: nervo plantar lateral (S2, S3)",
    vascularization: "Artéria plantar lateral e artérias metatarsais plantares",
    action: "Fletem as falanges proximais e estendem as médias e distais dos 4 dedos laterais"
  },
  "plantar-interossei": {
    namePt: "Músculos Interósseos Plantares (1º ao 3º)",
    latinName: "Musculi interossei plantares",
    origin: "Bases e lados mediais do 3º ao 5º metatarsos",
    insertion: "Lados mediais das bases das falanges proximais do 3º ao 5º dedos",
    innervation: "Nervo plantar lateral (S2, S3)",
    vascularization: "Arco plantar profundo e artérias metatarsais plantares",
    action: "Aduzem o 3º ao 5º dedos em direção ao eixo do 2º dedo"
  },
  "dorsal-interossei-of-foot": {
    namePt: "Músculos Interósseos Dorsais do Pé (1º ao 4º)",
    latinName: "Musculi interossei dorsales pedis",
    origin: "Lados adjacentes do 1º ao 5º ossos metatarsais",
    insertion: "1º: lado medial da falange proximal do 2º dedo; 2º ao 4º: lados laterais do 2º ao 4º dedos",
    innervation: "Nervo plantar lateral (S2, S3)",
    vascularization: "Artéria arqueada e artérias metatarsais dorsais e plantares",
    action: "Abduzem o 2º ao 4º dedos a partir do eixo longitudinal do 2º dedo"
  },

  // ================= ASSOALHO PÉLVICO E PERÍNEO =================
  pubococcygeus: {
    namePt: "Músculo Pubococcígeo (Levantador do Ânus)",
    latinName: "Musculus pubococcygeus",
    origin: "Face posterior do corpo do púbis e parte anterior do arco tendíneo do levantador do ânus",
    insertion: "Ligamento anococcígeo e cóccix",
    innervation: "Nervo para o músculo levantador do ânus (ramos de S3, S4) e nervo pudendo",
    vascularization: "Artérias glútea inferior, pudenda interna e vesical inferior",
    action: "Sustenta as vísceras pélvicas e auxilia na continência fecal e urinária"
  },
  iliococcygeus: {
    namePt: "Músculo Iliococcígeo (Levantador do Ânus)",
    latinName: "Musculus iliococcygeus",
    origin: "Parte posterior do arco tendíneo do levantador do ânus e espinha isquiática",
    insertion: "Cóccix e ligamento anococcígeo",
    innervation: "Nervo para o levantador do ânus (S3, S4)",
    vascularization: "Artéria glútea inferior e pudenda interna",
    action: "Sustenta as vísceras abdominopélvicas e eleva o assoalho pélvico"
  },
  "pubo-analis": {
    namePt: "Músculo Puboanal / Puborretal (Levantador do Ânus)",
    latinName: "Musculus puborectalis / puboanalis",
    origin: "Face posterior de ambos os corpos do púbis",
    insertion: "Alça muscular ao redor da junção anorretal e canal anal",
    innervation: "Nervo para o levantador do ânus (S3, S4) e ramo retal inferior do pudendo",
    vascularization: "Artéria pudenda interna (ramo retal inferior) e glútea inferior",
    action: "Mantém o ângulo anorretal fundamental para a continência fecal"
  },
  coccygeus: {
    namePt: "Músculo Isquiococcígeo (Coccígeo)",
    latinName: "Musculus ischiococcygeus (coccygeus)",
    origin: "Espinha isquiática",
    insertion: "Extremidade inferior do sacro e cóccix",
    innervation: "Ramos dos nervos espinais S4 e S5",
    vascularization: "Artéria glútea inferior e sacral lateral",
    action: "Sustenta as vísceras pélvicas e traciona o cóccix anteriormente após a defecação/parto"
  },
  "external-anal-sphincter": {
    namePt: "Músculo Esfíncter Externo do Ânus",
    latinName: "Musculus sphincter ani externus",
    origin: "Pele e fáscia ao redor do ânus e ligamento anococcígeo",
    insertion: "Centro tendíneo do períneo (corpo do períneo)",
    innervation: "Nervo retal inferior (ramo do nervo pudendo, S2–S4)",
    vascularization: "Artérias retais inferior e média",
    action: "Fecha voluntariamente o canal anal"
  },

  // ================= VÍSCERAS ABDOMINAIS: INTESTINO DELGADO =================
  jejunum: {
    namePt: "Jejuno",
    latinName: "Jejunum",
    origin:
      "2/5 proximais do intestino delgado, com início na flexura duodenojejunal (quadrante superior esquerdo – QSE)",
    insertion:
      "Transição para o íleo na junção jejunoileal, sem limite anatômico nítido",
    innervation:
      "Nervos vagos (parassimpático) e fibras simpáticas dos gânglios mesentéricos superiores (T9–T11), integrados pelos plexos mioentérico e submucoso (sistema nervoso entérico)",
    vascularization:
      "Artérias jejunais, ramos da artéria mesentérica superior (AMS), com arcos anastomóticos e vasa reta longos",
    action:
      "2/5 proximais do intestino delgado; pregas circulares (válvulas coniventes) mais altas e proeminentes — principal sítio de digestão enzimática e absorção de nutrientes"
  },
  ileum: {
    namePt: "Íleo",
    latinName: "Ileum",
    origin:
      "3/5 distais do intestino delgado, a partir da junção jejunoileal (quadrante inferior direito – QID)",
    insertion:
      "Término na junção ileocecal, desembocando no ceco (quadrante inferior direito)",
    innervation:
      "Nervos vagos (parassimpático) e fibras simpáticas dos gânglios mesentéricos superiores, integrados pelos plexos mioentérico e submucoso (sistema nervoso entérico); rica rede linfoide nas placas de Peyer",
    vascularization:
      "Artérias ileais, ramos da artéria mesentérica superior (AMS), e ramo ileal da artéria ileocólica; arcos arteriais com vasa reta curtos",
    action:
      "3/5 distais do intestino delgado; pregas circulares menores e placas de Peyer (tecido linfoide); absorção de vitamina B12, sais biliares e água"
  }
};

/**
 * Aliases para variações de nomenclatura entre o Z-Anatomy e a forma procedural/inglesa.
 */
const ALIAS_MAP: Record<string, string> = {
  externaloblique: "external-abdominal-oblique",
  internaloblique: "internal-abdominal-oblique",
  rectusabdominis: "rectus-abdominis",
  transversusabdominis: "transversus-abdominis",
  pectoralismajor: "pectoralis-major",
  pectoralisminor: "pectoralis-minor",
  latissimusdorsi: "latissimus-dorsi",
  rhomboidmajor: "rhomboid-major",
  rhomboidminor: "rhomboid-minor",
  trapeziusupper: "descending-part-of-trapezius",
  "trapezius-upper": "descending-part-of-trapezius",
  "trapezius-middle": "transverse-part-of-trapezius",
  "trapezius-lower": "ascending-part-of-trapezius",
  erectorspinae: "longissimus-thoracis",
  "erector-spinae": "longissimus-thoracis",
  bicepsbrachii: "long-head-of-biceps-brachii",
  "biceps-brachii": "long-head-of-biceps-brachii",
  tricepsbrachii: "long-head-of-triceps-brachii",
  "triceps-brachii": "long-head-of-triceps-brachii",
  flexorcarpiradialis: "flexor-carpi-radialis",
  flexorcarpiulnaris: "humeral-head-of-flexor-carpi-ulnaris",
  flexordigitorumsuperficialis: "humero-ulnar-head-of-flexor-digitorum-superficialis",
  extensorcarpiradialis: "extensor-carpi-radialis-longus",
  extensordigitorum: "extensor-digitorum",
  extensorcarpiulnaris: "humeral-head-of-extensor-carpi-ulnaris",
  gluteusmaximus: "gluteus-maximus",
  gluteusmedius: "gluteus-medius",
  gluteusminimus: "gluteus-minimus",
  tensorfasciaelatae: "tensor-fasciae-latae",
  rectusfemoris: "rectus-femoris",
  vastuslateralis: "vastus-lateralis",
  vastusmedialis: "vastus-medialis",
  vastusintermedius: "vastus-intermedius",
  bicepsfemoris: "long-head-of-biceps-femoris",
  "biceps-femoris": "long-head-of-biceps-femoris",
  adductormagnus: "adductor-magnus",
  adductorlongus: "adductor-longus",
  adductorbrevis: "adductor-brevis",
  "gastrocnemius-medial": "medial-head-of-gastrocnemius",
  "gastrocnemius-lateral": "lateral-head-of-gastrocnemius",
  gastrocnemius: "medial-head-of-gastrocnemius",
  tibialisanterior: "tibialis-anterior",
  fibularislongus: "fibularis-longus",
  masseter: "superficial-part-of-masseter"
};

/**
 * Busca a ficha anatômica completa a partir do ID/nome da malha do Z-Anatomy.
 * Retorna `null` caso a estrutura não esteja cadastrada (sem inventar dados).
 */
export function lookupMuscleAnatomy(
  rawId: string,
  anatomicalNameHint?: string
): { key: string; entry: MuscleAnatomyEntry | null } {
  const candidates = [normalizeZAnatomyId(rawId)];
  if (anatomicalNameHint) {
    const normHint = normalizeZAnatomyId(anatomicalNameHint);
    if (normHint && !candidates.includes(normHint)) {
      candidates.push(normHint);
    }
  }

  for (const key of candidates) {
    if (MUSCLE_ANATOMY_DB[key]) {
      return { key, entry: MUSCLE_ANATOMY_DB[key] };
    }
    const compact = key.replace(/-/g, "");
    const aliased = ALIAS_MAP[key] ?? ALIAS_MAP[compact];
    if (aliased && MUSCLE_ANATOMY_DB[aliased]) {
      return { key: aliased, entry: MUSCLE_ANATOMY_DB[aliased] };
    }
  }

  return { key: candidates[0] || rawId, entry: null };
}
