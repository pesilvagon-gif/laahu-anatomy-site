/**
 * Base anatômica completa para Nervos, Vasos (Artérias e Veias) e Ossos
 * (Terminologia Anatômica Brasileira — padrão Moore / Sobotta / Netter).
 */

export interface NerveAnatomyEntry {
  namePt: string;
  latinName: string;
  origem: string;
  trajeto: string;
  territorioMotor: string;
  territorioSensitivo: string;
  lesaoClassica: string;
}

export interface VesselAnatomyEntry {
  namePt: string;
  latinName: string;
  tipo: "arteria" | "veia";
  origem: string;
  ramosPrincipais: string;
  territorio: string;
}

export interface BoneAnatomyEntry {
  namePt: string;
  latinName: string;
  classificacao: string;
  articulacoes: string;
  acidentesOsseos: string;
}

export interface ExtraLookupResult<T> {
  key: string;
  entry: T | null;
  substructureNote?: string;
}

function cleanAnatomySlug(rawName: string): string {
  return rawName
    .trim()
    .toLowerCase()
    .replace(/[.\-_](l|r|left|right)$/i, "")
    .replace(/^(left|right)[-_]+/i, "")
    .replace(/[_\s]+/g, "-");
}

// ============================================================================
// 1. NERVOS (Cranianos, Plexo Cervical, Braquial e Lombossacral)
// ============================================================================
export const NERVE_ANATOMY_DB: Record<string, NerveAnatomyEntry> = {
  // --- Nervos Cranianos ---
  "olfactory-nerve": {
    namePt: "Nervo Olfatório (I)",
    latinName: "Nervus olfactorius (CN I)",
    origem: "Epitélio olfatório da cavidade nasal → bulbo olfatório (telencéfalo).",
    trajeto: "Atravessa a lâmina cribriforme do osso etmoide até o bulbo olfatório na fossa anterior do crânio.",
    territorioMotor: "Nenhum (puramente sensitivo especial).",
    territorioSensitivo: "Olfação (aferente visceral especial).",
    lesaoClassica: "Anosmia ou hiposmia (fratura da lâmina cribriforme, trauma cranioencefálico ou meningioma do sulco olfatório)."
  },
  "optic-nerve": {
    namePt: "Nervo Óptico (II)",
    latinName: "Nervus opticus (CN II)",
    origem: "Células ganglionares da retina (extensão do diencéfalo).",
    trajeto: "Sai da órbita pelo canal óptico, decussa parcialmente no quiasma óptico e continua como trato óptico até o corpo geniculado lateral.",
    territorioMotor: "Nenhum (puramente sensitivo especial).",
    territorioSensitivo: "Visão e via aferente do reflexo fotomotor pupilar.",
    lesaoClassica: "Amaurose monocular (lesão pré-quiasmática), hemianopsia bitemporal (compressão quiasmática por adenoma hipofisário) ou hemianopsia homônima (lesão pós-quiasmática)."
  },
  "oculomotor-nerve": {
    namePt: "Nervo Oculomotor (III)",
    latinName: "Nervus oculomotorius (CN III)",
    origem: "Mesencéfalo (núcleo oculomotor e núcleo acessório de Edinger-Westphal).",
    trajeto: "Emerge da fossa interpeduncular, percorre a parede lateral do seio cavernoso e entra na órbita pela fissura orbital superior.",
    territorioMotor: "Músculos reto superior, reto inferior, reto medial, oblíquo inferior e levantador da pálpebra superior; fibras parassimpáticas para esfíncter da pupila e músculo ciliar.",
    territorioSensitivo: "Nenhum.",
    lesaoClassica: "Ptose palpebral, olho desviado 'para baixo e para fora' (ação sem oposição do reto lateral e oblíquo superior) e midríase fixa sem reflexo fotomotor (aneurisma de artéria comunicante posterior)."
  },
  "trochlear-nerve": {
    namePt: "Nervo Troclear (IV)",
    latinName: "Nervus trochlearis (CN IV)",
    origem: "Mesencéfalo (único nervo craniano que emerge da face dorsal do tronco encefálico).",
    trajeto: "Contorna o pedúnculo cerebral, cursa na parede lateral do seio cavernoso e atravessa a fissura orbital superior.",
    territorioMotor: "Músculo oblíquo superior do olho (intorsão e depressão em adução).",
    territorioSensitivo: "Nenhum.",
    lesaoClassica: "Diplopia vertical ao descer escadas ou ler; paciente inclina a cabeça para o lado sadio para compensar a extorsão ocular."
  },
  "trigeminal-nerve": {
    namePt: "Nervo Trigêmeo (V)",
    latinName: "Nervus trigeminus (CN V)",
    origem: "Ponte (raiz sensitiva calibrosa e raiz motora menor) → gânglio trigeminal (de Gasser).",
    trajeto: "Divide-se em 3 divisões: oftálmica (V1 — fissura orbital superior), maxilar (V2 — forame redondo) e mandibular (V3 — forame oval).",
    territorioMotor: "Via V3: músculos da mastigação (masseter, temporal, pterigóideos medial e lateral), milo-hióideo, ventre anterior do digástrico, tensor do véu palatino e tensor do tímpano.",
    territorioSensitivo: "Sensibilidade somática geral da face, córnea (via aferente do reflexo corneano), seios paranasais, dentes e 2/3 anteriores da língua.",
    lesaoClassica: "Neuralgia do trigêmeo (dor facial paroxística em choque), abolição do reflexo corneano, hipoestesia facial e desvio da mandíbula para o lado lesionado ao abrir a boca."
  },
  "abducens-nerve": {
    namePt: "Nervo Abducente (VI)",
    latinName: "Nervus abducens (CN VI)",
    origem: "Sulco bulbopontino (núcleo abducente na ponte).",
    trajeto: "Longo trajeto intracraniano, atravessa o interior do seio cavernoso (ao lado da artéria carótida interna) e entra na órbita pela fissura orbital superior.",
    territorioMotor: "Músculo reto lateral do olho (abdução ocular).",
    territorioSensitivo: "Nenhum.",
    lesaoClassica: "Estrabismo convergente (esotropia) com diplopia horizontal que piora ao olhar para o lado acometido; sinal clássico de hipertensão intracraniana."
  },
  "facial-nerve": {
    namePt: "Nervo Facial (VII)",
    latinName: "Nervus facialis (CN VII)",
    origem: "Sulco bulbopontino (ângulo pontocerebelar).",
    trajeto: "Entra no meato acústico interno, percorre o canal facial no osso temporal, emerge pelo forame estilomastoideo e forma o plexo intraparotídeo (ramos temporal, zigomático, bucal, marginal da mandíbula e cervical).",
    territorioMotor: "Todos os músculos da expressão facial, platisma, estapédio, estilo-hióideo e ventre posterior do digástrico; parassimpático para glândulas lacrimal, submandibular e sublingual.",
    territorioSensitivo: "Gustação dos 2/3 anteriores da língua (corda do tímpano) e pequena área sensitiva no pavilhão auricular.",
    lesaoClassica: "Paralisia facial periférica (de Bell): acomete toda a hemiface (incapacidade de franzir a testa e fechar o olho — lagoftalmo — + desvio da comissura labial para o lado sadio), hiperacusia e hipogeusia."
  },
  "vestibulocochlear-nerve": {
    namePt: "Nervo Vestibulococlear (VIII)",
    latinName: "Nervus vestibulocochlearis (CN VIII)",
    origem: "Orelha interna (cóclea e aparelho vestibular) → ângulo pontocerebelar.",
    trajeto: "Percorre o meato acústico interno junto ao nervo facial até os núcleos cocleares e vestibulares no tronco encefálico.",
    territorioMotor: "Nenhum (puramente sensitivo especial).",
    territorioSensitivo: "Audição (porção coclear) e equilíbrio/posição cefálica (porção vestibular).",
    lesaoClassica: "Hipoacusia neurossensorial, zumbido, vertigem e nistagmo (ex.: schwannoma vestibular no ângulo pontocerebelar)."
  },
  "glossopharyngeal-nerve": {
    namePt: "Nervo Glossofaríngeo (IX)",
    latinName: "Nervus glossopharyngeus (CN IX)",
    origem: "Bulbo (sulco pós-olivar).",
    trajeto: "Sai do crânio pelo forame jugular junto aos nervos X e XI e desce entre a artéria carótida interna e veia jugular interna até a faringe e raiz da língua.",
    territorioMotor: "Músculo estilofaríngeo; parassimpático secretomotor para a glândula parótida (via nervo petroso menor e gânglio ótico).",
    territorioSensitivo: "Sensibilidade geral e gustação do 1/3 posterior da língua, sensibilidade da orofaringe (arco aferente do reflexo do vômito) e seio/corpo carotídeo.",
    lesaoClassica: "Abolição do reflexo do vômito ipsilateral, perda da gustação no terço posterior da língua e disfagia discreta."
  },
  "vagus-nerve": {
    namePt: "Nervo Vago (X)",
    latinName: "Nervus vagus (CN X)",
    origem: "Bulbo (sulco pós-olivar).",
    trajeto: "Atravessa o forame jugular, desce na bainha carotídea, emite os nervos laríngeos superior e recorrente, forma os plexos cardíaco, pulmonar e esofágico e entra no abdome pelo hiato esofágico.",
    territorioMotor: "Músculos do palato mole (exceto tensor do véu palatino), faringe (exceto estilofaríngeo) e laringe; principal via parassimpática das vísceras torácicas e abdominais até os 2/3 proximais do cólon transverso.",
    territorioSensitivo: "Aferência visceral toracoabdominal, laringofaringe, laringe, arco aórtico e pequena área do meato acústico externo.",
    lesaoClassica: "Disfonia/rouquidão (lesão do nervo laríngeo recorrente), disfagia e desvio da úvula para o lado SADIO ao fonar ('sinal da cortina')."
  },
  "accessory-nerve": {
    namePt: "Nervo Acessório (XI)",
    latinName: "Nervus accessorius (CN XI)",
    origem: "Raiz espinal (C1–C5) ascendendo pelo forame magno.",
    trajeto: "Sai pelo forame jugular e cruza obliquamente o trígono cervical posterior (superficialmente) até o músculo trapézio.",
    territorioMotor: "Músculos esternocleidomastoideo (ECOM) e trapézio.",
    territorioSensitivo: "Nenhum.",
    lesaoClassica: "Queda do ombro ipsilateral, fraqueza na elevação do ombro e na rotação da cabeça para o lado oposto (muito vulnerável em biópsia de linfonodos no trígono cervical posterior)."
  },
  "hypoglossal-nerve": {
    namePt: "Nervo Hipoglosso (XII)",
    latinName: "Nervus hypoglossus (CN XII)",
    origem: "Bulbo (sulco pré-olivar).",
    trajeto: "Sai pelo canal do hipoglosso, desce lateralmente à artéria carótida externa e entra na língua profundamente ao músculo milo-hióideo.",
    territorioMotor: "Todos os músculos intrínsecos e extrínsecos da língua, EXCETO o palatoglosso (nervo vago – X).",
    territorioSensitivo: "Nenhum.",
    lesaoClassica: "Hemiatrofia e fasciculações linguais; ao protrair a língua, a ponta desvia para o LADO LESIONADO ('a língua lambe a lesão')."
  },

  // --- Plexo Cervical e Frênico ---
  "phrenic-nerve": {
    namePt: "Nervo Frênico",
    latinName: "Nervus phrenicus",
    origem: "Plexo cervical: C3, C4 e C5 (principalmente C4 — 'C3, 4, 5 mantém o diafragma vivo').",
    trajeto: "Desce sobre a face anterior do músculo escaleno anterior, entra no tórax entre a artéria e a veia subclávias e cursa anteriormente ao hilo pulmonar junto ao pericárdio até o diafragma.",
    territorioMotor: "Músculo diafragma (principal músculo da inspiração).",
    territorioSensitivo: "Pleura mediastinal, pericárdio fibroso e peritônio da parte central do diafragma (explica dor referida no ombro C4).",
    lesaoClassica: "Paralisia e elevação da hemicúpula diafragmática ipsilateral com movimento paradoxal à inspiração."
  },
  "cervical-plexus": {
    namePt: "Plexo Cervical",
    latinName: "Plexus cervicalis",
    origem: "Ramos anteriores de C1–C4.",
    trajeto: "Situa-se profundamente ao ECOM; ramos cutâneos emergem no ponto nervoso (de Erb) na margem posterior do ECOM.",
    territorioMotor: "Músculos infra-hióideos (alça cervical C1–C3), pré-vertebrais e diafragma (nervo frênico C3–C5).",
    territorioSensitivo: "Pele do pescoço, região occipital menor, pavilhão auricular (auricular magno) e região supraclavicular.",
    lesaoClassica: "Hipoestesia cervical/auricular ou disfunção diafragmática em traumas cervicais altos e esvaziamentos cervicais."
  },

  // --- Plexo Braquial e MMSS ---
  "brachial-plexus": {
    namePt: "Plexo Braquial",
    latinName: "Plexus brachialis",
    origem: "Ramos anteriores de C5, C6, C7, C8 e T1.",
    trajeto: "Emerge entre os escalenos anterior e médio (raízes → troncos → divisões sob a clavícula → fascículos ao redor da artéria axilar → ramos terminais).",
    territorioMotor: "Toda a musculatura da cintura escapular (exceto trapézio) e do membro superior.",
    territorioSensitivo: "Quase toda a sensibilidade cutânea do membro superior.",
    lesaoClassica: "Lesão alta (C5–C6, Erb-Duchenne): membro em adução, rotação medial e pronação ('posição de gorjeta do garçom'). Lesão baixa (C8–T1, Klumpke): mão em garra total + síndrome de Horner."
  },
  "radial-nerve": {
    namePt: "Nervo Radial",
    latinName: "Nervus radialis",
    origem: "Fascículo posterior do plexo braquial (C5–T1).",
    trajeto: "Desce posteriormente na axila, contorna a diáfise do úmero no sulco do nervo radial (com a artéria braquial profunda), cruza anterior ao epicôndilo lateral e divide-se em ramo profundo (interósseo posterior) e ramo superficial.",
    territorioMotor: "Tríceps braquial, ancôneo, braquiorradial e todos os músculos extensores do punho e dedos + supinador.",
    territorioSensitivo: "Face posterior do braço e antebraço e dorso lateral da mão (especialmente o 1º espaço interdigital dorsal).",
    lesaoClassica: "'Mão caída' (incapacidade de estender punho e articulações metacarpofalângicas) após fratura diafisária de úmero ou 'paralisia do sábado à noite' (compressão axilar)."
  },
  "median-nerve": {
    namePt: "Nervo Mediano",
    latinName: "Nervus medianus",
    origem: "União das raízes lateral e medial dos fascículos lateral e medial do plexo braquial (C6–T1).",
    trajeto: "Desce medialmente no braço (sem emitir ramos), passa pela fossa cubital medial à artéria braquial, atravessa entre as cabeças do pronador redondo e entra na mão pelo túnel do carpo.",
    territorioMotor: "Flexores do antebraço (exceto flexor ulnar do carpo e metade medial do flexor profundo dos dedos), pronadores, músculos tenares (exceto adutor do polegar) e 1º/2º lumbricais.",
    territorioSensitivo: "Face palmar dos 3,5 dedos laterais e extremidades dorsais das falanges distais correspondentes.",
    lesaoClassica: "Síndrome do túnel do carpo (parestesia noturna nos 3 primeiros dedos, sinais de Phalen/Tinel, atrofia tenar — 'mão simiesca') e 'mão em bênção' ao tentar fechar o punho em lesões proximais."
  },
  "ulnar-nerve": {
    namePt: "Nervo Ulnar",
    latinName: "Nervus ulnaris",
    origem: "Fascículo medial do plexo braquial (C8–T1).",
    trajeto: "Desce medialmente no braço, passa posteriormente ao epicôndilo medial (túnel cubital), desce sob o flexor ulnar do carpo e entra na mão superficialmente ao retináculo dos flexores (canal de Guyon).",
    territorioMotor: "Flexor ulnar do carpo, metade medial do flexor profundo dos dedos, músculos hipotenares, todos os interósseos, 3º/4º lumbricais e adutor do polegar.",
    territorioSensitivo: "5º dedo e metade medial do 4º dedo (faces palmar e dorsal) e margem medial da mão.",
    lesaoClassica: "'Mão em garra ulnar' (hiperextensão das MCF e flexão das IF dos 4º e 5º dedos) + sinal de Froment positivo (fraqueza do adutor do polegar)."
  },
  "axillary-nerve": {
    namePt: "Nervo Axilar",
    latinName: "Nervus axillaris",
    origem: "Fascículo posterior do plexo braquial (C5–C6).",
    trajeto: "Atravessa o espaço quadrangular (com a artéria circunflexa umeral posterior) e contorna o colo cirúrgico do úmero.",
    territorioMotor: "Músculos deltoide e redondo menor.",
    territorioSensitivo: "Pele da região lateral superior do ombro ('área da insígnia militar' — nervo cutâneo lateral superior do braço).",
    lesaoClassica: "Luxação anterior do ombro ou fratura do colo cirúrgico do úmero: incapacidade de abdução acima de 15°, achatamento do contorno do ombro (atrofia do deltoide) e anestesia lateral do ombro."
  },
  "musculocutaneous-nerve": {
    namePt: "Nervo Musculocutâneo",
    latinName: "Nervus musculocutaneus",
    origem: "Fascículo lateral do plexo braquial (C5–C7).",
    trajeto: "Perfura o músculo coracobraquial, desce entre o bíceps braquial e o braquial e continua no antebraço como nervo cutâneo lateral do antebraço.",
    territorioMotor: "Compartimento anterior do braço: coracobraquial, bíceps braquial e braquial.",
    territorioSensitivo: "Face lateral do antebraço.",
    lesaoClassica: "Fraqueza acentuada na flexão do cotovelo e na supinação do antebraço + hipoestesia lateral do antebraço."
  },
  "long-thoracic-nerve": {
    namePt: "Nervo Torácico Longo",
    latinName: "Nervus thoracicus longus",
    origem: "Diretamente das raízes C5, C6 e C7 do plexo braquial.",
    trajeto: "Desce superficialmente sobre a face lateral do músculo serrátil anterior na parede medial da axila.",
    territorioMotor: "Músculo serrátil anterior (protração e rotação superior da escápula).",
    territorioSensitivo: "Nenhum.",
    lesaoClassica: "'Escápula alada' (protrusão da margem medial da escápula ao empurrar uma parede) e incapacidade de abduzir o braço acima de 90° (lesão em esvaziamento axilar ou drenagem torácica)."
  },

  // --- Plexo Lombossacral e MMII ---
  "femoral-nerve": {
    namePt: "Nervo Femoral",
    latinName: "Nervus femoralis",
    origem: "Plexo lombar — divisões posteriores de L2–L4.",
    trajeto: "Emerge na margem lateral do psoas maior, passa sob o ligamento inguinal LATERALMENTE à artéria femoral (fora da bainha femoral) no trígono femoral.",
    territorioMotor: "Iliopsoas, pectíneo, sartório e todo o quadríceps femoral (reto femoral e vastos).",
    territorioSensitivo: "Face anterior/medial da coxa e, via nervo safeno, face medial da perna e pé.",
    lesaoClassica: "Fraqueza para estender o joelho e flexionar o quadril (dificuldade para subir escadas), abolição do reflexo patelar e hipoestesia anteromedial da coxa/perna."
  },
  "obturator-nerve": {
    namePt: "Nervo Obturatório",
    latinName: "Nervus obturatorius",
    origem: "Plexo lombar — divisões anteriores de L2–L4.",
    trajeto: "Desce na parede lateral da pelve menor e sai pelo canal obturatório entrando no compartimento medial da coxa.",
    territorioMotor: "Músculos adutores da coxa (adutor longo, curto, porção adutora do magno), grácil e obturador externo.",
    territorioSensitivo: "Pequena área cutânea na face medial distal da coxa.",
    lesaoClassica: "Fraqueza na adução da coxa com tendência à abdução na marcha e hipoestesia medial da coxa (cirurgias pélvicas ou hérnia obturatória)."
  },
  "sciatic-nerve": {
    namePt: "Nervo Isquiático (Ciático)",
    latinName: "Nervus ischiadicus",
    origem: "Plexo sacral (L4–S3), formado pelos componentes tibial (L4–S3) e fibular comum (L4–S2) envoltos na mesma bainha.",
    trajeto: "Emerge da pelve pelo forame isquiático maior inferiormente ao músculo piriforme, desce no compartimento posterior da coxa e bifurca-se no ápice da fossa poplítea em nervos tibial e fibular comum.",
    territorioMotor: "Músculos isquiotibiais (bíceps femoral, semitendíneo, semimembranáceo), porção isquiocondilar do adutor magno e, pelos ramos terminais, todos os músculos da perna e do pé.",
    territorioSensitivo: "Toda a perna e o pé, exceto a faixa medial suprida pelo nervo safeno.",
    lesaoClassica: "Ciatalgia (dor irradiada posterior + Lasègue positivo); lesão completa paralisa flexão do joelho e todos os movimentos do tornozelo/pé (injeção glútea mal posicionada ou luxação posterior do quadril)."
  },
  "tibial-nerve": {
    namePt: "Nervo Tibial",
    latinName: "Nervus tibialis",
    origem: "Ramo terminal medial do nervo isquiático (L4–S3).",
    trajeto: "Atravessa a fossa poplítea, desce profundamente no compartimento posterior da perna e passa posteriormente ao maléolo medial (túnel do tarso) dividindo-se em nervos plantares medial e lateral.",
    territorioMotor: "Todos os músculos do compartimento posterior da perna (tríceps sural, tibial posterior, flexores dos dedos) e músculos intrínsecos da planta do pé.",
    territorioSensitivo: "Planta do pé e, com o nervo sural, face posterolateral da perna e borda lateral do pé.",
    lesaoClassica: "Incapacidade de realizar flexão plantar (não consegue ficar na ponta dos pés), abolição do reflexo aquileu e anestesia plantar ('pé calcâneo-valgo')."
  },
  "common-fibular-nerve": {
    namePt: "Nervo Fibular Comum",
    latinName: "Nervus fibularis communis",
    origem: "Ramo terminal lateral do nervo isquiático (L4–S2).",
    trajeto: "Contorna superficialmente o colo da fíbula (ponto mais vulnerável a traumas e gesso apertado) e divide-se em nervos fibular profundo e fibular superficial.",
    territorioMotor: "Compartimentos anterior (dorsiflexão — via fibular profundo) e lateral da perna (eversão — via fibular superficial).",
    territorioSensitivo: "Face anterolateral da perna, dorso do pé e 1º espaço interdigital (fibular profundo).",
    lesaoClassica: "'Pé caído' (perda da dorsiflexão e eversão do pé) com 'marcha escarvante' (paciente eleva exageradamente o joelho para não arrastar a ponta do pé)."
  },
  "deep-fibular-nerve": {
    namePt: "Nervo Fibular Profundo",
    latinName: "Nervus fibularis profundus",
    origem: "Ramo terminal do nervo fibular comum (L4–S2).",
    trajeto: "Desce no compartimento anterior da perna acompanhando a artéria tibial anterior até o dorso do pé.",
    territorioMotor: "Tibial anterior, extensor longo do hálux, extensor longo dos dedos, fibular terceiro e extensor curto dos dedos.",
    territorioSensitivo: "Exclusivamente o 1º espaço interdigital dorsal (entre o hálux e o 2º dedo).",
    lesaoClassica: "Pé caído (déficit de dorsiflexão) com hipoestesia restrita ao 1º espaço interdigital dorsal (síndrome compartimental anterior da perna)."
  },
  "superficial-fibular-nerve": {
    namePt: "Nervo Fibular Superficial",
    latinName: "Nervus fibularis superficialis",
    origem: "Ramo terminal do nervo fibular comum (L4–S2).",
    trajeto: "Desce no compartimento lateral da perna entre os músculos fibulares longo e curto e perfura a fáscia crural no terço distal.",
    territorioMotor: "Músculos fibular longo e fibular curto (eversão do pé).",
    territorioSensitivo: "Terço distal anterolateral da perna e quase todo o dorso do pé (exceto 1º espaço interdigital).",
    lesaoClassica: "Perda da eversão do pé e anestesia do dorso do pé."
  },
  "pudendal-nerve": {
    namePt: "Nervo Pudendo",
    latinName: "Nervus pudendus",
    origem: "Plexo sacral — ramos anteriores de S2, S3 e S4 ('S2, 3, 4 mantém o assoalho pélvico firme').",
    trajeto: "Sai da pelve pelo forame isquiático maior, contorna a espinha isquiática, reentra pelo forame isquiático menor e percorre o canal do pudendo (de Alcock).",
    territorioMotor: "Esfíncter externo do ânus, esfíncter externo da uretra e músculos superficiais/profundos do períneo.",
    territorioSensitivo: "Pele do períneo, pênis/clitóris, escroto/lábios maiores e terço inferior da vagina/canal anal.",
    lesaoClassica: "Incontinência urinária/fecal esfincteriana e anestesia perineal (ex.: trauma obstétrico ou bloqueio anestésico na espinha isquiática)."
  },
  "saphenous-nerve": {
    namePt: "Nervo Safeno",
    latinName: "Nervus saphenus",
    origem: "Maior ramo cutâneo terminal do nervo femoral (L3–L4).",
    trajeto: "Percorre o canal dos adutores, emerge medialmente ao joelho e acompanha a veia safena magna até a borda medial do pé.",
    territorioMotor: "Nenhum (puramente sensitivo).",
    territorioSensitivo: "Face medial da perna e margem medial do pé até a base do hálux.",
    lesaoClassica: "Parestesia ou dor neuropática na face medial da perna após safenectomia ou cirurgia de joelho."
  }
};

// ============================================================================
// 2. VASOS (Artérias e Veias Principais)
// ============================================================================
export const VESSEL_ANATOMY_DB: Record<string, VesselAnatomyEntry> = {
  "ascending-aorta": {
    namePt: "Aorta Ascendente",
    latinName: "Aorta ascendens",
    tipo: "arteria",
    origem: "Emerge do ventrículo esquerdo através da valva aórtica (no interior do saco pericárdico).",
    ramosPrincipais: "Artéria coronária direita e artéria coronária esquerda (originam-se dos seios aórticos direito e esquerdo).",
    territorio: "Conduz todo o débito cardíaco sistêmico e origina a circulação coronariana."
  },
  "arch-of-aorta": {
    namePt: "Arco da Aorta",
    latinName: "Arcus aortae",
    tipo: "arteria",
    origem: "Continuação da aorta ascendente no mediastino superior (nível do ângulo esternal, T4).",
    ramosPrincipais: "Da direita para a esquerda: tronco braquiocefálico, artéria carótida comum esquerda e artéria subclávia esquerda.",
    territorio: "Cabeça, pescoço e membros superiores, continuando-se como aorta torácica descendente."
  },
  "thoracic-aorta": {
    namePt: "Aorta Torácica",
    latinName: "Aorta thoracica",
    tipo: "arteria",
    origem: "Continuação do arco da aorta em T4 até o hiato aórtico do diafragma (T12).",
    ramosPrincipais: "Artérias intercostais posteriores (3ª–11ª), subcostais, brônquicas, esofágicas, pericárdicas e frênicas superiores.",
    territorio: "Parede torácica posterior, árvore brônquica, esôfago médio e mediastino posterior."
  },
  "abdominal-aorta": {
    namePt: "Aorta Abdominal",
    latinName: "Aorta abdominalis",
    tipo: "arteria",
    origem: "Continuação da aorta torácica no hiato aórtico (T12); bifurca-se em L4 nas artérias ilíacas comuns direita e esquerda.",
    ramosPrincipais: "Ímpares anteriores: tronco celíaco (T12), AMS (L1), AMI (L3). Pares laterais: frênicas inferiores, suprarrenais médias, renais (L1–L2), gonadais (L2). Parietais: lombares e sacral mediana.",
    territorio: "Todas as vísceras abdominais, parede abdominal posterior, pelve e membros inferiores."
  },
  "brachiocephalic-trunk": {
    namePt: "Tronco Braquiocefálico",
    latinName: "Truncus brachiocephalicus",
    tipo: "arteria",
    origem: "Primeiro e maior ramo do arco da aorta.",
    ramosPrincipais: "Bifurca-se atrás da articulação esternoclavicular direita em artéria carótida comum direita e artéria subclávia direita.",
    territorio: "Lado direito da cabeça, pescoço e membro superior direito."
  },
  "pulmonary-trunk": {
    namePt: "Tronco Pulmonar",
    latinName: "Truncus pulmonalis",
    tipo: "arteria",
    origem: "Cone arterial do ventrículo direito através da valva pulmonar.",
    ramosPrincipais: "Bifurca-se sob o arco da aorta em artéria pulmonar direita e artéria pulmonar esquerda.",
    territorio: "Conduz sangue venoso aos pulmões para a hematose (circulação pulmonar)."
  },
  "right-coronary-artery": {
    namePt: "Artéria Coronária Direita (ACD)",
    latinName: "Arteria coronaria dextra",
    tipo: "arteria",
    origem: "Seio aórtico direito da aorta ascendente.",
    ramosPrincipais: "Ramo do nó sinoatrial (~60%), ramo marginal direito, ramo do nó AV (~80%) e ramo interventricular posterior (dominância direita em ~85%).",
    territorio: "Átrio direito, maior parte do ventrículo direito, parede inferior do ventrículo esquerdo e 1/3 posterior do septo interventricular."
  },
  "left-coronary-artery": {
    namePt: "Artéria Coronária Esquerda (ACE)",
    latinName: "Arteria coronaria sinistra",
    tipo: "arteria",
    origem: "Seio aórtico esquerdo da aorta ascendente.",
    ramosPrincipais: "Tronco curto que se bifurca em artéria interventricular anterior (IVA/DA) e artéria circunflexa (ACx).",
    territorio: "Átrio esquerdo, maior parte do ventrículo esquerdo, 2/3 anteriores do septo interventricular e ápice cardíaco."
  },
  "anterior-interventricular-artery": {
    namePt: "Artéria Interventricular Anterior (IVA / DA)",
    latinName: "Ramus interventricularis anterior",
    tipo: "arteria",
    origem: "Principal ramo terminal da artéria coronária esquerda.",
    ramosPrincipais: "Ramos diagonais (parede anterolateral do VE) e ramos septais perfurantes anteriores.",
    territorio: "Parede anterior do ventrículo esquerdo, 2/3 anteriores do septo interventricular e ápice cardíaco (artéria mais frequentemente ocluída no IAM)."
  },
  "circumflex-artery-of-heart": {
    namePt: "Artéria Circunflexa (ACx)",
    latinName: "Ramus circumflexus",
    tipo: "arteria",
    origem: "Ramo terminal da artéria coronária esquerda no sulco coronário esquerdo.",
    ramosPrincipais: "Ramo marginal esquerdo (obtuso marginal) e ramo do nó SA (~40%).",
    territorio: "Átrio esquerdo e paredes lateral e posterior do ventrículo esquerdo."
  },
  "common-carotid-artery": {
    namePt: "Artéria Carótida Comum",
    latinName: "Arteria carotis communis",
    tipo: "arteria",
    origem: "Direita: tronco braquiocefálico; Esquerda: diretamente do arco da aorta.",
    ramosPrincipais: "Não emite ramos no pescoço; bifurca-se na altura de C3–C4 (borda superior da cartilagem tireóidea) em carótida interna e externa.",
    territorio: "Principal eixo arterial da cabeça e pescoço."
  },
  "internal-carotid-artery": {
    namePt: "Artéria Carótida Interna",
    latinName: "Arteria carotis interna",
    tipo: "arteria",
    origem: "Bifurcação da artéria carótida comum (C3–C4); entra no crânio pelo canal carótico.",
    ramosPrincipais: "Artéria oftálmica, comunicante posterior, corióidea anterior, cerebral anterior e cerebral média (polígono de Willis).",
    territorio: "Porção anterior do encéfalo (lobos frontal, parietal e parte do temporal), globo ocular e órbita."
  },
  "external-carotid-artery": {
    namePt: "Artéria Carótida Externa",
    latinName: "Arteria carotis externa",
    tipo: "arteria",
    origem: "Bifurcação da artéria carótida comum (C3–C4).",
    ramosPrincipais: "Tireóidea superior, faríngea ascendente, lingual, facial, occipital, auricular posterior; terminais: maxilar e temporal superficial.",
    territorio: "Face, couro cabeludo, cavidade oral/nasal, faringe, tireoide superior e meninges (via artéria meníngea média da maxilar)."
  },
  "subclavian-artery": {
    namePt: "Artéria Subclávia",
    latinName: "Arteria subclavia",
    tipo: "arteria",
    origem: "Direita: tronco braquiocefálico; Esquerda: arco da aorta. Passa entre escalenos anterior e médio; torna-se artéria axilar na margem lateral da 1ª costela.",
    ramosPrincipais: "Artéria vertebral, artéria torácica interna, tronco tireocervical, tronco costocervical e artéria dorsal da escápula.",
    territorio: "Encéfalo posterior (via vertebral), parede torácica anterior/mama, pescoço profundo e todo o membro superior."
  },
  "axillary-artery": {
    namePt: "Artéria Axilar",
    latinName: "Arteria axillaris",
    tipo: "arteria",
    origem: "Continuação da artéria subclávia na margem lateral da 1ª costela; torna-se artéria braquial na margem inferior do redondo maior.",
    ramosPrincipais: "1ª parte: torácica superior; 2ª parte: toracoacromial e torácica lateral; 3ª parte: subescapular e circunflexas umerais anterior e posterior.",
    territorio: "Axila, parede torácica lateral/mama, cintura escapular e articulação do ombro."
  },
  "brachial-artery": {
    namePt: "Artéria Braquial",
    latinName: "Arteria brachialis",
    tipo: "arteria",
    origem: "Continuação da artéria axilar na margem inferior do redondo maior; bifurca-se na fossa cubital em artérias radial e ulnar.",
    ramosPrincipais: "Artéria braquial profunda (acompanha o nervo radial), colaterais ulnares superior e inferior.",
    territorio: "Braço, articulação do cotovelo e (pelos ramos terminais) antebraço e mão. Local clássico de aferição da pressão arterial."
  },
  "radial-artery": {
    namePt: "Artéria Radial",
    latinName: "Arteria radialis",
    tipo: "arteria",
    origem: "Ramo terminal lateral da artéria braquial na fossa cubital.",
    ramosPrincipais: "Recorrente radial, ramo palmar superficial, artéria principal do polegar e arco palmar profundo.",
    territorio: "Compartimento lateral do antebraço, punho (pulso radial no canal do pulso e tabaqueira anatômica) e arco palmar profundo."
  },
  "ulnar-artery": {
    namePt: "Artéria Ulnar",
    latinName: "Arteria ulnaris",
    tipo: "arteria",
    origem: "Ramo terminal medial (mais calibroso) da artéria braquial na fossa cubital.",
    ramosPrincipais: "Artéria interóssea comum (anterior e posterior), recorrentes ulnares e arco palmar superficial.",
    territorio: "Compartimento medial/profundo do antebraço e principal formadora do arco palmar superficial da mão."
  },
  "coeliac-trunk": {
    namePt: "Tronco Celíaco",
    latinName: "Truncus coeliacus",
    tipo: "arteria",
    origem: "Primeiro ramo ímpar anterior da aorta abdominal (nível T12, logo abaixo do hiato aórtico).",
    ramosPrincipais: "Trípode de Haller: artéria gástrica esquerda, artéria esplênica e artéria hepática comum.",
    territorio: "Vísceras do intestino anterior: esôfago abdominal, estômago, duodeno proximal (até papila maior), fígado, vias biliares, pâncreas e baço."
  },
  "superior-mesenteric-artery": {
    namePt: "Artéria Mesentérica Superior (AMS)",
    latinName: "Arteria mesenterica superior",
    tipo: "arteria",
    origem: "Segundo ramo ímpar anterior da aorta abdominal (nível L1, ~1 cm abaixo do tronco celíaco; cruza anteriormente a veia renal esquerda e a 3ª porção do duodeno).",
    ramosPrincipais: "Pancreaticoduodenal inferior, artérias jejunais e ileais (à esquerda), ileocólica, cólica direita e cólica média (à direita).",
    territorio: "Vísceras do intestino médio: duodeno distal, cabeça inferior do pâncreas, jejuno, íleo, ceco, apêndice, cólon ascendente e 2/3 proximais do cólon transverso."
  },
  "inferior-mesenteric-artery": {
    namePt: "Artéria Mesentérica Inferior (AMI)",
    latinName: "Arteria mesenterica inferior",
    tipo: "arteria",
    origem: "Terceiro ramo ímpar anterior da aorta abdominal (nível L3, ~3–4 cm acima da bifurcação aórtica).",
    ramosPrincipais: "Artéria cólica esquerda, artérias sigmóideas e artéria retal superior (ramo terminal).",
    territorio: "Vísceras do intestino posterior: 1/3 distal do cólon transverso, flexura esplênica, cólon descendente, cólon sigmoide e terço superior do reto."
  },
  "renal-artery": {
    namePt: "Artéria Renal",
    latinName: "Arteria renalis",
    tipo: "arteria",
    origem: "Ramo lateral par direto da aorta abdominal (L1–L2); a direita é mais longa e passa posteriormente à veia cava inferior.",
    ramosPrincipais: "Artéria suprarrenal inferior, ramos ureterais superiores e 5 artérias segmentares renais (circulação terminal).",
    territorio: "Rim, pelve renal, glândula suprarrenal (polo inferior) e terço superior do ureter."
  },
  "common-iliac-artery": {
    namePt: "Artéria Ilíaca Comum",
    latinName: "Arteria iliaca communis",
    tipo: "arteria",
    origem: "Bifurcação terminal da aorta abdominal no nível de L4.",
    ramosPrincipais: "Bifurca-se na frente da articulação sacroilíaca em artéria ilíaca interna e artéria ilíaca externa.",
    territorio: "Pelve, períneo, região glútea e membro inferior."
  },
  "internal-iliac-artery": {
    namePt: "Artéria Ilíaca Interna",
    latinName: "Arteria iliaca interna",
    tipo: "arteria",
    origem: "Ramo medial da bifurcação da artéria ilíaca comum.",
    ramosPrincipais: "Divisão posterior: iliolombar, sacrais laterais, glútea superior. Divisão anterior: umbilical (vesical superior), obturatória, vesical inferior/vaginal, uterina, retal média, pudenda interna e glútea inferior.",
    territorio: "Vísceras pélvicas, períneo, genitália externa e região glútea."
  },
  "external-iliac-artery": {
    namePt: "Artéria Ilíaca Externa",
    latinName: "Arteria iliaca externa",
    tipo: "arteria",
    origem: "Ramo lateral da bifurcação da artéria ilíaca comum; torna-se artéria femoral ao cruzar sob o ligamento inguinal.",
    ramosPrincipais: "Artéria epigástrica inferior e artéria circunflexa ilíaca profunda.",
    territorio: "Parede abdominal anteroinferior e todo o membro inferior."
  },
  "femoral-artery": {
    namePt: "Artéria Femoral",
    latinName: "Arteria femoralis",
    tipo: "arteria",
    origem: "Continuação da artéria ilíaca externa sob o ponto médio do ligamento inguinal (no trígono femoral, entre a veia femoral medial e o nervo femoral lateral).",
    ramosPrincipais: "Artéria femoral profunda (principal da coxa), epigástrica superficial, pudendas externas e descendente do joelho; torna-se artéria poplítea no hiato dos adutores.",
    territorio: "Todo o membro inferior (coxa, joelho, perna e pé). Local clássico de palpação de pulso e acesso vascular."
  },
  "popliteal-artery": {
    namePt: "Artéria Poplítea",
    latinName: "Arteria poplitea",
    tipo: "arteria",
    origem: "Continuação da artéria femoral após o hiato dos adutores (estrutura mais profunda da fossa poplítea).",
    ramosPrincipais: "Artérias geniculares (rede anastomótica do joelho); bifurca-se na borda inferior do músculo poplíteo em artéria tibial anterior e tronco tibiofibular (tibial posterior + fibular).",
    territorio: "Articulação do joelho, perna e pé."
  },
  "superior-vena-cava": {
    namePt: "Veia Cava Superior (VCS)",
    latinName: "Vena cava superior",
    tipo: "veia",
    origem: "Formada pela confluência das veias braquiocefálicas direita e esquerda atrás da 1ª cartilagem costal direita; desemboca no átrio direito.",
    ramosPrincipais: "Recebe a veia ázigo antes de penetrar no pericárdio.",
    territorio: "Drena sangue venoso da cabeça, pescoço, membros superiores e parede torácica."
  },
  "inferior-vena-cava": {
    namePt: "Veia Cava Inferior (VCI)",
    latinName: "Vena cava inferior",
    tipo: "veia",
    origem: "Formada pela união das veias ilíacas comuns direita e esquerda em L5 (à direita da aorta); atravessa o forame da veia cava no diafragma (T8) até o átrio direito.",
    ramosPrincipais: "Recebe veias lombares, gonadal direita, renais direita e esquerda, suprarrenal direita, frênicas inferiores e veias hepáticas.",
    territorio: "Drena sangue venoso dos membros inferiores, pelve, retroperitônio e (via veias hepáticas) de todo o trato GI processado pelo fígado."
  },
  "hepatic-portal-vein": {
    namePt: "Veia Porta Hepática",
    latinName: "Vena portae hepatis",
    tipo: "veia",
    origem: "Formada atrás do colo do pâncreas (L2) pela união da veia mesentérica superior e veia esplênica (que recebeu a veia mesentérica inferior).",
    ramosPrincipais: "Divide-se no hilo hepático em ramos direito e esquerdo; recebe veias gástricas esquerda/direita e cística.",
    territorio: "Conduz ~75–80% do fluxo sanguíneo hepático (sangue venoso rico em nutrientes absorvidos no trato gastrointestinal, pâncreas e baço)."
  },
  "internal-jugular-vein": {
    namePt: "Veia Jugular Interna",
    latinName: "Vena jugularis interna",
    tipo: "veia",
    origem: "Continuação do seio sigmoide no forame jugular; une-se à veia subclávia formando a veia braquiocefálica (ângulo venoso).",
    ramosPrincipais: "Recebe veias facial, lingual, faríngeas e tireóideas superiores e médias; no ângulo venoso esquerdo desemboca o ducto torácico.",
    territorio: "Principal via de drenagem venosa do encéfalo, face profunda e pescoço (sítio clássico de acesso venoso central)."
  },
  "great-saphenous-vein": {
    namePt: "Veia Safena Magna",
    latinName: "Vena saphena magna",
    tipo: "veia",
    origem: "Arco venoso dorsal do pé; sobe ANTERIORMENTE ao maléolo medial, pela face medial da perna e coxa, atravessando o hiato safeno para desembocar na veia femoral.",
    ramosPrincipais: "Recebe tributárias superficiais do membro inferior, pudendas externas e epigástrica superficial.",
    territorio: "Maior veia superficial do corpo; muito utilizada como enxerto em cirurgia de revascularização miocárdica."
  }
};

// ============================================================================
// 3. OSSOS (Crânio, Coluna, Tórax, Cinturas e Membros)
// ============================================================================
export const BONE_ANATOMY_DB: Record<string, BoneAnatomyEntry> = {
  "frontal-bone": {
    namePt: "Osso Frontal",
    latinName: "Os frontale",
    classificacao: "Osso plano e pneumático (abriga os seios frontais).",
    articulacoes: "Parietais (sutura coronal), esfenoide, etmoide, zigomáticos, maxilas, nasais e lacrimais.",
    acidentesOsseos: "Glabela, arcos superciliares, incisura/forame supraorbital, margem supraorbital, teto da órbita e seios frontais."
  },
  "parietal-bone": {
    namePt: "Osso Parietal",
    latinName: "Os parietale",
    classificacao: "Osso plano par que forma a maior parte da calvária (teto e paredes laterais do crânio).",
    articulacoes: "Parietal contralateral (sutura sagital), frontal (coronal), occipital (lambdoidea), temporal e esfenoide (ptério).",
    acidentesOsseos: "Linhas temporais superior e inferior, túber parietal, sulco do seio sagital superior e sulcos da artéria meníngea média (relacionados ao hematoma epidural no ptério)."
  },
  "occipital-bone": {
    namePt: "Osso Occipital",
    latinName: "Os occipitale",
    classificacao: "Osso plano e irregular da parte posterior e base do crânio (fossa posterior).",
    articulacoes: "Parietais, temporais, esfenoide (clivo) e atlas C1 (articulação atlanto-occipital).",
    acidentesOsseos: "Forame magno, côndilos occipitais, canal do hipoglosso, protuberância occipital externa (ínio), linhas nucais superior/inferior e clivo."
  },
  "temporal-bone": {
    namePt: "Osso Temporal",
    latinName: "Os temporale",
    classificacao: "Osso irregular e pneumático (partes escamosa, timpânica, petrosa e mastoidea); abriga as orelhas média e interna.",
    articulacoes: "Parietal, occipital, esfenoide, zigomático (arco zigomático) e mandíbula (ATM).",
    acidentesOsseos: "Processo mastoide, processo estiloide, forame estilomastoideo (nervo VII), meato acústico externo e interno, fossa mandibular, processo zigomático e canal carótico."
  },
  "sphenoid-bone": {
    namePt: "Osso Esfenoide",
    latinName: "Os sphenoidale",
    classificacao: "Osso irregular e pneumático ('pedra angular' da base do crânio, em forma de borboleta).",
    articulacoes: "Articula-se com todos os outros ossos do neurocrânio + vômer, palatinos e zigomáticos.",
    acidentesOsseos: "Sela turca (fossa hipofisária), asas maior e menor, processos pterigoides, canal óptico, fissura orbital superior, forame redondo (V2), forame oval (V3) e forame espinhoso (a. meníngea média)."
  },
  mandible: {
    namePt: "Mandíbula",
    latinName: "Mandibula",
    classificacao: "Osso irregular, ímpar e único osso móvel do crânio.",
    articulacoes: "Ossos temporais bilateralmente (articulação temporomandibular — ATM).",
    acidentesOsseos: "Corpo, ângulo e ramo da mandíbula, processo condilar (cabeça), processo coronoide, incisura da mandíbula, forame mandibular (lingula) e forame mentual."
  },
  maxilla: {
    namePt: "Maxila",
    latinName: "Maxilla",
    classificacao: "Osso irregular e pneumático par (abriga o maior seio paranasal — seio maxilar).",
    articulacoes: "Maxila oposta, frontal, zigomático, nasal, lacrimal, etmoide, palatino, vômer e concha nasal inferior.",
    acidentesOsseos: "Forame infraorbital, processo alveolar (dentes superiores), processo palatino (2/3 anteriores do palato duro), processo frontal e zigomático."
  },
  "atlas-c1": {
    namePt: "Atlas (Vértebra C1)",
    latinName: "Atlas (C1)",
    classificacao: "Osso irregular (vértebra cervical atípica sem corpo vertebral e sem processo espinhoso).",
    articulacoes: "Côndilos occipitais (movimento de 'sim') e áxis C2 (articulações atlantoaxiais mediana e laterais — movimento de 'não').",
    acidentesOsseos: "Arcos anterior e posterior, massas laterais, fóvea do dente, sulco da artéria vertebral e forames transversários."
  },
  "axis-c2": {
    namePt: "Áxis (Vértebra C2)",
    latinName: "Axis (C2)",
    classificacao: "Osso irregular (vértebra cervical atípica mais robusta, eixo de rotação da cabeça).",
    articulacoes: "Atlas C1 e vértebra C3.",
    acidentesOsseos: "Dente do áxis (processo odontoide — estabilizado pelo ligamento transverso do atlas), processo espinhoso bífido e forames transversários."
  },
  "cervical-vertebra": {
    namePt: "Vértebra Cervical (C3–C7)",
    latinName: "Vertebra cervicalis",
    classificacao: "Osso irregular da coluna cervical (7 vértebras no total).",
    articulacoes: "Vértebras adjacentes (sínfises intervertebrais e articulações zigapofisárias).",
    acidentesOsseos: "Forame transversário (passagem da artéria vertebral de C6 a C1), processos uncinados, forame vertebral triangular amplo e processo espinhoso bífido (C3–C6; C7 é proeminente)."
  },
  "thoracic-vertebra": {
    namePt: "Vértebra Torácica (T1–T12)",
    latinName: "Vertebra thoracica",
    classificacao: "Osso irregular da coluna torácica (12 vértebras).",
    articulacoes: "Vértebras adjacentes e costelas (articulações costovertebrais e costotransversárias).",
    acidentesOsseos: "Fóveas costais no corpo e nos processos transversos, corpo em forma de coração e processos espinhosos longos e inclinados inferiormente."
  },
  "lumbar-vertebra": {
    namePt: "Vértebra Lombar (L1–L5)",
    latinName: "Vertebra lumbalis",
    classificacao: "Osso irregular robusto adaptado para sustentação de grande carga axial (5 vértebras).",
    articulacoes: "Vértebras adjacentes; L5 articula-se com o sacro (articulação lombossacral).",
    acidentesOsseos: "Corpo reniforme maciço, processos mamilares e acessórios, processo espinhoso curto e quadrilátero, sem forame transversário nem fóveas costais."
  },
  sacrum: {
    namePt: "Sacro",
    latinName: "Os sacrum",
    classificacao: "Osso irregular triangular formado pela fusão das 5 vértebras sacrais (S1–S5).",
    articulacoes: "Vértebra L5 (promontório), ossos do quadril (articulações sacroilíacas) e cóccix.",
    acidentesOsseos: "Promontório sacral, asas do sacro, forames sacrais anteriores e posteriores, cristas sacrais mediana/intermédia/lateral, canal sacral e hiato sacral."
  },
  sternum: {
    namePt: "Esterno",
    latinName: "Sternum",
    classificacao: "Osso plano anterior do tórax (manúbrio, corpo e processo xifoide); rico em medula óssea vermelha.",
    articulacoes: "Clavículas (esternoclaviculares) e 1ª a 7ª cartilagens costais.",
    acidentesOsseos: "Incisura jugular (fúrcula), incisuras claviculares, ângulo esternal (de Louis — nível da 2ª costela e T4–T5) e processo xifoide."
  },
  rib: {
    namePt: "Costela",
    latinName: "Costa",
    classificacao: "Osso plano e alongado (12 pares: 1ª–7ª verdadeiras, 8ª–10ª falsas e 11ª–12ª flutuantes).",
    articulacoes: "Vértebras torácicas posteriormente e cartilagens costais/esterno anteriormente.",
    acidentesOsseos: "Cabeça, colo, tubérculo costal, ângulo costal e sulco da costela na margem inferior (onde cursa o feixe VAN intercostal — punção sempre na borda SUPERIOR da costela)."
  },
  clavicle: {
    namePt: "Clavícula",
    latinName: "Clavicula",
    classificacao: "Osso longo em formato de 'S' (única conexão óssea entre o membro superior e o esqueleto axial; primeiro osso a ossificar).",
    articulacoes: "Esterno medialmente (esternoclavicular) e acrômio da escápula lateralmente (acromioclavicular).",
    acidentesOsseos: "Extremidades esternal e acromial, tubérculo conoide, linha trapezoide e sulco do músculo subclávio (local frequente de fratura no terço médio)."
  },
  scapula: {
    namePt: "Escápula",
    latinName: "Scapula",
    classificacao: "Osso plano triangular na face posterolateral do tórax (2ª à 7ª costela).",
    articulacoes: "Úmero (glenoumeral) e clavícula (acromioclavicular).",
    acidentesOsseos: "Espinha da escápula, acrômio, processo coracoide, cavidade glenoidal, tubérculos supraglenoidal e infraglenoidal, fossas supraespinal, infraespinal e subescapular, incisura da escápula."
  },
  humerus: {
    namePt: "Úmero",
    latinName: "Humerus",
    classificacao: "Osso longo (maior osso do membro superior).",
    articulacoes: "Escápula (glenoumeral), rádio e ulna (articulação do cotovelo).",
    acidentesOsseos: "Cabeça, colos anatômico e cirúrgico (n. axilar), tubérculos maior e menor, sulco intertubercular, tuberosidade deltoidea, sulco do nervo radial, epicôndilos medial (n. ulnar) e lateral, tróclea, capítulo e fossa do olécrano."
  },
  radius: {
    namePt: "Rádio",
    latinName: "Radius",
    classificacao: "Osso longo lateral do antebraço (gira sobre a ulna na pronação/supinação).",
    articulacoes: "Úmero (capítulo), ulna (radiulnares proximal e distal) e ossos escafoide e semilunar (radiocarpal).",
    acidentesOsseos: "Cabeça do rádio, colo, tuberosidade do rádio (inserção do bíceps), processo estiloide do rádio e tubérculo dorsal (de Lister). Local clássico da fratura de Colles."
  },
  ulna: {
    namePt: "Ulna",
    latinName: "Ulna",
    classificacao: "Osso longo medial e estabilizador do antebraço.",
    articulacoes: "Úmero (tróclea) e rádio (radiulnares proximal e distal); NÃO se articula diretamente com o carpo (separada pelo disco articular).",
    acidentesOsseos: "Olécrano (inserção do tríceps), incisura troclear, processo coronoide, tuberosidade da ulna (braquial), incisura radial, cabeça e processo estiloide da ulna."
  },
  scaphoid: {
    namePt: "Osso Escafoide",
    latinName: "Os scaphoideum",
    classificacao: "Osso curto da fileira proximal do carpo (assoalho da tabaqueira anatômica).",
    articulacoes: "Rádio, semilunar, capitato, trapézio e trapezoide.",
    acidentesOsseos: "Tubérculo do escafoide; osso carpal mais fraturado (queda com mão espalmada), com alto risco de necrose avascular do polo proximal por irrigação retrógrada."
  },
  "hip-bone": {
    namePt: "Osso do Quadril (Ílio, Ísquio e Púbis)",
    latinName: "Os coxae",
    classificacao: "Osso plano/irregular formado pela fusão de ílio, ísquio e púbis no acetábulo.",
    articulacoes: "Sacro (sacroilíaca), osso do quadril contralateral (sínfise púbica) e fêmur (coxofemoral).",
    acidentesOsseos: "Crista ilíaca, EIAS, EIAI, EIPS, acetábulo, forame obturado, tuberosidade isquiática, espinha isquiática, incisuras isquiáticas maior/menor, ramo isquiopúbico e tubérculo púbico."
  },
  femur: {
    namePt: "Fêmur",
    latinName: "Femur",
    classificacao: "Osso longo (maior, mais longo e mais resistente osso do corpo humano).",
    articulacoes: "Osso do quadril (acetábulo), patela e tíbia (articulação do joelho).",
    acidentesOsseos: "Cabeça (fóvea), colo do fêmur, trocanteres maior e menor, linha e crista intertrocantérica, linha áspera, côndilos medial e lateral, epicôndilos, fossa intercondilar e tubérculo do adutor."
  },
  patella: {
    namePt: "Patela",
    latinName: "Patella",
    classificacao: "Maior osso sesamoide do corpo, desenvolvido no interior do tendão do quadríceps femoral.",
    articulacoes: "Face patelar do fêmur (articulação patelofemoral).",
    acidentesOsseos: "Base superior, ápice inferior (ligamento patelar) e faces articulares medial e lateral; aumenta o braço de alavanca do quadríceps."
  },
  tibia: {
    namePt: "Tíbia",
    latinName: "Tibia",
    classificacao: "Osso longo medial da perna (principal sustentador de carga abaixo do joelho).",
    articulacoes: "Fêmur (joelho), fíbula (tibiofibulares proximal e distal) e tálus (tornozelo).",
    acidentesOsseos: "Côndilos medial e lateral (platô tibial), eminência intercondilar, tuberosidade da tíbia (ligamento patelar), margem anterior (crista), linha do músculo sóleo e maléolo medial."
  },
  fibula: {
    namePt: "Fíbula",
    latinName: "Fibula",
    classificacao: "Osso longo lateral e delgado da perna (não sustenta peso axial; serve para inserção muscular e estabilidade do tornozelo).",
    articulacoes: "Tíbia (proximal e sindesmose distal) e tálus (tornozelo).",
    acidentesOsseos: "Cabeça e colo da fíbula (relação direta com o nervo fibular comum!) e maléolo lateral (mais distal e posterior que o medial)."
  },
  talus: {
    namePt: "Tálus",
    latinName: "Talus",
    classificacao: "Osso curto do tarso sem nenhuma inserção muscular direta; transmite todo o peso do corpo da tíbia ao pé.",
    articulacoes: "Tíbia e fíbula (talocrural), calcâneo (subtalar) e navicular (talonavicular).",
    acidentesOsseos: "Tróclea do tálus, cabeça, colo e sulco do tálus (forma o seio do tarso com o calcâneo)."
  },
  calcaneus: {
    namePt: "Calcâneo",
    latinName: "Calcaneus",
    classificacao: "Maior e mais forte osso curto do tarso (forma o calcanhar).",
    articulacoes: "Tálus superiormente e cuboide anteriormente.",
    acidentesOsseos: "Tuberosidade do calcâneo (inserção do tendão do calcâneo/Aquiles), sustentáculo do tálus (apoio medial do tálus) e sulco do calcâneo."
  }
};

export function lookupNerveAnatomy(rawName: string): ExtraLookupResult<NerveAnatomyEntry> {
  const clean = cleanAnatomySlug(rawName);
  if (NERVE_ANATOMY_DB[clean]) return { key: clean, entry: NERVE_ANATOMY_DB[clean] };

  // Mapeamento de ramos e variações numeradas (ex.: olfactory-nerve-i, vagus-nerve-x, branch-of-radial-nerve)
  const strippedRoman = clean.replace(/-(i|ii|iii|iv|v|vi|vii|viii|ix|x|xi|xii)$/, "");
  if (NERVE_ANATOMY_DB[strippedRoman]) {
    return { key: strippedRoman, entry: NERVE_ANATOMY_DB[strippedRoman] };
  }
  for (const [key, entry] of Object.entries(NERVE_ANATOMY_DB)) {
    if (clean.includes(key)) {
      return {
        key,
        entry,
        substructureNote: `Ramo / segmento associado — ficha principal de ${entry.namePt}`
      };
    }
  }
  return { key: clean, entry: null };
}

export function lookupVesselAnatomy(rawName: string): ExtraLookupResult<VesselAnatomyEntry> {
  const clean = cleanAnatomySlug(rawName);
  if (VESSEL_ANATOMY_DB[clean]) return { key: clean, entry: VESSEL_ANATOMY_DB[clean] };

  // Plural → singular (ex: internal-thoracic-veins)
  const singular = clean.replace(/arteries$/, "artery").replace(/veins$/, "vein");
  if (VESSEL_ANATOMY_DB[singular]) return { key: singular, entry: VESSEL_ANATOMY_DB[singular] };

  if (clean.includes("inferior-vena-cava")) {
    return { key: "inferior-vena-cava", entry: VESSEL_ANATOMY_DB["inferior-vena-cava"] };
  }
  if (clean.includes("coronary-artery") && clean.includes("right")) {
    return { key: "right-coronary-artery", entry: VESSEL_ANATOMY_DB["right-coronary-artery"], substructureNote: "Ramo da artéria coronária direita" };
  }
  if (clean.includes("anterior-interventricular")) {
    return { key: "anterior-interventricular-artery", entry: VESSEL_ANATOMY_DB["anterior-interventricular-artery"], substructureNote: "Ramo da artéria interventricular anterior (IVA/DA)" };
  }
  for (const [key, entry] of Object.entries(VESSEL_ANATOMY_DB)) {
    if (clean.includes(key)) {
      return {
        key,
        entry,
        substructureNote: `Ramo / tributária associada — ficha principal de ${entry.namePt}`
      };
    }
  }
  return { key: clean, entry: null };
}

export function lookupBoneAnatomy(rawName: string): ExtraLookupResult<BoneAnatomyEntry> {
  const clean = cleanAnatomySlug(rawName);
  if (BONE_ANATOMY_DB[clean]) return { key: clean, entry: BONE_ANATOMY_DB[clean] };

  if (clean.includes("cervical-vertebra") || /^.*-c[3-7]$/.test(clean)) {
    return { key: "cervical-vertebra", entry: BONE_ANATOMY_DB["cervical-vertebra"] };
  }
  if (clean.includes("thoracic-vertebra") || /^.*-t([1-9]|1[0-2])$/.test(clean)) {
    return { key: "thoracic-vertebra", entry: BONE_ANATOMY_DB["thoracic-vertebra"] };
  }
  if (clean.includes("lumbar-vertebra") || /^.*-l[1-5]$/.test(clean)) {
    return { key: "lumbar-vertebra", entry: BONE_ANATOMY_DB["lumbar-vertebra"] };
  }
  if (clean.includes("rib") && !clean.includes("cartilage")) {
    return { key: "rib", entry: BONE_ANATOMY_DB.rib };
  }
  if (clean.includes("sternum") || clean === "xiphoid-process") {
    return { key: "sternum", entry: BONE_ANATOMY_DB.sternum, substructureNote: "Parte do esterno — ficha geral do Esterno" };
  }
  if (clean.includes("scaphoid")) {
    return { key: "scaphoid", entry: BONE_ANATOMY_DB.scaphoid };
  }
  for (const [key, entry] of Object.entries(BONE_ANATOMY_DB)) {
    if (clean === key || clean === `${key}-bone`) {
      return { key, entry };
    }
  }
  return { key: clean, entry: null };
}
