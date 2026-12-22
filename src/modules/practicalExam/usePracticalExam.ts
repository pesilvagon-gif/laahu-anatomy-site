import { useEffect, useMemo, useRef, useState } from "react";
import type { AnatomyNodeMeta } from "../../types/anatomy";
import {
  buildExamMistakes,
  generateExamQuestions,
  getExamAvailability
} from "./examEngine";
import {
  DEFAULT_EXAM_CONFIG,
  type ExamAvailability,
  type ExamConfig,
  type ExamMistake,
  type ExamPhase,
  type ExamPinRequest,
  type ExamQuestion
} from "./types";

export interface PracticalExamController {
  config: ExamConfig;
  updateConfig: (patch: Partial<ExamConfig>) => void;
  phase: ExamPhase;
  questions: ExamQuestion[];
  currentIndex: number;
  currentQuestion: ExamQuestion | null;
  answers: Record<string, number>;
  currentAnswer: number | null;
  answeredCount: number;
  correctCount: number;
  wrongCount: number;
  totalCount: number;
  mistakes: ExamMistake[];
  reviewTargetId: string | null;
  generationError: string | null;
  availability: ExamAvailability;
  catalogReady: boolean;
  /** true somente durante uma questão ainda não respondida (nome oculto na ficha). */
  redacted: boolean;
  pinRequest: ExamPinRequest | null;
  liveBadge: string;
  startExam: () => void;
  retryExam: () => void;
  selectAnswer: (optionIndex: number) => void;
  nextQuestion: () => void;
  resetToConfig: () => void;
  reviewMistake: (targetId: string) => void;
}

export function usePracticalExam(
  catalog: AnatomyNodeMeta[],
  active: boolean
): PracticalExamController {
  const [config, setConfig] = useState<ExamConfig>(DEFAULT_EXAM_CONFIG);
  const [phase, setPhase] = useState<ExamPhase>("config");
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [reviewTargetId, setReviewTargetId] = useState<string | null>(null);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [pinRequest, setPinRequest] = useState<ExamPinRequest | null>(null);
  const pinSeqRef = useRef(0);

  const pin = (targetId: string) => {
    pinSeqRef.current += 1;
    setPinRequest({ targetId, seq: pinSeqRef.current });
  };

  // Ao sair do Modo Prova, limpa a sessão para que a próxima entrada comece na configuração.
  useEffect(() => {
    if (active) return;
    setPhase("config");
    setQuestions([]);
    setAnswers({});
    setCurrentIndex(0);
    setReviewTargetId(null);
    setGenerationError(null);
    setPinRequest(null);
  }, [active]);

  const availability = useMemo(
    () => getExamAvailability(catalog, config),
    [catalog, config]
  );

  const answeredCount = useMemo(() => {
    let total = 0;
    for (const question of questions) {
      if (answers[question.id] !== undefined) total += 1;
    }
    return total;
  }, [questions, answers]);

  const correctCount = useMemo(() => {
    let total = 0;
    for (const question of questions) {
      if (answers[question.id] === question.correctIndex) total += 1;
    }
    return total;
  }, [questions, answers]);

  const mistakes = useMemo(
    () => (phase === "summary" ? buildExamMistakes(questions, answers) : []),
    [phase, questions, answers]
  );

  const totalCount = questions.length;
  const currentQuestion =
    phase === "running" ? questions[currentIndex] ?? null : null;
  const currentAnswer = currentQuestion
    ? answers[currentQuestion.id] ?? null
    : null;
  const redacted =
    phase === "running" && currentQuestion !== null && currentAnswer === null;

  const liveBadge =
    phase === "running"
      ? `${answeredCount}/${totalCount}`
      : phase === "summary"
      ? `${correctCount}/${totalCount}`
      : "";

  const updateConfig = (patch: Partial<ExamConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
    setGenerationError(null);
  };

  const startWithConfig = (nextConfig: ExamConfig) => {
    const generated = generateExamQuestions(catalog, nextConfig);
    if (generated.length === 0) {
      setGenerationError(
        "Não há estruturas elegíveis suficientes para montar a prova com esta configuração."
      );
      setPhase("config");
      return;
    }

    setConfig(nextConfig);
    setGenerationError(null);
    setQuestions(generated);
    setAnswers({});
    setCurrentIndex(0);
    setReviewTargetId(null);
    setPhase("running");
    pin(generated[0].targetId);
  };

  const startExam = () => {
    startWithConfig(config);
  };

  const retryExam = () => {
    startWithConfig(config);
  };

  const selectAnswer = (optionIndex: number) => {
    if (phase !== "running" || !currentQuestion) return;
    if (optionIndex < 0 || optionIndex >= currentQuestion.options.length) return;

    setAnswers((prev) => {
      if (prev[currentQuestion.id] !== undefined) return prev;
      return { ...prev, [currentQuestion.id]: optionIndex };
    });
  };

  const nextQuestion = () => {
    if (phase !== "running" || !currentQuestion) return;
    if (answers[currentQuestion.id] === undefined) return;

    if (currentIndex + 1 < questions.length) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      pin(questions[nextIndex].targetId);
      return;
    }

    const finalMistakes = buildExamMistakes(questions, answers);
    const firstMistake = finalMistakes[0] ?? null;
    setReviewTargetId(firstMistake?.targetId ?? null);
    if (firstMistake) {
      pin(firstMistake.targetId);
    } else {
      setPinRequest(null);
    }
    setPhase("summary");
  };

  const resetToConfig = () => {
    setPhase("config");
    setQuestions([]);
    setAnswers({});
    setCurrentIndex(0);
    setReviewTargetId(null);
    setGenerationError(null);
    setPinRequest(null);
  };

  const reviewMistake = (targetId: string) => {
    if (phase !== "summary") return;
    if (!mistakes.some((mistake) => mistake.targetId === targetId)) return;
    setReviewTargetId(targetId);
    pin(targetId);
  };

  return {
    config,
    updateConfig,
    phase,
    questions,
    currentIndex,
    currentQuestion,
    answers,
    currentAnswer,
    answeredCount,
    correctCount,
    wrongCount: answeredCount - correctCount,
    totalCount,
    mistakes,
    reviewTargetId,
    generationError,
    availability,
    catalogReady: catalog.length > 0,
    redacted,
    pinRequest,
    liveBadge,
    startExam,
    retryExam,
    selectAnswer,
    nextQuestion,
    resetToConfig,
    reviewMistake
  };
}
