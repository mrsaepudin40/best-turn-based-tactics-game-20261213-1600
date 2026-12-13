// Tiny WebAudio synth: sword swipes, bow twangs, spell chimes, victory
// fanfare. No audio files, created lazily on the first user gesture.

let ctx = null;
function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, dur, type = "sine", gain = 0.12, slide = 0) {
  const ac = ensure(); if (!ac) return;
  const osc = ac.createOscillator(), amp = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(); osc.stop(ac.currentTime + dur);
}
export const sfx = {
  move: () => tone(220, 0.12, "triangle", 0.06, 80),
  sword: () => tone(880, 0.16, "sawtooth", 0.07, -620),
  bow: () => tone(520, 0.18, "square", 0.05, 420),
  spell: () => { tone(660, 0.3, "sine", 0.1, 440); tone(990, 0.34, "sine", 0.07, 330); },
  heal: () => { tone(523, 0.22, "sine", 0.09); setTimeout(() => tone(784, 0.3, "sine", 0.09), 110); },
  hurt: () => tone(160, 0.2, "sawtooth", 0.1, -70),
  victory: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.42, "triangle", 0.12), i * 150)),
  defeat: () => [392, 330, 262].forEach((f, i) => setTimeout(() => tone(f, 0.5, "triangle", 0.11), i * 220)),
};
