import ModalFrame from "./ModalFrame";

interface InventoryModalProps {
  coins: number;
  completedCount: number;
  achievementsCount: number;
  onClose: () => void;
}

export default function InventoryModal({
  coins,
  completedCount,
  achievementsCount,
  onClose
}: InventoryModalProps) {
  const potions = Math.floor(completedCount / 3);
  return (
    <ModalFrame
      titleId="inventory-modal-title"
      onClose={onClose}
      closeLabel="Fechar inventário"
    >
      <span className="eyebrow">MOCHILA DO AVENTUREIRO</span>
      <h2 id="inventory-modal-title">Inventário</h2>
      <div className="inventory-grid">
        <div>
          <span aria-hidden="true">🪙</span>
          <div>
            <b>{coins}</b>
            <small>Moedas de ouro</small>
          </div>
        </div>
        <div>
          <span aria-hidden="true">🧪</span>
          <div>
            <b>{potions}</b>
            <small>Poções de foco</small>
          </div>
        </div>
        <div>
          <span aria-hidden="true">🗝️</span>
          <div>
            <b>1</b>
            <small>Chave da vila</small>
          </div>
        </div>
        <div>
          <span aria-hidden="true">📜</span>
          <div>
            <b>{completedCount}</b>
            <small>Registros de missão</small>
          </div>
        </div>
      </div>
      <p className="muted small">
        Você já reuniu {achievementsCount} {achievementsCount === 1 ? "conquista" : "conquistas"} em Eldoria. Novos itens mágicos chegarão com a loja da vila.
      </p>
    </ModalFrame>
  );
}
