# Umbenenner · Title Changer

**[Deutsch](#deutsch) · [English](#english)**

[![Lizenz: MIT](https://img.shields.io/badge/Lizenz-MIT-blue.svg)](LICENSE)
[![Web-Version](https://img.shields.io/badge/Web-ausprobieren-2563eb.svg)](https://schelter87.github.io/DE-Umbenenner-EN-Title-Changer/)
[![Download](https://img.shields.io/github/v/release/schelter87/DE-Umbenenner-EN-Title-Changer?label=Download)](https://github.com/schelter87/DE-Umbenenner-EN-Title-Changer/releases/latest)

---

## Deutsch

**Viele Dateien auf einmal umbenennen – mit Jahr, Nummer, eigenem Titel und Vorschau.**
Schluss mit „Rechtsklick → Umbenennen“ bei jeder einzelnen Datei: Du legst fest, wie die Namen aussehen sollen, siehst jeden neuen Namen vorher und kannst jede Zeile noch von Hand anpassen.

👉 **Direkt im Browser ausprobieren:** https://schelter87.github.io/DE-Umbenenner-EN-Title-Changer/
👉 **Als Programm (Windows / Linux, ohne Installation):** [Releases](https://github.com/schelter87/DE-Umbenenner-EN-Title-Changer/releases/latest)

![Vorschau mit James-Bond-Filmen: alter und neuer Name nebeneinander](docs/vorschau-de.png)

### Funktionen
- **Aufbau frei wählbar** mit Platzhaltern: `{name}`, `{nr}`, `{jahr}`, `{datum}`, `{ordner}`, `{original}` – z. B. `{jahr} - James Bond 007 - {name}`
- **Nummerieren** mit Start, Schritt und Stellen (01, 02 …) in wählbarer Reihenfolge (Name, natürliche Zahlen, Datum, Größe)
- **Jahr** aus dem Dateinamen, aus dem Änderungsdatum oder fest eingegeben
- **Aufräumen:** lange Zahlen am Ende, doppelten Anfang, Text in Klammern, Unterstriche, doppelte Leerzeichen entfernen
- **Suchen und Ersetzen**, beliebig viele Regeln, auch mit regulären Ausdrücken
- **Schreibweise:** jedes Wort groß, alles klein/groß, Endung vereinheitlichen
- **Jede Zeile von Hand änderbar** – Handänderungen bleiben erhalten, auch wenn du die Regeln umstellst
- **Liste einfügen** (z. B. Titel oder Jahre aus Excel) und **CSV** laden/speichern
- **Sicher:** Vorschau, Prüfung auf doppelte Namen und verbotene Zeichen, Tausch von Namen (a ↔ b) automatisch, **Rückgängig**
- **Skript herunterladen** (PowerShell / Bash) für Browser, die nicht selbst umbenennen können
- **Barrierearm:** Farbmodus Hell, Dunkel, Kontrast und Kontrast dunkel, Schriftgröße 80–200 %, komplett per Tastatur bedienbar, für Screenreader beschriftet
- **Deutsch und Englisch**, offline nutzbar, **nichts wird hochgeladen**

### Wo funktioniert was?
| | Vorschau | Direkt umbenennen |
|---|---|---|
| **Desktop-Programm** (Windows .exe, Linux AppImage) | ✅ | ✅ |
| **Chrome / Edge** (Computer) | ✅ | ✅ nach „Ordner wählen“ |
| **Firefox / Safari** | ✅ | ➖ über heruntergeladenes Skript |

Das Windows-Programm ist **portabel**: herunterladen, doppelklicken, fertig. Windows SmartScreen kann beim ersten Start warnen, weil das Programm nicht signiert ist („Weitere Informationen“ → „Trotzdem ausführen“).

### So geht’s
1. **Ordner wählen** (oder Dateien hineinziehen), bei Bedarf nach Dateityp filtern.
2. **Aufbau des neuen Namens** festlegen oder eine Schnellstart-Vorlage nehmen.
3. In der **Vorschau** prüfen und einzelne Namen direkt ändern.
4. **Jetzt umbenennen** – und bei Bedarf **Rückgängig**.

### Selbst bauen
```bash
cd desktop
npm install
npm start            # Programm starten
npm run dist:win     # portable .exe   (unter Windows)
npm run dist:linux   # AppImage        (unter Linux)
```
Ein Release entsteht automatisch, wenn ein Tag wie `v1.0.0` gepusht wird (`.github/workflows/desktop.yml`).
Die Web-Version läuft über GitHub Pages direkt aus dem Hauptordner. Protokoll des Programms: Windows `%APPDATA%\Umbenenner\logs\umbenenner.log`, Linux `~/.config/Umbenenner/logs/umbenenner.log` (enthält keine Dateinamen).

### Mitmachen
Fehler, Ideen und Lob gern als [Issue](https://github.com/schelter87/DE-Umbenenner-EN-Title-Changer/issues). Ein macOS-Build fehlt noch – Hilfe ist willkommen!

### Lizenz
[MIT](LICENSE) © 2026 schelter87

---

## English

**Rename many files at once – with year, number, your own title and a preview.**
No more “right-click → Rename” for every single file: set how the names should look, see every new name first and still adjust any row by hand.

👉 **Try it in the browser:** https://schelter87.github.io/DE-Umbenenner-EN-Title-Changer/?lang=en
👉 **As an app (Windows / Linux, no install):** [Releases](https://github.com/schelter87/DE-Umbenenner-EN-Title-Changer/releases/latest)

![Preview with James Bond films: old and new name side by side](docs/vorschau-en.png)

### Features
- **Free name pattern** with placeholders: `{name}`, `{nr}`, `{year}`, `{date}`, `{folder}`, `{original}` – e.g. `{year} - James Bond 007 - {name}`
- **Numbering** with start, step and digits (01, 02 …) in a chosen order (name, natural numbers, date, size)
- **Year** from the file name, from the modified date, or typed in
- **Tidy up:** remove long numbers at the end, a repeated start, text in brackets, underscores, double spaces
- **Find and replace**, as many rules as you like, regular expressions supported
- **Capitalisation:** Every Word, all lower/upper case, unify extensions
- **Edit any row by hand** – manual edits are kept even when you change the rules
- **Paste a list** (e.g. titles or years from Excel) and load/save **CSV**
- **Safe:** preview, checks for duplicate names and forbidden characters, name swaps (a ↔ b) handled automatically, **Undo**
- **Download a script** (PowerShell / Bash) for browsers that cannot rename by themselves
- **Accessible:** light, dark, contrast and contrast-dark modes, text size 80–200 %, fully keyboard operable, labelled for screen readers
- **German and English**, works offline, **nothing is uploaded**

### What works where?
| | Preview | Rename directly |
|---|---|---|
| **Desktop app** (Windows .exe, Linux AppImage) | ✅ | ✅ |
| **Chrome / Edge** (desktop) | ✅ | ✅ after “Choose folder” |
| **Firefox / Safari** | ✅ | ➖ via downloaded script |

The Windows app is **portable**: download, double-click, done. Windows SmartScreen may warn on first start because the app is not signed (“More info” → “Run anyway”).

### How it works
1. **Choose folder** (or drag files in), filter by file type if needed.
2. Set the **new name pattern** or pick a quick-start template.
3. Check the **preview** and edit single names right in the table.
4. **Rename now** – and **Undo** if needed.

### Build it yourself
```bash
cd desktop
npm install
npm start            # run the app
npm run dist:win     # portable .exe   (on Windows)
npm run dist:linux   # AppImage        (on Linux)
```
A release is built automatically when a tag like `v1.0.0` is pushed (`.github/workflows/desktop.yml`).
The web version runs on GitHub Pages straight from the root folder. App log: Windows `%APPDATA%\Umbenenner\logs\umbenenner.log`, Linux `~/.config/Umbenenner/logs/umbenenner.log` (contains no file names).

### Contributing
Bugs, ideas and praise are welcome as an [issue](https://github.com/schelter87/DE-Umbenenner-EN-Title-Changer/issues). A macOS build is still missing – help is welcome!

### License
[MIT](LICENSE) © 2026 schelter87
