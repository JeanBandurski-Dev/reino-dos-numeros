export type RegionId = "village" | "forest" | "harbor" | "mountains" | "castle";

export type SkillId =
  | "counting"
  | "addition"
  | "subtraction"
  | "comparison"
  | "mixed-operations"
  | "sequences"
  | "patterns"
  | "grouping"
  | "multiplication"
  | "money"
  | "length"
  | "weight"
  | "time"
  | "shapes"
  | "geometry"
  | "symmetry"
  | "space"
  | "operations"
  | "problems"
  | "strategies"
  | "review";

export interface SkillDefinition {
  id: SkillId;
  name: string;
  regionId: RegionId;
  description: string;
}

export interface Region {
  id: RegionId;
  name: string;
  subtitle: string;
  description: string;
  color: string;
  x: number;
  y: number;
  unlocked: boolean;
  plannedStages: number;
  skills: SkillId[];
}

export interface VisualGroup {
  icon: string;
  label: string;
  count: number;
  crossedOut?: number;
  tone?: "primary" | "secondary";
}

export interface StageVisual {
  type: "addition" | "subtraction" | "counting" | "comparison";
  operator?: "+" | "−";
  groups: VisualGroup[];
  summaryLabel: string;
}

export interface Stage {
  id: string;
  regionId: RegionId;
  number: number;
  title: string;
  npc: string;
  npcAvatar: string;
  locationLabel: string;
  skillId: SkillId;
  subject: string;
  explanation: string;
  simpleExplanation: string;
  question: string;
  simpleQuestion: string;
  options: number[];
  answer: number;
  hints: [string, string, string];
  visual: StageVisual;
  xp: number;
  coins: number;
  isChallenge?: boolean;
}

export interface AttemptRecord {
  id: string;
  stageId: string;
  skillId: SkillId;
  selectedAnswer: number;
  correct: boolean;
  attemptNumber: number;
  hintsUsed: number;
  context: string;
  timestamp: string;
}

export interface PlayerSettings {
  reduceMotion: boolean;
  soundEnabled: boolean;
  simplifiedInstructions: boolean;
  showGuidance: boolean;
}

export interface PlayerProfile {
  nickname: string;
  avatar: string;
  level: number;
  xp: number;
  coins: number;
  completedStages: string[];
  achievements: string[];
  skillProgress: Partial<Record<SkillId, number>>;
  attempts: AttemptRecord[];
  settings: PlayerSettings;
}

export interface SavedGame {
  parentName: string;
  player: PlayerProfile;
}
