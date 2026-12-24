# MusicM8 Lernstudio

Web-App zum Lernen von Teenage Engineering EP-133 K.O. II, Yamaha SEQTRAK und M-VAVE FM-1.

- **Pro Gerät:** nachgebautes Bedienfeld zum Spielen, Kurs mit Schritten, Spickzettel mit Suche. Beim FM-1 zusätzlich ein FM-Labor und eine Auswahl der Firmware (V16 oder bis V15), die Kurs, Spickzettel und Setups anpasst.
- **Zusammen:** Rollenverteilung zum Anhören und sechs Setups mit Kabeln und Bedienschritten, dazu eine Einkaufsliste, die zeigt, welche Setups schon gehen.
- **Üben:** Beat-Werkstatt, Echo (Gehörspiel), Bedien-Quiz.
- **Kindermodus:** Missionen zum Aufwärmen und für Profis (ab etwa 8 Jahren), Aufgaben zu zweit, Vorlesen auf Wunsch, vier Figuren mit eigenen Sternen.

## Starten

Kein Build, keine Abhängigkeiten. Die App braucht nur einen Webserver:

```bash
npm start
```

Dann http://localhost:8080 öffnen. Fortschritt liegt im `localStorage` des Browsers.

## GitHub Pages

Settings → Pages → „Deploy from a branch“, Branch auswählen, Ordner `/ (root)`. Die App liegt dann unter https://m8ai.github.io/MusicM8/ und wird bei jedem Push auf diesen Branch neu veröffentlicht.

## Tests

```bash
npm test
```

Browsertest (braucht Playwright und den laufenden Server), Teile `gross`, `kind`, `klang`, `breiten`:

```bash
node tests/e2e.cjs http://localhost:8080 klang
```

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `js/data/` | Kurse, Kindermissionen, Spickzettel, Setups, Beats |
| `js/panels.js` | Bedienfelder als SVG |
| `js/sims.js` | Verhalten der nachgebauten Geräte |
| `js/audio.js` | Klangerzeugung mit Web Audio |
| `js/combo.js` | Notation für Bedienschritte, z. B. `shift+main` oder `rec play` |
| `js/app.js` | Ansichten und Navigation |

## Grundlage und Grenzen

Die Inhalte stammen aus dem Online-Guide zum K.O. II, dem User Guide zum SEQTRAK und dem Handbuch zum FM-1 (August 2026, Stand V15). Was V16 beim FM-1 ändert, stammt aus den Versionshinweisen von M-VAVE; wo diese keinen Knopf nennen, sagt die App das. Die Abläufe wurden nicht an echten Geräten geprüft. Klänge und Bedienfelder sind eigene, vereinfachte Nachbildungen; das Projekt steht in keiner Verbindung zu den Herstellern.

Schrift: Rubik, SIL Open Font License (`fonts/OFL.txt`).
