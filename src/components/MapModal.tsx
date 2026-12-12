import { Check, LockKeyhole } from "lucide-react";
import { getSkillName } from "../data/skills";
import { regions } from "../data/world";
import { getRegionProgress } from "../lib/progression";
import ModalFrame from "./ModalFrame";

interface MapModalProps {
  completedStages: string[];
  onClose: () => void;
}

const REGION_ICONS = ["🏡", "🌲", "⛵", "⛰️", "🏰"];

export default function MapModal({ completedStages, onClose }: MapModalProps) {
  return (
    <ModalFrame
      titleId="map-modal-title"
      onClose={onClose}
      closeLabel="Fechar mapa das regiões"
    >
      <span className="eyebrow">CONTINENTE DE ELDORIA</span>
      <h2 id="map-modal-title">Mapa das regiões</h2>
      <div className="region-map-list">
        {regions.map((region, index) => {
          const progress = getRegionProgress(region.id, completedStages);
          const locked = !region.unlocked || !progress.implemented;
          return (
            <div className={`region-map-item ${locked ? "locked" : ""}`} key={region.id}>
              <span aria-hidden="true">{REGION_ICONS[index]}</span>
              <div>
                <div className="region-map-title-row">
                  <b>{region.name}</b>
                  <span className="region-status-badge">
                    {progress.implemented
                      ? `${progress.completed}/${progress.total} etapas`
                      : `Em breve (${progress.plannedStages} planejadas)`}
                  </span>
                </div>
                <small>{region.description}</small>
                <div className="region-skill-tags">
                  {region.skills.map(skillId => (
                    <span key={skillId} className="skill-tag">
                      {getSkillName(skillId)}
                    </span>
                  ))}
                </div>
              </div>
              {!locked ? (
                <Check size={18} aria-label="Região disponível" />
              ) : (
                <LockKeyhole size={18} aria-label="Região em desenvolvimento" />
              )}
            </div>
          );
        })}
      </div>
      <p className="muted small">
        A Vila dos Aprendizes já está jogável com todas as suas etapas. As demais regiões serão liberadas nas próximas expansões.
      </p>
    </ModalFrame>
  );
}
