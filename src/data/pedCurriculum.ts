import type { PedModule } from "../types/anatomy";

/**
 * Preset completo da PED — LAAHU, alinhado aos 6 sistemas e ~2.500 estruturas
 * do modelo anatômico completo (Esquelético, Muscular, Vascular, Nervoso, Visceral e Linfoide).
 */
export const PED_CURRICULUM: PedModule[] = [
  // ===================== POR SISTEMAS =====================
  {
    id: "sys-skeletal",
    code: "SIS-01",
    category: "Sistemas",
    title: "Sistema Esquelético (Osteologia)",
    description: "Esqueleto axial, apendicular e cartilagens articulares/laríngeas.",
    topics: [
      {
        id: "sis-esq-cabeca",
        title: "Crânio, Face e Hioide/Laringe",
        week: "Osteologia",
        systemFilter: "Skeletal",
        regionFilter: ["HeadNeck"],
        objectives: [
          "Identificar ossos do neurocrânio, viscerocrânio, mandíbula, dentição e cartilagens laríngeas"
        ]
      },
      {
        id: "sis-esq-coluna",
        title: "Coluna Vertebral (Cervical ao Cóccix)",
        week: "Osteologia",
        systemFilter: "Skeletal",
        regionFilter: ["Spine"],
        objectives: [
          "Diferenciar vértebras cervicais, torácicas, lombares, sacro e cóccix"
        ]
      },
      {
        id: "sis-esq-torax",
        title: "Caixa Torácica (Esterno e Costelas)",
        week: "Osteologia",
        systemFilter: "Skeletal",
        regionFilter: ["Thorax"],
        objectives: [
          "Identificar manúbrio, corpo, processo xifoide, costelas 1–12 e cartilagens costais"
        ]
      },
      {
        id: "sis-esq-pelve",
        title: "Cintura Pélvica",
        week: "Osteologia",
        systemFilter: "Skeletal",
        regionFilter: ["Pelvis", "Spine"],
        structurePrefixes: ["hip", "ilium", "ischium", "pubis", "sacrum", "coccyx", "pelvi", "symphysis"],
        objectives: [
          "Relacionar osso coxal (ílio, ísquio e púbis), sínfise púbica, sacro e cóccix"
        ]
      },
      {
        id: "sis-esq-mmss",
        title: "Esqueleto do Membro Superior (MMSS)",
        week: "Osteologia",
        systemFilter: "Skeletal",
        regionFilter: ["UpperLimb"],
        objectives: [
          "Identificar clavícula, escápula, úmero, rádio, ulna, ossos do carpo, metacarpos e falanges"
        ]
      },
      {
        id: "sis-esq-mmii",
        title: "Esqueleto do Membro Inferior (MMII)",
        week: "Osteologia",
        systemFilter: "Skeletal",
        regionFilter: ["LowerLimb"],
        objectives: [
          "Identificar fêmur, patela, tíbia, fíbula, ossos do tarso, metatarsos e falanges"
        ]
      }
    ]
  },
  {
    id: "sys-muscular",
    code: "SIS-02",
    category: "Sistemas",
    title: "Sistema Muscular (Miologia)",
    description: "Musculatura estriada esquelética, fáscias, tendões, bainhas e bursas.",
    topics: [
      {
        id: "sis-musc-cabeca",
        title: "Músculos da Cabeça e Pescoço",
        week: "Miologia",
        systemFilter: "Muscular",
        regionFilter: ["HeadNeck"],
        objectives: [
          "Identificar músculos da mímica facial, mastigação, supra/infra-hioideos e cervicais"
        ]
      },
      {
        id: "sis-musc-tronco",
        title: "Músculos do Tórax, Dorso e Abdome",
        week: "Miologia",
        systemFilter: "Muscular",
        regionFilter: ["Torso", "Thorax", "Abdomen", "Pelvis", "Spine"],
        objectives: [
          "Diferenciar peitorais, intercostais, diafragma, dorso superficial/profundo e parede abdominal"
        ]
      },
      {
        id: "sis-musc-mmss",
        title: "Músculos do Membro Superior (MMSS)",
        week: "Miologia",
        systemFilter: "Muscular",
        regionFilter: ["UpperLimb"],
        objectives: [
          "Identificar manguito rotador, deltoide, loja anterior/posterior do braço, antebraço e mão"
        ]
      },
      {
        id: "sis-musc-mmii",
        title: "Músculos do Membro Inferior (MMII)",
        week: "Miologia",
        systemFilter: "Muscular",
        regionFilter: ["LowerLimb"],
        objectives: [
          "Identificar região glútea, quadríceps, adutores, isquiotibiais e compartimentos da perna/pé"
        ]
      }
    ]
  },
  {
    id: "sys-vascular",
    code: "SIS-03",
    category: "Sistemas",
    title: "Sistema Cardiovascular (Angiologia)",
    description: "Coração (câmaras e valvas), circulação pulmonar e árvores arterial e venosa.",
    topics: [
      {
        id: "sis-vasc-coracao",
        title: "Coração, Valvas e Vasos da Base",
        week: "Cardiovascular",
        systemFilter: "Vascular",
        regionFilter: ["Heart", "Thorax"],
        objectives: [
          "Identificar câmaras cardíacas, valvas, coronárias, aorta torácica, tronco pulmonar e veias cavas"
        ]
      },
      {
        id: "sis-vasc-cabeca",
        title: "Vascularização de Cabeça e Pescoço",
        week: "Cardiovascular",
        systemFilter: "Vascular",
        regionFilter: ["HeadNeck"],
        objectives: [
          "Acompanhar carótidas comum/interna/externa, polígono de Willis e drenagem jugular"
        ]
      },
      {
        id: "sis-vasc-abd-pelve",
        title: "Vascularização de Abdome e Pelve",
        week: "Cardiovascular",
        systemFilter: "Vascular",
        regionFilter: ["Abdomen", "Pelvis"],
        objectives: [
          "Identificar aorta abdominal, tronco celíaco, mesentéricas, renais, ilíacas e sistema cava/porta"
        ]
      },
      {
        id: "sis-vasc-membros",
        title: "Vascularização dos Membros (MMSS e MMII)",
        week: "Cardiovascular",
        systemFilter: "Vascular",
        regionFilter: ["UpperLimb", "LowerLimb"],
        objectives: [
          "Acompanhar eixo subclávio-axilar-braquial-radial/ulnar e ilíaco-femoral-poplíteo-tibial/safeno"
        ]
      }
    ]
  },
  {
    id: "sys-nervous",
    code: "SIS-04",
    category: "Sistemas",
    title: "Sistema Nervoso (Neuroanatomia)",
    description: "Encéfalo, medula espinal, meninges, nervos cranianos/espinais e órgãos dos sentidos.",
    topics: [
      {
        id: "sis-nerv-encefalo",
        title: "Encéfalo, Tronco, Cerebelo e Ventrículos",
        week: "Neuroanatomia",
        systemFilter: "Nervous",
        structurePrefixes: ["Brain_", "Meninges", "cortex", "gyrus", "lobule", "cerebell", "ventricle", "thalam", "nucle", "pons", "medulla", "midbrain", "white-matter"],
        objectives: [
          "Identificar giros corticais, núcleos da base, tálamo, tronco encefálico, cerebelo e sistema ventricular"
        ]
      },
      {
        id: "sis-nerv-medula-plexos",
        title: "Medula Espinal e Nervos Periféricos (Plexos)",
        week: "Neuroanatomia",
        systemFilter: "Nervous",
        regionFilter: ["Spine", "Thorax", "Abdomen", "Pelvis", "UpperLimb", "LowerLimb"],
        objectives: [
          "Identificar medula espinal, plexo braquial (mediano, ulnar, radial) e lombossacral (femoral, isquiático)"
        ]
      },
      {
        id: "sis-nerv-sentidos",
        title: "Nervos Cranianos, Olho e Orelha",
        week: "Neuroanatomia",
        systemFilter: "Nervous",
        structurePrefixes: ["Nerves_HeadNeck", "Sense_Eye", "Sense_Ear", "nerve-i", "nerve-v", "nerve-x", "optic", "facial", "trigemin", "vagus"],
        objectives: [
          "Relacionar pares cranianos (NC I–XII) com bulbo ocular e orelha interna/média"
        ]
      }
    ]
  },
  {
    id: "sys-visceral",
    code: "SIS-05",
    category: "Sistemas",
    title: "Esplancnologia (Sistemas Viscerais)",
    description: "Sistemas respiratório, digestório, urinário, genital e glândulas endócrinas.",
    topics: [
      {
        id: "sis-visc-respiratorio",
        title: "Sistema Respiratório",
        week: "Esplancnologia",
        systemFilter: "Visceral",
        structurePrefixes: ["Respiratory_", "lung", "bronch", "trachea", "pleura", "nasal", "larynx"],
        objectives: [
          "Identificar cavidade nasal, laringe, árvore brônquica, lobos pulmonares e pleura"
        ]
      },
      {
        id: "sis-visc-digestorio",
        title: "Sistema Digestório e Glândulas Anexas",
        week: "Esplancnologia",
        systemFilter: "Visceral",
        structurePrefixes: ["Digestive_", "stomach", "liver", "pancrea", "intestin", "jejun", "ileum", "colon", "oesophag", "salivary", "gall", "bile", "peritone", "omentum", "tongue", "pharyn"],
        objectives: [
          "Identificar cavidade oral, faringe, esôfago, estômago, intestino delgado/grosso, fígado, vias biliares e pâncreas"
        ]
      },
      {
        id: "sis-visc-urogenital-endocrino",
        title: "Urinário, Reprodutor e Endócrino",
        week: "Esplancnologia",
        systemFilter: "Visceral",
        structurePrefixes: [
          "Urinary_",
          "Reproductive_",
          "Endocrine_",
          "kidney",
          "ureter",
          "bladder",
          "urethra",
          "thyroid",
          "suprarenal",
          "adrenal",
          "pituitary",
          "pineal",
          "testis",
          "prostate",
          "uterus",
          "cervix",
          "vagina",
          "ovary",
          "uterine",
          "ovarian",
          "clitoris",
          "labium",
          "breast",
          "mammary",
          "lactifer",
          "nipple",
          "vestibul"
        ],
        objectives: [
          "Identificar rins, ureteres, bexiga, órgãos reprodutores e glândulas tireoide, suprarrenais e hipófise"
        ]
      }
    ]
  },
  {
    id: "sys-lymphoid",
    code: "SIS-06",
    category: "Sistemas",
    title: "Sistema Linfoide",
    description: "Baço, timo, tonsilas e cadeias linfonodais regionais.",
    topics: [
      {
        id: "sis-linf-geral",
        title: "Órgãos Linfoides e Cadeias Linfonodais",
        week: "Linfoide",
        systemFilter: "Lymphoid",
        objectives: [
          "Identificar baço, timo, tonsilas e cadeias linfonodais cervicais, axilares, mediastinais, abdominais e inguinais"
        ]
      }
    ]
  },

  // ===================== POR REGIÕES TOPOGRÁFICAS =====================
  {
    id: "reg-cabeca",
    code: "REG-01",
    category: "Regiões",
    title: "Cabeça e Pescoço",
    description: "Integração osteomuscular, neurovascular e visceral craniocervical.",
    topics: [
      {
        id: "reg-cabeca-osteo-musc",
        title: "Crânio, Face e Musculatura Craniocervical",
        week: "Cabeça/Pescoço",
        systemFilter: ["Skeletal", "Muscular"],
        regionFilter: ["HeadNeck"],
        objectives: [
          "Integrar crânio, mandíbula e cartilagens laríngeas com músculos da face, mastigação e pescoço"
        ]
      },
      {
        id: "reg-cabeca-neurovasc",
        title: "Cabeça e Pescoço Completo (Vasos, Nervos e Glândulas)",
        week: "Cabeça/Pescoço",
        regionFilter: ["HeadNeck"],
        objectives: [
          "Correlacionar encéfalo, pares cranianos, carótidas/jugulares, tireoide, faringe e glândulas salivares"
        ]
      }
    ]
  },
  {
    id: "reg-dorso",
    code: "REG-02",
    category: "Regiões",
    title: "Coluna e Dorso",
    description: "Coluna vertebral, medula espinal e musculatura dorsal.",
    topics: [
      {
        id: "reg-dorso-completo",
        title: "Eixo Vertebral, Medula e Musculatura do Dorso",
        week: "Dorso",
        regionFilter: ["Spine"],
        objectives: [
          "Integrar vértebras, sacro/cóccix, medula espinal/raízes e musculatura paravertebral"
        ]
      }
    ]
  },
  {
    id: "reg-torax",
    code: "REG-03",
    category: "Regiões",
    title: "Tórax",
    description: "Parede torácica, mediastino, coração e pulmões.",
    topics: [
      {
        id: "reg-torax-parede",
        title: "Parede Torácica (Ossos e Músculos)",
        week: "Tórax",
        systemFilter: ["Skeletal", "Muscular"],
        regionFilter: ["Thorax", "Torso"],
        objectives: [
          "Integrar esterno, costelas, peitorais, intercostais e diafragma"
        ]
      },
      {
        id: "reg-torax-visceras",
        title: "Cavidade Torácica e Mediastino (Coração e Pulmões)",
        week: "Tórax",
        systemFilter: ["Skeletal", "Visceral", "Vascular", "Lymphoid"],
        regionFilter: ["Thorax", "Heart"],
        objectives: [
          "Relacionar arcabouço costal com pleura, pulmões, árvore brônquica, coração e grandes vasos"
        ]
      }
    ]
  },
  {
    id: "reg-abdome",
    code: "REG-04",
    category: "Regiões",
    title: "Abdome",
    description: "Parede abdominal, órgãos peritoneais/retroperitoneais e grandes vasos.",
    topics: [
      {
        id: "reg-abdome-parede",
        title: "Parede Anterolateral e Posterior do Abdome",
        week: "Abdome",
        systemFilter: ["Skeletal", "Muscular"],
        regionFilter: ["Abdomen", "Torso", "Spine"],
        structurePrefixes: ["abdomin", "oblique", "rectus", "transversus", "diaphragm", "psoas", "quadratus-lumborum", "lumbar"],
        objectives: [
          "Identificar reto abdominal, oblíquos externo/interno, transverso, psoas e quadrado lombar"
        ]
      },
      {
        id: "reg-abdome-visceras",
        title: "Cavidade Abdominal e Retroperitônio",
        week: "Abdome",
        systemFilter: ["Visceral", "Vascular", "Lymphoid", "Nervous"],
        regionFilter: ["Abdomen"],
        objectives: [
          "Integrar estômago, fígado, vias biliares, pâncreas, baço, intestinos, rins, aorta abdominal e VCI"
        ]
      }
    ]
  },
  {
    id: "reg-pelve",
    code: "REG-05",
    category: "Regiões",
    title: "Pelve e Períneo",
    description: "Anel pélvico, assoalho pélvico e vísceras/vasos pélvicos.",
    topics: [
      {
        id: "reg-pelve-completa",
        title: "Pelve Osteomuscular, Visceral e Neurovascular",
        week: "Pelve",
        regionFilter: ["Pelvis"],
        objectives: [
          "Integrar pelve óssea, assoalho pélvico, bexiga, órgãos reprodutores e vasos/nervos ilíacos"
        ]
      }
    ]
  },
  {
    id: "reg-mmss",
    code: "REG-06",
    category: "Regiões",
    title: "Membros Superiores (MMSS)",
    description: "Osteologia, miologia e feixes vasculonervosos do membro superior.",
    topics: [
      {
        id: "reg-mmss-osteo-musc",
        title: "MMSS — Ossos e Músculos",
        week: "MMSS",
        systemFilter: ["Skeletal", "Muscular"],
        regionFilter: ["UpperLimb"],
        objectives: [
          "Integrar cintura escapular, braço, antebraço e mão com seus compartimentos musculares"
        ]
      },
      {
        id: "reg-mmss-completo",
        title: "MMSS Completo (com Plexo Braquial e Vasos)",
        week: "MMSS",
        regionFilter: ["UpperLimb"],
        objectives: [
          "Correlacionar ossos e músculos do MMSS com artérias, veias, linfonodos axilares e ramos do plexo braquial"
        ]
      }
    ]
  },
  {
    id: "reg-mmii",
    code: "REG-07",
    category: "Regiões",
    title: "Membros Inferiores (MMII)",
    description: "Osteologia, miologia e feixes vasculonervosos do membro inferior.",
    topics: [
      {
        id: "reg-mmii-osteo-musc",
        title: "MMII — Ossos e Músculos",
        week: "MMII",
        systemFilter: ["Skeletal", "Muscular"],
        regionFilter: ["LowerLimb"],
        objectives: [
          "Integrar fêmur, patela, tíbia, fíbula e pé com glúteos, coxa, perna e musculatura plantar/dorsal"
        ]
      },
      {
        id: "reg-mmii-completo",
        title: "MMII Completo (com Vasos Femorais/Safenos e Nervos)",
        week: "MMII",
        regionFilter: ["LowerLimb"],
        objectives: [
          "Correlacionar compartimentos do MMII com nervo femoral/isquiático, vasos femorais/poplíteos e linfonodos inguinais"
        ]
      }
    ]
  }
];
