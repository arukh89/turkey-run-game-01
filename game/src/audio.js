// Featherbreak's original procedural sounds: a gobble, a corn chime, a hurt squawk, a dash
// whoosh and a little escape fanfare, all synthesised with WebAudio. No audio files.

let ctx = null;

function ensure() {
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

function tone(freq, dur, type, gain, slideTo) {
  const audio = ensure();
  if (!audio) return;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audio.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, audio.currentTime + dur);
  amp.gain.setValueAtTime(gain, audio.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
  osc.connect(amp).connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + dur);
}

export const sounds = {
  gobble() { tone(180, 0.16, 'sawtooth', 0.06, 90); },
  corn() { tone(880, 0.12, 'sine', 0.08, 1320); },
  hurt() { tone(420, 0.22, 'square', 0.07, 140); },
  dash() { tone(300, 0.14, 'triangle', 0.05, 700); },
  escaped() { tone(523, 0.16, 'sine', 0.08); setTimeout(() => tone(784, 0.22, 'sine', 0.08), 130); },
  caught() { tone(220, 0.4, 'sawtooth', 0.07, 80); },
};
