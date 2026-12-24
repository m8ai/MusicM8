// Klangerzeugung im Browser. Eigene, einfache Klänge, keine Samples der echten Geräte.
let ctx, bus, lpf, ana, noiseBuf;
export function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ctx = new AC(); bus = ctx.createGain(); bus.gain.value = .55;
    lpf = ctx.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.value = 18000;
    const comp = ctx.createDynamicsCompressor(); ana = ctx.createAnalyser(); ana.fftSize = 1024;
    bus.connect(lpf).connect(comp).connect(ana).connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
export const now = () => audio()?.currentTime || 0;
export const volume = v => { if (audio()) bus.gain.setTargetAtTime(v, now(), .02); };
export const filter = v => { if (audio()) lpf.frequency.setTargetAtTime(120 * Math.pow(150, v), now(), .03); };
export const analyser = () => ana;
export const hz = m => 440 * 2 ** ((m - 69) / 12);

function env(t, a, peak, d, dest = bus) { const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(peak, .0002), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(dest); return g; }
function osc(type, f, t, dur, dest, f2) { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur * .6); o.connect(dest); o.start(t); o.stop(t + dur + .1); return o; }
function noise(t, dur, type, f, peak, q = 1) { const s = ctx.createBufferSource(); s.buffer = noiseBuf; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; s.connect(fl).connect(env(t, .002, peak, dur)); s.start(t, Math.random() * .4, dur + .1); }

export function drum(n, t, v = 1) {
  if (!audio()) return; t = Math.max(t || 0, ctx.currentTime);
  switch (n) {
    case 'kick': osc('sine', 150, t, .35, env(t, .003, 1 * v, .34), 42); break;
    case 'kick2': osc('triangle', 210, t, .22, env(t, .002, .9 * v, .2), 50); noise(t, .02, 'highpass', 3000, .3 * v); break;
    case 'snare': osc('triangle', 210, t, .12, env(t, .002, .4 * v, .12), 140); noise(t, .17, 'highpass', 1500, .5 * v); break;
    case 'rim': osc('square', 900, t, .03, env(t, .001, .3 * v, .035)); break;
    case 'clap': [0, .012, .026].forEach(o => noise(t + o, o > .02 ? .16 : .015, 'bandpass', 1500, .7 * v, 1.2)); break;
    case 'hat': noise(t, .045, 'highpass', 8000, .3 * v); break;
    case 'ohat': noise(t, .28, 'highpass', 7500, .26 * v); break;
    case 'shaker': noise(t, .08, 'bandpass', 6000, .3 * v, 2); break;
    case 'tom': osc('sine', 190, t, .3, env(t, .003, .7 * v, .28), 95); break;
    case 'conga': osc('sine', 340, t, .18, env(t, .002, .6 * v, .17), 260); break;
    case 'cow': osc('square', 562, t, .2, env(t, .002, .16 * v, .2)); osc('square', 845, t, .2, env(t, .002, .13 * v, .2)); break;
    case 'crash': noise(t, 1.1, 'highpass', 5000, .28 * v); break;
    case 'laser': osc('sawtooth', 1800, t, .3, env(t, .002, .22 * v, .28), 90); break;
    case 'boing': osc('sine', 170, t, .4, env(t, .004, .6 * v, .4), 720); break;
    case 'zap': osc('square', 90, t, .2, env(t, .002, .2 * v, .2), 1500); break;
    case 'bell': fm(84, t, .9, { ratio: 3.5, index: 3, v: .35 * v }); break;
  }
}
export function tone(kind, m, t, dur = .3, v = 1) {
  if (!audio()) return; t = Math.max(t || 0, ctx.currentTime); const f = hz(m);
  if (kind === 'bass') { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.Q.value = 6; fl.frequency.setValueAtTime(900, t); fl.frequency.exponentialRampToValueAtTime(180, t + dur); fl.connect(env(t, .005, .5 * v, dur + .1)); osc('sawtooth', f, t, dur + .1, fl); osc('sine', f / 2, t, dur + .1, env(t, .005, .35 * v, dur + .1)); }
  else if (kind === 'pad') { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 1300; const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.13 * v, t + Math.min(.25, dur / 2)); g.gain.setValueAtTime(.13 * v, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + .3); fl.connect(g).connect(bus); [-6, 5].forEach(d => { osc('sawtooth', f, t, dur + .3, fl).detune.value = d; }); }
  else if (kind === 'lead') osc('square', f, t, dur + .1, env(t, .004, .16 * v, dur + .08));
  else { osc('triangle', f, t, dur + .3, env(t, .003, .5 * v, dur + .28)); osc('sine', f * 2, t, dur, env(t, .002, .12 * v, dur * .6)); }
}
// Zwei-Operator-FM. Mit hold:true gibt die Funktion ein stop() zurück.
export function fm(m, t, dur = .5, { ratio = 2, index = 2, v = .5, a = .004, r = .25, hold = false } = {}) {
  if (!audio()) return () => {}; t = Math.max(t || 0, ctx.currentTime); const f = hz(m), g = ctx.createGain(), car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain();
  car.frequency.value = f; mod.frequency.value = f * ratio; mg.gain.setValueAtTime(f * ratio * index, t);
  if (!hold) mg.gain.exponentialRampToValueAtTime(Math.max(1, f * ratio * index * .15), t + dur);
  mod.connect(mg).connect(car.frequency); car.connect(g).connect(bus); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .5, t + a);
  car.start(t); mod.start(t);
  const stop = at => { const e = Math.max(at || ctx.currentTime, t + a); g.gain.cancelScheduledValues(e); g.gain.setTargetAtTime(0, e, r / 3); car.stop(e + r * 2 + .1); mod.stop(e + r * 2 + .1); };
  if (!hold) { stop(t + dur); return () => {}; }
  let done = false; return Object.assign(() => { if (!done) { done = true; stop(); } }, { set(ra, ix) { mod.frequency.value = f * ra; mg.gain.value = f * ra * ix; } });
}
export const cheer = () => { const t = now(); [72, 76, 79, 84].forEach((m, i) => fm(m, t + i * .1, .35, { ratio: 3, index: 1.2, v: .4 })); };
export const ding = () => fm(84, now(), .2, { ratio: 2, index: .8, v: .3 });
export const nope = () => tone('bass', 40, now(), .15, .5);

// Ein gemeinsamer Taktgeber (16tel). cb(step, zeit) plant Klang, see(step) zeichnet.
export const clock = {
  on: false, bpm: 100, step: 0, id: 0,
  start(cb, see = () => {}, len = 16) {
    if (!audio()) return; this.stop(); this.on = true; this.step = 0; let next = ctx.currentTime + .06; const id = ++this.id;
    const run = () => { if (this.id !== id) return; if (next < ctx.currentTime - .3) next = ctx.currentTime + .05; while (next < ctx.currentTime + .12) { const s = this.step % len; cb(s, next, this.step); setTimeout(() => this.id === id && see(s), Math.max(0, (next - ctx.currentTime) * 1000)); next += 15 / this.bpm; this.step++; } };
    run(); this.timer = setInterval(run, 25);
  },
  stop() { this.id++; clearInterval(this.timer); this.on = false; },
};
