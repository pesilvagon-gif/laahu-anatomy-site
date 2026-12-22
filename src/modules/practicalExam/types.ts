import type { AnatomyRegion, AnatomySystem } from "../../types/anatomy";

export type ExamRegionFilter =
  | "general"
  | "abdomen"
  | "upperLimb"
  | "lowerLimb"
  | "headNeck";

export type ExamMode = "basic" | "advanced";

export type ExamQuestionCount = 5 | 10 | 20;

export type AdvancedField =
  | "innervation"
  | "vascularization"
  | "origin"
  | "insertion"
  | "action";

export type ExamPhase = "config" | "running" | "summary";

export interface ExamConfig {
  region: ExamRegionFilter;
  count: ExamQuestionCount;
  mode: ExamMode;
}

export interface ExamQuestion {
  id: string;
  mode: ExamMode;
  targetId: string;
  /** Nome exibido apenas no feedback/resumo (nunca antes da resposta). */
  targetLabel: string;
  targetSystem: AnatomySystem;
  targetRegion: AnatomyRegion;
  field: AdvancedField | null;
  prompt: string;
  options: string[];
  correctIndex: number;
}

export interface ExamMistake {
  targetId: string;
  targetLabel: string;
  system: AnatomySystem;
  region: AnatomyRegion;
  fields: AdvancedField[];
  count: number;
}

export interface ExamAvailability {
  targetCount: number;
  slotCount: number;
  canStart: boolean;
  poolLabel: string;
}

export interface ExamPinRequest {
  targetId: string;
  seq: number;
}

export const DEFAULT_EXAM_CONFIG: ExamConfig = {
  region: "general",
  count: 10,
  mode: "basic"
};
