// Vereinfachte Nachbildungen der Bedienlogik. down(id,{hold}) / up(id) / turn(id,delta) / slide(id,v).
// "Einmal antippen" ersetzt das Festhalten bei den Tasten in LATCH, damit es mit einem Finger geht.
import * as A from './audio.js';
import { GROUPS } from './combo.js';
const YEL = '#ffd21f', RED = '#ff4a2a', CY = '#35c9ff', GRN = '#3ddc84';

function modKeys(panel, LATCH) {
  let latch = null; const phys = new Set();
  const set = id => { if (latch) panel.held(latch, false); latch = id; if (id) panel.held(id, true); };
  return {
    has: id => latch === id || phys.has(id),
    down(id, hold) { if (hold) { set(id); return true; } if (LATCH.includes(id)) { const off = latch === id; set(off ? null : id); phys.add(id); return !off; } phys.add(id); return true; },
    up(id) { phys.delete(id); }, use(id) { if (latch === id) set(null); }, clear() { set(null); phys.clear(); },
  };
}

/* ---------- EP-133 ---------- */
const SCALE = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24, 27];
const ORDER = ['pdot', 'p0', 'penter', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9'];
const KIT = { p7: 'kick', p8: 'snare', p9: 'hat', p4: 'kick2', p5: 'clap', p6: 'ohat', p1: 'tom', p2: 'rim', p3: 'shaker', pdot: 'conga', p0: 'cow', penter: 'crash' };
const FUN = ['laser', 'boing', 'zap', 'bell', 'cow', 'conga'];
function epSim(panel, msg) {
  const m = modKeys(panel, ['shift', 'rec', 'erase', 'fx', 'timing']);
  let g = 'A', step = 0, bars = 1, rec = false, keys = false, bpm = 100, num = 1, sound = false, scene = 1, last = { A: 'p7', B: 'p1', C: 'p1', D: 'p7' }, prev = null, counting = false;
  let pat = { A: {}, B: {}, C: {}, D: {} };
  const pos = s => `${(s / 16 | 0) + 1}.${(s % 16 / 4 | 0) + 1}.${s % 4 + 1}`;
  const show = s => panel.text('lcd', s);
  const head = () => { panel.text('l1', rec ? 'AUFNAHME' : keys ? 'KEYS' : sound ? 'SOUND' : 'MAIN'); panel.text('l2', 'Gruppe ' + g); panel.text('l3', bpm + ' BPM'); };
  const leds = () => { ORDER.forEach(p => { const e = pat[g][step]; panel.lit(p, e && (e[p] || e['k' + p]) ? RED : null); }); 'ABCD'.split('').forEach(x => panel.lit('g' + x, x === g ? RED : null)); panel.lit('keys', keys ? CY : null); panel.lit('rec', rec ? RED : null); panel.lit('play', A.clock.on ? GRN : null); };
  const voice = (gr, key, t) => {
    const k = key[0] === 'k', p = k ? key.slice(1) : key, i = ORDER.indexOf(p);
    if (gr === 'A' && !k) A.drum(KIT[p], t); else if (gr === 'D' && !k) A.drum(FUN[i % 6], t);
    else if (gr === 'B') A.tone('bass', 33 + SCALE[i], t, .28); else if (gr === 'C' || gr === 'A') A.tone('pluck', 57 + SCALE[i], t, .3); else A.fm(57 + SCALE[i], t, .4, { ratio: 3.5, index: 2 });
  };
  const add = (s, key) => { (pat[g][s] ||= {})[key] = 1; };
  const stop = () => { A.clock.stop(); rec = counting = false; show(pos(step)); head(); leds(); };
  const start = count => {
    const off = count ? 16 : 0; counting = !!count; A.clock.bpm = bpm;
    A.clock.start((_, t, raw) => { if (raw < off) { if (raw % 4 === 0) A.drum('rim', t); return; } const s = (raw - off) % (bars * 16); for (const gr of 'ABCD') for (const k in pat[gr][s] || {}) voice(gr, k, t); }, raw => { counting = raw < off; if (counting) { if (raw % 4 === 0) show(String(raw / 4 + 1)); return; } step = (raw - off) % (bars * 16); show(pos(step)); leds(); }, 1e9);
    head(); leds();
  };
  head(); leds();
  return {
    down(id, { hold } = {}) {
      A.audio();
      if (ORDER.includes(id)) {
        const key = keys ? 'k' + id : id;
        if (m.has('main')) { m.use('main'); stop(); pat = { A: {}, B: {}, C: {}, D: {} }; step = 0; show('PRJ' + id.replace(/\D/g, '')); msg('Neues, leeres Projekt.'); leds(); return; }
        if (m.has('fader')) { m.use('fader'); msg('Der Fader regelt jetzt die Funktion über diesem Pad. In der App bleibt es das Filter.'); return; }
        if (m.has('sound')) { return; }
        if (m.has('tempo')) return;
        if (m.has('erase')) { for (const s in pat[g]) { delete pat[g][s][id]; delete pat[g][s]['k' + id]; } m.use('erase'); msg('Noten dieses Pads gelöscht.'); leds(); return; }
        if (m.has('timing')) { const t = A.now(); for (let i = 0; i < 6; i++) voice(g, key, t + i * 15 / bpm); m.use('timing'); return; }
        if (m.has('fx')) { const t = A.now(); if (A.clock.on) { A.filter(.12 + ORDER.indexOf(id) * .05); setTimeout(() => A.filter(1), 700); } else for (let i = 0; i < 8; i++) voice(g, key, t + i * .05); m.use('fx'); return; }
        voice(g, key, 0); last[g] = id;
        if (m.has('rec') && !A.clock.on) { const e = pat[g][step] || {}; if (e[key]) delete e[key]; else add(step, key); m.use('rec'); leds(); }
        else if (A.clock.on && !counting && (rec || m.has('rec'))) add(step, key);
        return;
      }
      if (/^g[A-D]$/.test(id)) {
        if (m.has('shift')) { m.use('shift'); msg({ gA: 'Nächstes leeres Pattern.', gB: 'Rückgängig.', gC: 'Kopiert.', gD: 'Eingefügt.' }[id]); show({ gA: 'NEW', gB: 'UNDO', gC: 'COPY', gD: 'PST' }[id]); return; }
        if (m.has('erase')) { pat[id[1]] = {}; m.use('erase'); show('PTN'); leds(); return; }
        if (m.has('fx')) { m.use('fx'); show('SOLO'); return; }
        g = id[1]; head(); leds(); return;
      }
      if (m.has('shift') && ['main', 'sound', 'tempo', 'sample', 'timing', 'fx', 'erase', 'fader', 'play'].includes(id)) {
        m.use('shift'); if (id === 'main') { scene++; msg('Commit: Szene gesichert, Kopie geöffnet.'); }
        show({ main: 'SC.' + scene, sound: 'EDIT', tempo: 'LOOP', sample: 'CHOP', timing: 'CORR', fx: 'COMP', erase: 'SYS', fader: 'RES', play: 'SONG' }[id]); if (id === 'play' && !A.clock.on) start(); return;
      }
      if (id === 'minus' || id === 'plus') {
        const d = id === 'plus' ? 1 : -1;
        if (m.has('rec')) { bars = Math.min(4, Math.max(1, bars + d)); m.use('rec'); show('LEN' + bars); return; }
        if (m.has('keys') || m.has('main')) { m.use('keys'); m.use('main'); return; }
        if (sound) { num = Math.max(1, num + d * (m.has('shift') ? 10 : 1)); m.use('shift'); show(String(num).padStart(3, '0')); voice(g, last[g], 0); return; }
        if (m.has('shift')) { step = d < 0 ? Math.max(0, (Math.ceil(step / 16) - 1) * 16) : Math.min((bars - 1) * 16, ((step / 16 | 0) + 1) * 16); m.use('shift'); }
        else step = (step + d + bars * 16) % (bars * 16);
        if (!A.clock.on) { show(pos(step)); const e = pat[g][step]; for (const k in e || {}) voice(g, k, 0); leds(); } return;
      }
      if (id === 'play') { if (A.clock.on) { stop(); return; } rec = m.has('rec'); m.use('rec'); start(rec); return; }
      if (id === 'rec' && A.clock.on && !hold) { rec = !rec; head(); leds(); return; }
      const on = m.down(id, hold);
      if (hold) return;
      if (id === 'main') { sound = keys = false; show(pos(step)); } if (id === 'sound') { sound = true; show(String(num).padStart(3, '0')); }
      if (id === 'keys') { keys = !keys; } if (id === 'tempo') show(String(bpm)); if (id === 'sample') { show('MIC'); msg('Am echten Gerät: Pad halten und ein Geräusch machen.'); }
      if (id === 'fx' && on) show('FX'); if (id === 'timing' && on) show('1/16');
      head(); leds();
    },
    up(id) { m.up(id); },
    turn(id, d) { if (id === 'vol') A.volume(vol = Math.min(1, Math.max(.05, vol + d * .04))); if (id === 'kx' && !m.has('timing') && !m.has('keys')) { bpm = Math.min(180, Math.max(60, bpm + d)); A.clock.bpm = bpm; show(String(bpm)); head(); } m.use('keys'); },
    slide(id, v) { A.filter(v); m.use('rec'); }, lcd: show, stop, release: m.clear,
  };
}
let vol = .55;

/* ---------- SEQTRAK ---------- */
const DR = ['kick', 'snare', 'clap', 'hat1', 'hat2', 'perc1', 'perc2'], SY = ['syn1', 'syn2', 'dx', 'smp'];
const DS = { kick: ['kick', 'kick2'], snare: ['snare', 'rim'], clap: ['clap', 'rim'], hat1: ['hat', 'shaker'], hat2: ['ohat', 'crash'], perc1: ['conga', 'tom'], perc2: ['cow', 'bell'] };
const VAR = { kick: [[0, 4, 8, 12], [0, 6, 8], [0, 7, 10]], snare: [[4, 12], [4, 12, 15], []], clap: [[], [12], [4, 12]], hat1: [[0, 2, 4, 6, 8, 10, 12, 14], [2, 6, 10, 14], [0, 3, 6, 8, 11, 14]], hat2: [[], [14], [6, 14]], perc1: [[], [3, 11], [7]], perc2: [[], [10], []] };
const SCALES = [['Moll', [0, 2, 3, 5, 7, 8, 10]], ['Dur', [0, 2, 4, 5, 7, 9, 11]], ['Moll-Pentatonik', [0, 3, 5, 7, 10, 12, 15]], ['Dur-Pentatonik', [0, 2, 4, 7, 9, 12, 14]]];
const SAMP = ['laser', 'boing', 'zap', 'bell', 'clap', 'tom', 'crash'];
function sqSim(panel, msg) {
  const m = modKeys(panel, ['mute', 'solo', 'del', 'project']);
  let sel = 'kick', bpm = 110, oct = 0, sc = 0, key = 0, rec = false, chord = false, mute = new Set(), solo = null, cur = -1, snd = {}, v = {};
  let pat, syn; const demo = () => { pat = Object.fromEntries(DR.map(t => [t, new Set(VAR[t][0])])); syn = { syn1: { 0: [0], 3: [2], 6: [4], 10: [2] }, syn2: {}, dx: {}, smp: {} }; }; demo();
  const nt = i => (i < 7 ? SCALES[sc][1][i] : SCALES[sc][1][i - 7] + 12) + 57 + oct * 12 + key;
  const voice = (tr, i, t) => { if (DR.includes(tr)) return A.drum(DS[tr][(snd[tr] || 0) % 2], t); if (tr === 'smp') return A.drum(SAMP[i], t); (chord ? [i, i + 2, i + 4] : [i]).forEach(n => { if (tr === 'syn1') A.tone((snd.syn1 || 0) % 2 ? 'lead' : 'pluck', nt(n), t, .3, .8); if (tr === 'syn2') A.tone('pad', nt(n), t, .5); if (tr === 'dx') A.fm(nt(n) + 12, t, .5, { ratio: [3.5, 1, 14][(snd.dx || 0) % 3], index: 1.6, v: .4 }); }); };
  const audible = tr => solo ? solo === tr : !mute.has(tr);
  const leds = () => {
    [...DR, ...SY].forEach(t => panel.lit(t, solo === t ? CY : mute.has(t) ? GRN : t === sel ? YEL : null));
    for (let i = 0; i < 16; i++) { const on = DR.includes(sel) ? pat[sel].has(i) : syn[sel][i]; panel.lit('d' + (i + 1), i === cur ? '#fff' : on ? YEL : null); }
    panel.lit('rec', rec ? RED : null); panel.lit('play', A.clock.on ? GRN : null);
  };
  leds(); panel.meter(4);
  const stop = () => { A.clock.stop(); cur = -1; rec = false; leds(); };
  return {
    down(id, { hold } = {}) {
      A.audio(); if (hold) { m.down(id, true); return; }
      const dn = GROUPS['@drum'].indexOf(id), sn = GROUPS['@syn'].indexOf(id);
      if (DR.includes(id) || SY.includes(id)) {
        if (m.has('mute')) { mute.has(id) ? mute.delete(id) : mute.add(id); m.use('mute'); leds(); return; }
        if (m.has('solo')) { solo = solo === id ? null : id; m.use('solo'); leds(); return; }
        if (m.has('del')) { DR.includes(id) ? pat[id].clear() : syn[id] = {}; m.use('del'); msg('Pattern gelöscht.'); leds(); return; }
        if (m.has('page') && SY.includes(id)) msg('Step-Eingabe: Drum-Tasten setzen jetzt Synth-Noten.');
        m.use('page'); sel = id; m.down(id); if (!A.clock.on) voice(id, 0, 0); leds(); return;
      }
      if (dn >= 0) {
        if (m.has('project')) { stop(); demo(); if (dn > 2) { DR.forEach(t => pat[t].clear()); syn = { syn1: {}, syn2: {}, dx: {}, smp: {} }; } m.use('project'); sel = 'kick'; mute.clear(); msg(`Projekt ${dn + 1} geladen.`); leds(); return; }
        if (DR.some(t => m.has(t)) || m.has('sk1') || m.has('page')) { m.clear(); return; }
        if (DR.includes(sel)) { pat[sel].has(dn) ? pat[sel].delete(dn) : (pat[sel].add(dn), A.clock.on || voice(sel, 0, 0)); }
        else syn[sel][dn] ? delete syn[sel][dn] : (syn[sel][dn] = [v.last || 0], A.clock.on || voice(sel, v.last || 0, 0));
        m.down(id); leds(); return;
      }
      if (sn >= 0) { panel.lit(id, YEL); if (DR.includes(sel)) { sel = 'syn1'; leds(); } voice(sel, sn, 0); v.last = sn; if (rec && A.clock.on && cur >= 0) (syn[sel][cur] ||= []).push(sn); m.clear(); return; }
      switch (id) {
        case 'play': if (A.clock.on) stop(); else { A.clock.bpm = bpm; A.clock.start((s, t) => { DR.forEach(tr => pat[tr].has(s) && audible(tr) && voice(tr, 0, t)); SY.forEach(tr => audible(tr) && (syn[tr][s] || []).forEach(n => voice(tr, n, t))); }, s => { cur = s; leds(); }); leds(); } return;
        case 'rec': if (m.has('all')) { m.use('all'); return; } rec = !rec; if (rec && !A.clock.on) this.down('play'); leds(); return;
        case 'bpmup': case 'bpmdn': if (m.has('all')) { m.use('all'); msg('Metronom ein/aus.'); return; } bpm = Math.min(300, Math.max(40, bpm + (id === 'bpmup' ? 1 : -1))); A.clock.bpm = bpm; msg(bpm + ' BPM'); return;
        case 'volup': case 'voldn': vol = Math.min(1, Math.max(.05, vol + (id === 'volup' ? .1 : -.1))); A.volume(vol); panel.meter(Math.round(vol * 8), YEL); return;
        case 'scale': sc = (sc + 1) % 4; panel.meter(sc + 1, CY); msg('Tonleiter: ' + SCALES[sc][0]); return;
        case 'oct': oct = oct === 1 ? -1 : oct + 1; msg('Oktave ' + (oct > 0 ? '+' : '') + oct); return;
        case 'key': if (m.has('all')) { m.use('all'); return; } key = (key + 1) % 12; msg('Tonart +' + key + ' Halbtöne'); return;
        case 'mute': if (dn < 0 && m.has('all')) { m.use('all'); return; } break;
        case 'project': if (m.has('all')) { m.use('all'); panel.index('SONG'); msg('Song-Modus: Drum-Tasten wählen am Gerät Szenen.'); return; } break;
        case 'clrfx': A.filter(1); panel.slide('fxlvl', 1); return;
        case 'recsmp': msg('Am echten Gerät: jetzt ins Mikrofon sprechen. Noch einmal drücken beendet.'); return;
        case 'all': if (m.has('mute')) { mute.clear(); m.use('mute'); leds(); return; } break;
      }
      m.down(id);
    },
    up(id) { m.up(id); if (GROUPS['@syn'].includes(id)) panel.lit(id, null); if (id === 'hpf' || id === 'rep') { A.filter(1); panel.slide(id, 0); } },
    turn(id, d) {
      if (id === 'all' && (m.has('bpmup') || m.has('bpmdn'))) { bpm = Math.min(300, Math.max(40, bpm + d)); A.clock.bpm = bpm; msg(bpm + ' BPM'); m.clear(); return; }
      if (DR.includes(id) || id === 'all') { (id === 'all' ? DR : [id]).forEach(t => { v[t] = ((v[t] || 0) + Math.sign(d) + 3) % 3; pat[t] = new Set(VAR[t][v[t]]); }); msg('Pattern gewechselt.'); leds(); }
      if (id === 'sk1') { snd[sel] = (snd[sel] || 0) + Math.abs(d); panel.index('SOUND'); if (!A.clock.on) voice(sel, 0, 0); }
      if (id === 'sk2') { if (SY.includes(sel)) { chord = d > 0; panel.index(chord ? 'CHORD' : 'MONO/POLY'); } else panel.index('PITCH'); } if (id === 'sk3') panel.index('PAN'); if (id === 'sk4') panel.index('VOLUME'); if (id === 'fxk') panel.index(['FILTER', 'REVERB', 'DELAY', 'COMP', 'DISTORTION', 'MODULATION', 'DUCKER', 'OTHER'][Math.abs(v.fx = (v.fx || 0) + Math.sign(d)) % 8]);
      m.clear();
    },
    slide(id, x) { if (id === 'fxlvl') A.filter(x); if (id === 'hpf') A.filter(Math.max(.15, 1 - x)); if (id === 'rep' && A.clock.on) { const t = A.now(); if (t > (v.rep || 0)) { v.rep = t + .22; for (let i = 0; i < 4; i++) A.drum('snare', t + i * .055, .5); } } },
    stop, release: m.clear,
  };
}

/* ---------- FM-1 ---------- */
export const VOICES = [['E-PIANO', { ratio: 1, index: 1.3, r: .5 }], ['GLOCKE', { ratio: 3.5, index: 2.6, r: 1.2 }], ['BASS', { ratio: 1, index: 3.4, r: .12 }], ['BLECH', { ratio: 1, index: 4.5, a: .06, r: .2 }], ['ORGEL', { ratio: 2, index: .9, r: .06 }], ['MARIMBA', { ratio: 4, index: 1.1, r: .3 }], ['GRUSEL', { ratio: 1.41, index: 5, a: .25, r: 1 }], ['SPIELUHR', { ratio: 7, index: 1.4, r: .7 }]];
function fmSim(panel, msg, { fw = 15 } = {}) {
  const m = modKeys(panel, []); const hold = {}; let vi = 0, alg = 0, oct = 0, tr = 0, bpm = 100, mode = '', arp = [], arpOn = false, seq = [], seqOn = false, rec = false, page = 1, pop, cur = 0, grp = 0, voiceT = 0;
  const MAX = fw > 15 ? 64 : 16, last = () => { let n = seq.length; while (n && seq[n - 1] == null) n--; return Math.max(1, n); };
  const pages = () => mode === 'GLO' && fw > 15 ? 5 : mode === 'SEQ' ? 3 : mode === 'EDIT' ? 6 : 2;
  const opt = () => ({ ...VOICES[vi][1], index: VOICES[vi][1].index * (1 + alg * .12), v: .45 }), midi = n => 53 + n + oct * 12 + tr;
  const popup = s => { panel.text('lcd', s); clearTimeout(pop); pop = setTimeout(() => panel.text('lcd', ''), 1300); };
  const head = () => { panel.text('l1', String(vi + 1).padStart(3, '0') + ' ' + VOICES[vi][0]); panel.text('l2', mode ? `${page}/${pages()} ${mode}` : 'Home'); };
  const BTN = ['fx', 'env', 'lfo', 'edit', 'glo'];
  const leds = () => { BTN.forEach(b => panel.lit(b, mode.toLowerCase() === b ? YEL : null)); panel.lit('arp', arpOn ? YEL : null); panel.lit('seq', seqOn ? YEL : null); panel.lit('rec', rec ? RED : null); panel.lit('play', seqOn && A.clock.on ? GRN : null); for (let i = 0; i < 27; i++) panel.lit('n' + i, arpOn && arp.includes(i) || seqOn && i < 16 && seq[i + (cur >> 4) * 16] != null ? YEL : null); };
  const blink = n => { panel.lit('n' + n, '#fff'); setTimeout(leds, 110); };
  let from = 0; const run = () => { from = fw > 15 && seqOn ? cur : 0; A.clock.bpm = bpm; A.clock.start((s, t, raw) => { if (arpOn && arp.length && raw % 2 === 0) { const l = [...arp].sort((a, b) => a - b), n = l[raw / 2 % l.length]; A.fm(midi(n), t, .16, opt()); } if (seqOn && !rec && raw % 2 === 0) { const n = seq[(raw / 2 + from) % last()]; if (n != null) A.fm(midi(n), t, .16, opt()); } }, raw => { if (raw % 2) return; if (arpOn && arp.length) blink([...arp].sort((a, b) => a - b)[raw / 2 % arp.length]); if (seqOn && !rec && seq.length) blink((raw / 2 + from) % last() % 16); }, 1e9); leds(); };
  let raf; const buf = new Uint8Array(1024); const draw = () => { if (!panel.el.isConnected && raf) return; raf = requestAnimationFrame(draw); const an = A.analyser(); if (!an) return; an.getByteTimeDomainData(buf); let d = ''; for (let i = 0; i < 104; i++) d += (i ? 'L' : 'M') + (282 + i * 2) + ' ' + (165 - (buf[i * 5] - 128) * .75).toFixed(1); panel.wave(d); }; setTimeout(draw, 50);
  head(); leds();
  const go = (name, id) => { mode = mode === name ? '' : name; page = 1; head(); leds(); };
  return {
    down(id, { hold: h } = {}) {
      A.audio();
      if (id[0] === 'n') {
        const n = +id.slice(1);
        if (mode === 'EDIT' && [1, 3, 5, 8, 10, 13, 15, 17, 20, 22].includes(n)) { popup({ 1: 'OP1', 3: 'OP2', 5: 'OP3', 8: 'OP4', 10: 'OP5', 13: 'OP6', 15: 'PITCH', 17: 'GLOBE', 20: 'MONO', 22: 'POLY' }[n]); panel.lit(id, YEL); return; }
        if (arpOn) { arp = arp.includes(n) ? arp.filter(x => x !== n) : [...arp, n]; if (!A.clock.on) run(); leds(); return; }
        if (seqOn && rec) { if (cur < MAX) seq[cur++] = n; popup(`Step ${cur}`); leds(); }
        hold[id]?.(); hold[id] = A.fm(midi(n), 0, .4, { ...opt(), hold: true }); panel.lit(id, YEL); if (h) setTimeout(() => { hold[id]?.(); }, 900); return;
      }
      if (h) { m.down(id, true); }
      if (id === 'octm' || id === 'octp') { const o = id === 'octm' ? 'octp' : 'octm'; if (m.has(o)) { oct = tr = 0; m.clear(); popup('Reset'); return; } if (!h) oct = Math.min(3, Math.max(-3, oct + (id === 'octp' ? 1 : -1))); m.down(id, h); popup('Oktave ' + (oct > 0 ? '+' : '') + oct); return; }
      if (id === 'arp') { if (seqOn) { popup('Erst SEQ aus'); return; } arpOn = !arpOn; mode = arpOn ? 'ARP' : ''; page = 1; if (!arpOn) { A.clock.stop(); arp = []; } head(); leds(); return; }
      if (id === 'seq') { if (arpOn) { popup('Erst ARP aus'); return; } seqOn = !seqOn; mode = seqOn ? 'SEQ' : ''; page = 1; rec = false; if (!seqOn) A.clock.stop(); head(); leds(); return; }
      if (id === 'rec') { if (!seqOn) { popup('Erst SEQ an'); return; } rec = !rec; cur = 0; if (rec) { seq = []; A.clock.stop(); popup('Aufnahme'); } else run(); leds(); return; }
      if (id === 'play') { if (!seqOn) { popup('Erst SEQ an'); return; } rec = false; A.clock.on ? A.clock.stop() : run(); leds(); return; }
      if (BTN.includes(id)) go(id.toUpperCase()); if (id === 'home') { mode = ''; head(); leds(); } if (id === 'save') popup(fw > 15 ? 'ALL Globe Preset' : 'Halten: sichern'); if (id === 'sel') popup(mode === 'FX' ? 'Gegriffen' : 'Nur bei FX');
    },
    up(id) { m.up(id); if (hold[id]) { hold[id](); delete hold[id]; } if (id[0] === 'n') leds(); },
    turn(id, d) {
      const s = Math.sign(d);
      if (id === 'master') { vol = Math.min(1, Math.max(.05, vol + d * .04)); A.volume(vol); popup('Volume ' + Math.round(vol * 100)); }
      if (id === 'presets') { vi = (vi + s + 8) % 8; head(); popup(VOICES[vi][0]); voiceT = Date.now(); }
      if (id === 'algo') { if (m.has('octm') || m.has('octp')) { tr = Math.min(12, Math.max(-12, tr + s)); popup('Transpose ' + tr); m.clear(); } else if (fw > 15 && mode === 'FX') { grp = (grp + s + 128) % 128; popup('FX' + String(grp + 1).padStart(3, '0')); } else if (fw > 15 && seqOn) { if (A.clock.on) popup('Erst stoppen'); else { cur = Math.min(MAX - 1, Math.max(0, cur + s)); popup('Step ' + (cur + 1)); leds(); } } else { alg = (alg + s + 32) % 32; popup('Algo ' + String(alg + 1).padStart(2, '0')); } }
      if (id === 'select') { page = Math.min(pages(), Math.max(1, page + s)); head(); if (mode === 'GLO' && page === 5) popup('Version V16'); if (mode === 'FX') popup(['Filter', 'Reverb', 'Delay', 'Distortion', 'Chorus', 'Phaser'][Math.abs(m.fx = (m.fx || 0) + s) % 6]); }
      if (fw > 15 && /^k\d/.test(id) && Date.now() - voiceT < 3000 && !seqOn) { voiceT = Date.now(); popup(['MIDI Ch', 'Level', 'Pan', 'On/Off'][id[1] - 1]); return; }
      if (id === 'k4' && arpOn && page === 1 || id === 'k3' && seqOn && page === 2) { bpm = Math.min(300, Math.max(30, bpm + d * 3)); A.clock.bpm = bpm; popup(bpm + ' BPM'); }
      else if (id === 'k2' && seqOn && page === 1) { seq = []; cur = 0; popup('Pattern leer'); leds(); }
      else if (/^k\d/.test(id)) popup(mode ? `${mode} ${id[1]}` : 'Erst Modus');
    },
    slide() {}, release: m.clear, stop() { A.clock.stop(); arp = []; }, off() { cancelAnimationFrame(raf); raf = 0; Object.values(hold).forEach(f => f()); },
  };
}
export const createSim = (dev, panel, msg, opts) => ({ ep: epSim, sq: sqSim, fm: fmSim })[dev](panel, msg, opts);
