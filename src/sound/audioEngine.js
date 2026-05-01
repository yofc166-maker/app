// Web Audio API sound engine with Nepali instrument flavour.
// All sounds are synthesized — no audio files needed.

let ctx = null;

function getCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function gain(ac, value) {
  const g = ac.createGain();
  g.gain.value = value;
  g.connect(ac.destination);
  return g;
}

// ── Madal thump (low drum hit) ────────────────────────────────────────────────
function playMadal(volume = 0.6) {
  try {
    const ac = getCtx();
    const t = ac.currentTime;

    // Body oscillator
    const osc = ac.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(120, t);
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.15);

    // Noise layer for skin texture
    const buf = ac.createBuffer(1, ac.sampleRate * 0.1, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1);
    const noise = ac.createBufferSource();
    noise.buffer = buf;

    const noiseFilter = ac.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 200;

    const g = ac.createGain();
    g.gain.setValueAtTime(volume, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

    const ng = ac.createGain();
    ng.gain.setValueAtTime(volume * 0.3, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

    osc.connect(g); g.connect(ac.destination);
    noise.connect(noiseFilter); noiseFilter.connect(ng); ng.connect(ac.destination);

    osc.start(t); osc.stop(t + 0.3);
    noise.start(t); noise.stop(t + 0.1);
  } catch (_) {}
}

// ── Sarangi-ish pluck ─────────────────────────────────────────────────────────
function playPluck(freq = 440, vol = 0.3) {
  try {
    const ac = getCtx();
    const t = ac.currentTime;

    const osc = ac.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = freq;

    const filt = ac.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(2000, t);
    filt.frequency.exponentialRampToValueAtTime(300, t + 0.4);

    const g = ac.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);

    osc.connect(filt); filt.connect(g); g.connect(ac.destination);
    osc.start(t); osc.stop(t + 0.5);
  } catch (_) {}
}

// ── Bell (like a small ghanta) ────────────────────────────────────────────────
function playBell(freq = 880, vol = 0.25) {
  try {
    const ac = getCtx();
    const t = ac.currentTime;

    [1, 2.756, 5.404].forEach((ratio, i) => {
      const osc = ac.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq * ratio;

      const g = ac.createGain();
      const amp = vol / (i + 1);
      g.gain.setValueAtTime(amp, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.5 - i * 0.3);

      osc.connect(g); g.connect(ac.destination);
      osc.start(t); osc.stop(t + 1.5);
    });
  } catch (_) {}
}

// ── Snap (vote confirmation) ───────────────────────────────────────────────────
function playSnap(vol = 0.4) {
  try {
    const ac = getCtx();
    const t = ac.currentTime;
    const buf = ac.createBuffer(1, ac.sampleRate * 0.04, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 200);
    const src = ac.createBufferSource();
    src.buffer = buf;

    const g = ac.createGain();
    g.gain.setValueAtTime(vol, t);
    src.connect(g); g.connect(ac.destination);
    src.start(t);
  } catch (_) {}
}

// ── Fanfare (win) ─────────────────────────────────────────────────────────────
function playFanfare(won = true) {
  try {
    const ac = getCtx();
    const t = ac.currentTime;
    const notes = won
      ? [523, 659, 784, 1047]   // C E G C — victory
      : [392, 349, 330, 294];   // G F E D — defeat (descending)

    notes.forEach((freq, i) => {
      const osc = ac.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq;

      const g = ac.createGain();
      const start = t + i * 0.18;
      g.gain.setValueAtTime(0.3, start);
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.35);

      osc.connect(g); g.connect(ac.destination);
      osc.start(start); osc.stop(start + 0.4);
    });
  } catch (_) {}
}

// ── Tense tick ────────────────────────────────────────────────────────────────
function playTick(vol = 0.15) {
  try {
    const ac = getCtx();
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    osc.type = 'square';
    osc.frequency.value = 1200;
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    osc.connect(g); g.connect(ac.destination);
    osc.start(t); osc.stop(t + 0.05);
  } catch (_) {}
}

// ── Public API ────────────────────────────────────────────────────────────────
export const sfx = {
  tap:         () => playPluck(660, 0.15),
  reveal:      () => { playMadal(0.5); setTimeout(() => playBell(880, 0.2), 80); },
  imposter:    () => { playMadal(0.8); setTimeout(() => playMadal(0.5), 150); },
  vote:        () => playSnap(0.35),
  win:         () => { setTimeout(() => playFanfare(true), 100); },
  lose:        () => { setTimeout(() => playFanfare(false), 100); },
  tick:        () => playTick(),
  navigate:    () => playPluck(440, 0.12),
  micStart:    () => { playBell(660, 0.2); setTimeout(() => playBell(880, 0.15), 180); },
  micStop:     () => playBell(440, 0.2),
  voiceTurnDone: () => { playMadal(0.4); setTimeout(() => playPluck(550, 0.2), 100); },
};
