type SoundKind = "click" | "win" | "lose" | "spin" | "upgrade";

const soundConfig: Record<SoundKind, { frequency: number; duration: number }> = {
  click: { frequency: 220, duration: 0.06 },
  win: { frequency: 660, duration: 0.16 },
  lose: { frequency: 140, duration: 0.16 },
  spin: { frequency: 360, duration: 0.08 },
  upgrade: { frequency: 880, duration: 0.18 },
};

let audioContext: AudioContext | null = null;

const getAudioContext = (): AudioContext | null => {
  if (typeof window === "undefined") return null;

  audioContext ??= new AudioContext();
  return audioContext;
};

export const playSound = (kind: SoundKind): void => {
  const context = getAudioContext();
  if (!context) return;

  const { frequency, duration } = soundConfig[kind];
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const now = context.currentTime;

  oscillator.type = kind === "lose" ? "sawtooth" : "square";
  oscillator.frequency.setValueAtTime(frequency, now);
  gain.gain.setValueAtTime(0.05, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + duration);
};
