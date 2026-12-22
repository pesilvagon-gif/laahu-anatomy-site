/**
 * Metadados anatômicos do intestino delgado pós-duodenal.
 *
 * A malha `jejunum` do GLB original representa todo o intestino delgado pós-duodenal
 * (tubo único). No carregamento ela é dividida in-memory em duas estruturas
 * independentes: `jejunum` (2/5 proximais, quadrante superior esquerdo) e `ileum`
 * (3/5 distais, quadrante inferior direito), sem sobrescrever o arquivo original.
 */

/** Fração proximal (2/5) atribuída ao jejuno; os 3/5 distais restantes formam o íleo. */
export const SMALL_INTESTINE_JEJUNUM_FRACTION = 0.4;

/** Overrides de userData/meta do jejuno (2/5 proximais do intestino delgado, QSE). */
export const JEJUNUM_USERDATA_OVERRIDES: Record<string, unknown> = {
  anatomical_name: "Jejunum",
  name_en: "jejunum",
  latin_name: "Jejunum",
  kind: "Digestive_SmallIntestine",
  kind_pt: "Jejuno (intestino delgado)",
  action:
    "2/5 proximais do intestino delgado (quadrante superior esquerdo): digestão enzimática e absorção de nutrientes, com pregas circulares mais proeminentes.",
  fidelity_note:
    "Segmento proximal (40%) obtido por divisão geodésica in-memory da malha jejunum do Z-Anatomy; GLB original preservado."
};

/** userData/meta próprios do íleo (3/5 distais do intestino delgado, QID). */
export const ILEUM_USERDATA_OVERRIDES: Record<string, unknown> = {
  system: "Visceral",
  tissue: "Digestive",
  tissue_pt: "Sistema digestório",
  kind: "Digestive_SmallIntestine",
  kind_pt: "Íleo (intestino delgado)",
  group: "Digestive_SmallIntestine",
  region: "Abdomen",
  subregion: "Digestive",
  side: "C",
  anatomical_name: "Ileum",
  name_en: "ileum",
  latin_name: "Ileum",
  origin: "N/A",
  insertion: "N/A",
  action:
    "3/5 distais do intestino delgado (quadrante inferior direito): absorção de vitamina B12, sais biliares e água; placas de Peyer (defesa linfoide); termina na junção ileocecal.",
  fidelity_note:
    "Segmento distal (60%) obtido por divisão geodésica in-memory da malha jejunum do Z-Anatomy; GLB original preservado.",
  accessory: false,
  default_hidden: true
};
