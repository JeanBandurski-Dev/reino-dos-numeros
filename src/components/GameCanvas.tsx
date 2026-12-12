import { useEffect, useRef } from "react";
import Phaser from "phaser";
import { KingdomScene } from "../game/KingdomScene";
import { emitKingdomEvent } from "../lib/events";

interface GameCanvasProps {
  paused: boolean;
  completedStages: string[];
  nextStageId: string;
  reduceMotion: boolean;
  showGuidance: boolean;
}

export default function GameCanvas({
  paused,
  completedStages,
  nextStageId,
  reduceMotion,
  showGuidance
}: GameCanvasProps) {
  const host = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    if (!host.current) return;
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: host.current,
      width: 960,
      height: 600,
      backgroundColor: "#448341",
      physics: { default: "arcade", arcade: { debug: false } },
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      scene: [KingdomScene]
    });
    game.registry.set("paused", paused);
    game.registry.set("sceneSync", { completedStages, nextStageId, reduceMotion, showGuidance });
    gameRef.current = game;

    return () => {
      gameRef.current = null;
      game.destroy(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (gameRef.current) {
      gameRef.current.registry.set("paused", paused);
    }
    emitKingdomEvent("kingdom:pause", { paused });
  }, [paused]);

  useEffect(() => {
    const payload = { completedStages, nextStageId, reduceMotion, showGuidance };
    if (gameRef.current) {
      gameRef.current.registry.set("sceneSync", payload);
    }
    emitKingdomEvent("kingdom:sync-state", payload);
  }, [completedStages, nextStageId, reduceMotion, showGuidance]);

  return (
    <div
      className="game-canvas"
      ref={host}
      role="application"
      aria-label="Mapa interativo da Vila dos Aprendizes. Use WASD, setas ou os controles na tela para explorar."
    />
  );
}
