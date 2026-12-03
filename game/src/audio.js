// Tiny generated sound effects with WebAudio: clicks, chops, meals and event chimes. No audio files.
export function createAudio() {
  let ctx = null, muted = false;
  function ensure() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } } return ctx; }
  function tone(freq, dur, type, gain) {
    if (muted) return;
    const ac = ensure(); if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.05, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
  }
  return {
    click() { tone(660, 0.07, 'triangle', 0.04); },
    place() { tone(330, 0.12, 'triangle', 0.06); tone(495, 0.1, 'sine', 0.04); },
    built() { tone(523, 0.12, 'triangle', 0.06); setTimeout(() => tone(784, 0.14, 'triangle', 0.06), 90); },
    error() { tone(180, 0.16, 'sawtooth', 0.04); },
    event() { tone(880, 0.16, 'sine', 0.05); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
  };
}
