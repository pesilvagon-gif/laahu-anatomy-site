export type AnatomySex = "male" | "female";

export type AnatomySystem =
  | "Skeletal"
  | "Muscular"
  | "Vascular"
  | "Nervous"
  | "Visceral"
  | "Lymphoid"
  | "Other";

export type AnatomyRegion =
  | "HeadNeck"
  | "Spine"
  | "Thorax"
  | "Abdomen"
  | "Pelvis"
  | "Torso"
  | "UpperLimb"
  | "LowerLimb"
  | "Heart"
  | "Accessory"
  | "Other";

export type SelectionFocusMode = "highlight" | "translucent" | "isolate";

export type CameraViewPreset = "anterior" | "posterior" | "right" | "left";

export type ClippingAxisKey = "sagittal" | "coronal" | "axial";

export interface ClippingPlaneState {
  enabled: boolean;
  /** Posição normalizada de -100 a +100 ao longo do eixo anatômico (0 = plano mediano/central) */
  position: number;
  inverted: boolean;
}

export type ClippingConfig = Record<ClippingAxisKey, ClippingPlaneState>;

export const DEFAULT_CLIPPING_CONFIG: ClippingConfig = {
  sagittal: { enabled: false, position: 0, inverted: false },
  coronal: { enabled: false, position: 0, inverted: false },
  axial: { enabled: false, position: 0, inverted: false }
};

export interface AnatomyNodeMeta {
  id: string;
  name: string;
  system: AnatomySystem;
  region: AnatomyRegion;
  subregion: string;
  tissue_pt: string;
  kind_pt: string;
  group: string;
  side: "L" | "R" | "C";
  anatomical_name: string;
  latin_name: string;
  origin: string;
  insertion: string;
  action: string;
  fidelity_note: string;
  accessory: boolean;
  default_hidden: boolean;
}

export interface MuscleAnatomyEntry {
  namePt: string;
  latinName: string;
  origin: string;
  insertion: string;
  innervation: string;
  vascularization: string;
  action?: string;
}

export type PedCategory = "Sistemas" | "Regiões";

export interface PedTopic {
  id: string;
  title: string;
  week: string;
  objectives: string[];
  systemFilter?: AnatomySystem | AnatomySystem[];
  regionFilter?: AnatomyRegion[];
  structurePrefixes?: string[];
}

export interface PedModule {
  id: string;
  code: string;
  category: PedCategory;
  title: string;
  description: string;
  topics: PedTopic[];
}

export interface ClinicalCaseStructure {
  id: string;
  nomePtBr: string;
  papelNoCaso: string;
}

export interface ClinicalCaseAnalysis {
  sintese: string;
  pontosChave: string[];
  estruturasRelacionadas: ClinicalCaseStructure[];
  hipotesesAnatomoclinicas: string[];
  correlacaoAnatomoclinica: string;
  origem: "online" | "cache" | "offline";
  provedor?: string;
  sexoSugerido?: AnatomySex;
}
