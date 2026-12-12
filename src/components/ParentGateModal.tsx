import { useMemo, useState, type FormEvent } from "react";
import { RefreshCw, ShieldCheck } from "lucide-react";
import ModalFrame from "./ModalFrame";

interface ParentGateModalProps {
  onSuccess: () => void;
  onClose: () => void;
}

interface GateChallenge {
  prompt: string;
  answer: number;
}

const CHALLENGES: GateChallenge[] = [
  { prompt: "Quanto é 7 × 8?", answer: 56 },
  { prompt: "Quanto é 6 × 9?", answer: 54 },
  { prompt: "Quanto é 8 × 9?", answer: 72 },
  { prompt: "Quanto é 27 + 18?", answer: 45 },
  { prompt: "Quanto é 36 + 29?", answer: 65 },
  { prompt: "Quanto é 9 × 7?", answer: 63 }
];

export default function ParentGateModal({ onSuccess, onClose }: ParentGateModalProps) {
  const [challengeIndex, setChallengeIndex] = useState(() => Math.floor(Math.random() * CHALLENGES.length));
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  const challenge = useMemo(() => CHALLENGES[challengeIndex], [challengeIndex]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const numeric = Number(value.trim());
    if (!value.trim() || Number.isNaN(numeric)) {
      setError("Digite o número da resposta para continuar.");
      return;
    }
    if (numeric === challenge.answer) {
      setError("");
      onSuccess();
      return;
    }
    setError("Resposta incorreta. Tente novamente ou troque a pergunta.");
  }

  function nextChallenge() {
    setChallengeIndex(prev => (prev + 1) % CHALLENGES.length);
    setValue("");
    setError("");
  }

  return (
    <ModalFrame
      titleId="parent-gate-title"
      descriptionId="parent-gate-desc"
      onClose={onClose}
      closeLabel="Fechar trava do responsável"
    >
      <div className="gate-emblem" aria-hidden="true">
        <ShieldCheck size={34} />
      </div>
      <span className="eyebrow">TRAVA DO RESPONSÁVEL</span>
      <h2 id="parent-gate-title">Verificação para adultos</h2>
      <p id="parent-gate-desc" className="muted gate-copy">
        Esta área reúne o acompanhamento pedagógico e o gerenciamento dos dados locais. Resolva a conta abaixo para entrar.
      </p>

      <form onSubmit={handleSubmit} className="gate-form">
        <div className="gate-question-box">
          <strong>{challenge.prompt}</strong>
          <button
            type="button"
            className="text-button"
            onClick={nextChallenge}
            aria-label="Trocar pergunta de verificação"
          >
            <RefreshCw size={15} aria-hidden="true" /> Trocar
          </button>
        </div>

        <label className="gate-label">
          Sua resposta
          <input
            type="number"
            inputMode="numeric"
            value={value}
            onChange={e => {
              setValue(e.target.value);
              if (error) setError("");
            }}
            placeholder="Digite o resultado"
            aria-invalid={Boolean(error)}
          />
        </label>

        {error && (
          <p className="gate-error" role="alert">
            {error}
          </p>
        )}

        <div className="lesson-actions">
          <button type="button" className="button secondary" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="button primary">
            Desbloquear área
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}
