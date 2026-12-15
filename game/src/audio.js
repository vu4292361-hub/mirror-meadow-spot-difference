// Tiny WebAudio synth: no audio files, every cue made on the spot.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export const isMuted = () => muted;

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type; osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ctx.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(ctx.currentTime + at);
  osc.stop(ctx.currentTime + at + dur + 0.02);
}

export function unlockAudio() {
  if (!ctx && typeof AudioContext !== 'undefined') ctx = new AudioContext();
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

export const sfx = {
  found(streak = 1) {
    const base = 660 + Math.min(streak - 1, 6) * 60;
    tone(base, 0, 0.16, 'sine', 0.2);
    tone(base * 1.5, 0.07, 0.22, 'sine', 0.18);
  },
  wrong() { tone(160, 0, 0.2, 'square', 0.07); tone(120, 0.05, 0.22, 'square', 0.06); },
  hint() { tone(880, 0, 0.14, 'triangle', 0.16); tone(1174, 0.1, 0.2, 'triangle', 0.14); },
  tick() { tone(1046, 0, 0.06, 'sine', 0.07); },
  clear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.34, 'triangle', 0.18)); },
  over() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.36, 'triangle', 0.15)); },
};
