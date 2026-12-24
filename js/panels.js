// Geometrie der drei Bedienfelder. EP-133 und SEQTRAK folgen den Plänen in den Handbüchern,
// das FM-1 ist aus den Teilzeichnungen seines Handbuchs zusammengesetzt (schematisch).
const c = (id, type, x, y, w, h, label, o = {}) => ({ id, type, x, y, w, h, label, ...o });
const INK = '#1b1a1c', LIGHT = '#e8e6e1', ORANGE = '#f45a22', STEEL = '#8d99a1', SLATE = '#75858f';

/* ---------- EP-133 ---------- */
const ep = [
  c('out', 'jack', 33, 2, 68, 32, 'OUTPUT', { fill: LIGHT }), c('in', 'jack', 168, 2, 68, 32, 'INPUT', { fill: ORANGE, ink: '#fff' }),
  c('sync', 'jack', 270, 2, 84, 32, 'SYNC', { fill: INK, ink: '#fff' }), c('midi', 'jack', 356, 2, 82, 32, 'MIDI', { fill: INK, ink: '#fff' }),
  c('usb', 'jack', 540, 2, 67, 32, 'USB', { fill: SLATE, ink: '#fff' }), c('power', 'btn', 641, -18, 67, 52, 'POWER', { fill: ORANGE, ink: '#fff', fs: 14 }),
  c('vol', 'knob', 33, 472, 68, 68, 'VOLUME', { fill: LIGHT, above: 1 }),
  c('sound', 'btn', 135, 473, 67, 67, 'SOUND', { fill: INK, ink: '#fff', sub: 'EDIT', subFill: LIGHT }),
  c('main', 'btn', 236, 473, 67, 67, 'MAIN', { fill: INK, ink: '#fff', sub: 'COMMIT', subFill: ORANGE, subInk: '#fff' }),
  c('tempo', 'btn', 337, 473, 67, 67, 'TEMPO', { fill: INK, ink: '#fff', sub: 'LOOP', subFill: SLATE, subInk: '#fff' }),
  c('kx', 'knob', 540, 472, 68, 68, 'X', { fill: ORANGE, above: 1 }), c('ky', 'knob', 641, 472, 68, 68, 'Y', { fill: '#2a292c', dark: 1, above: 1 }),
  c('keys', 'btn', 33, 572, 68, 38, 'KEYS', { fill: INK, ink: '#fff' }), c('fader', 'btn', 33, 640, 68, 38, 'FADER', { fill: INK, ink: '#fff' }),
  c('slider', 'slider', 37, 706, 60, 172, '', { v: .7 }), c('shift', 'btn', 33, 906, 68, 40, 'SHIFT', { fill: STEEL, ink: '#fff' }),
  ...['A', 'B', 'C', 'D'].map((g, i) => c('g' + g, 'pad', 135, 575 + i * 101, 67, 67, g, { fill: STEEL, ink: '#fff', led: 1 })),
  ...[['p7', '7', 'LEVEL'], ['p8', '8', 'PITCH'], ['p9', '9', 'TIME'], ['p4', '4', 'LPF'], ['p5', '5', 'HPF'], ['p6', '6', '→FX'],
    ['p1', '1', 'ATK'], ['p2', '2', 'REL'], ['p3', '3', 'PAN'], ['pdot', '•', 'TUNE'], ['p0', '0', 'VEL'], ['penter', 'ENTER', 'MOD']]
    .map(([id, l, cap], i) => c(id, 'pad', 236 + (i % 3) * 101, 575 + (i / 3 | 0) * 101, 67, 67, l, { fill: '#26252a', ink: '#fff', led: 1, cap, fs: l.length > 2 ? 15 : 24 })),
  c('sample', 'btn', 540, 575, 67, 67, 'SAMPLE', { fill: ORANGE, ink: '#fff', sub: 'CHOP', subFill: LIGHT }),
  c('timing', 'btn', 641, 575, 67, 67, 'TIMING', { fill: INK, ink: '#fff', sub: 'CORRECT', subFill: LIGHT }),
  c('fx', 'btn', 540, 676, 67, 67, 'FX', { fill: INK, ink: '#fff', sub: 'OUTPUT', subFill: LIGHT }),
  c('erase', 'btn', 641, 676, 67, 67, 'ERASE', { fill: LIGHT, sub: 'SYSTEM', subFill: '#bfc3c6' }),
  c('minus', 'pad', 540, 777, 67, 67, '−', { fill: LIGHT, fs: 30, mid: 1 }), c('plus', 'pad', 641, 777, 67, 67, '+', { fill: LIGHT, fs: 30, mid: 1 }),
  c('rec', 'pad', 540, 878, 67, 67, 'RECORD', { fill: ORANGE, ink: '#fff', fs: 14 }), c('play', 'pad', 641, 878, 67, 67, 'PLAY', { fill: SLATE, ink: '#fff', fs: 14 }),
];
const dots = (x, y, nx, ny, s, r, f) => Array.from({ length: nx * ny }, (_, i) => `<circle cx="${x + (i % nx) * s}" cy="${y + (i / nx | 0) * s}" r="${r}" fill="${f}"/>`).join('');
const epBody = `<rect x="4" y="8" width="743" height="1013" rx="6" fill="#00000030"/><rect x="0" y="0" width="743" height="1013" rx="5" fill="#d3d5d7"/>
<rect x="0" y="35" width="505" height="201" fill="${LIGHT}"/><text x="34" y="98" font-size="40" font-weight="300" fill="${INK}">K.O. II</text><text x="34" y="216" font-size="17" fill="${INK}">128 MB sampler composer</text>
<rect x="505" y="35" width="238" height="201" fill="${SLATE}"/>${dots(521, 48, 13, 11, 17.4, 6, '#33383d')}
<rect x="0" y="236" width="743" height="203" fill="#0b0b0d"/>
<g data-screen><text data-lcd x="700" y="368" font-size="120" font-weight="500" text-anchor="end" fill="#ff4a2a" style="letter-spacing:4px">1.1.1</text>
<text data-l1 x="36" y="300" font-size="30" font-weight="500" fill="#fff">MAIN</text><text data-l2 x="36" y="346" font-size="26" fill="#9fd0e6">Gruppe A</text><text data-l3 x="36" y="390" font-size="26" fill="#f7a08a">100 BPM</text></g>`;

/* ---------- SEQTRAK ---------- */
const KN = '#3c3d42', TX = '#e9e6e0';
const side = (x, arr) => arr.map(([id, l, t], i) => c(id, t || 'btn', x, 34 + i * 54, 88, 46, l, { fill: t === 'jack' ? '#101113' : '#4a4b51', ink: '#fff', fs: 13 }));
const knob = (id, l, x, y) => c(id, 'knob', x - 30, y - 30, 60, 60, l, { fill: KN, dark: 1, below: 1, leds: 1 });
const sq = [
  ...side(6, [['volup', 'VOL+'], ['voldn', 'VOL−'], ['del', 'DELETE'], ['mute', 'MUTE'], ['solo', 'SOLO'], ['page', 'PAGE'], ['play', '⏻/PLAY']]),
  ...[['all', 'ALL'], ['kick', 'KICK'], ['snare', 'SNARE'], ['clap', 'CLAP'], ['hat1', 'HAT 1'], ['hat2', 'HAT 2'], ['perc1', 'PERC 1'], ['perc2', 'PERC 2']]
    .map(([id, l], i) => knob(id, l, 160 + (i % 4) * 116, 94 + (i / 4 | 0) * 112)),
  ...[['syn1', 'SYNTH 1'], ['syn2', 'SYNTH 2'], ['dx', 'DX'], ['smp', 'SAMPLER']].map(([id, l], i) => knob(id, l, 634 + (i % 2) * 116, 94 + (i / 2 | 0) * 112)),
  ...Array.from({ length: 16 }, (_, i) => c('d' + (i + 1), 'pad', 108 + (i % 8) * 58, 282 + (i / 8 | 0) * 62, 54, 58, '' + (i + 1), { fill: '#55565c', ink: '#b9b9bd', bar: 1, fs: 13 })),
  ...['rec', 's1', 's2', 's3', 's4', 's5', 's6', 's7'].map((id, i) => c(id, 'pad', 582 + (i % 4) * 58, 282 + (i / 4 | 0) * 62, 54, 58, i ? '' + i : '●', { fill: i ? '#6a6b72' : '#55565c', ink: i ? '#d6d6da' : '#ff6b57', bar: i ? 1 : 0, fs: i ? 13 : 22, mid: !i })),
  ...[['barlen', 'BAR LEN'], ['oct', 'OCTAVE'], ['scale', 'SCALE'], ['key', 'KEY'], ['recsmp', 'REC SMP']].map(([id, l], i) => c(id, 'btn', 580 + i * 47, 4, 45, 32, l, { fill: '#4a4b51', ink: '#fff', fs: 9.5 })),
  c('undo', 'btn', 938, 4, 66, 32, 'UNDO', { fill: '#4a4b51', ink: '#fff', fs: 12 }),
  ...[1, 2, 3, 4].map(i => c('sk' + i, 'knob', 944, 24 + i * 78 - 30, 54, 54, '', { fill: KN, dark: 1 })),
  c('spage', 'btn', 938, 384, 66, 30, '•••', { fill: '#4a4b51', ink: '#fff', fs: 14 }),
  c('clrfx', 'btn', 1016, 4, 76, 32, 'CLEAR FX', { fill: '#4a4b51', ink: '#fff', fs: 11.5 }),
  c('fxk', 'knob', 1024, 60, 60, 60, 'FX', { fill: KN, dark: 1, below: 1 }),
  c('mssw', 'btn', 1016, 156, 76, 36, 'MST | SGL', { fill: '#222327', ink: '#fff', fs: 12 }),
  c('fxlvl', 'slider', 1016, 224, 76, 180, 'FX LEVEL', { touch: 1, v: 1 }), c('hpf', 'slider', 1098, 224, 76, 180, 'HIGH PASS', { touch: 1, v: 0 }), c('rep', 'slider', 1180, 224, 76, 180, 'REPEATER', { touch: 1, v: 0 }),
  c('fxpage', 'btn', 1016, 410, 76, 24, '•••', { fill: '#4a4b51', ink: '#fff', fs: 13 }),
  ...side(1268, [['usb', 'USB', 'jack'], ['phones', 'PHONES', 'jack'], ['audioin', 'AUDIO IN', 'jack'], ['midi', 'MIDI', 'jack']]),
  ...[['bpmup', 'BPM+'], ['bpmdn', 'BPM−'], ['swing', 'SWING'], ['project', 'PROJECT ↑']].map(([id, l], i) => c(id, 'btn', 1268, 250 + i * 44, 88, 38, l, { fill: '#4a4b51', ink: '#fff', fs: 13 })),
];
export const INDEX = ['SOUND', 'PITCH', 'MONO/POLY', 'CHORD', 'PAN', 'VOLUME', 'ATTACK', 'DECAY', 'MICROTIMING', 'FILTER', 'RESONANCE', 'REVERB', 'DELAY', 'COMP', 'DISTORTION', 'MODULATION', 'DUCKER', 'OTHER', 'MIXER', 'SONG'];
const sqBody = `<rect x="4" y="26" width="1356" height="414" rx="12" fill="#00000040"/><rect x="0" y="18" width="1362" height="414" rx="12" fill="#232428"/>
<rect x="100" y="40" width="472" height="234" rx="6" fill="#2d2e33"/><rect x="580" y="40" width="236" height="234" rx="6" fill="#2d2e33"/>
<rect x="824" y="40" width="82" height="368" rx="5" fill="#141518"/>
<g data-index>${INDEX.map((t, i) => `<text x="865" y="${57 + i * 17.8}" font-size="10" text-anchor="middle" fill="#8b8c92">${t}</text>`).join('')}</g>
<g data-meter>${Array.from({ length: 8 }, (_, i) => `<circle cx="921" cy="${394 - i * 44}" r="6" fill="#4a4b51"/>`).join('')}</g>
<rect x="1098" y="40" width="160" height="176" rx="6" fill="#2d2e33"/>${dots(1112, 54, 12, 13, 12.2, 3, '#0d0e10')}`;

/* ---------- FM-1 ---------- */
const W = [0, 2, 4, 6, 7, 9, 11, 12, 14, 16, 18, 19, 21, 23, 24, 26];
const B = [[1, 1, 'OP1'], [3, 2, 'OP2'], [5, 3, 'OP3'], [8, 5, 'OP4'], [10, 6, 'OP5'], [13, 8, 'OP6'], [15, 9, 'PIT'], [17, 10, 'GLO'], [20, 12, 'MONO'], [22, 13, 'POLY'], [25, 15, '']];
const NOTE = ['F', 'Fis', 'G', 'Gis', 'A', 'B', 'H', 'C', 'Cis', 'D', 'Dis', 'E'];
const FK = '#2b2d31', FB = '#f7f7f5';
const fk = (id, l, x, y) => c(id, 'knob', x - 30, y - 30, 60, 60, l, { fill: FK, dark: 1, above: 1, fs: 15 });
const fm = [
  c('audio', 'jack', 40, -14, 92, 30, 'AUDIO', { fill: '#1d1e21', ink: '#fff' }), c('midiin', 'jack', 148, -14, 92, 30, 'MIDI IN', { fill: '#1d1e21', ink: '#fff' }),
  c('usb', 'jack', 256, -14, 92, 30, 'USB-C', { fill: '#1d1e21', ink: '#fff' }), c('power', 'btn', 364, -14, 92, 30, 'POWER', { fill: '#d4214f', ink: '#fff', fs: 14 }),
  fk('master', 'MASTER', 90, 92), fk('select', 'SELECT', 200, 92), fk('presets', 'PRESETS', 90, 192), fk('algo', 'ALGORITHM', 200, 192),
  c('octm', 'btn', 46, 246, 92, 42, 'OCT−', { fill: FB, fs: 16 }), c('octp', 'btn', 152, 246, 92, 42, 'OCT+', { fill: FB, fs: 16 }),
  ...[1, 2, 3, 4].map(i => fk('k' + i, 'KNOB ' + i, 568 + (i - 1) * 118, 92)),
  ...[['fx', 'FX'], ['sel', 'SEL'], ['env', 'ENV'], ['lfo', 'LFO'], ['edit', 'EDIT'], ['glo', 'GLO'], ['home', 'HOME'], ['save', 'SAVE'], ['arp', 'ARP'], ['seq', 'SEQ'], ['play', 'PLAY/STOP'], ['rec', 'REC']]
    .map(([id, l], i) => c(id, 'pad', 524 + (i % 6) * 76, 146 + (i / 6 | 0) * 74, 70, 68, l, { fill: FB, fs: l.length > 5 ? 11.5 : 16, mid: 1, led: 1 })),
  ...W.map((n, i) => c('n' + n, 'key', 26 + i * 59.3, 420, 54, 104, '', { fill: FB, note: NOTE[n % 12] })),
  ...B.map(([n, i, l]) => c('n' + n, 'key', 26 + i * 59.3 - 29.6, 314, 54, 100, l, { fill: FK, ink: '#fff', note: NOTE[n % 12], fs: 13 })),
];
const fmBody = `<rect x="4" y="8" width="1000" height="544" rx="26" fill="#00000030"/><rect x="0" y="0" width="1000" height="544" rx="26" fill="#d9dbd9"/><rect x="14" y="302" width="972" height="230" rx="20" fill="#c6c9c7"/>
<rect x="268" y="34" width="236" height="254" rx="12" fill="#16171a"/><g data-screen><rect x="282" y="48" width="208" height="226" fill="#3a3c42"/>
<rect x="282" y="48" width="208" height="34" fill="#111214"/><text data-l1 x="292" y="71" font-size="17" font-weight="500" fill="#fff">001 BEISPIEL</text>
<path data-wave d="M282 165H490" fill="none" stroke="#ffd83d" stroke-width="3"/><text data-lcd x="386" y="140" font-size="26" font-weight="600" text-anchor="middle" fill="#fff"></text>
<rect x="282" y="242" width="208" height="32" fill="#111214"/><text data-l2 x="292" y="264" font-size="16" fill="#cfd2d6">Home</text></g>`;

export const PANELS = {
  ep: { viewBox: '-12 -24 772 1054', min: 0, controls: ep, body: epBody },
  sq: { viewBox: '-6 -4 1376 452', min: 1080, controls: sq, body: sqBody },
  fm: { viewBox: '-6 -20 1016 580', min: 720, controls: fm, body: fmBody },
};
export const control = (dev, id) => PANELS[dev].controls.find(x => x.id === id);

/* ---------- Darstellung ---------- */
const t = (x, y, s, size, fill, a = 'middle', extra = '') => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${a}" fill="${fill}" font-weight="500" ${extra}>${s}</text>`;
function draw(k) {
  const { x, y, w, h, type, label = '' } = k, ink = k.ink || INK, cx = x + w / 2, cy = y + h / 2;
  let s = '';
  if (type === 'knob') {
    const r = w / 2;
    s = `<circle cx="${cx}" cy="${cy + 3}" r="${r}" fill="#0004"/><circle class="face" cx="${cx}" cy="${cy}" r="${r}" fill="${k.fill}" stroke="#0006"/><circle cx="${cx}" cy="${cy}" r="${r * .62}" fill="none" stroke="${k.dark ? '#fff3' : '#0004'}" stroke-width="2"/>
<g class="turn" style="transform-origin:${cx}px ${cy}px"><line x1="${cx}" x2="${cx}" y1="${cy - r + 4}" y2="${cy - r * .5}" stroke="${k.dark ? '#fff' : INK}" stroke-width="4" stroke-linecap="round"/></g>`;
    if (k.above) s += t(cx, y - 10, label, k.fs || 14, INK);
    if (k.below) s += t(cx, y + h + 21, label, 14, TX);
    if (k.leds) s += [0, 1, 2].map(i => `<circle class="${i ? '' : 'led'}" cx="${x + w + 14}" cy="${y + 10 + i * 18}" r="4" fill="#5b5c62"/>`).join('');
  } else if (type === 'slider') {
    if (k.touch) {
      s = `<rect class="face" x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#2d2e33"/>${t(cx, y + 18, label, 11, TX)}${Array.from({ length: 8 }, (_, i) => `<line x1="${cx - 20}" x2="${cx + 20}" y1="${y + 36 + i * 18}" y2="${y + 36 + i * 18}" stroke="#77787e" stroke-width="2"/>`).join('')}`;
    } else s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/><rect x="${cx - 5}" y="${y}" width="10" height="${h}" rx="5" fill="${INK}"/><line x1="${x}" x2="${x + w}" y1="${cy}" y2="${cy}" stroke="${INK}"/>`;
    s += `<circle class="cap" cx="${cx}" cy="${sliderY(k, k.v)}" r="${k.touch ? 11 : 18}" fill="${k.touch ? '#f1efe9' : STEEL}" stroke="${INK}" stroke-width="3"/>`;
  } else {
    const rx = type === 'key' ? 22 : type === 'pad' ? 6 : 4;
    s = `<rect x="${x}" y="${y + 4}" width="${w}" height="${h}" rx="${rx}" fill="#0005"/>`;
    if (k.sub) {
      s += `<g class="face"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${k.fill}"/><path d="M${x} ${cy}h${w}v${h / 2 - 4}q0 4-4 4h${-(w - 8)}q-4 0-4-4z" fill="${k.subFill}"/></g>${t(cx, y + 22, label, 13.5, ink)}${t(cx, y + h - 11, k.sub, 12.5, k.subInk || INK)}`;
    } else {
      s += `<rect class="face" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${k.fill}" stroke="#0003"/>`;
      if (type === 'key') s += `<rect class="led" x="${cx - 4}" y="${y + 18}" width="8" height="${label ? 34 : 56}" rx="4" fill="${k.ink ? '#6d7076' : '#a9adaf'}"/>${label ? t(cx, y + 76, label, 13, ink) : ''}`;
      else if (type === 'pad' && !k.mid) s += k.fs < 16 ? t(cx, y + (k.bar ? h - 9 : 24), label, k.fs, ink) : t(x + 10, y + 28, label, k.fs || 24, ink, 'start');
      else s += t(cx, cy + (k.fs || 14) * .36, label, k.fs || 14, ink);
      if (k.bar) s += `<rect class="led" x="${cx - 13}" y="${y + 20}" width="26" height="7" rx="3.5" fill="#2a2b2f"/>`;
      if (k.led) s += k.cap || type === 'pad' && k.fill === STEEL ? `<circle class="led" cx="${x + 17}" cy="${y - 15}" r="5.5" fill="${INK}"/>${k.cap ? t(x + 28, y - 10, k.cap, 13, INK, 'start') : ''}` : `<rect class="led" x="${cx - 9}" y="${y + h - 14}" width="18" height="5" rx="2.5" fill="#a9adaf"/>`;
    }
  }
  const box = `<rect class="ring" x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" rx="${type === 'knob' ? (w + 12) / 2 : type === 'key' ? 26 : 10}"/>`;
  return `<g class="ctrl t-${type}" data-id="${k.id}" role="button" tabindex="0" aria-label="${k.name || label || k.id}">${s}${box}</g>`;
}
const sliderY = (k, v) => k.y + (k.touch ? 36 : 14) + (1 - v) * (k.h - (k.touch ? 54 : 28));

// Erzeugt ein spielbares Bedienfeld. on({type:'down'|'up'|'turn'|'slide', id, delta, value})
export function createPanel(dev, on, { names = {}, still = false } = {}) {
  const P = PANELS[dev], el = document.createElement('div');
  el.className = 'panel panel-' + dev + (still ? ' still' : '');
  el.innerHTML = `<svg viewBox="${P.viewBox}" ${still ? 'aria-hidden="true"' : `style="min-width:${P.min}px"`} font-family="Rubik,system-ui,sans-serif">${P.body}${P.controls.map(k => draw({ ...k, name: names[k.id] })).join('')}</svg>`;
  const svg = el.firstChild, q = id => svg.querySelector(`[data-id="${id}"]`);
  if (still) svg.querySelectorAll('.ctrl').forEach(g => { g.removeAttribute('tabindex'); g.removeAttribute('role'); });
  const rot = {}, ptr = new Map();
  const api = {
    el, svg, q,
    mark(ids = []) { svg.querySelectorAll('.want').forEach(g => g.classList.remove('want')); ids.forEach(id => q(id)?.classList.add('want')); if (ids[0]) api.reveal(ids[0]); },
    lit(id, col) { const g = q(id); if (!g) return; g.classList.toggle('lit', !!col); g.style.setProperty('--lit', col || ''); },
    clear() { svg.querySelectorAll('.lit').forEach(g => g.classList.remove('lit')); },
    held(id, v) { q(id)?.classList.toggle('held', v); },
    text(sel, s) { const n = svg.querySelector(`[data-${sel}]`); if (n) n.textContent = s; },
    wave(d) { svg.querySelector('[data-wave]')?.setAttribute('d', d); },
    index(name) { svg.querySelectorAll('[data-index] text').forEach(n => n.setAttribute('fill', n.textContent === name ? '#fff' : '#8b8c92')); },
    meter(n, col = '#fff') { svg.querySelectorAll('[data-meter] circle').forEach((d, i) => d.setAttribute('fill', i < n ? col : '#4a4b51')); },
    slide(id, v) { const k = control(dev, id); q(id).querySelector('.cap').setAttribute('cy', sliderY(k, v)); },
    reveal(id) {
      const k = control(dev, id); if (!k || el.scrollWidth <= el.clientWidth + 4) return;
      const vb = P.viewBox.split(' ').map(Number), s = svg.clientWidth / vb[2];
      el.scrollTo({ left: (k.x + k.w / 2 - vb[0]) * s - el.clientWidth / 2, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    },
  };
  if (still) return api;
  const spin = (id, d) => { rot[id] = (rot[id] || 0) + d * 14; q(id).querySelector('.turn')?.style.setProperty('transform', `rotate(${rot[id]}deg)`); };
  const toValue = (k, ev) => { const r = svg.getBoundingClientRect(), vb = P.viewBox.split(' ').map(Number), y = (ev.clientY - r.top) / r.height * vb[3] + vb[1]; const a = sliderY(k, 1), b = sliderY(k, 0); return Math.min(1, Math.max(0, (b - y) / (b - a))); };
  svg.addEventListener('pointerdown', ev => {
    const g = ev.target.closest('.ctrl'); if (!g || ev.button > 0) return;
    const id = g.dataset.id, k = control(dev, id);
    ptr.set(ev.pointerId, { id, k, y: ev.clientY, x: ev.clientX, moved: false });
    if (k.type === 'knob' || k.type === 'slider') g.setPointerCapture(ev.pointerId);
    g.classList.add('down'); on({ type: 'down', id });
    if (k.type === 'slider') { const v = toValue(k, ev); api.slide(id, v); on({ type: 'slide', id, value: v }); }
  });
  svg.addEventListener('pointermove', ev => {
    const p = ptr.get(ev.pointerId); if (!p) return;
    if (p.k.type === 'slider') { const v = toValue(p.k, ev); api.slide(p.id, v); on({ type: 'slide', id: p.id, value: v }); }
    else if (p.k.type === 'knob') { const d = Math.trunc((p.y - ev.clientY + ev.clientX - p.x) / 9); if (d) { p.y = ev.clientY; p.x = ev.clientX; p.moved = true; spin(p.id, d); on({ type: 'turn', id: p.id, delta: d }); } }
  });
  const end = ev => {
    const p = ptr.get(ev.pointerId); if (!p) return; ptr.delete(ev.pointerId); q(p.id).classList.remove('down');
    if (p.k.type === 'knob' && !p.moved && ev.type === 'pointerup') { on({ type: 'tapknob', id: p.id }); }
    on({ type: 'up', id: p.id, moved: p.moved });
  };
  for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, end);
  api.destroy = () => { for (const n of ['pointerup', 'pointercancel']) window.removeEventListener(n, end); };
  api.spin = spin;
  svg.addEventListener('keydown', ev => {
    const g = ev.target.closest('.ctrl'); if (!g) return; const id = g.dataset.id;
    if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); if (!ev.repeat) { g.classList.add('down'); on({ type: 'down', id }); if (g.classList.contains('t-knob')) on({ type: 'tapknob', id }); } }
    const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[ev.key];
    if (d && g.classList.contains('t-knob')) { ev.preventDefault(); spin(id, d); on({ type: 'turn', id, delta: d }); }
  });
  svg.addEventListener('keyup', ev => { const g = ev.target.closest('.ctrl'); if (g && (ev.key === 'Enter' || ev.key === ' ')) { g.classList.remove('down'); on({ type: 'up', id: g.dataset.id }); } });
  svg.addEventListener('contextmenu', ev => ev.preventDefault());
  return api;
}
