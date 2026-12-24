// Aus den drei Handbüchern abgeleitet, nicht an echten Geräten geprüft.
export const ROLES = [
  ['ep', 'Schlagzeug und Geräusche', 'Stärken: schnelle Beats, Samples, Punch-in-Effekte. Mit MIDI ein und aus und einem Audio-Eingang, der live durch die Effekte läuft, ist er die Drehscheibe.'],
  ['sq', 'Dirigent und Harmonie', 'Stärken: elf Spuren, Akkorde, Tonleitern, Songablauf. Gibt Takt und Akkorde vor.'],
  ['fm', 'Solist', 'Stärken: Bass, Glocken, E-Pianos, Leads. Hat nur MIDI-Eingang als Buchse und spielt deshalb am besten mit statt voraus.'],
];
// wire: [von, Buchse, nach, Buchse, Art]
export const SETUPS = [
  { id: 'ohne-kabel', dev: ['ep', 'sq', 'fm'], level: 'Leicht', t: 'Ohne Kabel im gleichen Tempo', d: 'Alle auf 100 BPM, gemeinsam einzählen, los. Der schnellste Weg zur Familienband.', wires: [], cables: ['Keine'], need: {},
    steps: [['ep', 'tempo+p1,p0,p0', 'Tempo auf 100 tippen.'], ['sq', 'bpmup', 'BPM+ oder BPM− drücken, bis 100 erreicht ist. Genau ablesen kannst du den Wert in der App.'], ['fm', 'arp k4~', 'Im ARP-Modus Knopf 4 auf 100 BPM.'], ['fm', 'seq select~ k3~', 'Für den Sequencer: Seite 2, Knopf 3.', 15], [null, '', 'Eine Person zählt „eins, zwei, drei, vier“, auf die nächste Eins drücken alle PLAY.']],
    watch: 'Ohne Kabel laufen die Geräte nach einer Weile auseinander. Dann kurz stoppen und neu einzählen.' },
  { id: 'fm1-sampeln', dev: ['ep', 'fm'], level: 'Leicht', t: 'FM-1 in den K.O. II sampeln', d: 'Glocken und Bässe des FM-1 landen auf den Pads und laufen durch die Effekte des K.O. II.', wires: [['fm', 'AUDIO', 'ep', 'INPUT', 'Audio']], cables: ['1 × Stereo-Klinke 3,5 mm auf 3,5 mm'], need: { stereo: 1 },
    steps: [[null, '', 'Beide leise drehen und verbinden. Der Lautsprecher des FM-1 schaltet sich dabei ab.'], ['ep', 'main kx~ ky~', 'Live mithören: X regelt den Eingangspegel, Y den Anteil, der in den Effekt geht.'], ['ep', 'gD sample plus', 'Zum Sampeln: leere Gruppe wählen, SAMPLE, mit + die Quelle „in“ (Stereo) einstellen.'], ['ep', '@pads!', 'Pad halten, auf dem FM-1 spielen, loslassen.'], ['ep', 'main @pads keys @pads', 'Mit KEYS spielst du den Klang als Tonleiter.']],
    watch: 'Nimm mehrere Tonlagen auf. Ein einzelnes Sample klingt weit weg vom Original schnell künstlich.' },
  { id: 'ko-spielt-fm1', dev: ['ep', 'fm'], level: 'Mittel', t: 'K.O. II spielt das FM-1', d: 'Der Sequencer des K.O. II schickt Noten, das FM-1 macht den Klang. Das Sample-Pad bleibt stumm.', wires: [['ep', 'MIDI OUT', 'fm', 'MIDI IN', 'MIDI'], ['fm', 'AUDIO', 'ep', 'INPUT', 'Audio']], cables: ['2 × Stereo-Klinke 3,5 mm auf 3,5 mm: eins für MIDI, eins für Audio'], need: { stereo: 2 },
    steps: [['fm', 'glo k1~', 'MIDI Channel auf 12 stellen oder auf ALL lassen.', 15], ['fm', 'presets~ k1~ save', 'Im Fenster von PRESETS die Stimme wählen, Knopf 1 auf Kanal 12. Sichern mit SAVE, dann Globe.', 16], ['ep', 'sound gC p7 sound+p0,p0,p0', 'Pad 7 in Gruppe C leeren: Sound 000 trägt nur MIDI.'], ['ep', 'shift+sound plus kx~', 'Bis zur Seite MIDI blättern, mit X Kanal 12 wählen.'], ['ep', 'main keys @pads', 'Jetzt spielt der K.O. II das FM-1. Aufnehmen wie gewohnt.'], ['ep', 'shift+erase p1,p0,p2 penter', 'Extra: Takt mitschicken (Code 102).'], ['fm', 'arp select~ k4~', 'Extra: Sync an. Das Arpeggio läuft jetzt im Tempo des K.O. II.']],
    watch: 'Der K.O. II nutzt laut Hersteller Typ A. Das FM-1-Handbuch nennt keinen Typ, laut Nutzern ist es ebenfalls A. Bleibt es trotz richtigem Kanal still, liegt es vermutlich daran.' },
  { id: 'ko-gibt-takt', dev: ['ep', 'sq'], level: 'Mittel', t: 'K.O. II gibt SEQTRAK den Takt', d: 'PLAY am K.O. II startet beide. SEQTRAK liefert Akkorde, der K.O. II die Beats.', wires: [['ep', 'MIDI OUT', 'sq', 'MIDI IN', 'MIDI']], cables: ['Mitgeliefertes MIDI-Adapterkabel des SEQTRAK', '1 × MIDI-Kabel 5-polig auf 3,5-mm-Klinke, Typ A'], need: { din: 1 },
    steps: [[null, '', 'Beide Geräte ausschalten, dann verkabeln. Yamaha rät ausdrücklich davon ab, den Adapter im Betrieb zu stecken.'], ['ep', 'shift+erase p1,p0,p2 penter', 'MIDI-Clock senden (Code 102).'], ['ep', 'shift+erase p1,p2,p7 penter', 'Pads senden nur noch, wenn ihnen ein Kanal zugewiesen ist (Code 127).'], [null, '', 'In der SEQTRAK-App bei den MIDI-Einstellungen die Clock auf externe Quelle stellen. Am Gerät selbst geht das nicht.'], ['ep', 'play', 'PLAY am K.O. II startet beide.']],
    watch: 'Ohne Code 127 sendet der K.O. II auf Kanal 1. Dort sitzt bei SEQTRAK die KICK-Spur, und jedes Pad löst ungewollt Kicks aus.' },
  { id: 'seqtrak-spielt-fm1', dev: ['sq', 'fm'], level: 'Mittel', t: 'SEQTRAK spielt das FM-1 mit', d: 'Was auf der DX-Spur läuft, klingt zugleich aus dem FM-1. Zwei FM-Synths übereinander.', wires: [['sq', 'MIDI OUT', 'fm', 'MIDI IN', 'MIDI']], cables: ['Mitgeliefertes MIDI-Adapterkabel des SEQTRAK', '1 × MIDI-Kabel 5-polig auf 3,5-mm-Klinke, Typ A'], need: { din: 1 },
    steps: [[null, '', 'Beide ausschalten und verkabeln.'], ['fm', 'glo k1~', 'MIDI Channel auf 10: Das ist bei SEQTRAK die DX-Spur. 8 und 9 wären SYNTH 1 und 2. Auf ALL würden auch die Trommeln mitspielen.', 15], ['fm', 'presets~ k1~', 'Im Fenster von PRESETS: Voice1 auf Kanal 10, das ist bei SEQTRAK die DX-Spur. Voice2 auf 8 und Voice3 auf 9 spielen SYNTH 1 und 2 gleich mit.', 16], ['sq', 'dx @syn', 'Auf der DX-Spur spielen, das FM-1 klingt mit.'], ['sq', 'sk4~', 'Willst du nur das FM-1 hören, dreh die DX-Spur leise.']],
    watch: 'In der SEQTRAK-App lassen sich MIDI-Ausgaben filtern. Kommt nichts an, dort nachsehen.' },
  { id: 'alle-drei', dev: ['ep', 'sq', 'fm'], level: 'Fortgeschritten', t: 'Alle drei in einer Kette', d: 'SEQTRAK dirigiert, der K.O. II folgt dem Takt und reicht MIDI an das FM-1 weiter.', wires: [['sq', 'MIDI OUT', 'ep', 'MIDI IN', 'MIDI'], ['ep', 'MIDI OUT', 'fm', 'MIDI IN', 'MIDI'], ['fm', 'AUDIO', 'ep', 'INPUT', 'Audio']], cables: ['Mitgeliefertes MIDI-Adapterkabel des SEQTRAK', '1 × MIDI-Kabel 5-polig auf 3,5-mm-Klinke, Typ A', '2 × Stereo-Klinke 3,5 mm auf 3,5 mm: eins für MIDI, eins für Audio'], need: { stereo: 2, din: 1 },
    steps: [[null, '', 'Alles ausschalten und verkabeln. In der SEQTRAK-App die interne Clock lassen.'], ['ep', 'shift+erase p1,p0,p1 penter', 'MIDI-Clock empfangen (Code 101).'], ['ep', 'shift+erase p1,p2,p6 penter', 'Nur Kanal 16 empfangen (Code 126), sonst lösen SEQTRAKs Noten Pads aus.'], ['ep', 'shift+erase p1,p3,p1 penter', 'MIDI-Thru an (Code 131): Eingehendes geht weiter zum FM-1.'], ['fm', 'glo k1~', 'MIDI Channel auf 10. Das FM-1 spielt die DX-Spur.', 15], ['fm', 'presets~ k1~', 'Im Fenster von PRESETS: Voice1 auf Kanal 10, das ist die DX-Spur.', 16], ['sq', 'play', 'PLAY am SEQTRAK startet die Band.']],
    watch: 'K.O. II und FM-1 kommen gemeinsam aus dem Ausgang des K.O. II, SEQTRAK aus seinem eigenen Lautsprecher. Für eine gemeinsame Box oder Kopfhörer brauchst du ein kleines Mischpult.' },
];
// Einkaufsliste. need in SETUPS zählt dieselben Arten.
export const SHOP = [
  { id: 'stereo1', kind: 'stereo', t: 'Stereo-Klinkenkabel, 3,5 mm auf 3,5 mm', d: 'Damit anfangen. Holt den Klang des FM-1 in den K.O. II. Der Stecker hat zwei schwarze Ringe, ein halber bis ein Meter genügt.' },
  { id: 'stereo2', kind: 'stereo', t: 'Noch ein Stereo-Klinkenkabel, 3,5 mm auf 3,5 mm', d: 'Dasselbe Kabel noch einmal, diesmal für MIDI: Der K.O. II spielt das FM-1.' },
  { id: 'din1', kind: 'din', t: 'MIDI-Kabel, 5-polig auf 3,5-mm-Klinke, Typ A', d: 'Bindet SEQTRAK ein. Sieh vorher am mitgelieferten Adapter nach, ob er Buchsen oder Stecker hat, und nimm das Gegenstück.' },
  { id: 'mix1', kind: 'mix', opt: 1, t: 'Kleines Mischpult', d: 'Erst sinnvoll, wenn alle drei über eine Box oder einen Kopfhörer laufen sollen.' },
];
// Aufgaben für zwei Kinder. {A} und {B} werden durch die Figuren ersetzt.
export const DUO = [
  { t: 'Frage und Antwort', dev: ['ep', 'fm'], s: ['{A} trommelt auf dem K.O. II vier Schläge.', '{B} antwortet auf dem FM-1 mit vier Tönen.', 'Viermal hin und her, ohne Pause dazwischen. Dann tauschen.'] },
  { t: 'Licht-Diktat', dev: ['sq'], s: ['{A} denkt sich einen Beat aus und sagt nur Zahlen, zum Beispiel: KICK auf 1 und 9.', '{B} setzt die Lichter auf SEQTRAK, ohne nachzufragen.', 'PLAY! Klingt es so, wie {A} es sich gedacht hat?'] },
  { t: 'Welcher Klang ist das?', dev: ['fm'], s: ['{B} dreht sich um. {A} sucht mit PRESETS einen Klang und spielt drei Töne.', '{B} rät: Klavier, Glocke, Bass oder Raumschiff?', 'Drei Runden, dann tauschen.'] },
  { t: 'Beat-Kopie', dev: ['ep', 'sq'], s: ['{A} spielt auf dem K.O. II einen kurzen Beat, immer wieder gleich.', '{B} baut ihn auf SEQTRAK mit Lichtern nach.', 'Startet beide zusammen. Hört ihr einen Unterschied?'] },
  { t: 'Unser Auftritt', dev: ['ep', 'sq', 'fm'], s: ['Stellt alle Geräte auf Tempo 100. Fragt die Großen, wenn ihr es nicht findet.', '{A} startet den Beat. Nach acht Schlägen kommt {B} mit einer Melodie dazu.', 'Denkt euch einen Schluss aus: Alle hören im selben Moment auf.', 'Spielt es jemandem vor.'] },
];
export const BEATS = [
  { t: 'Four on the Floor', d: 'House, Disco', k: [1, 5, 9, 13], s: [5, 13], h: [3, 7, 11, 15] },
  { t: 'Rock', d: 'Der Klassiker', k: [1, 9], s: [5, 13], h: [1, 3, 5, 7, 9, 11, 13, 15] },
  { t: 'Boom Bap', d: 'Hip-Hop, 85–95 BPM', k: [1, 8, 11], s: [5, 13], h: [1, 3, 5, 7, 9, 11, 13, 15] },
  { t: 'Dembow', d: 'Reggaeton', k: [1, 5, 9, 13], s: [4, 7, 12, 15], h: [1, 3, 5, 7, 9, 11, 13, 15] },
];
export const KID_BEATS = [
  { t: 'Riese', k: [1, 5], s: [], h: [] }, { t: 'Marsch', k: [1, 5], s: [3, 7], h: [] }, { t: 'Regen', k: [1], s: [5], h: [1, 2, 3, 4, 5, 6, 7, 8] }, { t: 'Hüpfer', k: [1, 4, 5], s: [3, 7], h: [2, 6, 8] },
  { t: 'Disco', k: [1, 3, 5, 7], s: [3, 7], h: [2, 4, 6, 8] }, { t: 'Rock', k: [1, 5, 6], s: [3, 7], h: [1, 2, 3, 4, 5, 6, 7, 8] },
];
