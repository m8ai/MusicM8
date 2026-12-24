// Quelle: M-VAVE FM-1 FM Synthesizer User Manual (Ausgabe Juni 2026)
export default {
  id: 'fm', slug: 'fm-1', name: 'FM-1', maker: 'M-VAVE', kind: 'FM-Synthesizer im Taschenformat',
  intro: 'Sechs Operatoren und 32 Algorithmen im Stil der 80er. 128 Presets, sechs Effekte, Arpeggiator und Sequencer mit 16 Steps.',
  kidIntro: 'Das FM-1 ist ein winziges Klavier voller Glitzer-Klänge.',
  play: 'Spiel auf den 27 Tasten. PRESETS wechselt den Klang, ALGORITHM macht ihn schärfer. ARP merkt sich hier angetippte Tasten und spielt sie reihum. SEQ, dann REC: Jede Note füllt einen Step, PLAY/STOP spielt ab.',
  source: ['Handbuch zum FM-1 von M-VAVE (PDF)', 'https://m.media-amazon.com/images/I/A1WOydif9HL.pdf'],
  caveat: 'Der Kurs folgt dem Handbuch vom Juni 2026. Neuere Firmware (V16, Oktober 2026) hat laut Berichten zusätzliche Funktionen und teils andere Menüs.',
  names: {
    audio: 'Kopfhörer-Ausgang', midiin: 'MIDI IN', usb: 'USB-C', power: 'Ein/Aus-Schalter', master: 'MASTER', select: 'SELECT', presets: 'PRESETS', algo: 'ALGORITHM', octm: 'OCT−', octp: 'OCT+', k1: 'Knopf 1', k2: 'Knopf 2', k3: 'Knopf 3', k4: 'Knopf 4',
    fx: 'FX', sel: 'SEL', env: 'ENV', lfo: 'LFO', edit: 'EDIT', glo: 'GLO', home: 'HOME', save: 'SAVE', arp: 'ARP', seq: 'SEQ', play: 'PLAY/STOP', rec: 'REC',
    ...Object.fromEntries(Array.from({ length: 27 }, (_, i) => ['n' + i, 'Taste ' + ['F', 'Fis', 'G', 'Gis', 'A', 'B', 'H', 'C', 'Cis', 'D', 'Dis', 'E'][i % 12]])),
    n1: 'Taste Fis / OP1', n3: 'Taste Gis / OP2', n5: 'Taste B / OP3', n8: 'Taste Cis / OP4', n10: 'Taste Dis / OP5', n13: 'Taste Fis / OP6', n15: 'Taste Gis / PIT', n17: 'Taste B / GLO', n20: 'Taste Cis / MONO', n22: 'Taste Dis / POLY',
  },
  info: {
    audio: ['3,5-mm-Ausgang. Ein Stereostecker schaltet den eingebauten Lautsprecher ab.', 'Hier kommen die Kopfhörer rein.'], midiin: ['3,5-mm-Buchse, nur Empfang. Für 5-polige Stecker braucht es einen Adapter.', 'Hier können andere Geräte dem FM-1 sagen, was es spielen soll.'], usb: ['Laden und USB-MIDI.', 'Hier kommt das Ladekabel rein.'], power: ['Schalter an der Rückseite.', 'Damit weckst du es auf.'],
    master: ['Gesamtlautstärke.', 'Lauter oder leiser. Fang leise an!'], select: ['Blättert durch die Seiten des Modus. Im FX-Modus wählt er den Effekt.', 'Blättert um.'], presets: ['Wählt eines der 128 Presets. Der Klang ist sofort da.', 'Dreh mich! Jedes Mal ein neuer Klang.'], algo: ['Wählt einen der 32 Algorithmen: wie die 6 Operatoren verschaltet sind. Mit gehaltener OCT-Taste: Transponieren.', 'Baut den Klang innen um.'],
    octm: ['Eine Oktave tiefer, bis −3. Beide OCT-Tasten zusammen setzen zurück.', 'Tief wie ein Bär.'], octp: ['Eine Oktave höher, bis +3. Je schneller das Licht blinkt, desto weiter bist du von der Mitte weg.', 'Hoch wie eine Maus.'],
    k1: ['Erster Wert des aktuellen Modus. Was er regelt, steht unten im Display.', 'Dreh und hör zu.'], k2: ['Zweiter Wert des aktuellen Modus.', 'Dreh und hör zu.'], k3: ['Dritter Wert des aktuellen Modus.', 'Dreh und hör zu.'], k4: ['Vierter Wert. Bei FX: Effekt ein oder aus. Bei ARP und SEQ: Tempo.', 'Bei ARP macht er schneller und langsamer.'],
    fx: ['Effektkette: Filter, Reverb, Delay, Distortion, Chorus, Phaser.', 'Hall, Echo und mehr.'], sel: ['Nur im FX-Modus: greift einen Effekt, damit du ihn mit SELECT verschieben kannst.', 'Für Effekt-Profis.'], env: ['Hüllkurve: Attack, Decay, Sustain, Release, je 0 bis 8.', 'Weich oder zack?'], lfo: ['Langsame Schwingung für Vibrato und Tremolo.', 'Macht den Ton wackelig.'], edit: ['Tiefes FM-Bearbeiten. Die beschrifteten schwarzen Tasten wählen dann den Operator.', 'Das Labor für Große.'], glo: ['MIDI-Kanäle, Pitch-Bend-Bereich, Werksreset und Speichern der Grundeinstellungen.', 'Einstellungen für Große.'],
    home: ['Zurück zum Oszilloskop. Lange drücken: Bluetooth ein oder aus.', 'Bring mich nach Hause!'], save: ['Gedrückt halten speichert das aktuelle Preset samt Effekten und Sequenz.', 'Lange drücken: merken!'], arp: ['Arpeggiator: spielt gehaltene Tasten nacheinander.', 'Halt Tasten fest, dann spielt es von alleine.'], seq: ['Sequencer mit 16 Steps und 16 Patterns. Läuft nicht gleichzeitig mit ARP.', 'Merkt sich deine Melodie.'], play: ['Startet und stoppt den Sequencer. Dafür muss SEQ an sein.', 'Los und Stopp.'], rec: ['Aufnahme des Sequencers. Jede gespielte Note füllt den nächsten Step.', 'Rot heißt: Ich merke mir, was du spielst.'],
    '@keys': ['Eine von 27 Tasten, in Grundstellung von F3 bis G5. Schwarze Tasten mit Aufschrift haben im EDIT-Modus eine Zweitfunktion.', 'Drück mich! Links ist tief, rechts ist hoch.'],
  },
  lessons: [
    { t: 'Einschalten und stöbern', min: 5, s: [
      { t: 'Der Schalter sitzt auf der Rückseite. MASTER erst leise stellen.', do: 'power master~' },
      { t: 'Spiel ein paar Tasten. Das Display zeigt die Schwingung.', do: '@keys @keys @keys' },
      { t: 'PRESETS blättert durch 128 Klänge. Nach 128 geht es bei 001 weiter.', do: 'presets~ @keys' },
      { t: 'HOME bringt dich jederzeit zur Hauptansicht zurück.', do: 'home' }] },
    { t: 'Oktave und Transponieren', min: 5, s: [
      { t: '27 Tasten reichen für gut zwei Oktaven. OCT− und OCT+ verschieben sie um bis zu drei Oktaven.', do: 'octp @keys octm octm @keys', note: 'Langsam blinkend: eine Oktave. Schnell: zwei. Dauerlicht: drei.' },
      { t: 'Halbtöne: OCT+ halten und ALGORITHM drehen. So passt sich das FM-1 an andere Tonarten an.', do: 'octp+algo~' },
      { t: 'Beide OCT-Tasten zusammen setzen alles auf null.', do: 'octm+octp' }] },
    { t: 'Arpeggiator', min: 8, s: [
      { t: 'ARP drücken. Die Taste leuchtet.', do: 'arp' },
      { t: 'Halte drei Tasten. Das FM-1 spielt sie nacheinander.', do: 'n7+n11+n14' },
      { t: 'Knopf 1 wählt die Reihenfolge: aufwärts, abwärts, hin und her, zufällig und mehr. Knopf 2 nimmt weitere Oktaven dazu.', do: 'k1~ k2~' },
      { t: 'Knopf 3 ändert die Notenwerte, Knopf 4 das Tempo von 30 bis 300 BPM.', do: 'k3~ k4~' },
      { t: 'SELECT blättert auf Seite 2: Gate, Swing und Latch. Mit Latch auf Knopf 3 klingt es nach dem Loslassen weiter.', do: 'select~ k3~' },
      { t: 'ARP noch einmal drücken schaltet ihn aus.', do: 'arp' }] },
    { t: 'Sequencer', min: 10, s: [
      { t: 'ARP muss aus sein. Dann SEQ drücken. Die Tasten zeigen jetzt die 16 Steps.', do: 'seq' },
      { t: 'Knopf 1 wählt eins von 16 Patterns, Knopf 4 das Tempo.', do: 'k1~ k4~' },
      { t: 'REC drücken und Noten spielen. Jede landet auf dem nächsten Step.', do: 'rec n7 n11 n14 n11' },
      { t: 'REC beendet die Aufnahme, das Pattern läuft weiter.', do: 'rec' },
      { t: 'PLAY/STOP hält an und startet wieder.', do: 'play' },
      { t: 'Knopf 2 leert das Pattern. SEQ noch einmal verlässt den Modus.', do: 'k2~ seq' }] },
    { t: 'Effekte', min: 8, s: [
      { t: 'FX zeigt sechs Felder: Filter, Reverb, Delay, Distortion, Chorus, Phaser.', do: 'fx' },
      { t: 'SELECT wandert durch die Felder, Knopf 4 schaltet den Effekt ein (rechts) oder aus (links).', do: 'select~ k4~' },
      { t: 'Knopf 1 bis 3 formen ihn. Beim Delay: Decay, Rate, Mix.', do: 'k1~ k2~ k3~ @keys' },
      { t: 'Reihenfolge ändern: SEL greift den Effekt, SELECT schiebt ihn, SEL lässt los. Verzerrung vor Hall klingt anders als danach.', do: 'sel select~ sel' },
      { t: 'FX noch einmal führt zurück.', do: 'fx' }] },
    { t: 'Hüllkurve und LFO', min: 8, s: [
      { t: 'ENV öffnet vier Balken von 0 bis 8. Attack (Knopf 1) bestimmt, wie schnell der Ton da ist.', do: 'env k1~ @keys' },
      { t: 'Decay und Sustain regeln, wohin er abfällt. Release (Knopf 4) lässt ihn ausklingen.', do: 'k2~ k3~ k4~ @keys' },
      { t: 'LFO: Wellenform auf Knopf 1, Tempo auf 2, Tonhöhenwackeln auf 3, Lautstärkewackeln auf 4.', do: 'lfo k2~ k3~ @keys' },
      { t: 'Kein Vibrato zu hören? Auf Seite 2 muss Pitch Sens über null stehen.', do: 'select~ k2~' },
      { t: 'LFO noch einmal drücken führt zurück.', do: 'lfo' }] },
    { t: 'FM verstehen', min: 12, lab: 1, s: [
      { t: 'Ein Operator ist ein Sinus-Oszillator. Carrier hörst du, Modulatoren verbiegen den Carrier. ALGORITHM zeigt, wer wen verbiegt.', do: 'algo~' },
      { t: 'EDIT öffnet das Innere. Die schwarzen Tasten wählen nun OP1 bis OP6.', do: 'edit n1' },
      { t: 'SELECT blättert durch sechs Seiten. Auf Seite 4 regelt Knopf 3 den Out Level.', do: 'select~ k3~', note: 'Beim Carrier heißt Out Level Lautstärke. Beim Modulator heißt er: wie obertonreich, wie scharf.' },
      { t: 'Auf Seite 3 stellt FreqCoarse (Knopf 2) das Verhältnis zum Carrier ein. Ganze Zahlen klingen harmonisch, krumme metallisch.', do: 'select~ k2~' },
      { t: 'Im EDIT-Modus schalten MONO und POLY zwischen ein- und mehrstimmig (bis 12 Töne) um.', do: 'n20 n22' },
      { t: 'Zurück mit EDIT. Danach lohnt sich das FM-Labor unten.', do: 'edit' }] },
    { t: 'Speichern und aufräumen', min: 5, s: [
      { t: 'SAVE gedrückt halten, bis „Preset Saved“ erscheint. Gesichert werden Klang, Effekte und Sequenz.', do: 'save!', note: 'Das überschreibt das aktuelle Preset.' },
      { t: 'GLO enthält die Grundeinstellungen, etwa den MIDI-Kanal auf Knopf 1.', do: 'glo k1~' },
      { t: 'Auf Seite 2 sichert Knopf 2 diese Einstellungen dauerhaft.', do: 'select~ k2~' },
      { t: 'Knopf 1 auf derselben Seite startet den Werksreset für alle 128 Presets. Nur mit Knopf 4 bestätigen, wenn du das wirklich willst.', do: 'glo', note: 'Per USB, Bluetooth oder MIDI IN nimmt das FM-1 auch DX7-Bänke (SysEx, 32 Klänge) an und fragt nach dem Speicherplatz A bis D.' }] },
  ],
  kids: [
    { t: 'Hallo, kleines Klavier', s: [
      { t: 'Hinten ist ein kleiner Schalter. Schieb ihn!', do: 'power' },
      { t: 'Dreh an MASTER. Erst leise!', do: 'master~' },
      { t: 'Drück ganz links. Brumm! Und ganz rechts. Piep!', do: 'n0 n26' },
      { t: 'Spiel, was du willst!', do: '@keys @keys @keys @keys' }] },
    { t: 'Klang-Schatzsuche', s: [
      { t: 'Dreh an PRESETS und spiel eine Taste.', do: 'presets~ @keys' },
      { t: 'Noch mal! Klingt das wie eine Glocke?', do: 'presets~ @keys' },
      { t: 'Such einen gruseligen Klang.', do: 'presets~ @keys' },
      { t: 'Such deinen Lieblingsklang und merk dir die Zahl.', do: 'presets~ @keys' }] },
    { t: 'Bär und Maus', s: [
      { t: 'Drück OCT− und spiel. So brummt ein Bär!', do: 'octm @keys @keys' },
      { t: 'Drück zweimal OCT+. So piepst eine Maus!', do: 'octp octp @keys @keys' },
      { t: 'Drück beide zusammen. Jetzt ist alles wieder normal.', do: 'octm+octp' }] },
    { t: 'Musik von alleine', s: [
      { t: 'Drück ARP.', do: 'arp' },
      { t: 'Halte drei Tasten fest. Hör mal, es spielt von alleine!', do: 'n7+n11+n14' },
      { t: 'Dreh Knopf 4. Schneller, Hase! Langsamer, Schnecke!', do: 'k4~' },
      { t: 'Drück ARP noch mal. Pause!', do: 'arp' }] },
  ],
  cheats: [
    ['Spielen', [['presets~', 'Preset 001–128 wählen'], ['octp', 'Oktave höher, OCT− tiefer (je bis 3)'], ['octp+algo~', 'Transponieren nach oben, mit OCT− nach unten'], ['octm+octp', 'Oktave und Transponierung auf null'], ['edit n20', 'Einstimmig (MONO)'], ['edit n22', 'Mehrstimmig (POLY)'], ['home', 'Zurück zur Hauptansicht']]],
    ['Arpeggiator', [['arp', 'Ein/aus (SEQ muss aus sein)'], ['k1~', 'Up, Down, Inclusive, Exclusive, Random, Order, Repeat'], ['k2~', '1–4 Oktaven'], ['k4~', 'Tempo 30–300 BPM'], ['select~ k3~', 'Seite 2: Latch']]],
    ['Sequencer', [['seq', 'Ein/aus (ARP muss aus sein)'], ['rec', 'Aufnahme ein/aus'], ['play', 'Start/Stopp'], ['k1~', 'Pattern 1–16'], ['k2~', 'Pattern leeren'], ['select~ k2~', 'Seite 2: Swing 50–75 %']]],
    ['Klang formen', [['fx select~', 'Effekt auswählen'], ['k4~', 'Im FX-Modus: Effekt ein/aus'], ['sel select~ sel', 'Effekt in der Kette verschieben'], ['env', 'Attack, Decay, Sustain, Release'], ['lfo', 'Wellenform, Tempo, Vibrato, Tremolo'], ['algo~', 'Algorithmus 01–32'], ['edit n1', 'Operator 1–6 bearbeiten']]],
    ['Speichern und System', [['save!', 'Preset speichern, überschreibt das aktuelle'], ['home!', 'Bluetooth ein/aus'], ['glo k1~', 'MIDI-Kanal für Noten'], ['glo select~ k2~', 'Grundeinstellungen sichern'], ['glo select~ k1~', 'Werksreset, mit Knopf 4 bestätigen']]],
  ],
};
