import { getDisplayNamePtBr, normalizeSearchText } from "./anatomyPtBr";
import type {
  AnatomyNodeMeta,
  AnatomySex,
  ClinicalCaseAnalysis,
  ClinicalCaseStructure
} from "../types/anatomy";

interface ClinicalRule {
  id: string;
  /** Padrões de localização/contexto (peso +2 cada). */
  locationPatterns: RegExp[];
  /** Padrões de déficit motor/sensitivo ou sinal clínico específico (peso +3 cada). */
  clinicalPatterns: RegExp[];
  /** Pontuação mínima para ativar o cenário (evita falsos positivos isolados). */
  minScore: number;
  sexoSugerido?: AnatomySex;
  hypotheses: string[];
  correlation: string;
  structures: {
    id: string;
    papelNoCaso: string;
  }[];
}

/**
 * Remove expressões direcionais com a palavra "face" (ex.: "face anterior da coxa",
 * "face medial do joelho", "face palmar da mão") ANTES da extração léxica,
 * eliminando 100% dos falsos positivos de face/mandíbula/masseter.
 */
export function sanitizeDirectionalPhrases(normalizedText: string): string {
  return normalizedText.replace(
    /\bface\s+(anterior|posterior|medial|lateral|palmar|plantar|dorsal|ventral|superior|inferior|externa|interna|costal|diafragmatica|visceral|articular|anteromedial|anterolateral|posteromedial|posterolateral)\b/g,
    "$1"
  );
}

const CLINICAL_RULES: ClinicalRule[] = [
  {
    id: "anterior-thigh-quadriceps",
    locationPatterns: [
      /\b(coxa|anterior da coxa|quadriceps|reto femoral|vasto lateral|vasto medial|joelho|patela)\b/,
      /\b(femur|quadril|regiao femoral)\b/
    ],
    clinicalPatterns: [
      /\b(extensao do joelho|estender o joelho|flexao do quadril|chute|arrancada|reflexo patelar)\b/,
      /\b(nervo femoral|triangulo femoral|trigono femoral|dor a palpacao proximal do reto femoral)\b/
    ],
    minScore: 3,
    hypotheses: [
      "Estiramento/lesão miotendínea do reto femoral ou quadríceps femoral",
      "Neuropatia do nervo femoral (déficit de extensão do joelho e hiporreflexia patelar)"
    ],
    correlation:
      "O reto femoral é o único componente biarticular do quadríceps (origina-se na EIAI), atuando simultaneamente na flexão do quadril e na extensão do joelho, sob inervação do nervo femoral (L2–L4).",
    structures: [
      { id: "rectus-femoris-muscle", papelNoCaso: "Principal flexor do quadril e extensor do joelho no compartimento anterior da coxa." },
      { id: "vastus-lateralis-muscle", papelNoCaso: "Componente lateral do quadríceps femoral responsável pela extensão do joelho." },
      { id: "vastus-medialis-muscle", papelNoCaso: "Estabilizador medial da patela e extensor do joelho." },
      { id: "femoral-nerve", papelNoCaso: "Inerva todo o compartimento anterior da coxa (quadríceps e sartório) e o território sensitivo anterior." },
      { id: "femoral-artery", papelNoCaso: "Principal eixo arterial do membro inferior no trígono femoral." }
    ]
  },
  {
    id: "radial-nerve-wrist-drop",
    locationPatterns: [
      /\b(umero|diafise do umero|sulco do nervo radial|braco|antebraco|punho|dorso da mao)\b/,
      /\b(nervo radial|compartimento posterior)\b/
    ],
    clinicalPatterns: [
      /\b(mao caida|mao em gota|extensao do punho|extensao dos dedos|estender o punho|fratura diafisaria)\b/,
      /\b(primeiro espaco interdigital|parestesia dorsal|triceps braquial|braquiorradial)\b/
    ],
    minScore: 3,
    hypotheses: [
      "Lesão do nervo radial no sulco do nervo radial (fratura da diáfise umeral)",
      "Paralisia dos extensores do punho e dedos ('mão caída')"
    ],
    correlation:
      "O nervo radial contorna o sulco do nervo radial na diáfise do úmero; sua lesão compromete os extensores do punho e dedos (mão caída) e a sensibilidade dorsal da 1ª comissura, podendo poupar parcialmente o tríceps se distal à axila.",
    structures: [
      { id: "radial-nerve", papelNoCaso: "Nervo lesionado no trajeto posterior da diáfise umeral; inerva todo o compartimento extensor." },
      { id: "humerus", papelNoCaso: "Osso cuja diáfise (sulco do nervo radial) mantém relação íntima com o nervo radial." },
      { id: "brachioradialis-muscle", papelNoCaso: "Músculo do compartimento posterior do antebraço inervado pelo nervo radial." },
      { id: "extensor-digitorum-muscle", papelNoCaso: "Extensor dos dedos acometido na paralisia radial." },
      { id: "triceps-brachii", papelNoCaso: "Extensor do cotovelo inervado por ramos proximais do nervo radial." }
    ]
  },
  {
    id: "carpal-tunnel-median",
    locationPatterns: [
      /\b(punho|carpo|tunel do carpo|regiao tenar|palma|polegar|indicador|dedo medio)\b/,
      /\b(nervo mediano)\b/
    ],
    clinicalPatterns: [
      /\b(parestesia noturna|phalen|tinel|atrofia tenar|oponencia do polegar|formigamento nos 3 primeiros dedos)\b/,
      /\b(sindrome do tunel do carpo|compressao do mediano)\b/
    ],
    minScore: 3,
    hypotheses: [
      "Síndrome do túnel do carpo (compressão do nervo mediano sob o retináculo dos flexores)"
    ],
    correlation:
      "A compressão do nervo mediano no túnel do carpo provoca parestesia nos 3,5 dedos laterais (face palmar) e fraqueza/atrofia da eminência tenar (ramo recorrente tenar), poupando a sensibilidade da palma proximal (ramo cutâneo palmar).",
    structures: [
      { id: "median-nerve", papelNoCaso: "Nervo comprimido no túnel do carpo; inerva a musculatura tenar e sensibilidade palmar lateral." },
      { id: "flexor-retinaculum", papelNoCaso: "Teto fibroso do túnel do carpo que comprime o nervo mediano." },
      { id: "abductor-pollicis-brevis", papelNoCaso: "Músculo tenar sujeito a fraqueza e atrofia na compressão prolongada." },
      { id: "opponens-pollicis", papelNoCaso: "Responsável pela oponência do polegar, comprometida na neuropatia do mediano." }
    ]
  },
  {
    id: "ulnar-nerve-claw-hand",
    locationPatterns: [
      /\b(epicondilo medial|cotovelo medial|canal de guyon|nervo ulnar|dedo minimo|anelar)\b/
    ],
    clinicalPatterns: [
      /\b(mao em garra|garra ulnar|froment|hipotenar|interosseos|aducao dos dedos|quarto e quinto dedos)\b/
    ],
    minScore: 3,
    hypotheses: [
      "Neuropatia compressiva do nervo ulnar (túnel cubital ou canal de Guyon)"
    ],
    correlation:
      "O nervo ulnar passa posteriormente ao epicôndilo medial; sua lesão gera hipoestesia do 5º e metade medial do 4º dedo, fraqueza dos interósseos/adutor do polegar (sinal de Froment) e mão em garra ulnar.",
    structures: [
      { id: "ulnar-nerve", papelNoCaso: "Nervo lesionado no sulco ulnar; inerva interósseos, adutor do polegar e hipotenar." },
      { id: "flexor-carpi-ulnaris", papelNoCaso: "Músculo do antebraço entre cujas cabeças passa o nervo ulnar." },
      { id: "abductor-digiti-minimi", papelNoCaso: "Músculo hipotenar inervado pelo ramo profundo do nervo ulnar." }
    ]
  },
  {
    id: "rotator-cuff-shoulder",
    locationPatterns: [
      /\b(ombro|glenoumeral|escapula|subacromial|manguito rotador|deltoide|supraespinal|infraespinal)\b/
    ],
    clinicalPatterns: [
      /\b(abducao do braco|abducao do ombro|arco doloroso|jobe|neer|hawkins|luxacao anterior do ombro|nervo axilar|rotacao lateral)\b/
    ],
    minScore: 3,
    hypotheses: [
      "Tendinopatia / ruptura do manguito rotador (especialmente supraespinal)",
      "Lesão do nervo axilar em luxação glenoumeral (déficit de deltoide e sensibilidade lateral)"
    ],
    correlation:
      "O supraespinal inicia os primeiros 15° de abdução e cursa no espaço subacromial sob o arco coracoacromial; o deltoide completa a abdução sob inervação do nervo axilar (C5–C6).",
    structures: [
      { id: "supraspinatus-muscle", papelNoCaso: "Iniciador da abdução (0–15°) e tendão mais frequentemente lesionado no impacto subacromial." },
      { id: "infraspinatus-muscle", papelNoCaso: "Rotador lateral e estabilizador posterior da cabeça do úmero." },
      { id: "subscapularis-muscle", papelNoCaso: "Principal rotador medial e estabilizador anterior do manguito." },
      { id: "deltoid-muscle", papelNoCaso: "Principal abdutor do braço (15–90°), inervado pelo nervo axilar." },
      { id: "axillary-nerve", papelNoCaso: "Contorna o colo cirúrgico do úmero; vulnerável em luxações do ombro." }
    ]
  },
  {
    id: "common-fibular-foot-drop",
    locationPatterns: [
      /\b(fibula|colo da fibula|lateral da perna|tornozelo|dorso do pe|nervo fibular)\b/
    ],
    clinicalPatterns: [
      /\b(pe caido|marcha escarvante|dorsiflexao|eversao do pe|tibial anterior|extensao do halux)\b/
    ],
    minScore: 3,
    hypotheses: [
      "Lesão do nervo fibular comum ao nível do colo da fíbula ('pé caído')"
    ],
    correlation:
      "O nervo fibular comum contorna superficialmente o colo da fíbula; sua lesão paralisa os compartimentos anterior (dorsiflexão — nervo fibular profundo) e lateral (eversão — nervo fibular superficial), produzindo pé caído e marcha escarvante.",
    structures: [
      { id: "common-fibular-nerve", papelNoCaso: "Nervo vulnerável no colo da fíbula; divide-se em fibular profundo e superficial." },
      { id: "deep-fibular-nerve", papelNoCaso: "Inerva os dorsiflexores do tornozelo (tibial anterior e extensores dos dedos)." },
      { id: "tibialis-anterior-muscle", papelNoCaso: "Principal dorsiflexor e inversor do pé, paralisado no pé caído." },
      { id: "fibula", papelNoCaso: "Seu colo mantém relação direta e superficial com o nervo fibular comum." }
    ]
  },
  {
    id: "sciatica-lumbar-radiculopathy",
    locationPatterns: [
      /\b(lombar|coluna lombar|gluteo|posterior da coxa|isquiatico|ciatico|piriforme)\b/
    ],
    clinicalPatterns: [
      /\b(lasegue|ciatalgia|hernia de disco|dor irradiada para o membro inferior|lombociatalgia|radiculopatia)\b/
    ],
    minScore: 3,
    hypotheses: [
      "Lombociatalgia por hérnia discal lombar (L4–L5 / L5–S1) ou síndrome do piriforme"
    ],
    correlation:
      "O nervo isquiático (L4–S3) emerge da pelve pelo forame isquiático maior inferiormente ao músculo piriforme; compressões radiculares ou glúteas causam dor irradiada posterior e sinal de Lasègue positivo.",
    structures: [
      { id: "sciatic-nerve", papelNoCaso: "Maior nervo do corpo (L4–S3), trajeto glúteo e posterior da coxa." },
      { id: "piriformis-muscle", papelNoCaso: "Referência anatômica na região glútea imediatamente superior à emergência do isquiático." },
      { id: "biceps-femoris", papelNoCaso: "Músculo isquiotibial inervado pelo nervo isquiático." }
    ]
  },
  {
    id: "hamstrings-posterior-thigh",
    locationPatterns: [
      /\b(isquiotibiais|posterior da coxa|biceps femoral|semitendineo|semimembranaceo|tuberosidade isquiatica)\b/
    ],
    clinicalPatterns: [
      /\b(flexao do joelho|arrancada|sprint|estiramento posterior)\b/
    ],
    minScore: 3,
    hypotheses: [
      "Lesão miotendínea dos músculos isquiotibiais (bíceps femoral / semitendíneo)"
    ],
    correlation:
      "Os isquiotibiais originam-se na tuberosidade isquiática e cruzam quadril e joelho, sendo solicitados excentricamente na fase final de balanço da corrida.",
    structures: [
      { id: "biceps-femoris", papelNoCaso: "Músculo isquiotibial lateral mais frequentemente lesionado em sprints." },
      { id: "semitendinosus-muscle", papelNoCaso: "Isquiotibial medial (compõe a pata de ganso)." },
      { id: "semimembranosus-muscle", papelNoCaso: "Isquiotibial medial profundo, flexor do joelho e extensor do quadril." }
    ]
  },
  {
    id: "achilles-triceps-surae",
    locationPatterns: [
      /\b(panturrilha|aquiles|tendao do calcaneo|calcaneo|gastrocnemio|soleo|triceps sural)\b/
    ],
    clinicalPatterns: [
      /\b(thompson|flexao plantar|ficar na ponta dos pes|estalido posterior|ruptura do tendao)\b/
    ],
    minScore: 3,
    hypotheses: [
      "Ruptura do tendão do calcâneo (Aquiles) ou lesão do tríceps sural"
    ],
    correlation:
      "Gastrocnêmio e sóleo convergem no tendão do calcâneo para realizar a flexão plantar; na ruptura completa, o teste de Thompson é positivo (ausência de flexão plantar à compressão da panturrilha).",
    structures: [
      { id: "gastrocnemius", papelNoCaso: "Porção superficial biarticular do tríceps sural." },
      { id: "soleus-muscle", papelNoCaso: "Porção profunda uniarticular, potente flexor plantar." },
      { id: "calcaneus", papelNoCaso: "Osso onde se insere o tendão do calcâneo." },
      { id: "tibial-nerve", papelNoCaso: "Inerva todo o compartimento posterior da perna." }
    ]
  },
  {
    id: "acute-appendicitis-fid",
    locationPatterns: [
      /\b(fossa iliaca direita|quadrante inferior direito|qid|fid|apendice|ceco|periumbilical)\b/
    ],
    clinicalPatterns: [
      /\b(apendicite|blumberg|mcburney|rovsing|psoas|obturador|dor migratoria|dor periumbilical que migrou|descompressao brusca)\b/
    ],
    minScore: 3,
    hypotheses: [
      "Apendicite aguda (dor visceral T10 periumbilical seguida de irritação peritoneal parietal em FID)"
    ],
    correlation:
      "A dor inicial periumbilical ocorre por aferência simpática visceral (T10 via plexo mesentérico superior); quando a inflamação atinge o peritônio parietal, localiza-se no ponto de McBurney (FID). O apêndice é irrigado pela artéria apendicular (ramo da ileocólica — AMS).",
    structures: [
      { id: "vermiform-appendix", papelNoCaso: "Sítio primário da inflamação na fossa ilíaca direita." },
      { id: "ascending-colon", papelNoCaso: "Continuação proximal do ceco na fossa ilíaca direita." },
      { id: "ileum", papelNoCaso: "Íleo terminal desembocando na junção ileocecal adjacente." },
      { id: "ileocolic-artery", papelNoCaso: "Ramo terminal da AMS que origina a artéria apendicular." },
      { id: "appendicular-artery", papelNoCaso: "Artéria terminal no mesoapêndice que irriga o apêndice vermiforme." }
    ]
  },
  {
    id: "biliary-cholecystitis-liver",
    locationPatterns: [
      /\b(hipocondrio direito|vesicula biliar|vias biliares|figado|coledoco|biliar)\b/
    ],
    clinicalPatterns: [
      /\b(murphy|colecistite|colelitiase|colica biliar|ictericia|alimentos gordurosos|dor irradiada para escapula|ombro direito)\b/
    ],
    minScore: 3,
    hypotheses: [
      "Colecistite aguda / cólica biliar ou obstrução de vias biliares"
    ],
    correlation:
      "A vesícula biliar é irrigada pela artéria cística (trígono de Calot); a irritação do peritônio subdiafragmático pode gerar dor referida no ombro direito via nervo frênico (C3–C5), e a interrupção inspiratória à palpação configura o sinal de Murphy.",
    structures: [
      { id: "gallbladder", papelNoCaso: "Armazena e concentra bile; inflamada na colecistite aguda." },
      { id: "bile-duct", papelNoCaso: "Ducto colédoco que drena a bile até a 2ª porção do duodeno." },
      { id: "liver", papelNoCaso: "Produz a bile e recebe dupla irrigação (veia porta e artéria hepática própria)." },
      { id: "proper-hepatic-artery", papelNoCaso: "Fornece o ramo hepático direito de onde emerge a artéria cística." },
      { id: "hepatic-portal-vein", papelNoCaso: "Principal componente venoso da tríade portal no ligamento hepatoduodenal." }
    ]
  },
  {
    id: "upper-gi-pancreas-spleen",
    locationPatterns: [
      /\b(epigastrio|epigastrica|estomago|duodeno|pancreas|baco|hipocondrio esquerdo|mesenterica)\b/
    ],
    clinicalPatterns: [
      /\b(pancreatite|dor em faixa|dor irradiada para o dorso|ulcera peptica|hematemese|isquemia mesenterica|kehr|esplenomegalia)\b/
    ],
    minScore: 3,
    hypotheses: [
      "Pancreatite aguda / doença ulcerosa péptica ou síndrome vascular mesentérica"
    ],
    correlation:
      "O andar supramesocólico (estômago, duodeno proximal, pâncreas cefálico e baço) depende do tronco celíaco, enquanto duodeno distal, jejuno e íleo dependem da AMS; a localização retroperitoneal do pâncreas explica a dor epigástrica em faixa irradiada ao dorso.",
    structures: [
      { id: "stomach", papelNoCaso: "Víscera do andar supramesocólico irrigada pelos ramos do tronco celíaco." },
      { id: "duodenum", papelNoCaso: "Transição vascular entre tronco celíaco (proximal) e AMS (distal)." },
      { id: "pancreas", papelNoCaso: "Órgão retroperitoneal cuja inflamação irradia dor para o dorso." },
      { id: "coeliac-trunk", papelNoCaso: "Principal tronco arterial do intestino anterior." },
      { id: "superior-mesenteric-artery", papelNoCaso: "Principal eixo arterial do intestino médio (duodeno distal, jejuno e íleo)." }
    ]
  },
  {
    id: "female-pelvis-ectopic-adnexal",
    locationPatterns: [
      /\b(pelve feminina|utero|tuba uterina|trompa|ovario|anexial|vagina|fundo de saco|endometrio|mioma)\b/,
      /\b(feminina|mulher|gestante|menstrual|ginecologic)\b/
    ],
    clinicalPatterns: [
      /\b(gravidez ectopica|atraso menstrual|beta hcg|sangramento vaginal|torcao ovariana|dor anexial|dismenorreia|endometriose|cisto ovariano|dor pelvica)\b/
    ],
    minScore: 3,
    sexoSugerido: "female",
    hypotheses: [
      "Gravidez ectópica tubária (ampola da tuba uterina) ou abdome agudo ginecológico",
      "Torção ovariana / patologia anexial ou uterina"
    ],
    correlation:
      "A tuba uterina (principalmente a ampola) e o ovário recebem dupla irrigação anastomótica das artérias uterina (ilíaca interna) e ovárica (aorta abdominal), explicando o risco de hemoperitônio rápido na ruptura tubária.",
    structures: [
      { id: "uterine-tube", papelNoCaso: "Local habitual da fertilização e da implantação na gravidez ectópica (ampola)." },
      { id: "ovary", papelNoCaso: "Gônada feminina irrigada pela artéria ovárica; sujeita a cistos e torção." },
      { id: "uterus", papelNoCaso: "Órgão central da pelve feminina em anteversão sobre a bexiga." },
      { id: "uterine-artery", papelNoCaso: "Principal artéria do útero e 2/3 mediais da tuba; cruza anteriormente o ureter." },
      { id: "right-ovarian-artery", papelNoCaso: "Ramo direto da aorta abdominal que irriga o ovário e o 1/3 lateral da tuba." },
      { id: "vagina", papelNoCaso: "Canal fibromuscular conectado ao colo do útero e ao fundo de saco posterior." }
    ]
  },
  {
    id: "renal-colic-urinary",
    locationPatterns: [
      /\b(flanco|regiao lombar|rim|renal|ureter|bexiga|suprarrenal|retroperitonio)\b/
    ],
    clinicalPatterns: [
      /\b(colica nefretica|nefrolitiase|calculo renal|giordano|hematuria|irradiada para virilha|irradiada para genitalia|disuria|retencao urinaria)\b/
    ],
    minScore: 3,
    hypotheses: [
      "Cólica nefrética por urolitíase (impactação em um dos 3 estreitamentos do ureter)"
    ],
    correlation:
      "Os cálculos ureterais costumam impactar na junção ureteropélvica, no cruzamento dos vasos ilíacos ou na junção ureterovesical; a aferência simpática (T11–L2) explica a dor do flanco irradiada à virilha/genitália.",
    structures: [
      { id: "kidney", papelNoCaso: "Órgão retroperitoneal responsável pela filtração glomerular." },
      { id: "ureter", papelNoCaso: "Conduto com 3 estreitamentos fisiológicos onde ocorre a impactação de cálculos." },
      { id: "urinary-bladder", papelNoCaso: "Reservatório vesical onde desembocam os ureteres." },
      { id: "left-renal-artery", papelNoCaso: "Ramo da aorta abdominal que irriga o rim e o terço superior do ureter." }
    ]
  },
  {
    id: "coronary-heart-chest",
    locationPatterns: [
      /\b(coracao|precordial|retroesternal|coronaria|miocardio|aorta|valva)\b/
    ],
    clinicalPatterns: [
      /\b(infarto|angina|dor toracica opressiva|irradiada para membro superior esquerdo|supradesnivelamento|isquemia miocardica|sopro cardiaco)\b/
    ],
    minScore: 3,
    hypotheses: [
      "Síndrome coronariana aguda (isquemia/infarto em território de IVA/DA, ACD ou circunflexa)"
    ],
    correlation:
      "A artéria interventricular anterior (ramo da coronária esquerda) irriga a parede anterior do VE e 2/3 anteriores do septo; a aferência simpática (T1–T4) explica a dor referida no braço esquerdo e mandíbula.",
    structures: [
      { id: "anterior-interventricular-artery", papelNoCaso: "Principal ramo da coronária esquerda; irriga parede anterior do VE e septo anterior." },
      { id: "right-coronary-artery", papelNoCaso: "Irriga coração direito, parede inferior do VE e nós SA/AV na maioria dos indivíduos." },
      { id: "circumflex-artery-of-heart", papelNoCaso: "Irriga átrio esquerdo e parede lateral/posterior do VE." },
      { id: "left-ventricle", papelNoCaso: "Principal câmara de ejeção sistêmica, mais suscetível à isquemia." },
      { id: "ascending-aorta", papelNoCaso: "Origem dos óstios das artérias coronárias nos seios aórticos." }
    ]
  },
  {
    id: "thorax-lung-pleura",
    locationPatterns: [
      /\b(torax|pulmao|pleura|traqueia|bronquio|diafragma|hemitorax)\b/
    ],
    clinicalPatterns: [
      /\b(pneumotorax|derrame pleural|dor pleuritica|dispneia|murmurio vesicular abolido|hemotorax|soluco|paralisia diafragmatica)\b/
    ],
    minScore: 3,
    hypotheses: [
      "Pneumotórax / derrame pleural ou comprometimento parenquimatoso pulmonar"
    ],
    correlation:
      "Os pulmões possuem dupla circulação (pulmonar funcional e brônquica nutridora); a dor pleurítica origina-se exclusivamente na pleura parietal (nervos intercostais e frênico), pois a pleura visceral é insensível à dor somática.",
    structures: [
      { id: "superior-lobe-of-right-lung", papelNoCaso: "Parênquima pulmonar responsável pela hematose." },
      { id: "pleura", papelNoCaso: "Pleura parietal altamente sensível à dor pleurítica." },
      { id: "trachea", papelNoCaso: "Via aérea central que se bifurca na carina em brônquios principais." },
      { id: "diaphragm", papelNoCaso: "Principal músculo inspiratório, inervado pelo nervo frênico (C3–C5)." }
    ]
  },
  {
    id: "tmj-facial-trigeminal",
    locationPatterns: [
      /\b(mandibula|atm|articulacao temporomandibular|masseter|mastigacao|rosto|hemiface|parotida|facial|trigemeo)\b/
    ],
    clinicalPatterns: [
      /\b(paralisia facial|paralisia de bell|desvio da comissura labial|estalido na atm|trismo|neuralgia do trigemeo|dor ao mastigar)\b/
    ],
    minScore: 3,
    hypotheses: [
      "Disfunção temporomandibular / mialgia mastigatória ou paralisia do nervo facial (VII)"
    ],
    correlation:
      "Os músculos da mastigação (masseter, temporal e pterigóideos) são inervados pelo nervo mandibular (V3), enquanto a mímica facial depende do nervo facial (VII), que atravessa a glândula parótida.",
    structures: [
      { id: "masseter", papelNoCaso: "Potente elevador da mandíbula (V3), frequentemente acometido em DTM." },
      { id: "mandible", papelNoCaso: "Osso móvel da articulação temporomandibular (ATM)." },
      { id: "facial-nerve", papelNoCaso: "Inerva os músculos da expressão facial (VII)." },
      { id: "trigeminal-nerve", papelNoCaso: "Principal nervo sensitivo da face e motor dos músculos mastigatórios (V3)." }
    ]
  }
];

/** Resolve um ID sugerido para um ID real presente no catálogo (quando carregado). */
export function resolveToCatalogId(
  suggestedId: string,
  catalog?: AnatomyNodeMeta[]
): string {
  if (!catalog || catalog.length === 0) return suggestedId;
  const target = suggestedId.toLowerCase().trim();
  const exact = catalog.find(
    (c) => c.id.toLowerCase() === target || c.name.toLowerCase() === target
  );
  if (exact) return exact.id;

  const prefix = catalog.find(
    (c) =>
      c.name.toLowerCase().startsWith(`${target}-`) ||
      c.name.toLowerCase().includes(target)
  );
  if (prefix) return prefix.id;

  // Fallback por nome PT-BR normalizado
  const targetNorm = normalizeSearchText(suggestedId);
  const byPt = catalog.find((c) => {
    const pt = normalizeSearchText(
      getDisplayNamePtBr(c.name, {
        side: c.side,
        includeSide: false,
        fallbackName: c.anatomical_name
      })
    );
    return pt === targetNorm || pt.includes(targetNorm);
  });
  return byPt ? byPt.id : suggestedId;
}

/**
 * Motor offline cirúrgico para análise de casos clínicos:
 * - Remove expressões direcionais ("face anterior", "face medial", etc.) antes do matching.
 * - Cruza localização + déficit motor/sensitivo + sinal clínico com pesos.
 * - Retorna sempre o mesmo schema JSON do modo online.
 */
export function analyzeClinicalCaseOffline(
  rawText: string,
  catalog?: AnatomyNodeMeta[]
): ClinicalCaseAnalysis {
  const trimmed = rawText.trim();
  const normalizedRaw = normalizeSearchText(trimmed);
  const sanitized = sanitizeDirectionalPhrases(normalizedRaw);

  const scored: { rule: ClinicalRule; score: number }[] = [];
  for (const rule of CLINICAL_RULES) {
    let score = 0;
    for (const pat of rule.locationPatterns) {
      if (pat.test(sanitized)) score += 2;
    }
    for (const pat of rule.clinicalPatterns) {
      if (pat.test(sanitized)) score += 3;
    }
    if (score >= rule.minScore) {
      scored.push({ rule, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  const topRules = scored.slice(0, 2);

  const sentences = trimmed
    .split(/[.!?]\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10);

  const seenIds = new Set<string>();
  const estruturasRelacionadas: ClinicalCaseStructure[] = [];
  const hipoteses: string[] = [];
  let sexoSugerido: AnatomySex | undefined;

  for (const { rule } of topRules) {
    if (rule.sexoSugerido && !sexoSugerido) {
      sexoSugerido = rule.sexoSugerido;
    }
    for (const h of rule.hypotheses) {
      if (!hipoteses.includes(h)) hipoteses.push(h);
    }
    for (const st of rule.structures) {
      const resolvedId = resolveToCatalogId(st.id, catalog);
      if (seenIds.has(st.id) || seenIds.has(resolvedId)) continue;
      seenIds.add(st.id);
      seenIds.add(resolvedId);
      estruturasRelacionadas.push({
        id: resolvedId,
        nomePtBr: getDisplayNamePtBr(st.id, { includeSide: false }),
        papelNoCaso: st.papelNoCaso
      });
    }
  }

  if (estruturasRelacionadas.length === 0) {
    estruturasRelacionadas.push({
      id: "thoracic-vertebra",
      nomePtBr: "Esqueleto Axial (Referência Geral)",
      papelNoCaso:
        "Nenhum padrão sindrômico específico detectado offline; inclua região anatômica e sinal/déficit clínico."
    });
  }

  return {
    sintese: sentences[0] || trimmed.slice(0, 180),
    pontosChave:
      sentences.slice(0, 4).length > 0 ? sentences.slice(0, 4) : [trimmed.slice(0, 180)],
    estruturasRelacionadas: estruturasRelacionadas.slice(0, 7),
    hipotesesAnatomoclinicas:
      hipoteses.length > 0
        ? hipoteses
        : ["Correlação sindrômica geral — refine o enunciado com localização e déficit funcional."],
    correlacaoAnatomoclinica:
      topRules.length > 0
        ? topRules.map((t) => t.rule.correlation).join(" ")
        : "Análise local concluída sem gatilho sindrômico específico. Descreva a região anatômica, o déficit motor/sensitivo ou o sinal semiológico para mapear estruturas precisas no 3D.",
    origem: "offline",
    provedor: "Motor Clínico Local",
    sexoSugerido
  };
}
