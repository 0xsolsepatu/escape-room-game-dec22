// Tiny synthesized sound: clicks, thunks and chimes with weight,
// no audio files. Everything is an oscillator through one gain node.

let ctx = null;
let enabled = true;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function soundEnabled() {
  return enabled;
}

export function toggleSound() {
  enabled = !enabled;
  return enabled;
}

function tone(freq, dur, type, gain, slideTo) {
  if (!enabled) return;
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  click() {
    tone(1400, 0.05, "square", 0.04, 900);
  },
  dial() {
    tone(700, 0.06, "triangle", 0.09, 520);
    setTimeout(() => tone(1150, 0.04, "square", 0.03), 30);
  },
  key() {
    tone(2100, 0.09, "sine", 0.08, 1600);
    setTimeout(() => tone(2600, 0.07, "sine", 0.05), 70);
  },
  thunk() {
    tone(120, 0.22, "sine", 0.22, 55);
  },
  creak() {
    tone(220, 0.5, "sawtooth", 0.035, 330);
  },
  denied() {
    tone(220, 0.16, "square", 0.07);
    setTimeout(() => tone(185, 0.2, "square", 0.07), 150);
  },
  unlock() {
    tone(880, 0.12, "triangle", 0.1);
    setTimeout(() => tone(1320, 0.18, "triangle", 0.1), 110);
  },
  escape() {
    [523, 659, 784, 1047].forEach((f, i) =>
      setTimeout(() => tone(f, 0.4, "triangle", 0.11), i * 140),
    );
  },
};
