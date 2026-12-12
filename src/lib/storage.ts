import type { AttemptRecord, PlayerProfile, SavedGame, SkillId } from "../types";

const STORAGE_KEY = "reino-dos-numeros-save-v1";

export const defaultPlayer = (): PlayerProfile => ({
  nickname: "Aventureiro",
  avatar: "🧙",
  level: 1,
  xp: 0,
  coins: 0,
  completedStages: [],
  achievements: [],
  skillProgress: {},
  attempts: [],
  settings: {
    reduceMotion: false,
    soundEnabled: false,
    simplifiedInstructions: true,
    showGuidance: true
  }
});

function sanitizeAttempts(raw: unknown): AttemptRecord[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is AttemptRecord => {
    return (
      typeof item === "object" &&
      item !== null &&
      typeof (item as AttemptRecord).stageId === "string" &&
      typeof (item as AttemptRecord).selectedAnswer === "number" &&
      typeof (item as AttemptRecord).correct === "boolean"
    );
  });
}

function sanitizeSkillProgress(raw: unknown): Partial<Record<SkillId, number>> {
  if (!raw || typeof raw !== "object") return {};
  const legacyMap: Record<string, SkillId> = {
    "Contagem e adição": "addition",
    "Contagem": "counting",
    "Adição": "addition",
    "Subtração": "subtraction",
    "Desafio: adição": "addition",
    "Contagem e comparação": "comparison",
    "Desafio: juntar e retirar": "mixed-operations"
  };

  const result: Partial<Record<SkillId, number>> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof value !== "number" || Number.isNaN(value)) continue;
    const canonicalKey = (legacyMap[key] ?? key) as SkillId;
    result[canonicalKey] = Math.max(result[canonicalKey] ?? 0, Math.min(100, value));
  }
  return result;
}

export function loadGame(): SavedGame {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedGame>;
      const base = defaultPlayer();
      const parsedPlayer = parsed.player;
      return {
        parentName: typeof parsed.parentName === "string" && parsed.parentName.trim() ? parsed.parentName : "Responsável",
        player: {
          ...base,
          ...parsedPlayer,
          completedStages: Array.isArray(parsedPlayer?.completedStages) ? parsedPlayer.completedStages : [],
          achievements: Array.isArray(parsedPlayer?.achievements) ? parsedPlayer.achievements : [],
          skillProgress: sanitizeSkillProgress(parsedPlayer?.skillProgress),
          attempts: sanitizeAttempts(parsedPlayer?.attempts),
          settings: { ...base.settings, ...parsedPlayer?.settings }
        }
      };
    }
  } catch (error) {
    console.warn("Não foi possível carregar o progresso salvo.", error);
  }
  return { parentName: "Responsável", player: defaultPlayer() };
}

export function saveGame(game: SavedGame) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(game));
  } catch (error) {
    console.warn("Não foi possível salvar o progresso.", error);
  }
}

export function resetGame() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.warn("Não foi possível limpar os dados locais.", error);
  }
}
