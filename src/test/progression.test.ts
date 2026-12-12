import { beforeEach, describe, expect, it } from "vitest";
import { getSkill } from "../data/skills";
import { stages } from "../data/stages";
import { applyStageCompletion, getRegionProgress, getVillageSkillMastery, recordStageAttempt } from "../lib/progression";
import { defaultPlayer, loadGame, resetGame, saveGame } from "../lib/storage";

describe("stages and pedagogical structure", () => {
  it("defines valid skills, 3 hint levels, and varied answer positions across stages", () => {
    const answerIndices = new Set<number>();

    for (const stage of stages) {
      expect(getSkill(stage.skillId)).toBeDefined();
      expect(stage.hints).toHaveLength(3);
      expect(stage.options.length).toBeGreaterThanOrEqual(3);
      expect(new Set(stage.options).size).toBe(stage.options.length);

      const index = stage.options.indexOf(stage.answer);
      expect(index).toBeGreaterThanOrEqual(0);
      answerIndices.add(index);

      expect(stage.visual.summaryLabel.length).toBeGreaterThan(10);
      expect(stage.simpleExplanation.length).toBeGreaterThan(5);
      expect(stage.simpleQuestion.length).toBeGreaterThan(5);
    }

    // Ensure answers are not always in the middle option
    expect(answerIndices.size).toBeGreaterThanOrEqual(3);
  });
});

describe("progression and region totals", () => {
  it("computes real region totals instead of hardcoded 20", () => {
    const village = getRegionProgress("village", ["village-01", "village-02"]);
    expect(village.total).toBe(stages.filter(s => s.regionId === "village").length);
    expect(village.completed).toBe(2);
    expect(village.implemented).toBe(true);
    expect(village.percent).toBe(Math.round((2 / village.total) * 100));

    const forest = getRegionProgress("forest", []);
    expect(forest.total).toBe(0);
    expect(forest.implemented).toBe(false);
    expect(forest.percent).toBe(0);
  });

  it("records attempts without removing XP and updates skill mastery", () => {
    let player = defaultPlayer();
    const stage = stages[0];

    player = recordStageAttempt(player, stage, {
      selectedAnswer: stage.options.find(o => o !== stage.answer)!,
      correct: false,
      attemptNumber: 1,
      hintsUsed: 1
    });

    expect(player.attempts).toHaveLength(1);
    expect(player.attempts[0].correct).toBe(false);
    expect(player.attempts[0].skillId).toBe(stage.skillId);
    expect(player.xp).toBe(0);

    player = applyStageCompletion(player, stage);
    expect(player.completedStages).toContain(stage.id);
    expect(player.xp).toBe(stage.xp);
    expect(player.coins).toBe(stage.coins);
    expect(player.achievements).toContain("primeiros-passos");

    // Idempotent completion
    const repeated = applyStageCompletion(player, stage);
    expect(repeated.xp).toBe(player.xp);

    const mastery = getVillageSkillMastery(player).find(m => m.skillId === stage.skillId);
    expect(mastery?.attemptsCount).toBe(1);
    expect(mastery?.hintsUsedTotal).toBe(1);
  });
});

describe("storage persistence and reset", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("migrates legacy skillProgress keys and resets cleanly", () => {
    localStorage.setItem(
      "reino-dos-numeros-save-v1",
      JSON.stringify({
        parentName: "Ana",
        player: {
          ...defaultPlayer(),
          nickname: "Leo",
          skillProgress: { "Contagem e adição": 40 }
        }
      })
    );

    const loaded = loadGame();
    expect(loaded.parentName).toBe("Ana");
    expect(loaded.player.nickname).toBe("Leo");
    expect(loaded.player.skillProgress.addition).toBe(40);
    expect(loaded.player.attempts).toEqual([]);

    saveGame(loaded);
    resetGame();
    const afterReset = loadGame();
    expect(afterReset.parentName).toBe("Responsável");
    expect(afterReset.player.nickname).toBe("Aventureiro");
  });
});
