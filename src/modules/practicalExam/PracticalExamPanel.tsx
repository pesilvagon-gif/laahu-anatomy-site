import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  ListChecks,
  LogOut,
  Play,
  RotateCcw,
  Settings2,
  Target,
  Trophy,
  X,
  XCircle
} from "lucide-react";
import {
  ADVANCED_FIELD_META,
  ANATOMY_REGION_LABELS,
  EXAM_COUNT_OPTIONS,
  EXAM_MODE_LABELS,
  EXAM_REGION_LABELS,
  EXAM_REGION_OPTIONS,
  EXAM_SYSTEM_LABELS
} from "./examEngine";
import type { ExamMode } from "./types";
import type { PracticalExamController } from "./usePracticalExam";

interface PracticalExamPanelProps {
  controller: PracticalExamController;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onExitExam: () => void;
}

const MODE_OPTIONS: { id: ExamMode; title: string; description: string }[] = [
  {
    id: "basic",
    title: "Básico",
    description: "Identificar o nome da estrutura destacada no modelo 3D"
  },
  {
    id: "advanced",
    title: "Avançado",
    description: "Responder inervação, origem, inserção ou ação da estrutura"
  }
];

function ExamConfigContent({
  controller,
  onExitExam
}: {
  controller: PracticalExamController;
  onExitExam: () => void;
}) {
  const regionHint = EXAM_REGION_OPTIONS.find(
    (option) => option.id === controller.config.region
  )?.hint;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-fuchsia-500/30 bg-fuchsia-500/[0.07] p-3">
        <p className="text-xs font-semibold text-fuchsia-200">Prova Prática (Alfinete)</p>
        <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
          A estrutura sorteada é destacada no modelo 3D com foco automático de câmera. O
          nome fica oculto na ficha lateral até a resposta.
        </p>
      </div>

      <section>
        <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Região / sistema
        </p>
        <div className="grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="Região da prova">
          {EXAM_REGION_OPTIONS.map((option) => {
            const selected = controller.config.region === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => controller.updateConfig({ region: option.id })}
                className={`rounded-lg border px-2 py-2 text-xs font-semibold transition ${
                  selected
                    ? "border-fuchsia-400/70 bg-fuchsia-500/20 text-fuchsia-100 shadow-[0_0_18px_-8px_rgba(232,121,249,0.85)]"
                    : "border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700 hover:bg-slate-800/60"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
        {regionHint && (
          <p className="mt-1.5 text-[10.5px] leading-relaxed text-slate-400">{regionHint}</p>
        )}
      </section>

      <section>
        <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Quantidade de questões
        </p>
        <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Quantidade de questões">
          {EXAM_COUNT_OPTIONS.map((count) => {
            const selected = controller.config.count === count;
            return (
              <button
                key={count}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => controller.updateConfig({ count })}
                className={`rounded-lg border px-2 py-1.5 text-xs font-semibold transition ${
                  selected
                    ? "border-fuchsia-400/70 bg-fuchsia-500/20 text-fuchsia-100"
                    : "border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700 hover:bg-slate-800/60"
                }`}
              >
                {count} questões
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Modo da prova
        </p>
        <div className="grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="Modo da prova">
          {MODE_OPTIONS.map((option) => {
            const selected = controller.config.mode === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => controller.updateConfig({ mode: option.id })}
                className={`rounded-xl border p-2.5 text-left transition ${
                  selected
                    ? "border-fuchsia-400/70 bg-fuchsia-500/15 shadow-[0_0_18px_-8px_rgba(232,121,249,0.85)]"
                    : "border-slate-800 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-800/60"
                }`}
              >
                <p
                  className={`text-xs font-bold ${
                    selected ? "text-fuchsia-100" : "text-slate-200"
                  }`}
                >
                  {option.title}
                </p>
                <p className="mt-1 text-[10px] leading-snug text-slate-400">
                  {option.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <div className="rounded-lg border border-slate-800 bg-slate-950/55 px-2.5 py-2 text-[10.5px] leading-relaxed text-slate-400">
        {controller.catalogReady ? (
          <>
            <span className="font-semibold text-slate-200">Disponível: </span>
            {controller.availability.poolLabel}
            {!controller.availability.canStart && (
              <span className="mt-1 block text-rose-300">
                Não há estruturas suficientes nesta configuração.
              </span>
            )}
          </>
        ) : (
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-400" />
            Aguardando o carregamento do modelo 3D...
          </span>
        )}
      </div>

      {controller.generationError && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-400/40 bg-rose-500/10 p-2.5 text-[11px] leading-relaxed text-rose-100">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-300" />
          <span>{controller.generationError}</span>
        </div>
      )}

      <button
        type="button"
        onClick={controller.startExam}
        disabled={!controller.catalogReady || !controller.availability.canStart}
        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-fuchsia-500 px-3 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-fuchsia-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
      >
        <Play className="h-3.5 w-3.5" />
        Iniciar prova
      </button>

      <button
        type="button"
        onClick={onExitExam}
        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 text-[11px] font-medium text-slate-300 transition hover:border-slate-700 hover:bg-slate-800/70 hover:text-white"
      >
        <LogOut className="h-3.5 w-3.5" />
        Sair do modo prova
      </button>
    </div>
  );
}

function ExamRunningContent({
  controller,
  onExitExam
}: {
  controller: PracticalExamController;
  onExitExam: () => void;
}) {
  const question = controller.currentQuestion;
  if (!question) return null;

  const answer = controller.currentAnswer;
  const answered = answer !== null;
  const isCorrect = answered && answer === question.correctIndex;
  const isLastQuestion = controller.currentIndex + 1 >= controller.totalCount;
  const fieldMeta = question.field ? ADVANCED_FIELD_META[question.field] : null;

  return (
    <div className="space-y-3.5">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-md bg-fuchsia-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-fuchsia-200 ring-1 ring-fuchsia-400/25">
            <Target className="h-3 w-3" />
            {EXAM_MODE_LABELS[question.mode]}
            {fieldMeta ? ` · ${fieldMeta.label}` : ""}
          </span>
          <span className="rounded-md bg-slate-800/90 px-2 py-0.5 text-[10px] font-medium text-slate-300">
            {EXAM_REGION_LABELS[controller.config.region]}
          </span>
        </div>

        <div className="flex gap-0.5" aria-hidden="true">
          {controller.questions.map((item, index) => {
            const itemAnswer = controller.answers[item.id];
            const color =
              itemAnswer !== undefined
                ? itemAnswer === item.correctIndex
                  ? "bg-emerald-400"
                  : "bg-rose-500"
                : index === controller.currentIndex
                ? "bg-fuchsia-400"
                : "bg-slate-700";
            return <span key={item.id} className={`h-1.5 flex-1 rounded-full ${color}`} />;
          })}
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1.5">
            <p className="text-[9px] font-bold uppercase tracking-wider text-emerald-300/85">
              Acertos
            </p>
            <p className="text-base font-black leading-tight text-emerald-300">
              {controller.correctCount}
            </p>
          </div>
          <div className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1.5">
            <p className="text-[9px] font-bold uppercase tracking-wider text-rose-300/85">
              Erros
            </p>
            <p className="text-base font-black leading-tight text-rose-300">
              {controller.wrongCount}
            </p>
          </div>
        </div>

        <p className="text-[10px] text-slate-400">
          Questão {controller.currentIndex + 1} de {controller.totalCount} ·{" "}
          {controller.answeredCount} respondida(s)
        </p>
      </div>

      <div className="rounded-xl border border-slate-700/80 bg-slate-950/65 p-3">
        <p className="text-[13px] font-semibold leading-snug text-slate-100">
          {question.prompt}
        </p>
        <p className="mt-1.5 text-[10.5px] leading-relaxed text-slate-400">
          Observe a estrutura destacada no modelo 3D. O nome e o termo em latim permanecem
          ocultos na ficha lateral até você responder.
        </p>
      </div>

      <div className="space-y-1.5" role="group" aria-label="Alternativas">
        {question.options.map((option, index) => {
          const selected = answer === index;
          const isCorrectOption = index === question.correctIndex;
          let buttonClass =
            "border-slate-700/80 bg-slate-950/55 text-slate-200 hover:border-fuchsia-400/60 hover:bg-slate-800/70";
          let badgeClass = "bg-slate-800 text-slate-300 ring-1 ring-slate-700";
          if (answered) {
            if (isCorrectOption) {
              buttonClass = "border-emerald-400/70 bg-emerald-500/15 text-emerald-100";
              badgeClass = "bg-emerald-500/25 text-emerald-100 ring-1 ring-emerald-400/50";
            } else if (selected) {
              buttonClass = "border-rose-400/70 bg-rose-500/15 text-rose-100";
              badgeClass = "bg-rose-500/25 text-rose-100 ring-1 ring-rose-400/50";
            } else {
              buttonClass = "border-slate-800 bg-slate-950/40 text-slate-500";
              badgeClass = "bg-slate-900 text-slate-500 ring-1 ring-slate-800";
            }
          }

          return (
            <button
              key={`${question.id}-${index}`}
              type="button"
              disabled={answered}
              onClick={() => controller.selectAnswer(index)}
              className={`flex w-full items-start gap-2 rounded-xl border px-2.5 py-2 text-left text-[11.5px] leading-snug transition disabled:cursor-default ${buttonClass}`}
            >
              <span
                className={`mt-[1px] flex h-4 w-4 shrink-0 items-center justify-center rounded-md text-[10px] font-bold ${badgeClass}`}
              >
                {String.fromCharCode(65 + index)}
              </span>
              <span className="min-w-0 flex-1 break-words">{option}</span>
              {answered && isCorrectOption && (
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" />
              )}
              {answered && selected && !isCorrectOption && (
                <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-300" />
              )}
            </button>
          );
        })}
      </div>

      {answered && (
        <div
          className={`rounded-xl border p-3 ${
            isCorrect
              ? "border-emerald-400/45 bg-emerald-500/10"
              : "border-rose-400/45 bg-rose-500/10"
          }`}
        >
          <div className="flex items-start gap-2">
            {isCorrect ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
            ) : (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
            )}
            <div className="min-w-0">
              <p
                className={`text-xs font-bold ${
                  isCorrect ? "text-emerald-200" : "text-rose-200"
                }`}
              >
                {isCorrect ? "Resposta correta!" : "Resposta incorreta"}
              </p>
              {question.mode === "advanced" ? (
                <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                  Estrutura:{" "}
                  <span className="font-semibold text-slate-100">{question.targetLabel}</span>
                </p>
              ) : isCorrect ? (
                <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                  Estrutura identificada:{" "}
                  <span className="font-semibold text-slate-100">{question.targetLabel}</span>
                </p>
              ) : null}
              {!isCorrect && (
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300">
                  Resposta correta:{" "}
                  <span className="font-semibold text-emerald-200">
                    {question.options[question.correctIndex]}
                  </span>
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={controller.nextQuestion}
            className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-2 text-xs font-bold text-slate-950 transition hover:bg-cyan-400"
          >
            {isLastQuestion ? "Ver resumo da prova" : "Próxima questão"}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={onExitExam}
        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 text-[11px] font-medium text-slate-300 transition hover:border-slate-700 hover:bg-slate-800/70 hover:text-white"
      >
        <LogOut className="h-3.5 w-3.5" />
        Encerrar e sair do modo prova
      </button>
    </div>
  );
}

function getPerformanceMessage(percentage: number): string {
  if (percentage === 100) return "Excelente! Você acertou todas as estruturas.";
  if (percentage >= 70) return "Muito bom! Revise os pontos abaixo para fixar o conteúdo.";
  if (percentage >= 50) return "Bom começo. Reforce as estruturas erradas no modelo 3D.";
  return "Hora de revisar com calma as estruturas abaixo no modelo 3D.";
}

function ExamSummaryContent({
  controller,
  onExitExam
}: {
  controller: PracticalExamController;
  onExitExam: () => void;
}) {
  const total = controller.totalCount;
  const correct = controller.correctCount;
  const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-fuchsia-500/30 bg-gradient-to-b from-fuchsia-500/15 to-slate-950/60 p-4 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-fuchsia-500/20 text-fuchsia-200 ring-1 ring-fuchsia-400/40">
          <Trophy className="h-5 w-5" />
        </div>
        <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-fuchsia-200/80">
          Prova concluída
        </p>
        <p className="mt-1 text-3xl font-black leading-none text-white">
          {correct}
          <span className="text-base font-semibold text-slate-400">/{total}</span>
        </p>
        <p className="mt-1.5 text-[11px] text-slate-400">
          {EXAM_MODE_LABELS[controller.config.mode]} ·{" "}
          {EXAM_REGION_LABELS[controller.config.region]}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-slate-200">
          {getPerformanceMessage(percentage)}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2 py-1.5 text-center">
          <p className="text-[9px] font-bold uppercase tracking-wider text-emerald-300/85">
            Acertos
          </p>
          <p className="text-base font-black leading-tight text-emerald-300">{correct}</p>
        </div>
        <div className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-2 py-1.5 text-center">
          <p className="text-[9px] font-bold uppercase tracking-wider text-rose-300/85">
            Erros
          </p>
          <p className="text-base font-black leading-tight text-rose-300">
            {controller.wrongCount}
          </p>
        </div>
        <div className="rounded-lg border border-cyan-500/25 bg-cyan-500/10 px-2 py-1.5 text-center">
          <p className="text-[9px] font-bold uppercase tracking-wider text-cyan-300/85">
            Aproveitamento
          </p>
          <p className="text-base font-black leading-tight text-cyan-300">{percentage}%</p>
        </div>
      </div>

      <section>
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-300">
            <ListChecks className="h-3.5 w-3.5 text-fuchsia-300" />
            Revisar erros
          </p>
          <span className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300">
            {controller.mistakes.length}
          </span>
        </div>

        {controller.mistakes.length === 0 ? (
          <div className="mt-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-xs text-emerald-100">
            Nenhuma estrutura errada nesta prova. Excelente trabalho!
          </div>
        ) : (
          <>
            <p className="mt-1 text-[10.5px] leading-relaxed text-slate-400">
              Clique em uma estrutura errada para destacá-la e focar a câmera no modelo 3D.
            </p>
            <div className="mt-2 space-y-1.5">
              {controller.mistakes.map((mistake) => {
                const active = controller.reviewTargetId === mistake.targetId;
                return (
                  <button
                    key={mistake.targetId}
                    type="button"
                    onClick={() => controller.reviewMistake(mistake.targetId)}
                    className={`w-full rounded-xl border px-2.5 py-2 text-left transition ${
                      active
                        ? "border-fuchsia-400/75 bg-fuchsia-500/15 shadow-[0_0_18px_-8px_rgba(232,121,249,0.85)]"
                        : "border-slate-700/80 bg-slate-950/55 hover:border-fuchsia-400/50 hover:bg-slate-800/60"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`min-w-0 flex-1 break-words text-[11.5px] font-semibold leading-snug ${
                          active ? "text-fuchsia-100" : "text-slate-100"
                        }`}
                      >
                        {mistake.targetLabel}
                      </span>
                      <span className="shrink-0 rounded-md bg-rose-500/15 px-1.5 py-0.5 text-[9.5px] font-bold text-rose-200">
                        {mistake.count} {mistake.count === 1 ? "erro" : "erros"}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1 text-[9.5px] text-slate-400">
                      <span>{EXAM_SYSTEM_LABELS[mistake.system]}</span>
                      <span>·</span>
                      <span>{ANATOMY_REGION_LABELS[mistake.region]}</span>
                      {mistake.fields.length > 0 && (
                        <>
                          <span>·</span>
                          <span className="text-amber-300/90">
                            {mistake.fields
                              .map((field) => ADVANCED_FIELD_META[field].label)
                              .join(", ")}
                          </span>
                        </>
                      )}
                    </div>
                    {active && (
                      <p className="mt-1 text-[10px] font-medium text-fuchsia-300">
                        Destacada no modelo 3D
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </section>

      <div className="space-y-1.5 border-t border-slate-800/90 pt-3">
        <button
          type="button"
          onClick={onExitExam}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-cyan-500 px-3 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-cyan-400"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sair da prova e restaurar modo normal
        </button>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={controller.retryExam}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2 py-2 text-[11px] font-semibold text-slate-200 transition hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Refazer prova
          </button>
          <button
            type="button"
            onClick={controller.resetToConfig}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2 py-2 text-[11px] font-semibold text-slate-200 transition hover:bg-slate-700"
          >
            <Settings2 className="h-3.5 w-3.5" />
            Configurar
          </button>
        </div>
      </div>
    </div>
  );
}

export function PracticalExamPanel({
  controller,
  mobileOpen,
  onCloseMobile,
  onExitExam
}: PracticalExamPanelProps) {
  const subtitle =
    controller.phase === "config"
      ? "Configuração"
      : controller.phase === "running"
      ? `Questão ${controller.currentIndex + 1} de ${controller.totalCount}`
      : "Resumo da prova";

  const panelContent = (
    <aside
      aria-label="Painel do Modo Prova Prática"
      className="flex h-full w-80 max-w-[92vw] shrink-0 flex-col border-r border-slate-800/90 bg-slate-900/95"
    >
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-800/90 bg-slate-950/40 px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-fuchsia-500/20 text-fuchsia-300 ring-1 ring-fuchsia-400/40">
            <ClipboardCheck className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-white">Modo Prova Prática</p>
            <p className="truncate text-[10px] text-slate-400">{subtitle}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white md:hidden"
          aria-label="Fechar painel da prova"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3.5">
        {controller.phase === "config" && (
          <ExamConfigContent controller={controller} onExitExam={onExitExam} />
        )}
        {controller.phase === "running" && (
          <ExamRunningContent controller={controller} onExitExam={onExitExam} />
        )}
        {controller.phase === "summary" && (
          <ExamSummaryContent controller={controller} onExitExam={onExitExam} />
        )}
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden h-full md:block">{panelContent}</div>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{panelContent}</div>
        </div>
      )}
    </>
  );
}
