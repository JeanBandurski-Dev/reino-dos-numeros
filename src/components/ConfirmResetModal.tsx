import { AlertTriangle } from "lucide-react";
import ModalFrame from "./ModalFrame";

interface ConfirmResetModalProps {
  onConfirm: () => void;
  onClose: () => void;
}

export default function ConfirmResetModal({ onConfirm, onClose }: ConfirmResetModalProps) {
  return (
    <ModalFrame
      titleId="reset-modal-title"
      descriptionId="reset-modal-desc"
      onClose={onClose}
      closeLabel="Cancelar exclusão de dados"
    >
      <div className="gate-emblem warning" aria-hidden="true">
        <AlertTriangle size={34} />
      </div>
      <span className="eyebrow">GERENCIAR DADOS LOCAIS</span>
      <h2 id="reset-modal-title">Apagar progresso salvo?</h2>
      <p id="reset-modal-desc" className="muted gate-copy">
        Esta ação remove o perfil local, moedas, XP, conquistas e histórico de tentativas salvos neste navegador. Não é possível desfazer.
      </p>
      <div className="lesson-actions">
        <button type="button" className="button secondary" onClick={onClose}>
          Manter dados
        </button>
        <button type="button" className="button danger" onClick={onConfirm}>
          Apagar tudo agora
        </button>
      </div>
    </ModalFrame>
  );
}
