// Small forged sounds, made with the Web Audio API and no audio files: a bright strike for
// a forged word, a low buzz for a miss, a tick for the last ten seconds. Everything is
// guarded, so a browser with no audio (or a screenshot run) simply stays silent.

export function createSound() {
  let context = null;
  let muted = false;

  function audio() {
    if (muted) return null;
    try {
      if (context === null) context = new (window.AudioContext || window.webkitAudioContext)();
      if (context.state === 'suspended') void context.resume();
      return context;
    } catch {
      return null;
    }
  }

  function tone(freq, seconds, type, gain, when = 0) {
    const ctx = audio();
    if (ctx === null) return;
    try {
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      amp.gain.setValueAtTime(gain, ctx.currentTime + when);
      amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + seconds);
      osc.connect(amp).connect(ctx.destination);
      osc.start(ctx.currentTime + when);
      osc.stop(ctx.currentTime + when + seconds);
    } catch {
      // A sound that cannot play is dropped, never an error on screen.
    }
  }

  return {
    setMuted(value) { muted = value; },
    isMuted() { return muted; },
    /** Three rising strikes: a word has been forged. */
    forged(echo) {
      tone(523.25, 0.12, 'triangle', 0.12);
      tone(659.25, 0.12, 'triangle', 0.12, 0.07);
      tone(echo ? 1046.5 : 783.99, 0.2, 'triangle', 0.14, 0.14);
    },
    /** A low buzz: the word did not forge. */
    wrong() { tone(110, 0.18, 'sawtooth', 0.07); },
    /** A short tick for the clock running down. */
    tick() { tone(880, 0.05, 'square', 0.04); },
    /** A rising fanfare for the end of a game. */
    over() {
      tone(392, 0.15, 'triangle', 0.12);
      tone(523.25, 0.15, 'triangle', 0.12, 0.12);
      tone(659.25, 0.3, 'triangle', 0.14, 0.24);
    },
  };
}
