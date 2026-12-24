// Aus den drei Handbüchern abgeleitet, nicht an echten Geräten geprüft.
export const ROLES = [
  ['ep', 'Schlagzeug und Geräusche', 'Stärken: schnelle Beats, Samples, Punch-in-Effekte. Mit MIDI ein und aus und einem Audio-Eingang, der live durch die Effekte läuft, ist er die Drehscheibe.'],
  ['sq', 'Dirigent und Harmonie', 'Stärken: elf Spuren, Akkorde, Tonleitern, Songablauf. Gibt Takt und Akkorde vor.'],
  ['fm', 'Solist', 'Stärken: Bass, Glocken, E-Pianos, Leads. Hat nur MIDI-Eingang als Buchse und spielt deshalb am besten mit statt voraus.'],
];
// wire: [von, Buchse, nach, Buchse, Art]
export const SETUPS = [
  { id: 'ohne-kabel', dev: ['ep', 'sq', 'fm'], level: 'Leicht', t: 'Ohne Kabel im gleichen Tempo', d: 'Alle auf 100 BPM, gemeinsam einzählen, los. Der schnellste Weg zur Familienband.', wires: [], cables: ['Keine'],
    steps: [['ep', 'tempo+p1,p0,p0', 'Tempo auf 100 tippen.'], ['sq', 'bpmup', 'BPM+ oder BPM− drücken, bis 100 erreicht ist. Genau ablesen kannst du den Wert in der App.'], ['fm', 'seq k4~', 'Im SEQ- oder ARP-Modus Knopf 4 auf 100 BPM.'], [null, '', 'Eine Person zählt „eins, zwei, drei, vier“, auf die nächste Eins drücken alle PLAY.']],
    watch: 'Ohne Kabel laufen die Geräte nach einer Weile auseinander. Dann kurz stoppen und neu einzählen.' },
  { id: 'fm1-sampeln', dev: ['ep', 'fm'], level: 'Leicht', t: 'FM-1 in den K.O. II sampeln', d: 'Glocken und Bässe des FM-1 landen auf den Pads und laufen durch die Effekte des K.O. II.', wires: [['fm', 'AUDIO', 'ep', 'INPUT', 'Audio']], cables: ['1 × Stereo-Klinke 3,5 mm auf 3,5 mm'],
    steps: [[null, '', 'Beide leise drehen und verbinden. Der Lautsprecher des FM-1 schaltet sich dabei ab.'], ['ep', 'main kx~ ky~', 'Live mithören: X regelt den Eingangspegel, Y den Anteil, der in den Effekt geht.'], ['ep', 'gD sample plus', 'Zum Sampeln: leere Gruppe wählen, SAMPLE, mit + die Quelle „in“ (Stereo) einstellen.'], ['ep', '@pads!', 'Pad halten, auf dem FM-1 spielen, loslassen.'], ['ep', 'main @pads keys @pads', 'Mit KEYS spielst du den Klang als Tonleiter.']],
    watch: 'Nimm mehrere Tonlagen auf. Ein einzelnes Sample klingt weit weg vom Original schnell künstlich.' },
  { id: 'ko-spielt-fm1', dev: ['ep', 'fm'], level: 'Mittel', t: 'K.O. II spielt das FM-1', d: 'Der Sequencer des K.O. II schickt Noten, das FM-1 macht den Klang. Das Sample-Pad bleibt stumm.', wires: [['ep', 'MIDI OUT', 'fm', 'MIDI IN', 'MIDI'], ['fm', 'AUDIO', 'ep', 'INPUT', 'Audio']], cables: ['1 × 3,5-mm-Stereoklinke für MIDI', '1 × Stereo-Klinke 3,5 mm für Audio'],
    steps: [['fm', 'glo k1~', 'Note Channel auf 12 stellen.'], ['fm', 'select~ k2~', 'Seite 2: Globe Save, damit es gespeichert bleibt.'], ['ep', 'sound gC p7 sound+p0,p0,p0', 'Pad 7 in Gruppe C leeren: Sound 000 trägt nur MIDI.'], ['ep', 'shift+sound plus kx~', 'Bis zur Seite MIDI blättern, mit X Kanal 12 wählen.'], ['ep', 'main keys @pads', 'Jetzt spielt der K.O. II das FM-1. Aufnehmen wie gewohnt.']],
    watch: 'Bleibt es still, kann die Buchsenbelegung schuld sein: Der K.O. II nutzt Typ A, das FM-1-Handbuch nennt keinen Typ. Dann hilft der Weg über zwei MIDI-Adapter mit 5-poligem Kabel.' },
  { id: 'ko-gibt-takt', dev: ['ep', 'sq'], level: 'Mittel', t: 'K.O. II gibt SEQTRAK den Takt', d: 'PLAY am K.O. II startet beide. SEQTRAK liefert Akkorde, der K.O. II die Beats.', wires: [['ep', 'MIDI OUT', 'sq', 'MIDI IN', 'MIDI']], cables: ['Mitgeliefertes MIDI-Adapterkabel des SEQTRAK', '1 × MIDI-Kabel 5-polig auf 3,5-mm-Klinke, Typ A'],
    steps: [[null, '', 'Beide Geräte ausschalten, dann verkabeln. Yamaha rät ausdrücklich davon ab, den Adapter im Betrieb zu stecken.'], ['ep', 'shift+erase p1,p0,p2 penter', 'MIDI-Clock senden (Code 102).'], ['ep', 'shift+erase p1,p2,p7 penter', 'Pads senden nur noch, wenn ihnen ein Kanal zugewiesen ist (Code 127).'], [null, '', 'In der SEQTRAK-App bei den MIDI-Einstellungen die Clock auf externe Quelle stellen. Am Gerät selbst geht das nicht.'], ['ep', 'play', 'PLAY am K.O. II startet beide.']],
    watch: 'Ohne Code 127 sendet der K.O. II auf Kanal 1. Dort sitzt bei SEQTRAK die KICK-Spur, und jedes Pad löst ungewollt Kicks aus.' },
  { id: 'seqtrak-spielt-fm1', dev: ['sq', 'fm'], level: 'Mittel', t: 'SEQTRAK spielt das FM-1 mit', d: 'Was auf der DX-Spur läuft, klingt zugleich aus dem FM-1. Zwei FM-Synths übereinander.', wires: [['sq', 'MIDI OUT', 'fm', 'MIDI IN', 'MIDI']], cables: ['Mitgeliefertes MIDI-Adapterkabel des SEQTRAK', '1 × MIDI-Kabel 5-polig auf 3,5-mm-Klinke'],
    steps: [[null, '', 'Beide ausschalten und verkabeln.'], ['fm', 'glo k1~', 'Note Channel auf 10: Das ist bei SEQTRAK die DX-Spur. 8 und 9 wären SYNTH 1 und 2.'], ['sq', 'dx @syn', 'Auf der DX-Spur spielen, das FM-1 klingt mit.'], ['sq', 'sk4~', 'Willst du nur das FM-1 hören, dreh die DX-Spur leise.']],
    watch: 'In der SEQTRAK-App lassen sich MIDI-Ausgaben filtern. Kommt nichts an, dort nachsehen.' },
  { id: 'alle-drei', dev: ['ep', 'sq', 'fm'], level: 'Fortgeschritten', t: 'Alle drei in einer Kette', d: 'SEQTRAK dirigiert, der K.O. II folgt dem Takt und reicht MIDI an das FM-1 weiter.', wires: [['sq', 'MIDI OUT', 'ep', 'MIDI IN', 'MIDI'], ['ep', 'MIDI OUT', 'fm', 'MIDI IN', 'MIDI'], ['fm', 'AUDIO', 'ep', 'INPUT', 'Audio']], cables: ['Mitgeliefertes MIDI-Adapterkabel des SEQTRAK', '1 × MIDI-Kabel 5-polig auf 3,5-mm-Klinke, Typ A', '1 × 3,5-mm-Stereoklinke für MIDI', '1 × Stereo-Klinke 3,5 mm für Audio'],
    steps: [[null, '', 'Alles ausschalten und verkabeln. In der SEQTRAK-App die interne Clock lassen.'], ['ep', 'shift+erase p1,p0,p1 penter', 'MIDI-Clock empfangen (Code 101).'], ['ep', 'shift+erase p1,p2,p6 penter', 'Nur Kanal 16 empfangen (Code 126), sonst lösen SEQTRAKs Noten Pads aus.'], ['ep', 'shift+erase p1,p3,p1 penter', 'MIDI-Thru an (Code 131): Eingehendes geht weiter zum FM-1.'], ['fm', 'glo k1~', 'Note Channel auf 10. Das FM-1 spielt die DX-Spur.'], ['sq', 'play', 'PLAY am SEQTRAK startet die Band.']],
    watch: 'K.O. II und FM-1 kommen gemeinsam aus dem Ausgang des K.O. II, SEQTRAK aus seinem eigenen Lautsprecher. Für eine gemeinsame Box oder Kopfhörer brauchst du ein kleines Mischpult.' },
];
export const BEATS = [
  { t: 'Four on the Floor', d: 'House, Disco', k: [1, 5, 9, 13], s: [5, 13], h: [3, 7, 11, 15] },
  { t: 'Rock', d: 'Der Klassiker', k: [1, 9], s: [5, 13], h: [1, 3, 5, 7, 9, 11, 13, 15] },
  { t: 'Boom Bap', d: 'Hip-Hop, 85–95 BPM', k: [1, 8, 11], s: [5, 13], h: [1, 3, 5, 7, 9, 11, 13, 15] },
  { t: 'Dembow', d: 'Reggaeton', k: [1, 5, 9, 13], s: [4, 7, 12, 15], h: [1, 3, 5, 7, 9, 11, 13, 15] },
];
export const KID_BEATS = [
  { t: 'Riese', k: [1, 5], s: [], h: [] }, { t: 'Marsch', k: [1, 5], s: [3, 7], h: [] }, { t: 'Regen', k: [1], s: [5], h: [1, 2, 3, 4, 5, 6, 7, 8] }, { t: 'Hüpfer', k: [1, 4, 5], s: [3, 7], h: [2, 6, 8] },
];
