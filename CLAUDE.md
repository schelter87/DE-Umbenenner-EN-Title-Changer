# Regeln für dieses Projekt

## Version
Bei jeder Änderung an `index.html`, `assets/`, `manifest.json` oder `icons/` die Konstante `VERSION` in `sw.js` **und** in `assets/app.js` auf dieselbe neue Zahl hochzählen (z. B. `'v1'` → `'v2'`). Sonst bekommen installierte Apps die Änderung nicht. Neue Dateien, die offline verfügbar sein sollen, in `FILES` in `sw.js` eintragen.

## Aufbau
- `assets/rules.js` – Regeln ohne Oberfläche (neue Namen, Prüfung, sichere Umbenennung, Skript, CSV). Auch in Node testbar (`require`).
- `assets/i18n.js` – alle Texte. Neue Texte immer auf Deutsch **und** Englisch mit demselben Schlüssel.
- `assets/app.js` – Oberfläche. `assets/style.css` – Gestaltung inkl. Farbmodi (auto, light, dark, contrast, contrast-dark).
- Barrierearm bleiben: jedes Bedienelement beschriftet, per Tastatur erreichbar, Status nie nur über Farbe.

## Desktop-Programm
- `desktop/` (Electron) nutzt dieselbe Oberfläche: `desktop/copy-web.js` kopiert `index.html`, `manifest.json`, `assets/` und `icons/` vor jedem Build. Neue Dateien dort in `FILES` bzw. `DIRS` eintragen.
- Schnittstelle zur Seite ist `window.ubNative` (`desktop/preload.js` ↔ `desktop/main.js`). Umbenannt werden nur zuletzt aufgelistete Dateien, nur im selben Ordner.
- Programmversion in `desktop/package.json`. Ein Release entsteht durch einen Tag `v<Version>` (Workflow `.github/workflows/desktop.yml`).
- Das Protokoll darf keine Dateinamen enthalten.

## Commit und Push
Vor jedem Commit und vor jedem Push auf die ausdrückliche Freigabe des Nutzers warten. Eine Freigabe gilt nur für den jeweiligen Vorgang.

## Sprache
Antworten immer auf Deutsch.
