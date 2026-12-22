// Synthesized sound for Kamar 13 — WebAudio only, no audio files.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted || !ensure()) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, gain = 0.08, delay = 0, low = 400) {
  if (muted || !ensure()) return;
  const t = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = low;
  const amp = ctx.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start(t);
}

export const sfx = {
  click() { tone(880, 0.06, 'square', 0.045); },
  pickup() { tone(660, 0.1, 'sine', 0.12); tone(990, 0.16, 'sine', 0.12, null, 0.08); },
  drawer() { noise(0.35, 0.1, 0, 300); tone(120, 0.3, 'sawtooth', 0.03, 80); },
  creak() { tone(180, 0.55, 'sawtooth', 0.035, 320); noise(0.4, 0.03, 0, 700); },
  unlock() { tone(520, 0.09, 'square', 0.07); tone(780, 0.14, 'square', 0.07, null, 0.09);
    noise(0.12, 0.06, 0, 1800); },
  locked() { tone(160, 0.14, 'square', 0.08); tone(140, 0.18, 'square', 0.08, null, 0.12); },
  beep() { tone(1250, 0.07, 'sine', 0.09); },
  bad() { tone(220, 0.22, 'square', 0.09, 170); },
  good() { [660, 880, 1320].forEach((f, i) => tone(f, 0.18, 'sine', 0.11, null, i * 0.1)); },
  screw() { noise(0.16, 0.07, 0, 2400); tone(1500, 0.08, 'square', 0.03, 900); },
  radio() { noise(0.7, 0.05, 0, 3000); tone(440, 0.5, 'sine', 0.025, 442); },
  door() { tone(90, 1.1, 'sawtooth', 0.05, 55); noise(0.9, 0.06, 0, 240); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.4, 'triangle', 0.13, null, i * 0.16)); },
  thunder() { noise(1.4, 0.1, 0, 160); },
};

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() { return muted; }
