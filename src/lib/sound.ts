export type SoundEffect = "click" | "interact" | "hint" | "correct" | "tryAgain" | "complete";

let sharedAudioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioContext) {
    sharedAudioContext = new AudioCtx();
  }
  if (sharedAudioContext.state === "suspended") {
    sharedAudioContext.resume().catch(() => {});
  }
  return sharedAudioContext;
}

function playTone(ctx: AudioContext, freq: number, delay: number, duration: number, type: OscillatorType, volume: number) {
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSound(effect: SoundEffect, enabled: boolean) {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    switch (effect) {
      case "click":
        playTone(ctx, 520, 0, 0.08, "triangle", 0.05);
        break;
      case "interact":
        playTone(ctx, 440, 0, 0.1, "triangle", 0.06);
        playTone(ctx, 587, 0.07, 0.12, "triangle", 0.06);
        break;
      case "hint":
        playTone(ctx, 494, 0, 0.14, "sine", 0.055);
        break;
      case "correct":
        playTone(ctx, 523.25, 0, 0.14, "triangle", 0.07);
        playTone(ctx, 659.25, 0.09, 0.18, "triangle", 0.07);
        break;
      case "tryAgain":
        playTone(ctx, 349.23, 0, 0.14, "sine", 0.045);
        playTone(ctx, 329.63, 0.1, 0.18, "sine", 0.04);
        break;
      case "complete":
        playTone(ctx, 523.25, 0, 0.14, "triangle", 0.07);
        playTone(ctx, 659.25, 0.09, 0.14, "triangle", 0.07);
        playTone(ctx, 783.99, 0.18, 0.24, "triangle", 0.08);
        break;
    }
  } catch {
    // Ignorar falhas de áudio em ambientes sem suporte.
  }
}
