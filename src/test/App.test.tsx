import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { emitKingdomEvent } from "../lib/events";
import { defaultPlayer, saveGame } from "../lib/storage";

vi.mock("../components/GameCanvas", () => ({
  default: ({ paused, showGuidance }: { paused: boolean; showGuidance: boolean }) => (
    <div data-testid="mock-game-canvas" data-paused={String(paused)} data-guidance={String(showGuidance)} />
  )
}));

describe("App navigation, modal pause, parent gate, touch controls, and reset", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("loads saved parentName into loginName, pauses Phaser when modal is open, and closes modals on screen change", () => {
    saveGame({
      parentName: "Mariana",
      player: { ...defaultPlayer(), nickname: "Lucas" }
    });

    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /Entrar/i }));
    const parentInput = screen.getByLabelText("Nome do responsável") as HTMLInputElement;
    expect(parentInput.value).toBe("Mariana");

    fireEvent.click(screen.getByRole("button", { name: /Entrar no reino/i }));

    const canvas = screen.getByTestId("mock-game-canvas");
    expect(canvas).toHaveAttribute("data-paused", "false");

    // Open inventory modal -> Phaser pauses
    fireEvent.click(screen.getByRole("button", { name: "Abrir mochila do aventureiro" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByTestId("mock-game-canvas")).toHaveAttribute("data-paused", "true");

    // Switching screen via kingdom:menu closes open modals
    fireEvent(window, new CustomEvent("kingdom:menu"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("Uma aventura no seu ritmo.")).toBeInTheDocument();
  });

  it("protects parent area with ParentGateModal and allows erasing local data", () => {
    saveGame({
      parentName: "Carlos",
      player: { ...defaultPlayer(), nickname: "Bia", xp: 60 }
    });

    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /Entrar/i }));
    fireEvent.click(screen.getByRole("button", { name: /Entrar no reino/i }));

    fireEvent.click(screen.getByRole("button", { name: "Abrir área do responsável" }));
    expect(screen.getByText("Verificação para adultos")).toBeInTheDocument();

    // Solve the displayed arithmetic challenge dynamically
    const questionText = screen.getByText(/Quanto é/i).textContent ?? "";
    const match = questionText.match(/(\d+)\s*([×+])\s*(\d+)/);
    expect(match).not.toBeNull();
    const a = Number(match![1]);
    const op = match![2];
    const b = Number(match![3]);
    const solution = op === "×" ? a * b : a + b;

    fireEvent.change(screen.getByLabelText("Sua resposta"), { target: { value: String(solution) } });
    fireEvent.click(screen.getByRole("button", { name: "Desbloquear área" }));

    expect(screen.getByText("Olá, Carlos!")).toBeInTheDocument();
    expect(screen.getByText("Habilidades e domínio")).toBeInTheDocument();

    // Erase local data with confirmation
    fireEvent.click(screen.getByRole("button", { name: /Apagar dados locais/i }));
    expect(screen.getByText("Apagar progresso salvo?")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Apagar tudo agora" }));

    expect(localStorage.getItem("reino-dos-numeros-save-v1")).not.toContain("Carlos");
    expect(screen.getByText(/A magia está/i)).toBeInTheDocument();
  });

  it("activates touch interact button when near a house and dispatches interact", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /Entrar/i }));
    fireEvent.click(screen.getByRole("button", { name: /Entrar no reino/i }));

    // Ensure touch controls are visible
    const toggleBtn = screen.getByRole("button", { name: /controles na tela/i });
    if (toggleBtn.getAttribute("aria-pressed") === "false") {
      fireEvent.click(toggleBtn);
    }

    const interactBtn = screen.getByRole("button", { name: /Aproxime-se de uma construção/i });
    expect(interactBtn).toBeDisabled();

    fireEvent(window, new CustomEvent("kingdom:near-house", { detail: { stageId: "village-01", label: "Casa do Mago" } }));
    const readyBtn = screen.getByRole("button", { name: "Entrar em Casa do Mago" });
    expect(readyBtn).toBeEnabled();

    const triggerSpy = vi.fn();
    window.addEventListener("kingdom:trigger-interact", triggerSpy);
    fireEvent.click(readyBtn);
    expect(triggerSpy).toHaveBeenCalledTimes(1);
    window.removeEventListener("kingdom:trigger-interact", triggerSpy);

    // Emit virtual movement via touch D-pad
    const virtualSpy = vi.fn();
    window.addEventListener("kingdom:virtual-input", virtualSpy);
    const upBtn = screen.getByRole("button", { name: "Mover para cima" });
    fireEvent.pointerDown(upBtn);
    fireEvent.pointerUp(upBtn);
    expect(virtualSpy).toHaveBeenCalled();
    window.removeEventListener("kingdom:virtual-input", virtualSpy);
    void emitKingdomEvent;
  });
});
