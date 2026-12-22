/**
 * Base de dados anatômica completa de vísceras, coração e órgãos linfoides
 * (Terminologia Anatômica Brasileira — padrão Moore / Sobotta / Netter).
 *
 * Cobre 100% das estruturas viscerais de `human_anatomy.glb` e `human_anatomy_female.glb`
 * com Função, Vascularização segmentar/dupla circulação + drenagem venosa e
 * Inervação (Parassimpática, Simpática e plexos).
 */

export interface VascularSegment {
  /** Porção, terço, curvatura ou circulação (ex.: "Terço superior", "Circulação funcional"). */
  portion: string;
  /** Artéria(s) ou vaso(s) correspondente(s) àquela porção. */
  vessels: string;
}

export interface VisceraInnervation {
  /** Inervação parassimpática (nervos cranianos / esplâncnicos pélvicos e efeito fisiológico). */
  parasympathetic: string;
  /** Inervação simpática (níveis medulares T1–L2, nervos esplâncnicos e efeito fisiológico). */
  sympathetic: string;
  /** Plexos autonômicos, gânglios e observações sensitivas/somáticas relevantes. */
  plexus?: string;
}

export interface VisceraAnatomyEntry {
  namePt: string;
  latinName: string;
  /** Função fisiológica e anatômica principal. */
  funcao: string;
  /** Irrigação detalhada por porção/segmento/circulação (regra de irrigação múltipla). */
  vascularSegments: VascularSegment[];
  /** Drenagem venosa principal. */
  venousDrainage: string;
  /** Inervação parassimpática, simpática e plexos. */
  innervation: VisceraInnervation;
}

export interface VisceraLookupResult {
  key: string;
  entry: VisceraAnatomyEntry | null;
  /** Nota discreta quando uma subestrutura herda a ficha do órgão-pai (ex.: segmento hepático/brônquico). */
  substructureNote?: string;
}

/** Formata a vascularização completa em texto corrido (usado em provas e busca). */
export function formatVisceraVascularizationSummary(entry: VisceraAnatomyEntry): string {
  const segs = entry.vascularSegments.map((s) => `${s.portion}: ${s.vessels}`).join("; ");
  return `${segs}. Drenagem venosa: ${entry.venousDrainage}`;
}

/** Formata a inervação completa em texto corrido (usado em provas e busca). */
export function formatVisceraInnervationSummary(entry: VisceraAnatomyEntry): string {
  const parts = [
    `Parassimpática: ${entry.innervation.parasympathetic}`,
    `Simpática: ${entry.innervation.sympathetic}`
  ];
  if (entry.innervation.plexus) {
    parts.push(`Plexo/Sensibilidade: ${entry.innervation.plexus}`);
  }
  return parts.join(" | ");
}

export const VISCERA_ANATOMY_DB: Record<string, VisceraAnatomyEntry> = {
  // ===========================================================================
  // SISTEMA DIGESTÓRIO — CAVIDADE ORAL, FARINGE E GLÂNDULAS SALIVARES
  // ===========================================================================
  tongue: {
    namePt: "Língua",
    latinName: "Lingua",
    funcao:
      "Órgão muscular móvel essencial para mastigação, formação e propulsão do bolo alimentar (deglutição), fonação (articulação da fala) e gustação.",
    vascularSegments: [
      {
        portion: "2/3 anteriores (corpo e ápice)",
        vessels: "Artéria lingual (ramo da artéria carótida externa), por meio das artérias profundas da língua e sublingual"
      },
      {
        portion: "1/3 posterior (raiz da língua)",
        vessels: "Artérias dorsais da língua (ramos da artéria lingual) e ramos tonsilares da artéria facial e faríngea ascendente"
      }
    ],
    venousDrainage:
      "Veias dorsais e profundas da língua → veia lingual → veia jugular interna.",
    innervation: {
      parasympathetic:
        "Gustação dos 2/3 anteriores via corda do tímpano (nervo facial – VII) e fibras secretomotoras para glândulas linguais; 1/3 posterior via nervo glossofaríngeo (IX) e base extrema via nervo vago (X).",
      sympathetic:
        "Fibras vasomotoras pós-ganglionares do gânglio cervical superior (T1–T2) via plexo periarterial da artéria carótida externa/lingual.",
      plexus:
        "Motricidade de todos os músculos intrínsecos e extrínsecos pelo nervo hipoglosso (XII), exceto o palatoglosso (nervo vago – X); sensibilidade geral dos 2/3 anteriores pelo nervo lingual (V3) e do 1/3 posterior pelo nervo glossofaríngeo (IX)."
    }
  },

  gingiva: {
    namePt: "Gengiva",
    latinName: "Gingiva",
    funcao:
      "Mucosa mastigatória queratinizada firmemente aderida aos processos alveolares e colos dentários; protege o periodonto contra trauma mecânico e invasão microbiana.",
    vascularSegments: [
      {
        portion: "Gengiva superior (maxilar)",
        vessels: "Artérias alveolares superiores (anterior, média e posterior), artéria palatina maior e artéria infraorbital (ramos da artéria maxilar)"
      },
      {
        portion: "Gengiva inferior (mandibular)",
        vessels: "Artéria alveolar inferior (ramo mentual), artéria bucal (artéria maxilar) e artéria sublingual (artéria lingual)"
      }
    ],
    venousDrainage:
      "Plexo venoso pterigóideo, veia facial e veias linguais → veia jugular interna.",
    innervation: {
      parasympathetic:
        "Fibras secretomotoras das glândulas mucosas adjacentes via nervo facial (VII) através dos gânglios pterigopalatino e submandibular.",
      sympathetic:
        "Fibras vasomotoras do gânglio cervical superior via plexos periarteriais da artéria maxilar e lingual.",
      plexus:
        "Sensibilidade somática: gengiva superior pelos nervos alveolares superiores, nasopalatino e palatino maior (V2); gengiva inferior pelos nervos alveolar inferior/mentual, bucal e lingual (V3)."
    }
  },

  "soft-palate": {
    namePt: "Palato Mole",
    latinName: "Palatum molle",
    funcao:
      "Prega fibromuscular móvel posterior ao palato duro que se eleva durante a deglutição e a fonação para fechar o istmo faríngeo, impedindo refluxo nasal de alimentos e ar.",
    vascularSegments: [
      {
        portion: "Irrigação principal",
        vessels: "Artéria palatina maior e artérias palatinas menores (ramos da artéria palatina descendente, da artéria maxilar)"
      },
      {
        portion: "Irrigação acessória",
        vessels: "Artéria palatina ascendente (ramo da artéria facial) e ramo palatino da artéria faríngea ascendente"
      }
    ],
    venousDrainage: "Plexo venoso pterigóideo e plexo venoso faríngeo → veia jugular interna.",
    innervation: {
      parasympathetic:
        "Fibras secretomotoras para as glândulas palatinas via nervo petroso maior (nervo facial – VII) → gânglio pterigopalatino → nervos palatinos menores.",
      sympathetic:
        "Fibras vasomotoras do gânglio cervical superior via nervo petroso profundo e plexo carotídeo interno.",
      plexus:
        "Motricidade pelo plexo faríngeo (nervo vago – X), exceto o músculo tensor do véu palatino (ramo mandibular do nervo trigêmeo – V3); sensibilidade pelos nervos palatinos menores (V2)."
    }
  },

  pharynx: {
    namePt: "Faringe (Nasofaringe, Orofaringe e Laringofaringe)",
    latinName: "Pharynx",
    funcao:
      "Tubo fibromuscular comum às vias respiratória e digestória que conduz o ar à laringe e propulsiona o bolo alimentar ao esôfago por contração sequencial dos constritores na deglutição.",
    vascularSegments: [
      {
        portion: "Porção superior (nasofaringe e orofaringe)",
        vessels: "Artéria faríngea ascendente (artéria carótida externa), artéria palatina ascendente e ramo tonsilar (artéria facial), além de ramos da artéria maxilar"
      },
      {
        portion: "Porção inferior (laringofaringe)",
        vessels: "Ramos faríngeos da artéria tireóidea inferior (tronco tireocervical) e ramos da artéria lingual"
      }
    ],
    venousDrainage:
      "Plexo venoso faríngeo (drena para a veia jugular interna e comunica-se com o plexo pterigóideo).",
    innervation: {
      parasympathetic:
        "Fibras secretomotoras das glândulas mucosas via nervo facial (VII — gânglio pterigopalatino na nasofaringe) e nervo vago (X) / glossofaríngeo (IX).",
      sympathetic:
        "Fibras vasomotoras do gânglio cervical superior que integram o plexo faríngeo.",
      plexus:
        "Plexo faríngeo (IX + X + simpático): motricidade pelo nervo vago (X), exceto estilofaríngeo (IX); sensibilidade da nasofaringe (V2), orofaringe (IX — arco aferente do reflexo do vômito) e laringofaringe (X)."
    }
  },

  "parotid-gland": {
    namePt: "Glândula Parótida",
    latinName: "Glandula parotidea",
    funcao:
      "Maior glândula salivar (predominantemente serosa); produz saliva rica em amilase salivar (ptialina) drenada pelo ducto parotídeo (de Stensen) no vestíbulo oral, oposto ao 2º molar superior.",
    vascularSegments: [
      {
        portion: "Parênquima parotídeo",
        vessels: "Artéria carótida externa (que atravessa a glândula) e seus ramos terminais — artéria temporal superficial e artéria auricular posterior, além da artéria transversa da face"
      }
    ],
    venousDrainage: "Veia retromandibular → veia jugular externa e veia jugular interna.",
    innervation: {
      parasympathetic:
        "Fibras secretomotoras pré-ganglionares do nervo glossofaríngeo (IX) → nervo petroso menor → gânglio ótico → fibras pós-ganglionares pelo nervo auriculotemporal (V3) (estimula secreção serosa abundante).",
      sympathetic:
        "Fibras pós-ganglionares do gânglio cervical superior via plexo da artéria carótida externa (vasoconstrição e saliva mais viscosa).",
      plexus:
        "O nervo facial (VII) atravessa a glândula formando o plexo intraparotídeo (motor facial), mas NÃO inerva a glândula parótida; cápsula/fáscia inervada pelo nervo auricular magno (C2–C3)."
    }
  },

  "submandibular-gland": {
    namePt: "Glândula Submandibular",
    latinName: "Glandula submandibularis",
    funcao:
      "Glândula salivar mista (predominantemente serosa) responsável por ~65–70% do volume salivar em repouso; drena pelo ducto submandibular (de Wharton) na carúncula sublingual.",
    vascularSegments: [
      {
        portion: "Parênquima e ducto",
        vessels: "Artéria facial (que sulca a face posterior da glândula) e artéria submentual (ramo da artéria facial), com contribuição da artéria lingual"
      }
    ],
    venousDrainage: "Veias submentual e facial → veia jugular interna.",
    innervation: {
      parasympathetic:
        "Fibras secretomotoras do nervo facial (VII) → corda do tímpano → nervo lingual (V3) → sinapse no gânglio submandibular (estimula secreção salivar).",
      sympathetic:
        "Fibras pós-ganglionares do gânglio cervical superior via plexo da artéria facial (reduz fluxo e aumenta viscosidade)."
    }
  },

  "sublingual-gland": {
    namePt: "Glândula Sublingual",
    latinName: "Glandula sublingualis",
    funcao:
      "Menor das três glândulas salivares maiores (predominantemente mucosa); situa-se no assoalho da boca e secreta saliva rica em mucina por múltiplos ductos sublinguais menores na prega sublingual.",
    vascularSegments: [
      {
        portion: "Parênquima sublingual",
        vessels: "Artéria sublingual (ramo da artéria lingual) e artéria submentual (ramo da artéria facial)"
      }
    ],
    venousDrainage: "Veias sublinguais e linguais → veia jugular interna.",
    innervation: {
      parasympathetic:
        "Fibras secretomotoras do nervo facial (VII) → corda do tímpano → nervo lingual (V3) → sinapse no gânglio submandibular → fibras pós-ganglionares para a glândula.",
      sympathetic:
        "Fibras vasomotoras do gânglio cervical superior via plexo periarterial da artéria facial/lingual."
    }
  },

  // ===========================================================================
  // SISTEMA DIGESTÓRIO — TRATO GASTROINTESTINAL E GLÂNDULAS ANEXAS
  // ===========================================================================
  oesophagus: {
    namePt: "Esôfago",
    latinName: "Oesophagus",
    funcao:
      "Tubo muscular (~25 cm) que conduz o bolo alimentar da faringe ao estômago por ondas peristálticas, com esfíncteres esofágicos superior e inferior que impedem aerofagia e refluxo gastroesofágico.",
    vascularSegments: [
      {
        portion: "Terço superior (porção cervical)",
        vessels: "Artérias tireóideas inferiores (ramos do tronco tireocervical da artéria subclávia)"
      },
      {
        portion: "Terço médio (porção torácica)",
        vessels: "Ramos esofágicos diretos da aorta torácica descendente e ramos das artérias brônquicas"
      },
      {
        portion: "Terço inferior (porção abdominal)",
        vessels: "Ramos esofágicos da artéria gástrica esquerda (tronco celíaco) e da artéria frênica inferior esquerda"
      }
    ],
    venousDrainage:
      "Terço superior: veias tireóideas inferiores (sistema cava); terço médio: sistema ázigo/hemiázigo (cava); terço inferior: veia gástrica esquerda (sistema porta) — importante anastomose portocava (varizes esofágicas).",
    innervation: {
      parasympathetic:
        "Nervos laríngeos recorrentes (terço superior, músculo estriado) e troncos vagais anterior e posterior / plexo esofágico (nervo vago – X, estimula peristalse e relaxamento do EEI).",
      sympathetic:
        "Segmentos T1–T6 (porção torácica) e nervos esplâncnicos maiores (T5–T9) via gânglio celíaco (porção abdominal): vasoconstrição, inibição da peristalse e aferência dolorosa.",
      plexus: "Plexo esofágico (vagal + simpático) e plexos intrínsecos mioentérico (Auerbach) e submucoso (Meissner)."
    }
  },

  stomach: {
    namePt: "Estômago",
    latinName: "Gaster",
    funcao:
      "Reservatório muscular distensível que mistura o bolo alimentar com suco gástrico (HCl, pepsinogênio, fator intrínseco e muco), inicia a digestão proteica e libera o quimo ao duodeno pelo piloro.",
    vascularSegments: [
      {
        portion: "Curvatura menor",
        vessels: "Artéria gástrica esquerda (tronco celíaco) anastomosada com a artéria gástrica direita (ramo da artéria hepática própria/comum)"
      },
      {
        portion: "Curvatura maior",
        vessels: "Artéria gastromental (gastroepiploica) esquerda (ramo da artéria esplênica) anastomosada com a artéria gastromental direita (ramo da artéria gastroduodenal)"
      },
      {
        portion: "Fundo gástrico e parte superior do corpo",
        vessels: "Artérias gástricas curtas e artéria gástrica posterior (ramos da artéria esplênica)"
      }
    ],
    venousDrainage:
      "Veias gástricas esquerda e direita → veia porta hepática; veia gastromental esquerda e gástricas curtas → veia esplênica; veia gastromental direita → veia mesentérica superior (todas drenam ao sistema porta).",
    innervation: {
      parasympathetic:
        "Troncos vagais anterior (principalmente nervo vago esquerdo) e posterior (principalmente nervo vago direito — nervo vago X): estimulam secreção de HCl/pepsina, peristalse e relaxamento pilórico.",
      sympathetic:
        "Segmentos T6–T9 via nervos esplâncnicos maiores → plexo/gânglio celíaco → plexos periarteriais: inibem motilidade/secreção, contraem o piloro e conduzem aferência dolorosa visceral.",
      plexus: "Plexo celíaco e sistema nervoso entérico (plexos mioentérico e submucoso)."
    }
  },

  duodenum: {
    namePt: "Duodeno",
    latinName: "Duodenum",
    funcao:
      "Primeira porção do intestino delgado (~25 cm, majoritariamente retroperitoneal); neutraliza o quimo ácido (glândulas de Brunner) e recebe bile e suco pancreático na papila maior do duodeno (2ª porção).",
    vascularSegments: [
      {
        portion: "Porção proximal (até a papila maior do duodeno — intestino anterior)",
        vessels: "Artéria pancreaticoduodenal superior (ramos anterior e posterior, oriundos da artéria gastroduodenal — tronco celíaco)"
      },
      {
        portion: "Porção distal (após a papila maior do duodeno — intestino médio)",
        vessels: "Artéria pancreaticoduodenal inferior (ramos anterior e posterior, oriundos da artéria mesentérica superior – AMS)"
      }
    ],
    venousDrainage:
      "Veias pancreaticoduodenais superiores → veia porta hepática; veias pancreaticoduodenais inferiores → veia mesentérica superior → veia porta.",
    innervation: {
      parasympathetic:
        "Nervos vagos (X) via plexos celíaco e mesentérico superior: estimulam motilidade e secreção das glândulas duodenais.",
      sympathetic:
        "Segmentos T6–T10 via nervos esplâncnicos maiores e menores → gânglios celíaco e mesentérico superior: inibem peristalse e promovem vasoconstrição.",
      plexus: "Transição embriológica entre plexo celíaco (proximal) e plexo mesentérico superior (distal) + plexo entérico."
    }
  },

  jejunum: {
    namePt: "Jejuno",
    latinName: "Jejunum",
    funcao:
      "2/5 proximais do intestino delgado pós-duodenal (quadrante superior esquerdo); possui parede mais espessa e pregas circulares altas — principal sítio de digestão enzimática final e absorção de nutrientes.",
    vascularSegments: [
      {
        portion: "Alças jejunais (2/5 proximais)",
        vessels: "Artérias jejunais (ramos esquerdos proximais da artéria mesentérica superior – AMS), formando poucas arcadas arteriais (1–2 fileiras) e vasa reta longos"
      }
    ],
    venousDrainage: "Veias jejunais → veia mesentérica superior → veia porta hepática.",
    innervation: {
      parasympathetic:
        "Tronco vagal posterior (nervo vago – X) via plexo mesentérico superior: estimula motilidade peristáltica e secreção entérica.",
      sympathetic:
        "Segmentos T9–T11 via nervos esplâncnicos maiores e menores → gânglio mesentérico superior: inibem motilidade/secreção e promovem vasoconstrição.",
      plexus: "Plexo mesentérico superior integrado aos plexos mioentérico (Auerbach) e submucoso (Meissner)."
    }
  },

  ileum: {
    namePt: "Íleo",
    latinName: "Ileum",
    funcao:
      "3/5 distais do intestino delgado (quadrante inferior direito); apresenta placas de Peyer (defesa imune da mucosa), absorve vitamina B12, sais biliares e água, terminando na junção ileocecal.",
    vascularSegments: [
      {
        portion: "Alças ileais principais",
        vessels: "Artérias ileais (ramos esquerdos distais da artéria mesentérica superior – AMS), com múltiplas arcadas anastomóticas (3–5 fileiras) e vasa reta curtos"
      },
      {
        portion: "Íleo terminal (porção justa-ileocecal)",
        vessels: "Ramo ileal da artéria ileocólica (ramo terminal da artéria mesentérica superior – AMS)"
      }
    ],
    venousDrainage:
      "Veias ileais e veia ileocólica → veia mesentérica superior → veia porta hepática.",
    innervation: {
      parasympathetic:
        "Tronco vagal posterior (nervo vago – X) via plexo mesentérico superior: estimula peristalse e relaxamento da válvula ileocecal.",
      sympathetic:
        "Segmentos T9–T11 via nervos esplâncnicos menores → gânglio mesentérico superior: inibem motilidade e contraem o esfíncter ileocecal.",
      plexus: "Plexo mesentérico superior e plexos entéricos mioentérico e submucoso."
    }
  },

  "vermiform-appendix": {
    namePt: "Apêndice Vermiforme",
    latinName: "Appendix vermiformis",
    funcao:
      "Divertículo intestinal rico em tecido linfoide (GALT) inserido na face posteromedial do ceco; participa da imunidade da mucosa intestinal e atua como reservatório de microbiota comensal.",
    vascularSegments: [
      {
        portion: "Apêndice e mesoapêndice",
        vessels: "Artéria apendicular (ramo terminal da artéria ileocólica, oriunda da artéria mesentérica superior – AMS; circulação terminal)"
      }
    ],
    venousDrainage: "Veia apendicular → veia ileocólica → veia mesentérica superior → veia porta.",
    innervation: {
      parasympathetic: "Nervo vago (X) via plexo mesentérico superior.",
      sympathetic:
        "Segmento T10 via nervos esplâncnicos menores → gânglio mesentérico superior (explica a dor visceral inicial periumbilical na apendicite aguda, dermátomo T10)."
    }
  },

  "ascending-colon": {
    namePt: "Cólon Ascendente (e Ceco)",
    latinName: "Colon ascendens",
    funcao:
      "Segmento inicial do intestino grosso (quadrante inferior direito até a flexura hepática); realiza absorção de água e eletrólitos e compactação inicial do conteúdo fecal.",
    vascularSegments: [
      {
        portion: "Ceco e porção inferior do cólon ascendente",
        vessels: "Artéria ileocólica (ramos cecais anterior/posterior e ramo cólico — artéria mesentérica superior – AMS)"
      },
      {
        portion: "Porção média e superior do cólon ascendente / flexura hepática",
        vessels: "Artéria cólica direita e ramo direito da artéria cólica média (artéria mesentérica superior – AMS), conectados pela artéria marginal (de Drummond)"
      }
    ],
    venousDrainage:
      "Veias ileocólica e cólica direita → veia mesentérica superior → veia porta hepática.",
    innervation: {
      parasympathetic: "Nervo vago (X) via plexo mesentérico superior (estimula peristalse e secreção mucosa).",
      sympathetic: "Segmentos T10–T12 via nervos esplâncnicos menores → plexo mesentérico superior (inibe motilidade)."
    }
  },

  "transverse-colon": {
    namePt: "Cólon Transverso",
    latinName: "Colon transversum",
    funcao:
      "Segmento intraperitoneal móvel entre as flexuras hepática e esplênica; prossegue a absorção de água/eletrólitos e marca a transição embriológica entre intestino médio e intestino posterior.",
    vascularSegments: [
      {
        portion: "2/3 proximais (intestino médio)",
        vessels: "Artéria cólica média (ramo da artéria mesentérica superior – AMS)"
      },
      {
        portion: "1/3 distal e flexura cólica esquerda (intestino posterior)",
        vessels: "Ramo ascendente da artéria cólica esquerda (ramo da artéria mesentérica inferior – AMI), anastomosado pela artéria marginal (ponto crítico de Griffith)"
      }
    ],
    venousDrainage:
      "2/3 proximais: veia cólica média → veia mesentérica superior; 1/3 distal: veia cólica esquerda → veia mesentérica inferior → veia esplênica → veia porta.",
    innervation: {
      parasympathetic:
        "2/3 proximais: nervo vago (X) via plexo mesentérico superior; 1/3 distal: nervos esplâncnicos pélvicos (S2–S4) via plexo hipogástrico inferior/mesentérico inferior.",
      sympathetic:
        "2/3 proximais: T10–T12 (plexo mesentérico superior); 1/3 distal: L1–L2 via nervos esplâncnicos lombares (plexo mesentérico inferior)."
    }
  },

  "descending-colon": {
    namePt: "Cólon Descendente",
    latinName: "Colon descendens",
    funcao:
      "Segmento retroperitoneal da flexura esplênica à fossa ilíaca esquerda; armazena e conduz o bolo fecal cada vez mais sólido em direção ao cólon sigmoide.",
    vascularSegments: [
      {
        portion: "Todo o cólon descendente",
        vessels: "Artéria cólica esquerda (ramos ascendente e descendente) e ramos superiores das artérias sigmóideas (artéria mesentérica inferior – AMI), via artéria marginal"
      }
    ],
    venousDrainage:
      "Veia cólica esquerda → veia mesentérica inferior → veia esplênica → veia porta hepática.",
    innervation: {
      parasympathetic:
        "Nervos esplâncnicos pélvicos (S2–S4) que ascendem pelo plexo hipogástrico inferior e plexo mesentérico inferior.",
      sympathetic:
        "Segmentos L1–L2 via nervos esplâncnicos lombares → gânglio e plexo mesentérico inferior."
    }
  },

  "sigmoid-colon": {
    namePt: "Cólon Sigmoide (e Reto)",
    latinName: "Colon sigmoideum",
    funcao:
      "Alça intraperitoneal em 'S' na pelve que atua como reservatório fecal e propulsiona as fezes ao reto durante a evacuação; a porção retal distal controla a continência e o reflexo da defecação.",
    vascularSegments: [
      {
        portion: "Cólon sigmoide",
        vessels: "Artérias sigmóideas (2–4 ramos da artéria mesentérica inferior – AMI), unidas pela artéria marginal (ponto crítico de Sudeck na transição retossigmoide)"
      },
      {
        portion: "Reto — terço superior",
        vessels: "Artéria retal superior (ramo terminal da artéria mesentérica inferior – AMI)"
      },
      {
        portion: "Reto — terço médio",
        vessels: "Artérias retais médias (ramos da artéria ilíaca interna)"
      },
      {
        portion: "Reto — terço inferior e canal anal",
        vessels: "Artérias retais inferiores (ramos da artéria pudenda interna)"
      }
    ],
    venousDrainage:
      "Veias sigmóideas e veia retal superior → veia mesentérica inferior (sistema porta); veias retais médias e inferiores → veia ilíaca interna/pudenda interna (sistema cava — importante anastomose portocava).",
    innervation: {
      parasympathetic:
        "Nervos esplâncnicos pélvicos (S2–S4) via plexo hipogástrico inferior (estimulam contração retossigmoide e relaxam o esfíncter anal interno).",
      sympathetic:
        "Segmentos L1–L2 via nervos esplâncnicos lombares → plexos mesentérico inferior e hipogástricos superior/inferior (inibem motilidade e mantêm o tônus do esfíncter anal interno)."
    }
  },

  peritoneum: {
    namePt: "Omentos e Mesos (Peritônio Visceral)",
    latinName: "Omentum et mesocolon",
    funcao:
      "Pregas peritoneais duplas que suspendem e conduzem vasos, nervos e linfáticos às vísceras abdominais; o omento maior atua como 'policial do abdome', migrando para isolar focos inflamatórios.",
    vascularSegments: [
      {
        portion: "Omento maior",
        vessels: "Ramos omentais (epiploicos) das artérias gastromentais direita (gastroduodenal) e esquerda (esplênica)"
      },
      {
        portion: "Omento menor (ligamentos hepatogástrico e hepatoduodenal)",
        vessels: "Ramos das artérias gástricas esquerda e direita; aloja a tríade portal (artéria hepática própria, veia porta e ducto colédoco)"
      },
      {
        portion: "Mesocólon",
        vessels: "Arcadas das artérias cólica média (AMS) e cólica esquerda/sigmóideas (AMI)"
      }
    ],
    venousDrainage: "Veias tributárias do sistema porta hepático (gastromentais, gástricas e cólicas).",
    innervation: {
      parasympathetic: "Fibras aferentes/eferentes viscerais vagais (X) e esplâncnicas pélvicas (conforme o órgão adjacente).",
      sympathetic: "Fibras vasomotoras e aferentes viscerais (dor difusa por estiramento) via plexos celíaco e mesentéricos."
    }
  },

  liver: {
    namePt: "Fígado",
    latinName: "Hepar",
    funcao:
      "Maior glândula do corpo (~1,5 kg): metabolismo de carboidratos, lipídios e proteínas; síntese de albumina e fatores de coagulação; detoxificação de fármacos/amônia; produção de bile e armazenamento de glicogênio e vitaminas.",
    vascularSegments: [
      {
        portion: "Circulação funcional (~75–80% do fluxo)",
        vessels: "Veia porta hepática (formada pela união da veia mesentérica superior e veia esplênica): conduz sangue venoso rico em nutrientes absorvidos no trato gastrointestinal"
      },
      {
        portion: "Circulação nutridora (~20–25% do fluxo)",
        vessels: "Artéria hepática própria (ramo da artéria hepática comum, do tronco celíaco), dividindo-se em ramos direito e esquerdo para os 8 segmentos de Couinaud"
      }
    ],
    venousDrainage:
      "Sinusoides hepáticos → veias centrolobulares → veias hepáticas direita, média e esquerda → veia cava inferior (imediatamente abaixo do diafragma).",
    innervation: {
      parasympathetic:
        "Tronco vagal anterior (ramo hepático do nervo vago – X) via plexo hepático.",
      sympathetic:
        "Segmentos T7–T10 via nervos esplâncnicos maiores → plexo celíaco → plexo hepático (vasoconstrição e glicogenólise).",
      plexus:
        "Plexo hepático (ao longo da artéria hepática e veia porta). A cápsula fibrosa (de Glisson) e o peritônio diafragmático têm sensibilidade somática via nervo frênico direito (C3–C5 — dor referida no ombro direito)."
    }
  },

  gallbladder: {
    namePt: "Vesícula Biliar e Vias Biliares",
    latinName: "Vesica biliaris et ductus choledochus",
    funcao:
      "Armazena, concentra (~5–10x) e libera bile sob estímulo da colecistocinina (CCK) através dos ductos cístico e colédoco até a papila maior do duodeno para emulsificação de gorduras.",
    vascularSegments: [
      {
        portion: "Vesícula biliar e ducto cístico",
        vessels: "Artéria cística (habitualmente ramo da artéria hepática direita, no trígono hepatocístico de Calot)"
      },
      {
        portion: "Ducto colédoco (porção proximal vs. distal)",
        vessels: "Porção proximal/supraduodenal: artéria cística e artéria hepática direita; porção distal/retroduodenal e intrapancreática: artéria pancreaticoduodenal superior posterior e artéria gastroduodenal"
      }
    ],
    venousDrainage:
      "Veias císticas → drenam diretamente nos sinusoides hepáticos ou no ramo direito da veia porta hepática.",
    innervation: {
      parasympathetic:
        "Nervo vago (X) via plexo celíaco e plexo hepático (estimula contração da vesícula e relaxamento do esfíncter de Oddi).",
      sympathetic:
        "Segmentos T7–T9 via nervos esplâncnicos maiores → plexo celíaco (inibe contração e conduz aferência dolorosa — cólica biliar em hipocôndrio direito).",
      plexus:
        "A irritação do peritônio subdiafragmático adjacente estimula o nervo frênico direito (dor referida na escápula/ombro direito)."
    }
  },

  pancreas: {
    namePt: "Pâncreas",
    latinName: "Pancreas",
    funcao:
      "Glândula mista retroperitoneal: função exócrina (ácinos secretam enzimas digestivas e bicarbonato pelos ductos pancreáticos principal e acessório) e função endócrina (ilhotas de Langerhans secretam insulina, glucagon e somatostatina).",
    vascularSegments: [
      {
        portion: "Cabeça do pâncreas e processo uncinado",
        vessels: "Arcadas das artérias pancreaticoduodenais superiores (da artéria gastroduodenal — tronco celíaco) e inferiores (da artéria mesentérica superior – AMS)"
      },
      {
        portion: "Colo, corpo e cauda do pâncreas",
        vessels: "Ramos pancreáticos da artéria esplênica (artéria pancreática dorsal, artéria pancreática inferior, artéria pancreática magna e artéria da cauda do pâncreas)"
      }
    ],
    venousDrainage:
      "Veias pancreáticas → veia esplênica; veias pancreaticoduodenais → veia mesentérica superior e veia porta hepática.",
    innervation: {
      parasympathetic:
        "Nervos vagos (X) via plexos celíaco e mesentérico superior (estimulam secreção exócrina e liberação de insulina).",
      sympathetic:
        "Segmentos T6–T11 via nervos esplâncnicos maiores e menores → gânglios celíaco e mesentérico superior (vasoconstrição, inibição secretora e aferência dolorosa irradiada para o dorso)."
    }
  },

  // ===========================================================================
  // SISTEMA RESPIRATÓRIO
  // ===========================================================================
  "nasal-cavity": {
    namePt: "Mucosa da Cavidade Nasal",
    latinName: "Tunica mucosa cavitatis nasi",
    funcao:
      "Filtra, aquece e umidifica o ar inspirado (mucosa respiratória) e abriga o epitélio olfatório no teto nasal para percepção de odores.",
    vascularSegments: [
      {
        portion: "Porção posterossuperior e septo posterior",
        vessels: "Artéria esfenopalatina (ramo terminal da artéria maxilar) e artérias etmoidais anterior e posterior (ramos da artéria oftálmica)"
      },
      {
        portion: "Porção anteroinferior (plexo de Kiesselbach)",
        vessels: "Anastomose entre artéria esfenopalatina, artéria etmoidal anterior, artéria palatina maior e ramo septal da artéria labial superior (artéria facial)"
      }
    ],
    venousDrainage:
      "Plexo venoso submucoso → veia esfenopalatina (plexo pterigóideo), veia facial e veias etmoidais (veia oftálmica superior → seio cavernoso).",
    innervation: {
      parasympathetic:
        "Nervo facial (VII) → nervo petroso maior → gânglio pterigopalatino → ramos nasais (estimula secreção mucosa e vasodilatação).",
      sympathetic:
        "Gânglio cervical superior → nervo petroso profundo → gânglio pterigopalatino (vasoconstrição e descongestão nasal).",
      plexus:
        "Olfação: nervo olfatório (I). Sensibilidade geral: nervo etmoidal anterior (V1) anteriormente e ramos nasais/nasopalatino do nervo maxilar (V2) posteriormente."
    }
  },

  larynx: {
    namePt: "Laringe (e Epiglote)",
    latinName: "Larynx (Epiglottis)",
    funcao:
      "Esfíncter protetor das vias aéreas inferiores (a epiglote fecha o ádito laríngeo na deglutição) e órgão da fonação por vibração das pregas vocais.",
    vascularSegments: [
      {
        portion: "Acima das pregas vocais (supraglote e epiglote)",
        vessels: "Artéria laríngea superior (ramo da artéria tireóidea superior, oriunda da artéria carótida externa)"
      },
      {
        portion: "Abaixo das pregas vocais (infraglote)",
        vessels: "Artéria laríngea inferior (ramo da artéria tireóidea inferior, oriunda do tronco tireocervical da artéria subclávia)"
      }
    ],
    venousDrainage:
      "Veia laríngea superior → veia tireóidea superior → veia jugular interna; veia laríngea inferior → veia tireóidea inferior → veia braquiocefálica esquerda.",
    innervation: {
      parasympathetic:
        "Nervo vago (X): ramo interno do nervo laríngeo superior (sensibilidade e glândulas acima das pregas vocais) e nervo laríngeo recorrente (sensibilidade e glândulas abaixo das pregas vocais + motricidade de todos os músculos intrínsecos, exceto cricotireóideo — inervado pelo ramo externo do laríngeo superior).",
      sympathetic:
        "Gânglios cervicais superior e médio via plexos periarteriais das artérias tireóideas (vasoconstrição)."
    }
  },

  trachea: {
    namePt: "Traqueia",
    latinName: "Trachea",
    funcao:
      "Conduto fibrocartilagíneo (16–20 anéis incompletos em C) da laringe (C6) até a carina (T4–T5); mantém a via aérea pérvia e promove depuração mucociliar.",
    vascularSegments: [
      {
        portion: "Porção cervical (superior)",
        vessels: "Ramos traqueais da artéria tireóidea inferior (tronco tireocervical)"
      },
      {
        portion: "Porção torácica (inferior e carina)",
        vessels: "Artérias brônquicas (da aorta torácica) e ramos da artéria torácica interna"
      }
    ],
    venousDrainage:
      "Veias traqueais → veias tireóideas inferiores → veias braquiocefálicas e sistema ázigo.",
    innervation: {
      parasympathetic:
        "Nervos laríngeos recorrentes e plexo pulmonar (nervo vago – X): broncoconstrição, secreção mucosa e reflexo da tosse.",
      sympathetic:
        "Segmentos T1–T5 via tronco simpático e plexo pulmonar: relaxamento do músculo traqueal e vasoconstrição."
    }
  },

  bronchi: {
    namePt: "Árvore Brônquica (Brônquios Principais, Lobares e Segmentares)",
    latinName: "Bronchi",
    funcao:
      "Condutos aéreos que se ramificam a partir da carina (T4–T5) em brônquios principais, lobares e segmentares (unidades broncopulmonares), distribuindo o ar inspirado aos alvéolos.",
    vascularSegments: [
      {
        portion: "Irrigação nutridora da parede brônquica",
        vessels: "Artérias brônquicas (habitualmente 2 esquerdas da aorta torácica descendente e 1 direita da 3ª artéria intercostal posterior ou brônquica superior esquerda)"
      }
    ],
    venousDrainage:
      "Veias brônquicas (porção proximal → veia ázigo à direita e hemiázigo acessória à esquerda; porção distal → veias pulmonares).",
    innervation: {
      parasympathetic:
        "Nervo vago (X) via plexo pulmonar: broncoconstrição, vasodilatação brônquica e secreção de muco.",
      sympathetic:
        "Segmentos T2–T5 via tronco simpático e plexo pulmonar: broncodilatação e vasoconstrição."
    }
  },

  lung: {
    namePt: "Pulmão",
    latinName: "Pulmo",
    funcao:
      "Órgão principal da respiração externa (hematose): oxigena o sangue venoso e elimina CO₂ através da membrana alveolocapilar nos lobos e segmentos broncopulmonares.",
    vascularSegments: [
      {
        portion: "Circulação funcional (hematose)",
        vessels: "Artérias pulmonares direita e esquerda (ramos do tronco pulmonar): conduzem sangue venoso do ventrículo direito aos capilares alveolares"
      },
      {
        portion: "Circulação nutridora (árvore brônquica e pleura visceral)",
        vessels: "Artérias brônquicas (oriundas da aorta torácica descendente / 3ª intercostal posterior direita): conduzem sangue arterial oxigenado ao tecido pulmonar e brônquios"
      }
    ],
    venousDrainage:
      "Veias pulmonares superiores e inferiores (4 veias → átrio esquerdo, sangue oxigenado); veias brônquicas proximais → veias ázigo e hemiázigo acessória.",
    innervation: {
      parasympathetic:
        "Nervo vago (X) via plexo pulmonar: broncoconstrição, aumento da secreção das glândulas brônquicas e aferência dos reflexos de estiramento (Hering-Breuer) e tosse.",
      sympathetic:
        "Segmentos T2–T5 via gânglios simpáticos torácicos superiores e plexo pulmonar: broncodilatação e vasoconstrição pulmonar.",
      plexus: "Plexo pulmonar anterior e posterior (no hilo pulmonar)."
    }
  },

  pleura: {
    namePt: "Pleura (Visceral e Parietal)",
    latinName: "Pleura",
    funcao:
      "Membrana serosa dupla que reveste os pulmões e a cavidade torácica; o filme de líquido pleural mantém a tensão superficial que acopla a expansão pulmonar à caixa torácica e reduz atrito.",
    vascularSegments: [
      {
        portion: "Pleura visceral",
        vessels: "Artérias brônquicas (circulação sistêmica nutridora pulmonar)"
      },
      {
        portion: "Pleura parietal (costal, diafragmática e mediastinal)",
        vessels: "Artérias intercostais posteriores, artéria torácica interna (ramos intercostais anteriores), artéria musculofrênica e artérias pericardicofrênicas"
      }
    ],
    venousDrainage:
      "Pleura visceral → veias pulmonares/brônquicas; pleura parietal → veias intercostais, torácicas internas e sistema ázigo.",
    innervation: {
      parasympathetic:
        "Pleura visceral: apenas fibras autonômicas do plexo pulmonar (insensível à dor somática).",
      sympathetic:
        "Pleura visceral: fibras vasomotoras do plexo pulmonar (T2–T5).",
      plexus:
        "Pleura parietal (altamente sensível à dor pleurítica): pleura costal e diafragmática periférica pelos nervos intercostais (T1–T11); pleura mediastinal e diafragmática central pelo nervo frênico (C3–C5)."
    }
  },

  // ===========================================================================
  // CORAÇÃO (CÂMARAS, MÚSCULOS PAPILARES E VALVAS)
  // ===========================================================================
  heart: {
    namePt: "Coração",
    latinName: "Cor",
    funcao:
      "Bomba muscular tetracavitária que impulsiona sangue venoso à circulação pulmonar (coração direito) e sangue arterial à circulação sistêmica (coração esquerdo), coordenada pelo sistema elétrico de condução (nós SA/AV e feixe de His-Purkinje).",
    vascularSegments: [
      {
        portion: "Artéria coronária direita (ACD)",
        vessels: "Irriga átrio direito, maior parte do ventrículo direito, parede inferior (diafragmática) do ventrículo esquerdo, 1/3 posterior do septo interventricular e os nós sinoatrial (~60%) e atrioventricular (~80%)"
      },
      {
        portion: "Artéria coronária esquerda — ramo interventricular anterior (IVA / DA)",
        vessels: "Irriga parede anterior do ventrículo esquerdo, 2/3 anteriores do septo interventricular, ápice cardíaco e porção anterior do ventrículo direito"
      },
      {
        portion: "Artéria coronária esquerda — ramo circunflexo (ACx)",
        vessels: "Irriga átrio esquerdo e paredes lateral e posterior do ventrículo esquerdo (e nó SA em ~40%)"
      }
    ],
    venousDrainage:
      "Veias cardíacas magna, média e parva → seio coronário → átrio direito; veias cardíacas anteriores e mínimas (de Tebésio) drenam diretamente nas câmaras.",
    innervation: {
      parasympathetic:
        "Nervo vago (X) via plexo cardíaco (ramos cardíacos cervicais e torácicos): reduz frequência cardíaca (cronotropismo negativo) e condução AV (dromotropismo negativo).",
      sympathetic:
        "Segmentos T1–T5 via gânglios cervicais e torácicos superiores → plexo cardíaco: aumenta frequência, força de contração (inotropismo positivo) e velocidade de condução; conduz aferência da dor isquêmica (angina).",
      plexus: "Plexo cardíaco superficial e profundo (na base do coração, ao redor do arco aórtico e bifurcação traqueal)."
    }
  },

  // ===========================================================================
  // SISTEMA URINÁRIO
  // ===========================================================================
  kidney: {
    namePt: "Rim (e Pelve Renal)",
    latinName: "Ren (Pelvis renalis)",
    funcao:
      "Órgão retroperitoneal par responsável pela filtração glomerular, regulação do balanço hidroeletrolítico e ácido-base, excreção de escórias nitrogenadas e função endócrina (renina, eritropoietina e ativação da vitamina D).",
    vascularSegments: [
      {
        portion: "Irrigação arterial segmentar (circulação terminal)",
        vessels: "Artéria renal (ramo direto da aorta abdominal em L1–L2) → divisões anterior e posterior → 5 artérias segmentares (apical, anterossuperior, anteroinferior, inferior e posterior) sem anastomoses entre segmentos"
      }
    ],
    venousDrainage:
      "Veias retais/interlobares → veia renal direita (curta) e veia renal esquerda (mais longa, cruza anteriormente a aorta sob a AMS e recebe as veias gonadal e suprarrenal esquerdas) → veia cava inferior.",
    innervation: {
      parasympathetic: "Nervo vago (X) via plexo renal (papel modulador discreto).",
      sympathetic:
        "Segmentos T10–L1 via nervos esplâncnicos menor e imo → plexo renal (vasoconstrição arteriolar, liberação de renina pelas células justaglomerulares e aferência dolorosa).",
      plexus: "Plexo renal (ao longo da artéria renal)."
    }
  },

  ureter: {
    namePt: "Ureter",
    latinName: "Ureter",
    funcao:
      "Conduto fibromuscular retroperitoneal (~25–30 cm) que transporta a urina da pelve renal à bexiga por ondas peristálticas; possui 3 estreitamentos fisiológicos (junção ureteropélvica, cruzamento dos vasos ilíacos e entrada vesical).",
    vascularSegments: [
      {
        portion: "Terço superior (abdominal proximal)",
        vessels: "Ramos ureterais da artéria renal (e eventualmente da artéria gonadal)"
      },
      {
        portion: "Terço médio (abdominal distal / ilíaco)",
        vessels: "Ramos diretos da aorta abdominal, artéria gonadal (testicular/ovárica) e artéria ilíaca comum"
      },
      {
        portion: "Terço inferior (pélvico)",
        vessels: "Ramos da artéria ilíaca interna, artérias vesicais superior/inferior e artéria uterina (mulher) ou artéria do ducto deferente (homem)"
      }
    ],
    venousDrainage:
      "Veias ureterais satélites → drenam para as veias renal, gonadal e plexos venosos ilíaco interno/vesical.",
    innervation: {
      parasympathetic:
        "Nervo vago (X) no segmento proximal e nervos esplâncnicos pélvicos (S2–S4) no segmento distal (modulação peristáltica).",
      sympathetic:
        "Segmentos T11–L2 via plexos renal, aórtico e hipogástrico superior (conduzem a dor intensa da cólica nefrética irradiada do flanco à virilha/genitália — dermátomos T11–L2)."
    }
  },

  "urinary-bladder": {
    namePt: "Bexiga Urinária",
    latinName: "Vesica urinaria",
    funcao:
      "Reservatório muscular distensível (músculo detrusor) na pelve menor que armazena urina em baixa pressão e promove o esvaziamento coordenado durante a micção.",
    vascularSegments: [
      {
        portion: "Porções anterossuperiores (ápice e corpo)",
        vessels: "Artérias vesicais superiores (ramos da porção patente da artéria umbilical, oriunda da artéria ilíaca interna)"
      },
      {
        portion: "Fundo e colo da bexiga",
        vessels: "No homem: artérias vesicais inferiores (artéria ilíaca interna); na mulher: artérias vaginais (artéria ilíaca interna), com contribuição das artérias obturatória e glútea inferior"
      }
    ],
    venousDrainage:
      "Plexo venoso vesical (associado ao plexo prostático no homem e uterovaginal na mulher) → veias ilíacas internas.",
    innervation: {
      parasympathetic:
        "Nervos esplâncnicos pélvicos (S2–S4) via plexo hipogástrico inferior e plexo vesical: contraem o músculo detrusor e relaxam o esfíncter interno (promovem a micção).",
      sympathetic:
        "Segmentos T11–L2 via plexos hipogástricos superior e inferior: relaxam o detrusor e contraem o colo vesical/esfíncter interno no homem (fase de enchimento e prevenção de ejaculação retrógrada).",
      plexus:
        "Plexo vesical (autonômico). O esfíncter externo da uretra tem controle somático voluntário pelo nervo pudendo (S2–S4)."
    }
  },

  urethra: {
    namePt: "Uretra",
    latinName: "Urethra",
    funcao:
      "Conduto que transporta a urina da bexiga ao exterior; na mulher (~4 cm) é exclusivamente urinária e anterior à vagina; no homem (~18–20 cm, porções prostática, membranácea e esponjosa) é via urinária e genital.",
    vascularSegments: [
      {
        portion: "Uretra feminina (proximal vs. distal)",
        vessels: "Porção proximal: artérias vesical inferior/vaginal; porção distal: artéria pudenda interna"
      },
      {
        portion: "Uretra masculina (porções proximal vs. distal)",
        vessels: "Porções prostática e membranácea: ramos prostáticos das artérias vesical inferior e retal média; porção esponjosa: ramos da artéria pudenda interna (artéria do bulbo e uretral)"
      }
    ],
    venousDrainage:
      "Plexo venoso vesical/prostático (proximal) e veia pudenda interna (distal) → veia ilíaca interna.",
    innervation: {
      parasympathetic: "Nervos esplâncnicos pélvicos (S2–S4) via plexo hipogástrico inferior/vesical.",
      sympathetic: "Segmentos T11–L2 via plexo hipogástrico inferior (tônus do esfíncter interno).",
      plexus: "Controle voluntário do esfíncter externo e sensibilidade da uretra distal pelo nervo pudendo (S2–S4)."
    }
  },

  // ===========================================================================
  // SISTEMA ENDÓCRINO
  // ===========================================================================
  "thyroid-gland": {
    namePt: "Glândula Tireoide",
    latinName: "Glandula thyroidea",
    funcao:
      "Glândula endócrina bilobada anterior à traqueia; sintetiza e secreta os hormônios tireoidianos T3 e T4 (regulam o metabolismo basal e o desenvolvimento) e calcitonina (reduz calcemia).",
    vascularSegments: [
      {
        portion: "Polos superiores e face anterior",
        vessels: "Artérias tireóideas superiores (primeiros ramos da artéria carótida externa)"
      },
      {
        portion: "Polos inferiores e face posterior",
        vessels: "Artérias tireóideas inferiores (ramos do tronco tireocervical da artéria subclávia; cruzam próximo ao nervo laríngeo recorrente)"
      },
      {
        portion: "Variação anatômica (~10% dos indivíduos)",
        vessels: "Artéria tireóidea ima (ramo do tronco braquiocefálico ou arco aórtico) irrigando o istmo"
      }
    ],
    venousDrainage:
      "Veias tireóideas superiores e médias → veia jugular interna; veias tireóideas inferiores → veias braquiocefálicas (principalmente esquerda).",
    innervation: {
      parasympathetic: "Fibras vagais discretas (a regulação secretora é predominantemente hormonal pelo TSH hipofisário).",
      sympathetic:
        "Gânglios cervicais superior, médio e inferior via plexos periarteriais das artérias tireóideas (ação vasomotora)."
    }
  },

  "parathyroid-gland": {
    namePt: "Glândula Paratireoide",
    latinName: "Glandula parathyroidea",
    funcao:
      "Pequenas glândulas endócrinas (habitualmente 4: 2 superiores e 2 inferiores) na face posterior da tireoide; secretam paratormônio (PTH), principal regulador da homeostase do cálcio e fosfato.",
    vascularSegments: [
      {
        portion: "Paratireoides inferiores e maioria das superiores",
        vessels: "Ramos da artéria tireóidea inferior (tronco tireocervical)"
      },
      {
        portion: "Contribuição anastomótica superior",
        vessels: "Ramos posteriores da artéria tireóidea superior (artéria carótida externa)"
      }
    ],
    venousDrainage: "Plexo venoso tireóideo → veias tireóideas → veia jugular interna e braquiocefálicas.",
    innervation: {
      parasympathetic: "Mínima (regulação fisiológica controlada diretamente pela concentração sérica de cálcio ionizado).",
      sympathetic: "Fibras vasomotoras dos gânglios cervicais superior e médio via plexo da artéria tireóidea inferior."
    }
  },

  "suprarenal-gland": {
    namePt: "Glândula Suprarrenal (Adrenal)",
    latinName: "Glandula suprarenalis",
    funcao:
      "Glândula endócrina retroperitoneal superomedial aos rins: o córtex secreta mineralocorticoides (aldosterona), glicocorticoides (cortisol) e andrógenos; a medula secreta catecolaminas (adrenalina e noradrenalina).",
    vascularSegments: [
      {
        portion: "Porção superior",
        vessels: "Artérias suprarrenais superiores (múltiplos ramos das artérias frênicas inferiores)"
      },
      {
        portion: "Porção média",
        vessels: "Artéria suprarrenal média (ramo direto da aorta abdominal)"
      },
      {
        portion: "Porção inferior",
        vessels: "Artéria suprarrenal inferior (ramo da artéria renal)"
      }
    ],
    venousDrainage:
      "Veia suprarrenal única de cada lado: direita (curta) → diretamente na veia cava inferior; esquerda (mais longa) → veia renal esquerda.",
    innervation: {
      parasympathetic: "Inexpressiva.",
      sympathetic:
        "Fibras simpáticas PRÉ-ganglionares mielinizadas de T8–L1 (principalmente T10–L1) via nervos esplâncnicos maiores e menores → atravessam o plexo celíaco sem fazer sinapse e terminam diretamente nas células cromafins da medula adrenal (equivalentes a neurônios pós-ganglionares), estimulando liberação imediata de adrenalina/noradrenalina.",
      plexus: "Plexo celíaco e plexo suprarrenal."
    }
  },

  pituitary: {
    namePt: "Hipófise (Adeno-hipófise e Neuro-hipófise)",
    latinName: "Hypophysis (Glandula pituitaria)",
    funcao:
      "Glândula endócrina mestra alojada na sela turca: a adeno-hipófise secreta GH, ACTH, TSH, FSH, LH e prolactina; a neuro-hipófise armazena e libera ADH (vasopressina) e ocitocina produzidos no hipotálamo.",
    vascularSegments: [
      {
        portion: "Adeno-hipófise e eminência mediana (sistema porta hipofisário)",
        vessels: "Artérias hipofisárias superiores (ramos da artéria carótida interna) → plexo capilar primário → veias portais hipofisárias → plexo capilar secundário na adeno-hipófise"
      },
      {
        portion: "Neuro-hipófise (lobo posterior)",
        vessels: "Artérias hipofisárias inferiores (ramos da parte cavernosa da artéria carótida interna)"
      }
    ],
    venousDrainage: "Veias hipofisárias → seios cavernosos e seios intercavernosos → seios petrosos → veia jugular interna.",
    innervation: {
      parasympathetic: "Não há inervação parassimpática direta relevante (controle neuroendócrino hipotalâmico).",
      sympathetic: "Fibras vasomotoras do gânglio cervical superior via plexo carotídeo interno.",
      plexus:
        "Trato hipotálamo-hipofisário (axônios dos núcleos supraóptico e paraventricular do hipotálamo para a neuro-hipófise)."
    }
  },

  "pineal-gland": {
    namePt: "Glândula Pineal",
    latinName: "Glandula pinealis",
    funcao:
      "Glândula neuroendócrina do epitálamo que secreta melatonina em resposta à escuridão, regulando o ciclo circadiano sono-vigília.",
    vascularSegments: [
      {
        portion: "Parênquima pineal",
        vessels: "Ramos das artérias corióideas posteriores mediais (oriundas da artéria cerebral posterior)"
      }
    ],
    venousDrainage: "Veias cerebrais internas → veia cerebral magna (de Galeno) → seio reto.",
    innervation: {
      parasympathetic: "Discreta (fibras do gânglio pterigopalatino/ótico).",
      sympathetic:
        "Via retino-hipotálamo-espinal → núcleo supraquiasmático → coluna intermediolateral (T1–T2) → gânglio cervical superior → nervos conários (estimulam síntese de melatonina na ausência de luz)."
    }
  },

  // ===========================================================================
  // ÓRGÃOS LINFOIDES
  // ===========================================================================
  spleen: {
    namePt: "Baço",
    latinName: "Splen (Lien)",
    funcao:
      "Maior órgão linfoide secundário (hipocôndrio esquerdo, 9ª–11ª costelas): filtração sanguínea e remoção de hemácias senescentes (polpa vermelha), resposta imune a antígenos sanguíneos (polpa branca) e reserva de plaquetas.",
    vascularSegments: [
      {
        portion: "Parênquima esplênico (circulação segmentar)",
        vessels: "Artéria esplênica (maior ramo do tronco celíaco, trajeto tortuoso na borda superior do pâncreas) → divide-se em 5 ou mais ramos hilares sem anastomoses entre segmentos"
      }
    ],
    venousDrainage:
      "Veia esplênica (recebe a veia mesentérica inferior) → une-se à veia mesentérica superior atrás do colo do pâncreas formando a veia porta hepática.",
    innervation: {
      parasympathetic: "Ramos vagais (X) mínimos via plexo celíaco.",
      sympathetic:
        "Segmentos T6–T9 via nervos esplâncnicos maiores → gânglio celíaco → plexo esplênico (predominantemente vasomotor, ao longo da artéria esplênica)."
    }
  },

  thymus: {
    namePt: "Timo",
    latinName: "Thymus",
    funcao:
      "Órgão linfoide primário bilobado no mediastino anterior/superior; sítio de maturação, seleção positiva/negativa e diferenciação dos linfócitos T (involui gradualmente após a puberdade).",
    vascularSegments: [
      {
        portion: "Lobos direito e esquerdo",
        vessels: "Ramos tímicos da artéria torácica interna e ramos mediastinais/intercostais anteriores (com contribuição ocasional da artéria tireóidea inferior no polo superior)"
      }
    ],
    venousDrainage:
      "Veias tímicas → veia braquiocefálica esquerda (principal), veias torácicas internas e veia tireóidea inferior.",
    innervation: {
      parasympathetic: "Ramos finos do nervo vago (X) (papel imunomodulador discreto).",
      sympathetic: "Gânglios cervicais inferiores e torácicos superiores (T1–T4) via plexos periarteriais (vasomotor)."
    }
  },

  "palatine-tonsil": {
    namePt: "Tonsila Palatina",
    latinName: "Tonsilla palatina",
    funcao:
      "Massa de tecido linfoide (anel linfático de Waldeyer) localizada na fossa tonsilar entre os arcos palatoglosso e palatofaríngeo; atua na defesa imune inicial das vias aerodigestivas superiores.",
    vascularSegments: [
      {
        portion: "Irrigação principal (polo inferior)",
        vessels: "Ramo tonsilar da artéria facial (principal fonte de sangramento pós-tonsilectomia)"
      },
      {
        portion: "Irrigação acessória",
        vessels: "Artéria palatina ascendente (facial), artéria faríngea ascendente, artéria palatina descendente (maxilar) e artérias dorsais da língua (lingual)"
      }
    ],
    venousDrainage:
      "Veia palatina externa (paratonsilar) → plexo venoso faríngeo e veia facial → veia jugular interna.",
    innervation: {
      parasympathetic: "Fibras secretomotoras adjacentes via nervo facial (VII) e nervo glossofaríngeo (IX).",
      sympathetic: "Gânglio cervical superior via plexo faríngeo.",
      plexus: "Sensibilidade pelo plexo tonsilar (nervo glossofaríngeo – IX e ramos palatinos menores de V2; explica otalgia reflexa via nervo timpânico de IX)."
    }
  },

  // ===========================================================================
  // SISTEMA REPRODUTOR MASCULINO
  // ===========================================================================
  testis: {
    namePt: "Testículo e Epidídimo",
    latinName: "Testis et epididymis",
    funcao:
      "Gônada masculina (túbulos seminíferos produzem espermatozoides; células de Leydig produzem testosterona); o epidídimo promove maturação, motilidade e armazenamento dos espermatozoides.",
    vascularSegments: [
      {
        portion: "Testículo e epidídimo (irrigação principal)",
        vessels: "Artéria testicular (ramo direto da aorta abdominal abaixo das artérias renais, desce pelo funículo espermático)"
      },
      {
        portion: "Anastomoses colaterais (cauda do epidídimo e túnicas)",
        vessels: "Artéria do ducto deferente (artéria vesical inferior/ilíaca interna) e artéria cremastérica (artéria epigástrica inferior)"
      }
    ],
    venousDrainage:
      "Plexo venoso pampiniforme (trocador de calor contracorrente) → veia testicular direita (veia cava inferior) e veia testicular esquerda (veia renal esquerda em ângulo reto — explica maior frequência de varicocele à esquerda).",
    innervation: {
      parasympathetic: "Contribuição vagal discreta via plexo testicular.",
      sympathetic:
        "Segmentos T10–T11 via nervos esplâncnicos menores → plexos aórtico/renal → plexo testicular (acompanha a artéria testicular; explica a dor visceral testicular referida em região umbilical/flanco T10–T11)."
    }
  },

  "ductus-deferens": {
    namePt: "Ducto Deferente e Ducto Ejaculatório",
    latinName: "Ductus deferens et ductus ejaculatorius",
    funcao:
      "Tubo muscular espesso que conduz os espermatozoides da cauda do epidídimo pelo canal inguinal até a ampola deferencial, onde se une ao ducto da glândula seminal formando o ducto ejaculatório (que desemboca na uretra prostática).",
    vascularSegments: [
      {
        portion: "Ducto deferente e ducto ejaculatório",
        vessels: "Artéria do ducto deferente (ramo da artéria vesical superior ou inferior, oriunda da artéria ilíaca interna), com anastomoses terminais com a artéria testicular"
      }
    ],
    venousDrainage:
      "Plexo venoso pampiniforme (porção proximal) e plexo venoso vesical/prostático (porção pélvica) → veia ilíaca interna.",
    innervation: {
      parasympathetic: "Nervos esplâncnicos pélvicos (S2–S4) via plexo hipogástrico inferior (papel modulador).",
      sympathetic:
        "Segmentos T11–L2 via plexo hipogástrico inferior: contração peristáltica vigorosa da musculatura lisa durante a emissão seminal."
    }
  },

  "seminal-gland": {
    namePt: "Glândula Seminal (Vesícula Seminal)",
    latinName: "Glandula vesiculosa",
    funcao:
      "Glândula acessória par posterior à bexiga que secreta ~60–70% do volume do sêmen (líquido alcalino rico em frutose para nutrição dos espermatozoides e prostaglandinas).",
    vascularSegments: [
      {
        portion: "Glândula seminal",
        vessels: "Artéria vesical inferior e artéria retal média (ramos da artéria ilíaca interna)"
      }
    ],
    venousDrainage: "Plexo venoso vesical e prostático → veias ilíacas internas.",
    innervation: {
      parasympathetic: "Nervos esplâncnicos pélvicos (S2–S4) via plexo hipogástrico inferior (secreção glandular).",
      sympathetic:
        "Segmentos T12–L2 via plexo hipogástrico inferior: contração muscular para expulsão da secreção seminal na emissão."
    }
  },

  prostate: {
    namePt: "Próstata",
    latinName: "Prostata",
    funcao:
      "Glândula acessória fibromuscular que envolve a uretra prostática abaixo do colo vesical; produz ~20–30% do líquido seminal (rico em citrato, fosfatase ácida e PSA para liquefação do sêmen).",
    vascularSegments: [
      {
        portion: "Parênquima prostático e cápsula",
        vessels: "Ramos prostáticos da artéria vesical inferior (principal), com contribuição da artéria retal média e artéria pudenda interna (todas da artéria ilíaca interna)"
      }
    ],
    venousDrainage:
      "Plexo venoso prostático (de Santorini) → veias ilíacas internas; comunica-se com o plexo venoso vertebral interno (de Batson — via de metástase óssea vertebral).",
    innervation: {
      parasympathetic:
        "Nervos esplâncnicos pélvicos (S2–S4) via plexo hipogástrico inferior e plexo prostático (estimulam secreção acinar).",
      sympathetic:
        "Segmentos T12–L2 via plexo hipogástrico inferior: contraem o estroma fibromuscular na ejaculação e fecham o colo vesical."
    }
  },

  penis: {
    namePt: "Pênis (Corpos Cavernosos, Corpo Esponjoso e Glande)",
    latinName: "Penis",
    funcao:
      "Órgão copulador e urinário masculino composto por dois corpos cavernosos dorsais e um corpo esponjoso ventral (que envolve a uretra esponjosa e se expande na glande).",
    vascularSegments: [
      {
        portion: "Corpos cavernosos (ereção)",
        vessels: "Artérias profundas do pênis (ramos terminais da artéria pudenda interna), que originam as artérias helicinas responsáveis pelo ingurgitamento erétil"
      },
      {
        portion: "Corpo esponjoso e uretra esponjosa",
        vessels: "Artéria do bulbo do pênis e artéria uretral (ramos da artéria pudenda interna)"
      },
      {
        portion: "Glande, pele e tecido subcutâneo",
        vessels: "Artérias dorsais do pênis (artéria pudenda interna) e artérias pudendas externas (artéria femoral — pele proximal)"
      }
    ],
    venousDrainage:
      "Veia dorsal profunda do pênis → plexo venoso prostático → veia ilíaca interna; veias dorsais superficiais → veias pudendas externas → veia safena magna.",
    innervation: {
      parasympathetic:
        "Nervos esplâncnicos pélvicos (S2–S4) → plexo hipogástrico inferior → nervos cavernosos: promovem vasodilatação arterial (óxido nítrico) e EREÇÃO.",
      sympathetic:
        "Segmentos T11–L2 via plexo hipogástrico inferior: promovem vasoconstrição (detumescência) e emissão seminal.",
      plexus:
        "Sensibilidade somática da glande e pele pelo nervo dorsal do pênis (ramo do nervo pudendo – S2–S4); contração dos músculos isquiocavernoso/bulboesponjoso pelo nervo pudendo (ejaculação)."
    }
  },

  // ===========================================================================
  // SISTEMA REPRODUTOR FEMININO
  // ===========================================================================
  uterus: {
    namePt: "Útero (Corpo, Fundo e Colo)",
    latinName: "Uterus (Corpus, fundus et cervix uteri)",
    funcao:
      "Órgão muscular oco (endométrio, miométrio e perimétrio) em anteversão/anteflexão sobre a bexiga; abriga a implantação e desenvolvimento embriofetal, descama ciclicamente na menstruação e gera contrações no parto.",
    vascularSegments: [
      {
        portion: "Corpo, fundo e colo uterino (irrigação principal)",
        vessels: "Artérias uterinas (ramos da divisão anterior da artéria ilíaca interna; cruzam anteriormente o ureter junto ao colo — 'água sob a ponte' — e sobem tortuosas pelas margens laterais)"
      },
      {
        portion: "Fundo uterino e ângulos tubários (anastomose)",
        vessels: "Ramos tubários/fúndicos das artérias ováricas (ramos da aorta abdominal)"
      },
      {
        portion: "Colo do útero (porção vaginal)",
        vessels: "Ramos cervicais da artéria uterina anastomosados com ramos da artéria vaginal"
      }
    ],
    venousDrainage:
      "Plexo venoso uterino (no ligamento largo) → veias uterinas → veias ilíacas internas (comunicação com plexos vaginal e ovárico).",
    innervation: {
      parasympathetic:
        "Nervos esplâncnicos pélvicos (S2–S4) via plexo hipogástrico inferior e plexo uterovaginal (modulação vascular e aferência dolorosa do colo uterino e porção superior da vagina).",
      sympathetic:
        "Segmentos T12–L2 via plexo hipogástrico superior → nervos hipogástricos → plexo uterovaginal (vasoconstrição, tônus miometrial e aferência dolorosa do corpo/fundo uterino durante contrações)."
    }
  },

  vagina: {
    namePt: "Vagina",
    latinName: "Vagina",
    funcao:
      "Canal fibromuscular distensível (~7–9 cm) que conecta o colo do útero ao vestíbulo; atua como órgão copulador, via de saída do fluxo menstrual e canal de parto.",
    vascularSegments: [
      {
        portion: "Terço superior",
        vessels: "Ramos vaginais da artéria uterina (artéria ilíaca interna)"
      },
      {
        portion: "Terço médio",
        vessels: "Artéria vaginal (ramo da artéria ilíaca interna — homóloga da vesical inferior masculina)"
      },
      {
        portion: "Terço inferior (vestíbulo e óstio)",
        vessels: "Ramos da artéria pudenda interna e artéria retal média"
      }
    ],
    venousDrainage:
      "Plexo venoso vaginal (anastomosado com plexos uterino, vesical e retal) → veias vaginais → veias ilíacas internas.",
    innervation: {
      parasympathetic:
        "3/4–4/5 superiores (acima da linha dolorosa pélvica): nervos esplâncnicos pélvicos (S2–S4) via plexo uterovaginal (vasodilatação e lubrificação).",
      sympathetic:
        "Segmentos T12–L2 via plexo hipogástrico inferior/uterovaginal.",
      plexus:
        "1/5–1/4 inferior (porção distal): inervação SOMÁTICA sensitiva (dor e tato) pelo nervo perineal profundo, ramo do nervo pudendo (S2–S4)."
    }
  },

  ovary: {
    namePt: "Ovário",
    latinName: "Ovarium",
    funcao:
      "Gônada feminina par situada na fossa ovárica: promove foliculogênese e ovulação (gametas femininos) e secreta os hormônios sexuais estrogênio e progesterona.",
    vascularSegments: [
      {
        portion: "Irrigação principal (pelo ligamento suspensor do ovário)",
        vessels: "Artéria ovárica (ramo direto da aorta abdominal abaixo das artérias renais)"
      },
      {
        portion: "Anastomose medial (pelo ligamento próprio do ovário)",
        vessels: "Ramo ovárico da artéria uterina (ramo da artéria ilíaca interna)"
      }
    ],
    venousDrainage:
      "Plexo venoso pampiniforme → veia ovárica direita (veia cava inferior) e veia ovárica esquerda (veia renal esquerda).",
    innervation: {
      parasympathetic: "Fibras parassimpáticas via plexo ovárico/uterovaginal (S2–S4 e vago — papel discreto).",
      sympathetic:
        "Segmentos T10–T11 via plexos aórtico e renal → plexo ovárico (acompanha os vasos ováricos pelo ligamento suspensor; dor visceral referida em região periumbilical/quadrante inferior)."
    }
  },

  "uterine-tube": {
    namePt: "Tuba Uterina (Trompa de Falópio)",
    latinName: "Tuba uterina",
    funcao:
      "Conduto muscular revestido por epitélio ciliado (infundíbulo com fímbrias, ampola, istmo e parte uterina); capta o oócito ovulado, abriga a fertilização (habitualmente na ampola) e transporta o zigoto ao útero.",
    vascularSegments: [
      {
        portion: "2/3 mediais (parte uterina e istmo)",
        vessels: "Ramo tubário da artéria uterina (artéria ilíaca interna)"
      },
      {
        portion: "1/3 lateral (ampola e infundíbulo/fímbrias)",
        vessels: "Ramo tubário da artéria ovárica (aorta abdominal), formando arcada anastomótica na mesossalpinge"
      }
    ],
    venousDrainage: "Veias tubárias → plexo venoso uterino (veias uterinas) e plexo pampiniforme (veias ováricas).",
    innervation: {
      parasympathetic:
        "Metade lateral: fibras vagais via plexo ovárico; metade medial: nervos esplâncnicos pélvicos (S2–S4) via plexo uterovaginal.",
      sympathetic:
        "Segmentos T10–L2 via plexos ovárico (lateral) e uterovaginal (medial) — aferência dolorosa na gravidez ectópica tubária."
    }
  },

  "uterine-ligaments": {
    namePt: "Ligamentos do Útero e Ovário",
    latinName: "Ligamentum teres uteri et ligamentum ovarii proprium",
    funcao:
      "Estruturas fibromusculares de sustentação e posicionamento: o ligamento redondo atravessa o canal inguinal até o lábio maior mantendo a anteversão uterina; o ligamento próprio une o ovário ao ângulo lateral do útero.",
    vascularSegments: [
      {
        portion: "Ligamento redondo do útero",
        vessels: "Artéria do ligamento redondo (ramo da artéria epigástrica inferior) anastomosada com ramos da artéria uterina"
      },
      {
        portion: "Ligamento próprio do ovário",
        vessels: "Ramos anastomóticos entre a artéria uterina e a artéria ovárica"
      }
    ],
    venousDrainage: "Veias epigástricas inferiores (canal inguinal) e plexo venoso uterino.",
    innervation: {
      parasympathetic: "Fibras autonômicas discretas do plexo uterovaginal.",
      sympathetic: "Fibras vasomotoras de T12–L2; trajeto inguinal relacionado ao ramo genital do nervo genitofemoral e nervo ilioinguinal (L1)."
    }
  },

  vulva: {
    namePt: "Genitália Externa Feminina (Clitóris, Bulbos, Glândulas Vestibulares e Lábios)",
    latinName: "Pudendum femininum (Vulva)",
    funcao:
      "Conjunto de estruturas eréteis, secretoras e protetoras do vestíbulo: o clitóris e bulbos do vestíbulo promovem excitação sexual; as glândulas vestibulares maiores (de Bartholin) secretam muco lubrificante; os lábios protegem os óstios uretral e vaginal.",
    vascularSegments: [
      {
        portion: "Clitóris, bulbos do vestíbulo, glândulas de Bartholin e porção posterior dos lábios",
        vessels: "Artéria pudenda interna (ramo da artéria ilíaca interna) — artérias dorsal e profunda do clitóris, artéria do bulbo do vestíbulo e artérias labiais posteriores"
      },
      {
        portion: "Porção anterior dos lábios maiores e monte do púbis",
        vessels: "Artérias pudendas externas superficial e profunda (ramos da artéria femoral) → artérias labiais anteriores"
      }
    ],
    venousDrainage:
      "Veias pudendas internas → veia ilíaca interna (tecidos eréteis e porção posterior); veias pudendas externas → veia safena magna (porção anterior).",
    innervation: {
      parasympathetic:
        "Nervos esplâncnicos pélvicos (S2–S4) → nervos cavernosos do clitóris: vasodilatação erétil do clitóris/bulbos e secreção das glândulas vestibulares.",
      sympathetic: "Segmentos T11–L2 via plexo hipogástrico inferior (vasoconstrição).",
      plexus:
        "Inervação somática sensitiva: porção anterior pelos nervos ilioinguinal e genitofemoral (L1–L2); porção posterior e clitóris pelo nervo pudendo (S2–S4 — nervo dorsal do clitóris e nervos labiais posteriores)."
    }
  },

  breast: {
    namePt: "Mama Feminina (Glândula Mamária, Ductos, Corpo Adiposo e Aréola)",
    latinName: "Mamma (Glandula mammaria)",
    funcao:
      "Glândula sudorípara apócrina modificada sobre a fáscia peitoral (2ª–6ª costelas), organizada em 15–20 lobos radiais que drenam pelos ductos e seios lactíferos na papila mamária; produz e ejeta leite sob ação da prolactina e ocitocina.",
    vascularSegments: [
      {
        portion: "Quadrantes mediais (principal fonte ~60%)",
        vessels: "Ramos perfurantes mamários mediais da artéria torácica interna (ramo da artéria subclávia)"
      },
      {
        portion: "Quadrantes laterais e cauda axilar (de Spence)",
        vessels: "Artéria torácica lateral e ramos peitorais da artéria toracoacromial (ramos da artéria axilar)"
      },
      {
        portion: "Porções profundas e inferiores",
        vessels: "Ramos mamários laterais das 2ª a 5ª artérias intercostais posteriores (aorta torácica)"
      }
    ],
    venousDrainage:
      "Veia axilar (principal), veia torácica interna e veias intercostais posteriores (comunicação com o plexo venoso vertebral).",
    innervation: {
      parasympathetic:
        "Não possui inervação parassimpática secretora direta (a lactação é controlada por hormônios — prolactina e ocitocina via reflexo neuroendócrino de sucção).",
      sympathetic:
        "Fibras pós-ganglionares simpáticas conduzidas pelos nervos intercostais (T2–T6): vasomotoras, sudoríparas e contração do músculo liso areolar (ereção mamilar).",
      plexus:
        "Sensibilidade cutânea e do complexo areolopapilar pelos ramos cutâneos anteriores e laterais do 2º ao 6º nervos intercostais (com destaque ao 4º nervo intercostal para a papila/aréola)."
    }
  }
};

/**
 * Resolve qualquer estrutura visceral, cardíaca ou órgão linfoide dos modelos `.glb`
 * (masculino ou feminino) para sua ficha anatômica completa em Português BR.
 */
export function lookupVisceraAnatomy(
  rawName: string,
  anatomicalName?: string,
  system?: string
): VisceraLookupResult {
  const clean = rawName
    .trim()
    .toLowerCase()
    .replace(/[.\-_](l|r|left|right)$/i, "")
    .replace(/[_\s]+/g, "-");

  // 1. Correspondência exata
  if (VISCERA_ANATOMY_DB[clean]) {
    return { key: clean, entry: VISCERA_ANATOMY_DB[clean] };
  }

  // 2. Mapeamento de subestruturas para órgão-pai com nota específica
  // Fígado (8 segmentos de Couinaud)
  if (/segment-of-liver/.test(clean)) {
    return {
      key: "liver",
      entry: VISCERA_ANATOMY_DB.liver,
      substructureNote: "Segmento hepático de Couinaud — ficha geral do Fígado"
    };
  }
  // Pulmões (lobos)
  if (/lobe-of-(left|right)-lung/.test(clean)) {
    return {
      key: "lung",
      entry: VISCERA_ANATOMY_DB.lung,
      substructureNote: "Lobo pulmonar — ficha geral do Pulmão"
    };
  }
  // Árvore brônquica (principais, lobares, intermédio e segmentares)
  if (/bronchus/.test(clean)) {
    return {
      key: "bronchi",
      entry: VISCERA_ANATOMY_DB.bronchi,
      substructureNote: "Segmento da árvore brônquica"
    };
  }
  // Estômago (mucosa)
  if (clean === "mucosa-of-stomach") {
    return {
      key: "stomach",
      entry: VISCERA_ANATOMY_DB.stomach,
      substructureNote: "Túnica mucosa — ficha geral do Estômago"
    };
  }
  // Faringe e palato
  if (clean === "nasopharynx" || clean === "oropharynx" || clean === "laryngopharynx") {
    return {
      key: "pharynx",
      entry: VISCERA_ANATOMY_DB.pharynx,
      substructureNote: "Porção da faringe — ficha geral da Faringe"
    };
  }
  if (clean === "uvula-of-palate") {
    return {
      key: "soft-palate",
      entry: VISCERA_ANATOMY_DB["soft-palate"],
      substructureNote: "Extensão mediana do palato mole"
    };
  }
  // Glândulas salivares e ductos
  if (clean === "accessory-parotid-gland" || clean === "parotid-duct") {
    return {
      key: "parotid-gland",
      entry: VISCERA_ANATOMY_DB["parotid-gland"],
      substructureNote: clean === "parotid-duct" ? "Ducto excretor (de Stensen) da glândula parótida" : "Glândula parótida acessória"
    };
  }
  if (clean === "submandibular-duct") {
    return {
      key: "submandibular-gland",
      entry: VISCERA_ANATOMY_DB["submandibular-gland"],
      substructureNote: "Ducto excretor (de Wharton) da glândula submandibular"
    };
  }
  // Pâncreas (ductos)
  if (clean === "pancreatic-duct" || clean === "accessory-pancreatic-duct") {
    return {
      key: "pancreas",
      entry: VISCERA_ANATOMY_DB.pancreas,
      substructureNote: clean === "pancreatic-duct" ? "Ducto pancreático principal (de Wirsung)" : "Ducto pancreático acessório (de Santorini)"
    };
  }
  // Vias biliares
  if (clean === "bile-duct") {
    return {
      key: "gallbladder",
      entry: VISCERA_ANATOMY_DB.gallbladder,
      substructureNote: "Ducto colédoco — ficha da Vesícula Biliar e Vias Biliares"
    };
  }
  // Intestino grosso (tênias, mesoapêndice) e peritônio
  if (clean === "meso-appendix") {
    return {
      key: "vermiform-appendix",
      entry: VISCERA_ANATOMY_DB["vermiform-appendix"],
      substructureNote: "Mesoapêndice — conduz a artéria apendicular"
    };
  }
  if (/taenia/.test(clean)) {
    return {
      key: "transverse-colon",
      entry: VISCERA_ANATOMY_DB["transverse-colon"],
      substructureNote: "Faixa longitudinal da musculatura do cólon (tênia do cólon)"
    };
  }
  if (clean === "greater-omentum" || clean === "lesser-omentum" || clean === "mesocolon") {
    return {
      key: "peritoneum",
      entry: VISCERA_ANATOMY_DB.peritoneum
    };
  }
  // Respiratório (cavidade nasal, epiglote)
  if (clean === "mucosa-of-nasal-cavity") {
    return { key: "nasal-cavity", entry: VISCERA_ANATOMY_DB["nasal-cavity"] };
  }
  if (clean === "epiglottis") {
    return {
      key: "larynx",
      entry: VISCERA_ANATOMY_DB.larynx,
      substructureNote: "Cartilagem elástica da supraglote — ficha da Laringe"
    };
  }
  // Urinário
  if (clean === "renal-pelvis") {
    return {
      key: "kidney",
      entry: VISCERA_ANATOMY_DB.kidney,
      substructureNote: "Pelve renal — porção coletora inicial do trato urinário superior"
    };
  }
  // Endócrino
  if (clean === "superior-parathyroid-gland" || clean === "inferior-parathyroid-gland") {
    return { key: "parathyroid-gland", entry: VISCERA_ANATOMY_DB["parathyroid-gland"] };
  }
  if (clean === "adenohypophysis" || clean === "neurohypophysis") {
    return {
      key: "pituitary",
      entry: VISCERA_ANATOMY_DB.pituitary,
      substructureNote: clean === "adenohypophysis" ? "Lobo anterior da hipófise" : "Lobo posterior da hipófise"
    };
  }
  // Órgãos linfoides
  if (clean === "left-lobe-of-thymus" || clean === "right-lobe-of-thymus") {
    return {
      key: "thymus",
      entry: VISCERA_ANATOMY_DB.thymus,
      substructureNote: clean.startsWith("left") ? "Lobo esquerdo do timo" : "Lobo direito do timo"
    };
  }
  // Reprodutor masculino
  if (clean === "epididymis") {
    return {
      key: "testis",
      entry: VISCERA_ANATOMY_DB.testis,
      substructureNote: "Epidídimo — maturação e armazenamento de espermatozoides"
    };
  }
  if (clean === "ejaculatory-duct") {
    return {
      key: "ductus-deferens",
      entry: VISCERA_ANATOMY_DB["ductus-deferens"],
      substructureNote: "Ducto ejaculatório (união do ducto deferente e ducto da glândula seminal)"
    };
  }
  if (
    clean === "corpus-cavernosum-of-penis" ||
    clean === "corpus-spongiosum-of-penis" ||
    clean === "glans-penis"
  ) {
    return {
      key: "penis",
      entry: VISCERA_ANATOMY_DB.penis,
      substructureNote: "Estrutura erétil do pênis — ficha geral do Pênis"
    };
  }
  // Reprodutor feminino
  if (clean === "cervix-of-uterus") {
    return {
      key: "uterus",
      entry: VISCERA_ANATOMY_DB.uterus,
      substructureNote: "Colo do útero — ficha geral do Útero"
    };
  }
  if (clean === "ligament-of-ovary" || clean === "round-ligament-of-uterus") {
    return {
      key: "uterine-ligaments",
      entry: VISCERA_ANATOMY_DB["uterine-ligaments"]
    };
  }
  if (
    clean === "clitoris" ||
    clean === "crus-of-clitoris" ||
    clean === "bulb-of-vestibule" ||
    clean === "greater-vestibular-gland" ||
    clean === "labium-majus" ||
    clean === "labium-minus"
  ) {
    return {
      key: "vulva",
      entry: VISCERA_ANATOMY_DB.vulva,
      substructureNote: "Estrutura da genitália externa feminina (vulva)"
    };
  }
  if (
    clean === "adipose-body-of-breast" ||
    clean === "mammary-gland" ||
    clean === "lactiferous-ducts" ||
    clean === "nipple-and-areola"
  ) {
    return {
      key: "breast",
      entry: VISCERA_ANATOMY_DB.breast,
      substructureNote: "Componente anatômico da mama feminina"
    };
  }
  // Coração (câmaras, músculos papilares e valvas cardíacas — exclui ventrículos cerebrais!)
  if (
    system !== "Nervous" &&
    (/^(left|right)-(atrium|ventricle)$/.test(clean) ||
      /papillary-muscle-of-(left|right)-ventricle/.test(clean) ||
      /leaflet/.test(clean))
  ) {
    return {
      key: "heart",
      entry: VISCERA_ANATOMY_DB.heart,
      substructureNote: /leaflet/.test(clean)
        ? "Valva cardíaca — ficha geral do Coração"
        : /papillary/.test(clean)
        ? "Músculo papilar ventricular — ficha geral do Coração"
        : "Câmara cardíaca — ficha geral do Coração"
    };
  }

  // Fallback por anatomicalName (caso um GLB local tenha nome alternativo)
  if (anatomicalName) {
    const normAnat = anatomicalName.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");
    if (VISCERA_ANATOMY_DB[normAnat]) {
      return { key: normAnat, entry: VISCERA_ANATOMY_DB[normAnat] };
    }
  }

  return { key: clean, entry: null };
}
