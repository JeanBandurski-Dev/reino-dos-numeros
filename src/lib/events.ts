export interface VirtualInputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
}

export interface NearHousePayload {
  stageId: string;
  label: string;
}

export interface SceneSyncPayload {
  completedStages: string[];
  nextStageId: string;
  reduceMotion: boolean;
  showGuidance: boolean;
}

export interface KingdomEventMap {
  "kingdom:interact": { stageId: string; label?: string };
  "kingdom:near-house": NearHousePayload | null;
  "kingdom:menu": undefined;
  "kingdom:map": undefined;
  "kingdom:inventory": undefined;
  "kingdom:virtual-input": VirtualInputState;
  "kingdom:trigger-interact": undefined;
  "kingdom:pause": { paused: boolean };
  "kingdom:sync-state": SceneSyncPayload;
}

export function emitKingdomEvent<K extends keyof KingdomEventMap>(
  name: K,
  detail: KingdomEventMap[K]
) {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

export function onKingdomEvent<K extends keyof KingdomEventMap>(
  name: K,
  handler: (detail: KingdomEventMap[K]) => void
): () => void {
  const listener = (event: Event) => {
    const custom = event as CustomEvent<KingdomEventMap[K]>;
    handler(custom.detail);
  };
  window.addEventListener(name, listener);
  return () => window.removeEventListener(name, listener);
}
