import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import StageModal from "../components/StageModal";
import { stages } from "../data/stages";

describe("StageModal", () => {
  it("does not highlight the correct answer with .correct when a wrong option is checked", () => {
    const stage = stages[0];
    const wrongOption = stage.options.find(opt => opt !== stage.answer)!;
    const onAttempt = vi.fn();

    render(
      <StageModal
        key={stage.id}
        stage={stage}
        completed={false}
        simplifiedInstructions={false}
        soundEnabled={false}
        onClose={vi.fn()}
        onAttempt={onAttempt}
        onComplete={vi.fn()}
      />
    );

    const wrongButton = screen.getByRole("button", { name: String(wrongOption) });
    const rightButton = screen.getByRole("button", { name: String(stage.answer) });

    fireEvent.click(wrongButton);
    fireEvent.click(screen.getByRole("button", { name: "Conferir resposta" }));

    expect(wrongButton).toHaveClass("try-again-option");
    expect(rightButton).not.toHaveClass("correct");
    expect(onAttempt).toHaveBeenCalledWith(
      expect.objectContaining({
        stage,
        selectedAnswer: wrongOption,
        correct: false,
        attemptNumber: 1,
        hintsUsed: 0
      })
    );
  });

  it("reveals hints progressively in 3 levels and resets when key changes", () => {
    const firstStage = stages[0];
    const secondStage = stages[1];

    const { rerender } = render(
      <StageModal
        key={firstStage.id}
        stage={firstStage}
        completed={false}
        simplifiedInstructions={true}
        soundEnabled={false}
        onClose={vi.fn()}
        onAttempt={vi.fn()}
        onComplete={vi.fn()}
      />
    );

    expect(screen.getByText(firstStage.simpleQuestion)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Pedir dica \(1\/3\)/ }));
    expect(screen.getByText(firstStage.hints[0])).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Próxima dica \(2\/3\)/ }));
    expect(screen.getByText(firstStage.hints[1])).toBeInTheDocument();

    rerender(
      <StageModal
        key={secondStage.id}
        stage={secondStage}
        completed={false}
        simplifiedInstructions={false}
        soundEnabled={false}
        onClose={vi.fn()}
        onAttempt={vi.fn()}
        onComplete={vi.fn()}
      />
    );

    expect(screen.getByText(secondStage.question)).toBeInTheDocument();
    expect(screen.queryByText(firstStage.hints[0])).not.toBeInTheDocument();
  });

  it("allows tapping visual tokens to count and completing on right answer", () => {
    const stage = stages[0];
    const onComplete = vi.fn();

    render(
      <StageModal
        key={stage.id}
        stage={stage}
        completed={false}
        simplifiedInstructions={false}
        soundEnabled={false}
        onClose={vi.fn()}
        onAttempt={vi.fn()}
        onComplete={onComplete}
      />
    );

    const firstToken = screen.getByRole("button", { name: /Na mesa 1/i });
    fireEvent.click(firstToken);
    expect(screen.getByText("Objetos marcados: 1")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: String(stage.answer) }));
    fireEvent.click(screen.getByRole("button", { name: "Conferir resposta" }));

    expect(screen.getByRole("button", { name: String(stage.answer) })).toHaveClass("correct");
    fireEvent.click(screen.getByRole("button", { name: /Concluir etapa/i }));
    expect(onComplete).toHaveBeenCalledWith(stage);
  });
});
