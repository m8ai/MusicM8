// Kleine Notation für Bedienschritte, gemeinsam genutzt von Kurs, Spickzettel und Setups.
//   "rec play"        nacheinander drücken
//   "shift+main"      SHIFT halten, dabei MAIN drücken
//   "sound+p1,p0,p0"  SOUND halten, dabei 1, 0, 0 tippen
//   "kx~"             drehen oder schieben
//   "play!"           lange drücken
//   "@pads"           ein beliebiges Element der Gruppe (siehe GROUPS)
export const GROUPS = {
  '@pads': ['p7', 'p8', 'p9', 'p4', 'p5', 'p6', 'p1', 'p2', 'p3', 'pdot', 'p0', 'penter'],
  '@drum': Array.from({ length: 16 }, (_, i) => 'd' + (i + 1)),
  '@syn': Array.from({ length: 7 }, (_, i) => 's' + (i + 1)),
  '@keys': Array.from({ length: 27 }, (_, i) => 'n' + i),
};
export const GROUP_LABEL = { '@pads': 'ein Pad', '@drum': 'eine Drum-Taste', '@syn': 'eine Synth-Taste', '@keys': 'eine Taste' };

function token(raw) {
  const long = raw.endsWith('!'), turn = raw.endsWith('~');
  const id = long || turn ? raw.slice(0, -1) : raw;
  return { id, long, turn, ids: GROUPS[id] || [id] };
}
// Liefert Blöcke [{hold:[token], taps:[token]}]
export function parse(str) {
  if (!str) return [];
  return str.trim().split(/\s+/).map(chunk => {
    const parts = chunk.split('+');
    return { hold: parts.slice(0, -1).map(token), taps: parts.at(-1).split(',').map(token) };
  });
}
// Flache Reihenfolge der Handgriffe für den Trainer
export function flatten(str) {
  return parse(str).flatMap(c => [
    ...c.hold.map(t => ({ ...t, held: true })),
    ...c.taps.map((t, i) => ({ ...t, release: c.hold.length > 0 && i === c.taps.length - 1 })),
  ]);
}
