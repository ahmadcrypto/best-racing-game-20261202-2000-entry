// Ojek Kilat — tiny synthesized sounds (WebAudio, no files). Silent until the
// first key press creates the context, so the page never complains on load.
let ctx = null;

function ac() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function beep(freq, dur = 0.09, type = 'square', vol = 0.05, when = 0) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  count: () => beep(660, 0.12, 'square', 0.06),
  go: () => {
    beep(880, 0.14, 'square', 0.07);
    beep(1320, 0.22, 'square', 0.07, 0.12);
  },
  pickup: () => {
    beep(740, 0.08, 'triangle', 0.07);
    beep(988, 0.1, 'triangle', 0.07, 0.07);
  },
  deliver: () => {
    beep(523, 0.09, 'triangle', 0.07);
    beep(659, 0.09, 'triangle', 0.07, 0.08);
    beep(784, 0.16, 'triangle', 0.07, 0.16);
  },
  finish: () => {
    [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.18, 'triangle', 0.07, i * 0.13));
  },
};
