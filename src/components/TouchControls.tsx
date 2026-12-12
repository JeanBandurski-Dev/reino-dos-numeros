import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Hand } from "lucide-react";
import { emitKingdomEvent, type NearHousePayload, type VirtualInputState } from "../lib/events";

interface TouchControlsProps {
  disabled: boolean;
  nearHouse: NearHousePayload | null;
}

const emptyInput: VirtualInputState = { left: false, right: false, up: false, down: false };

export default function TouchControls({ disabled, nearHouse }: TouchControlsProps) {
  const [pressed, setPressed] = useState<VirtualInputState>(emptyInput);
  const pressedRef = useRef<VirtualInputState>(emptyInput);

  const updateDirection = (dir: keyof VirtualInputState, isDown: boolean) => {
    if (disabled && isDown) return;
    const next = { ...pressedRef.current, [dir]: isDown };
    pressedRef.current = next;
    setPressed(next);
    emitKingdomEvent("kingdom:virtual-input", next);
  };

  useEffect(() => {
    if (disabled) {
      pressedRef.current = emptyInput;
      setPressed(emptyInput);
      emitKingdomEvent("kingdom:virtual-input", emptyInput);
    }
  }, [disabled]);

  const bindDirection = (dir: keyof VirtualInputState) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      updateDirection(dir, true);
    },
    onPointerUp: () => updateDirection(dir, false),
    onPointerCancel: () => updateDirection(dir, false),
    onPointerLeave: () => {
      if (pressedRef.current[dir]) updateDirection(dir, false);
    }
  });

  return (
    <div className="touch-controls" aria-label="Controles de toque na tela">
      <div className="dpad" role="group" aria-label="Direções de movimento">
        <button
          type="button"
          className={`dpad-btn dpad-up ${pressed.up ? "active" : ""}`}
          aria-label="Mover para cima"
          disabled={disabled}
          {...bindDirection("up")}
        >
          <ArrowUp size={22} aria-hidden="true" />
        </button>
        <button
          type="button"
          className={`dpad-btn dpad-left ${pressed.left ? "active" : ""}`}
          aria-label="Mover para a esquerda"
          disabled={disabled}
          {...bindDirection("left")}
        >
          <ArrowLeft size={22} aria-hidden="true" />
        </button>
        <div className="dpad-center" aria-hidden="true">✦</div>
        <button
          type="button"
          className={`dpad-btn dpad-right ${pressed.right ? "active" : ""}`}
          aria-label="Mover para a direita"
          disabled={disabled}
          {...bindDirection("right")}
        >
          <ArrowRight size={22} aria-hidden="true" />
        </button>
        <button
          type="button"
          className={`dpad-btn dpad-down ${pressed.down ? "active" : ""}`}
          aria-label="Mover para baixo"
          disabled={disabled}
          {...bindDirection("down")}
        >
          <ArrowDown size={22} aria-hidden="true" />
        </button>
      </div>

      <button
        type="button"
        className={`touch-interact-btn ${nearHouse ? "ready" : ""}`}
        disabled={disabled || !nearHouse}
        onClick={() => emitKingdomEvent("kingdom:trigger-interact", undefined)}
        aria-label={nearHouse ? `Entrar em ${nearHouse.label}` : "Aproxime-se de uma construção para interagir"}
      >
        <Hand size={22} aria-hidden="true" />
        <span>{nearHouse ? `Entrar: ${nearHouse.label}` : "Aproxime-se para entrar"}</span>
      </button>
    </div>
  );
}
