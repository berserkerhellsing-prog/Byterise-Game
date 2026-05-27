type OscillatorType = 'sine' | 'square' | 'sawtooth' | 'triangle';

interface AudioContextWrapper {
  ctx: AudioContext | null;
  enabled: boolean;
}

const audio: AudioContextWrapper = { ctx: null, enabled: true };

function getCtx(): AudioContext | null {
  if (!audio.enabled) return null;
  if (!audio.ctx) {
    try {
      audio.ctx = new AudioContext();
    } catch {
      return null;
    }
  }
  return audio.ctx;
}

function playTone(freq: number, duration: number, type: OscillatorType = 'square', volume: number = 0.15) {
  const ctx = getCtx();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);

  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + duration);
}

export const SoundFX = {
  init() {
    getCtx();
  },

  setEnabled(on: boolean) {
    audio.enabled = on;
  },

  isEnabled() {
    return audio.enabled;
  },

  move() {
    playTone(220, 0.05, 'square', 0.08);
  },

  drop() {
    playTone(440, 0.08, 'square', 0.12);
  },

  perfect() {
    playTone(880, 0.1, 'square', 0.12);
    setTimeout(() => playTone(1100, 0.1, 'square', 0.12), 60);
    setTimeout(() => playTone(1320, 0.15, 'square', 0.12), 120);
  },

  miss() {
    playTone(180, 0.15, 'sawtooth', 0.1);
    setTimeout(() => playTone(140, 0.2, 'sawtooth', 0.1), 100);
  },

  gameOver() {
    const notes = [440, 380, 320, 260];
    notes.forEach((f, i) => {
      setTimeout(() => playTone(f, 0.25, 'square', 0.12), i * 200);
    });
  },

  buttonPress() {
    playTone(600, 0.04, 'square', 0.06);
  },

  startGame() {
    const notes = [330, 440, 550, 660];
    notes.forEach((f, i) => {
      setTimeout(() => playTone(f, 0.1, 'square', 0.1), i * 80);
    });
  },

  levelUp() {
    playTone(660, 0.08, 'square', 0.1);
    setTimeout(() => playTone(880, 0.08, 'square', 0.1), 80);
    setTimeout(() => playTone(1100, 0.12, 'square', 0.1), 160);
  },
};

export function playBackgroundHum() {
  const ctx = getCtx();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();

  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(2, ctx.currentTime);
  lfoGain.gain.setValueAtTime(0.02, ctx.currentTime);

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(60, ctx.currentTime);

  gain.gain.setValueAtTime(0.02, ctx.currentTime);

  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(ctx.currentTime);
  lfo.start(ctx.currentTime);

  return { stop: () => { osc.stop(); lfo.stop(); } };
}
