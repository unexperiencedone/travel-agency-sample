/**
 * Chimes, sound effects and background music, all synthesised in the browser with the Web Audio API, so there are
 * no audio files to download or license. Browsers only allow audio to start after a tap or key press, so `wake()`
 * must be called from one; the first tap anywhere on the page does it.
 */

export type Effect = "tap" | "knock" | "chime" | "swish" | "whoosh" | "success";

const midi = (n: number) => 440 * 2 ** ((n - 69) / 12);
/** D major pentatonic, which never clashes whichever notes meet. */
const PENTA = [62, 64, 66, 69, 71];
const note = (step: number, octave = 0) => PENTA[((step % 5) + 5) % 5]! + 12 * (octave + Math.floor(step / 5));

let ctx: AudioContext | null = null;
let fx: GainNode, music: GainNode, room: ConvolverNode;
let effectsOn = false;
let musicOn = false;
/** When the last effect played. Starts far in the past: a new audio clock reads 0, and the first sound must play. */
let last = -Infinity;

function setup(): AudioContext | null {
  if (ctx) return ctx;
  if (typeof window === "undefined" || !("AudioContext" in window)) return null;
  ctx = new AudioContext();
  // Loudness: a compressor evens out the mix, a gain lifts it, and a limiter stops it ever clipping.
  const master = ctx.createGain();
  master.gain.value = 1;
  const squash = ctx.createDynamicsCompressor();
  squash.threshold.value = -24;
  squash.knee.value = 10;
  squash.ratio.value = 5;
  squash.attack.value = 0.004;
  squash.release.value = 0.2;
  const lift = ctx.createGain();
  lift.gain.value = 2.4;
  const limit = ctx.createDynamicsCompressor();
  limit.threshold.value = -2;
  limit.knee.value = 0;
  limit.ratio.value = 20;
  limit.attack.value = 0.001;
  limit.release.value = 0.08;
  // The limiter can overshoot for a moment on sharp attacks; this leaves room for that.
  const headroom = ctx.createGain();
  headroom.gain.value = 0.85;
  master.connect(squash).connect(lift).connect(limit).connect(headroom).connect(ctx.destination);
  fx = ctx.createGain();
  fx.gain.value = 1;
  fx.connect(master);
  music = ctx.createGain();
  music.gain.value = 0;
  music.connect(master);
  // A small room: decaying noise as the impulse response gives bells some air.
  room = ctx.createConvolver();
  const length = Math.round(ctx.sampleRate * 2.4);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const data = impulse.getChannelData(c);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3.2;
  }
  room.buffer = impulse;
  const wet = ctx.createGain();
  wet.gain.value = 0.32;
  room.connect(wet).connect(master);
  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) void ctx.suspend();
    else if (effectsOn || musicOn) void ctx.resume();
  });
  return ctx;
}

let noiseBuffer: AudioBuffer | null = null;
function noise(a: AudioContext) {
  if (!noiseBuffer) {
    noiseBuffer = a.createBuffer(1, a.sampleRate, a.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const src = a.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;
  return src;
}

/** Volume shape: quick rise to `peak`, then an exponential fall over `decay` seconds. */
function envelope(a: AudioContext, at: number, peak: number, decay: number, rise = 0.004) {
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(peak, at + rise);
  g.gain.exponentialRampToValueAtTime(0.0001, at + rise + decay);
  return g;
}

/** A small bell: a few inharmonic partials that ring for different lengths. */
function bell(a: AudioContext, out: AudioNode, freq: number, at: number, volume: number, length = 1.6) {
  const partials: [number, number, number][] = [[1, 1, 1], [2.01, 0.5, 0.6], [2.76, 0.32, 0.4], [5.4, 0.12, 0.18]];
  for (const [ratio, gain, ring] of partials) {
    const o = a.createOscillator();
    o.type = "sine";
    o.frequency.value = freq * ratio;
    const g = envelope(a, at, volume * gain, length * ring);
    o.connect(g);
    g.connect(out);
    g.connect(room);
    o.start(at);
    o.stop(at + length * ring + 0.05);
  }
}

/** A short wooden note, like tapping a marimba bar or a hanging plank. */
function wood(a: AudioContext, freq: number, at: number, volume: number) {
  for (const [ratio, gain, decay] of [[1, 1, 0.32], [3.9, 0.28, 0.07], [9.2, 0.1, 0.03]] as const) {
    const o = a.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(freq * ratio * 1.04, at);
    o.frequency.exponentialRampToValueAtTime(freq * ratio, at + 0.03);
    const g = envelope(a, at, volume * gain, decay, 0.002);
    o.connect(g).connect(fx);
    g.connect(room);
    o.start(at);
    o.stop(at + decay + 0.05);
  }
  const n = noise(a);
  const band = a.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = 1800;
  const g = envelope(a, at, volume * 0.25, 0.025, 0.001);
  n.connect(band).connect(g).connect(fx);
  n.start(at);
  n.stop(at + 0.06);
}

/** Filtered noise whose pitch slides, for paper and air. */
function sweep(a: AudioContext, at: number, from: number, to: number, length: number, volume: number, q = 1.2) {
  const n = noise(a);
  const band = a.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = q;
  band.frequency.setValueAtTime(from, at);
  band.frequency.exponentialRampToValueAtTime(to, at + length);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(volume, at + length * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, at + length);
  n.connect(band).connect(g).connect(fx);
  n.start(at, Math.random() * 0.5);
  n.stop(at + length + 0.05);
}

/** Plays one effect. `index` varies the pitch, so each sign board knocks on its own note. */
export function play(effect: Effect, index = 0) {
  if (!effectsOn || !ctx || ctx.state === "closed") return;
  const a = ctx;
  if (a.state === "suspended" && !document.hidden) void a.resume();
  const now = a.currentTime;
  // Ignore a second sound in the same instant (a label click also clicks its checkbox).
  if (now - last < 0.04 && effect !== "success") return;
  last = now;
  switch (effect) {
    case "tap":
      wood(a, midi(note(3, 1)), now, 0.5);
      break;
    case "knock":
      wood(a, midi(note(index + 1)), now, 1);
      break;
    case "chime":
      bell(a, fx, midi(note(3, 1)), now, 0.34);
      bell(a, fx, midi(note(5, 1)), now + 0.09, 0.28);
      break;
    case "success":
      [0, 2, 3, 5].forEach((step, i) => bell(a, fx, midi(note(step, 1)), now + i * 0.11, 0.3, 2));
      break;
    case "swish":
      sweep(a, now, 700, 3800, 0.32, 0.45, 0.9);
      break;
    case "whoosh":
      sweep(a, now, 400, 2200, 0.9, 0.3, 2.2);
      break;
  }
}

// Music: a slow, quiet loop of four chords with a soft pad, a low note on each bar and bells that fall now and then.
// It sits in the background, well below the sound effects (MUSIC_LEVEL).
const MUSIC_LEVEL = 0.14;
const BEAT = 60 / 66;
const CHORDS = [[62, 66, 69], [59, 62, 66], [55, 59, 62], [57, 61, 64]]; // D, B minor, G, A
let timer: ReturnType<typeof setInterval> | undefined;
let nextBeat = 0;
let beat = 0;

function pad(a: AudioContext, notes: number[], at: number, length: number) {
  const filter = a.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(0.05, at + 1.6);
  g.gain.setValueAtTime(0.05, at + length - 1.2);
  g.gain.linearRampToValueAtTime(0.0001, at + length + 0.8);
  filter.connect(g).connect(music);
  g.connect(room);
  for (const n of notes) {
    for (const detune of [-6, 6]) {
      const o = a.createOscillator();
      o.type = "triangle";
      o.frequency.value = midi(n);
      o.detune.value = detune;
      o.connect(filter);
      o.start(at);
      o.stop(at + length + 1);
    }
  }
}

function schedule() {
  const a = ctx;
  if (!a || !musicOn) return;
  while (nextBeat < a.currentTime + 0.4) {
    const chord = CHORDS[Math.floor(beat / 8) % CHORDS.length]!;
    if (beat % 8 === 0) {
      pad(a, chord, nextBeat, BEAT * 8);
      const o = a.createOscillator();
      o.frequency.value = midi(chord[0]! - 12);
      const g = envelope(a, nextBeat, 0.07, BEAT * 3, 0.05);
      o.connect(g).connect(music);
      o.start(nextBeat);
      o.stop(nextBeat + BEAT * 3.2);
    }
    // Bells: more likely on the strong beats, always from the pentatonic scale.
    if (Math.random() < (beat % 2 === 0 ? 0.5 : 0.22)) {
      bell(a, music, midi(note(Math.floor(Math.random() * 7), 1)), nextBeat + (Math.random() < 0.3 ? BEAT / 2 : 0), 0.07, 2.4);
    }
    nextBeat += BEAT;
    beat++;
  }
}

function startMusic(a: AudioContext) {
  if (timer) return;
  nextBeat = a.currentTime + 0.1;
  beat = 0;
  timer = setInterval(schedule, 150);
  music.gain.cancelScheduledValues(a.currentTime);
  music.gain.setValueAtTime(music.gain.value, a.currentTime);
  music.gain.linearRampToValueAtTime(MUSIC_LEVEL, a.currentTime + 2.5);
}

/** Starts the audio after a tap or key press. Safe to call often. */
export function wake() {
  const a = setup();
  if (!a) return;
  if (a.state !== "running" && !document.hidden) void a.resume();
  if (musicOn) startMusic(a);
}

export function setAudio(next: { effects: boolean; music: boolean }) {
  effectsOn = next.effects;
  musicOn = next.music;
  if (!ctx) return;
  // Turning music on in the help sheet starts it straight away; the audio is already allowed by then.
  if (musicOn) startMusic(ctx);
  if (!musicOn && timer) {
    clearInterval(timer);
    timer = undefined;
    music.gain.cancelScheduledValues(ctx.currentTime);
    music.gain.setValueAtTime(music.gain.value, ctx.currentTime);
    music.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8);
  }
  if (!effectsOn && !musicOn) {
    const a = ctx;
    setTimeout(() => { if (!effectsOn && !musicOn) void a.suspend(); }, 1000);
  }
}
