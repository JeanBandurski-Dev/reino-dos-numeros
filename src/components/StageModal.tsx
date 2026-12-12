import { useState } from "react";
import { CheckCircle2, Lightbulb, RotateCcw, Sparkles } from "lucide-react";
import type { Stage } from "../types";
import { playSound } from "../lib/sound";
import ModalFrame from "./ModalFrame";

interface AttemptPayload {
  stage: Stage;
  selectedAnswer: number;
  correct: boolean;
  attemptNumber: number;
  hintsUsed: number;
}

interface Props {
  stage: Stage;
  completed: boolean;
  simplifiedInstructions: boolean;
  soundEnabled: boolean;
  onClose: () => void;
  onAttempt: (payload: AttemptPayload) => void;
  onComplete: (stage: Stage) => void;
}

export default function StageModal({
  stage,
  completed,
  simplifiedInstructions,
  soundEnabled,
  onClose,
  onAttempt,
  onComplete
}: Props) {
  const [answer, setAnswer] = useState<number | null>(completed ? stage.answer : null);
  const [hintLevel, setHintLevel] = useState(0);
  const [checked, setChecked] = useState(false);
  const [attemptCount, setAttemptCount] = useState(0);
  const [countedTokens, setCountedTokens] = useState<Record<string, boolean>>({});

  const correct = answer === stage.answer;
  const totalHints = stage.hints.length;
  const countedTotal = Object.values(countedTokens).filter(Boolean).length;

  const explanationText = simplifiedInstructions ? stage.simpleExplanation : stage.explanation;
  const questionText = simplifiedInstructions ? stage.simpleQuestion : stage.question;

  function toggleToken(tokenKey: string) {
    playSound("click", soundEnabled);
    setCountedTokens(prev => ({ ...prev, [tokenKey]: !prev[tokenKey] }));
  }

  function handleSelectOption(option: number) {
    if (completed) return;
    playSound("click", soundEnabled);
    setAnswer(option);
    setChecked(false);
  }

  function handleRevealNextHint() {
    playSound("hint", soundEnabled);
    setHintLevel(prev => Math.min(totalHints, prev + 1));
  }

  function handleCheckAnswer() {
    if (answer === null || completed) return;
    const nextAttempt = attemptCount + 1;
    const isCorrect = answer === stage.answer;
    setAttemptCount(nextAttempt);
    setChecked(true);
    playSound(isCorrect ? "correct" : "tryAgain", soundEnabled);
    onAttempt({
      stage,
      selectedAnswer: answer,
      correct: isCorrect,
      attemptNumber: nextAttempt,
      hintsUsed: hintLevel
    });
  }

  function handleTryAgain() {
    playSound("click", soundEnabled);
    setChecked(false);
    setAnswer(null);
  }

  function handleCompleteStage() {
    playSound("complete", soundEnabled);
    onComplete(stage);
  }

  const hintButtonLabel =
    hintLevel === 0
      ? `Pedir dica (1/${totalHints})`
      : hintLevel < totalHints
        ? `Próxima dica (${hintLevel + 1}/${totalHints})`
        : "Todas as dicas abertas";

  return (
    <ModalFrame
      titleId="lesson-title"
      descriptionId="lesson-question"
      onClose={onClose}
      className="lesson-modal"
      closeLabel="Fechar atividade"
    >
      <div className="lesson-kicker">
        {stage.isChallenge ? "✦ DESAFIO ESPECIAL" : `MISSÃO ${stage.number} • ${stage.locationLabel.toUpperCase()}`}
      </div>
      <div className="lesson-npc" aria-hidden="true">
        {stage.npcAvatar}
      </div>
      <p className="eyebrow">{stage.npc} apresenta</p>
      <h2 id="lesson-title">{stage.title}</h2>
      <span className="subject-chip">{stage.subject}</span>
      <p className="lesson-explanation">{explanationText}</p>

      <div className="visual-problem" role="region" aria-label={stage.visual.summaryLabel}>
        <div className="visual-groups">
          {stage.visual.groups.map((group, groupIndex) => {
            const activeCount = group.count - (group.crossedOut ?? 0);
            return (
              <div key={`${group.label}-${groupIndex}`} className="visual-group-wrapper">
                {groupIndex > 0 && stage.visual.operator && (
                  <span className="visual-operator" aria-hidden="true">
                    {stage.visual.operator}
                  </span>
                )}
                <div className={`visual-group ${stage.visual.type === "comparison" ? "comparison-group" : ""}`}>
                  <span className="visual-group-label">{group.label}</span>
                  <div className="visual-tokens">
                    {Array.from({ length: group.count }).map((_, itemIndex) => {
                      const isRemoved =
                        typeof group.crossedOut === "number" && itemIndex >= activeCount;
                      const tokenKey = `${groupIndex}-${itemIndex}`;
                      const isCounted = Boolean(countedTokens[tokenKey]);

                      return (
                        <button
                          key={tokenKey}
                          type="button"
                          className={`visual-token ${isRemoved ? "removed" : ""} ${isCounted ? "counted" : ""}`}
                          onClick={() => toggleToken(tokenKey)}
                          aria-pressed={isCounted}
                          aria-label={`${group.label} ${itemIndex + 1}${isRemoved ? " (retirado)" : ""}${isCounted ? ", marcado na contagem" : ""}`}
                        >
                          <span aria-hidden="true">{group.icon}</span>
                          {isRemoved && <span className="token-cross" aria-hidden="true">✕</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="visual-counter-bar">
          <span aria-live="polite">
            {countedTotal > 0
              ? `Objetos marcados: ${countedTotal}`
              : "Dica: toque nos objetos para contar junto."}
          </span>
          {countedTotal > 0 && (
            <button
              type="button"
              className="text-button small-reset"
              onClick={() => setCountedTokens({})}
            >
              <RotateCcw size={14} aria-hidden="true" /> Limpar contagem
            </button>
          )}
        </div>
      </div>

      <h3 id="lesson-question">{questionText}</h3>

      <div className="answer-options" role="group" aria-label="Opções de resposta">
        {stage.options.map(option => {
          const isSelected = answer === option;
          const showAsCorrect = (checked && correct && option === stage.answer) || (completed && option === stage.answer);
          const showAsTryAgain = checked && !correct && isSelected;

          return (
            <button
              key={option}
              type="button"
              className={`answer-option ${isSelected ? "selected" : ""} ${showAsCorrect ? "correct" : ""} ${showAsTryAgain ? "try-again-option" : ""}`}
              onClick={() => handleSelectOption(option)}
              disabled={completed}
              aria-pressed={isSelected}
            >
              {option}
            </button>
          );
        })}
      </div>

      {hintLevel > 0 && (
        <div className="hint-stack" aria-live="polite">
          {stage.hints.slice(0, hintLevel).map((hintText, index) => (
            <div key={index} className="hint-box">
              <Lightbulb size={18} aria-hidden="true" />
              <div>
                <strong>Dica {index + 1}:</strong> {hintText}
              </div>
            </div>
          ))}
        </div>
      )}

      {checked && (
        <div className={`feedback ${correct ? "good" : "try-again"}`} role="status" aria-live="polite">
          {correct ? (
            <>
              <CheckCircle2 size={20} aria-hidden="true" />
              <span>Muito bem! Resposta certa! Clique em &ldquo;Concluir etapa&rdquo; para receber sua recompensa.</span>
            </>
          ) : (
            <span>
              Quase lá! Esse número ainda não fecha a conta.{" "}
              {hintLevel === 0
                ? "Experimente pedir uma dica ou contar os objetos acima."
                : "Leia a dica acima e tente escolher outro número."}
            </span>
          )}
        </div>
      )}

      {completed && (
        <div className="feedback good" role="status">
          <CheckCircle2 size={20} aria-hidden="true" />
          <span>Esta etapa já foi concluída. Você pode revisar quando quiser.</span>
        </div>
      )}

      <div className="lesson-actions">
        {!completed && (
          <button
            type="button"
            className="button secondary"
            onClick={handleRevealNextHint}
            disabled={hintLevel >= totalHints}
          >
            <Lightbulb size={17} aria-hidden="true" /> {hintButtonLabel}
          </button>
        )}

        {!completed && !checked && (
          <button
            type="button"
            className="button primary"
            disabled={answer === null}
            onClick={handleCheckAnswer}
          >
            Conferir resposta
          </button>
        )}

        {!completed && checked && correct && (
          <button type="button" className="button primary" onClick={handleCompleteStage}>
            <Sparkles size={17} aria-hidden="true" /> Concluir etapa
          </button>
        )}

        {!completed && checked && !correct && (
          <button type="button" className="button primary" onClick={handleTryAgain}>
            Tentar novamente
          </button>
        )}

        {completed && (
          <button type="button" className="button primary" onClick={onClose}>
            Voltar ao mapa
          </button>
        )}
      </div>

      <p className="gentle-note">Não existe pressa. Você pode pensar, pedir dicas e tentar quantas vezes precisar.</p>
    </ModalFrame>
  );
}
