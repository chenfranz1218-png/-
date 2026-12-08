let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.08,
  delay = 0
): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const startTime = ctx.currentTime + delay;

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  } catch {
    // Ignore audio context restriction errors
  }
}

export const soundFx = {
  click(enabled: boolean) {
    if (!enabled) return;
    playTone(540, 0.06, 'triangle', 0.06);
  },
  matchFound(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.1, 'triangle', 0.07, 0);
    playTone(659.25, 0.12, 'triangle', 0.07, 0.08);
    playTone(783.99, 0.18, 'triangle', 0.08, 0.16);
  },
  tick(enabled: boolean) {
    if (!enabled) return;
    playTone(880, 0.04, 'sine', 0.035);
  },
  correct(enabled: boolean) {
    if (!enabled) return;
    playTone(587.33, 0.1, 'triangle', 0.08, 0);
    playTone(880, 0.18, 'triangle', 0.09, 0.09);
  },
  wrong(enabled: boolean) {
    if (!enabled) return;
    playTone(220, 0.14, 'sawtooth', 0.05, 0);
    playTone(175, 0.2, 'sawtooth', 0.05, 0.12);
  },
  victory(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.11, 'triangle', 0.08, 0);
    playTone(659.25, 0.11, 'triangle', 0.08, 0.1);
    playTone(783.99, 0.12, 'triangle', 0.08, 0.2);
    playTone(1046.5, 0.28, 'triangle', 0.1, 0.3);
  },
  levelUp(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.1, 'triangle', 0.09, 0);
    playTone(659.25, 0.1, 'triangle', 0.09, 0.09);
    playTone(783.99, 0.1, 'triangle', 0.09, 0.18);
    playTone(1046.5, 0.15, 'triangle', 0.1, 0.27);
    playTone(1318.51, 0.32, 'triangle', 0.1, 0.39);
  },
  shutter(enabled: boolean) {
    if (!enabled) return;
    playTone(1200, 0.035, 'square', 0.05, 0);
    playTone(900, 0.05, 'triangle', 0.07, 0.03);
  },
  demote(enabled: boolean) {
    if (!enabled) return;
    playTone(330, 0.14, 'triangle', 0.08, 0);
    playTone(261.63, 0.16, 'triangle', 0.08, 0.13);
    playTone(196, 0.28, 'sawtooth', 0.06, 0.27);
  },
};
