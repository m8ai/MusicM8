import test from 'node:test'; import assert from 'node:assert/strict';
import { parse, flatten, GROUPS } from '../js/combo.js'; import { PANELS } from '../js/panels.js';
import ep from '../js/data/ep.js'; import sq from '../js/data/sq.js'; import fm from '../js/data/fm.js';
import { SETUPS, BEATS, KID_BEATS, SHOP, DUO } from '../js/data/together.js';
const D = { ep, sq, fm }, ids = Object.fromEntries(Object.entries(PANELS).map(([k, p]) => [k, new Set(p.controls.map(c => c.id))]));
const type = (dev, id) => PANELS[dev].controls.find(c => c.id === id)?.type;
const check = (dev, s, where) => { for (const t of flatten(s)) for (const id of t.ids) { assert.ok(ids[dev].has(id), `${where}: "${id}" fehlt auf ${dev} (${s})`); if (t.turn) assert.ok(['knob', 'slider'].includes(type(dev, id)), `${where}: ${id} ist nicht drehbar`); if (!t.turn && type(dev, id) === 'slider') assert.fail(`${where}: ${id} braucht ~`); } };
test('Notation', () => {
  assert.equal(parse('shift+main')[0].hold[0].id, 'shift');
  assert.deepEqual(flatten('sound+p1,p0').map(t => [t.id, !!t.held, !!t.release]), [['sound', true, false], ['p1', false, false], ['p0', false, true]]);
  assert.ok(flatten('kx~')[0].turn && flatten('play!')[0].long);
});
for (const [k, d] of Object.entries(D)) {
  test(`${k}: IDs eindeutig, jedes Bedienelement erklärt und benannt`, () => {
    assert.equal(ids[k].size, PANELS[k].controls.length);
    for (const id of ids[k]) { const g = Object.keys(GROUPS).find(g => d.info[g] && GROUPS[g].includes(id)); assert.ok(d.info[id] || g, `Info fehlt: ${id}`); assert.ok(d.names[id], `Name fehlt: ${id}`); }
    for (const id of Object.keys(d.info)) assert.ok(id[0] === '@' || ids[k].has(id), `Info ohne Element: ${id}`);
  });
  test(`${k}: Kurse und Spickzettel zeigen auf echte Bedienelemente`, () => {
    for (const l of [...d.lessons, ...d.kids]) for (const s of l.s) { assert.ok(s.t); check(k, s.do, l.t); }
    for (const [, rows] of d.cheats) for (const [c, t] of rows) check(k, c, t);
  });
}
test('Firmware: jede Fassung hat einen vollständigen FM-1-Kurs in eindeutiger Reihenfolge', () => {
  for (const [fw, n] of [[15, 8], [16, 11]]) { const pos = fm.lessons.map((l, i) => [l, l.pos ?? i]).filter(([l]) => !l.fw || l.fw === fw).map(x => x[1]); assert.equal(pos.length, n); assert.equal(new Set(pos).size, n); }
  for (const [, rows] of fm.cheats) for (const r of rows) assert.ok([undefined, 15, 16].includes(r[2]));
});
test('Einkaufsliste deckt alle Setups ab', () => { for (const s of SETUPS) for (const [k, n] of Object.entries(s.need)) assert.ok(SHOP.filter(x => x.kind === k).length >= n, s.t); });
test('Aufgaben zu zweit', () => { for (const x of DUO) { assert.ok(x.dev.length && x.s.length); assert.ok(!/\{[^AB]\}/.test(x.s.join())); } });
test('Setups', () => { for (const s of SETUPS) { for (const [dev, c] of s.steps) if (dev) { assert.ok(s.dev.includes(dev)); check(dev, c, s.t); } for (const w of s.wires) assert.ok(s.dev.includes(w[0]) && s.dev.includes(w[2])); } });
test('Beats im Raster', () => { for (const [set, n] of [[BEATS, 16], [KID_BEATS, 8]]) for (const b of set) for (const x of [...b.k, ...b.s, ...b.h]) assert.ok(x >= 1 && x <= n); });
