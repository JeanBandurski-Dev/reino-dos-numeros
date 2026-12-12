import { getStagesByRegion, stages } from "../data/stages";
import { getSkillName, skills } from "../data/skills";
import { regions } from "../data/world";
import type { AttemptRecord, PlayerProfile, RegionId, SkillId, Stage } from "../types";

const MAX_ATTEMPTS_STORED = 200;

export interface RegionProgressSummary {
  regionId: RegionId;
  completed: number;
  total: number;
  plannedStages: number;
  implemented: boolean;
  percent: number;
}

export interface SkillMasterySummary {
  skillId: SkillId;
  name: string;
  progress: number;
  attemptsCount: number;
  correctCount: number;
  hintsUsedTotal: number;
  masteryLabel: "Não explorada" | "Explorada" | "Em aprendizagem" | "Em consolidação";
}

export function getRegionProgress(regionId: RegionId, completedStages: string[]): RegionProgressSummary {
  const region = regions.find(r => r.id === regionId);
  const regionStages = getStagesByRegion(regionId);
  const total = regionStages.length;
  const completed = regionStages.filter(stage => completedStages.includes(stage.id)).length;
  const implemented = total > 0;
  const percent = implemented ? Math.round((completed / total) * 100) : 0;

  return {
    regionId,
    completed,
    total,
    plannedStages: region?.plannedStages ?? total,
    implemented,
    percent
  };
}

export function getNextRecommendedStage(completedStages: string[]): Stage {
  return stages.find(stage => !completedStages.includes(stage.id)) ?? stages[0];
}

export function recordStageAttempt(
  player: PlayerProfile,
  stage: Stage,
  input: { selectedAnswer: number; correct: boolean; attemptNumber: number; hintsUsed: number }
): PlayerProfile {
  const attempt: AttemptRecord = {
    id: `${stage.id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    stageId: stage.id,
    skillId: stage.skillId,
    selectedAnswer: input.selectedAnswer,
    correct: input.correct,
    attemptNumber: input.attemptNumber,
    hintsUsed: input.hintsUsed,
    context: stage.locationLabel,
    timestamp: new Date().toISOString()
  };

  const attempts = [...player.attempts, attempt].slice(-MAX_ATTEMPTS_STORED);
  const previousSkill = player.skillProgress[stage.skillId] ?? 0;
  // Exploring a skill gives initial progress even before full mastery, without penalizing errors.
  const minimumExploration = Math.max(previousSkill, input.correct ? 20 : 10);

  return {
    ...player,
    attempts,
    skillProgress: {
      ...player.skillProgress,
      [stage.skillId]: Math.min(100, minimumExploration)
    }
  };
}

export function applyStageCompletion(player: PlayerProfile, stage: Stage): PlayerProfile {
  if (player.completedStages.includes(stage.id)) {
    return player;
  }

  const xp = player.xp + stage.xp;
  const level = Math.floor(xp / 100) + 1;
  const completedStages = [...player.completedStages, stage.id];
  const achievements = [...player.achievements];

  if (completedStages.length >= 1 && !achievements.includes("primeiros-passos")) {
    achievements.push("primeiros-passos");
  }
  if (completedStages.length >= 5 && !achievements.includes("explorador-da-vila")) {
    achievements.push("explorador-da-vila");
  }
  const villageStages = getStagesByRegion("village");
  if (
    villageStages.length > 0 &&
    villageStages.every(s => completedStages.includes(s.id)) &&
    !achievements.includes("mestre-da-vila")
  ) {
    achievements.push("mestre-da-vila");
  }

  // Compute skill progress from actual completed stages of this skill so totals stay balanced.
  const stagesForSkill = stages.filter(s => s.skillId === stage.skillId);
  const completedForSkill = stagesForSkill.filter(s => completedStages.includes(s.id)).length;
  const computedSkillProgress =
    stagesForSkill.length > 0
      ? Math.round((completedForSkill / stagesForSkill.length) * 100)
      : Math.min(100, (player.skillProgress[stage.skillId] ?? 0) + 25);

  return {
    ...player,
    xp,
    level,
    coins: player.coins + stage.coins,
    completedStages,
    achievements,
    skillProgress: {
      ...player.skillProgress,
      [stage.skillId]: Math.max(player.skillProgress[stage.skillId] ?? 0, computedSkillProgress)
    }
  };
}

export function getVillageSkillMastery(player: PlayerProfile): SkillMasterySummary[] {
  const villageSkills = skills.filter(skill => skill.regionId === "village");
  return villageSkills.map(skill => {
    const progress = player.skillProgress[skill.id] ?? 0;
    const relatedAttempts = player.attempts.filter(a => a.skillId === skill.id);
    const correctCount = relatedAttempts.filter(a => a.correct).length;
    const hintsUsedTotal = relatedAttempts.reduce((acc, a) => acc + a.hintsUsed, 0);

    let masteryLabel: SkillMasterySummary["masteryLabel"] = "Não explorada";
    if (progress >= 80) masteryLabel = "Em consolidação";
    else if (progress >= 35) masteryLabel = "Em aprendizagem";
    else if (progress > 0 || relatedAttempts.length > 0) masteryLabel = "Explorada";

    return {
      skillId: skill.id,
      name: getSkillName(skill.id),
      progress,
      attemptsCount: relatedAttempts.length,
      correctCount,
      hintsUsedTotal,
      masteryLabel
    };
  });
}

export function getAchievementLabel(id: string): string {
  switch (id) {
    case "primeiros-passos":
      return "Primeiros Passos";
    case "explorador-da-vila":
      return "Explorador da Vila";
    case "mestre-da-vila":
      return "Guardião da Vila";
    default:
      return id;
  }
}
