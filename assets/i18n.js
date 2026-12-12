/* Umbenenner / Title Changer – Texte auf Deutsch und Englisch.
 * Neue Texte immer in beiden Sprachen mit demselben Schlüssel eintragen. */
window.UB_TEXT = {
  de: {
    skip: 'Zum Inhalt springen', brand: 'Umbenenner',
    theme: 'Farbmodus', themeAuto: 'Auto', themeLight: 'Hell', themeDark: 'Dunkel', themeContrast: 'Kontrast', themeContrastDark: 'Kontrast dunkel',
    zoom: 'Schriftgröße', zoomOut: 'Schrift kleiner', zoomIn: 'Schrift größer', language: 'Sprache',
    title: 'Dateien umbenennen',
    intro: 'Viele Dateien auf einmal umbenennen: Jahr, Nummer oder eigenen Titel ergänzen, Text ersetzen oder aufräumen. Du siehst vorher jeden neuen Namen und kannst jede Zeile auch von Hand ändern. Alles passiert auf deinem Gerät – nichts wird hochgeladen.',
    srcTitle: 'Dateien wählen', pickFolder: 'Ordner wählen', pickFiles: 'Dateien wählen (nur Vorschau)', recursive: 'Unterordner einbeziehen',
    drop: '… oder Dateien bzw. einen Ordner hierher ziehen',
    filter: 'Nur diese Dateitypen', filterPh: 'mp4, mkv, jpg', filterHint: 'Leer = alle Dateien. Mehrere mit Komma trennen.',
    sort: 'Reihenfolge (für Nummern)', sortName: 'Name A–Z', sortNameDesc: 'Name Z–A', sortNatural: 'Name, Zahlen natürlich (2 vor 10)',
    sortDate: 'Änderungsdatum, älteste zuerst', sortDateDesc: 'Änderungsdatum, neueste zuerst', sortSize: 'Größe, kleinste zuerst',
    rulesTitle: 'Neuen Namen festlegen', preset: 'Schnellstart:', presetNone: '– Vorlage wählen –',
    presetClean: 'Aufräumen (Zahlen am Ende, Unterstriche, Doppeltes)', presetNumber: 'Durchnummerieren: 01 - Name',
    presetYearFront: 'Jahr vorne: 2012 - Name', presetYearBack: 'Jahr hinten: Name (2012)', presetDate: 'Datum vorne: 2024-05-01 Name',
    resetRules: 'Regeln zurücksetzen',
    template: 'Aufbau des neuen Namens', tokensAria: 'Platzhalter einfügen',
    tplHint: 'Klicke auf einen Platzhalter, um ihn einzufügen. Alles andere wird genau so übernommen, z. B. „{jahr} - James Bond - {name}“. Die Dateiendung bleibt immer erhalten.',
    nrTitle: 'Nummer {nr}', nrStart: 'Start', nrStep: 'Schritt', nrPad: 'Stellen',
    yearTitle: 'Jahr {jahr}', yearName: 'aus dem Dateinamen (z. B. „Urlaub 2023“)', yearDate: 'aus dem Änderungsdatum der Datei', yearFixedOpt: 'fest eingeben', yearFixed: 'Festes Jahr',
    yearHint: 'Für unterschiedliche Jahre je Datei: Spalte „Neuer Name“ von Hand ändern oder „Liste einfügen“.',
    caseTitle: 'Schreibweise', caseName: 'Name', caseKeep: 'unverändert', caseTitleOpt: 'Jedes Wort Groß', caseSentence: 'Nur erster Buchstabe groß',
    caseLower: 'alles klein', caseUpper: 'ALLES GROSS', extCase: 'Endung', extLower: 'klein (.jpg)', extUpper: 'groß (.JPG)',
    cleanTitle: 'Aufräumen', dupStart: 'Doppelten Anfang entfernen („A-A - Titel“ → „A - Titel“)', cutNumbers: 'Lange Zahlen am Ende entfernen („Titel-0323082276“)',
    cutBrackets: 'Text in Klammern entfernen', underscores: '_ und . durch Leerzeichen ersetzen', tidy: 'Doppelte Leerzeichen und Striche am Rand entfernen',
    replaceTitle: 'Suchen und Ersetzen', addReplace: '+ Weitere Ersetzung', find: 'Suchen', repl: 'Ersetzen durch', regex: 'Regulärer Ausdruck', cs: 'Groß-/Kleinschreibung beachten', del: 'Ersetzung entfernen',
    regexErr: 'Fehler im regulären Ausdruck „{0}“: {1}',
    prevTitle: 'Vorschau und Umbenennen', doRename: 'Jetzt umbenennen', undo: 'Rückgängig', pasteList: 'Liste einfügen', importCsv: 'CSV laden', exportCsv: 'CSV speichern',
    scriptPs: 'Skript Windows (.ps1)', scriptSh: 'Skript Linux/Mac (.sh)', clearManual: 'Handänderungen verwerfen',
    tblCaption: 'Vorschau: alter und neuer Dateiname', checkAll: 'Alle auswählen', colOld: 'Bisheriger Name', colNew: 'Neuer Name (änderbar)', colStatus: 'Status',
    empty: 'Noch keine Dateien. Wähle oben einen Ordner oder ziehe Dateien hierher.',
    keysHint: 'Tipp: In der Spalte „Neuer Name“ springst du mit ↑ ↓ oder Enter zur nächsten Zeile, Esc setzt die Zeile zurück.',
    helpTitle: 'Hilfe', footer: 'Kostenlos und quelloffen (MIT-Lizenz) · von', source: 'Quellcode auf GitHub', download: 'Programm herunterladen', feedback: 'Fehler melden',
    pasteTitle: 'Neue Namen als Liste einfügen', close: 'Schließen',
    pasteHint: 'Eine Zeile pro Datei, in der Reihenfolge der Vorschau (nur angehakte Zeilen). Ohne Dateiendung – die bleibt erhalten. Leere Zeile = Datei unverändert lassen.',
    pasteAsName: 'Als {name} verwenden (Aufbau oben bleibt aktiv)', cancel: 'Abbrechen', apply: 'Übernehmen', confirmTitle: 'Umbenennen?',
    tok_name: 'Name', tok_nr: 'Nummer', tok_jahr: 'Jahr', tok_datum: 'Datum', tok_ordner: 'Ordner', tok_original: 'Originalname',
    tokens: ['name', 'nr', 'jahr', 'datum', 'ordner', 'original'],
    modeNative: 'Desktop-Programm: Dateien werden direkt umbenannt.',
    modeFsa: 'Dein Browser kann Dateien direkt umbenennen. Beim Ordner-Wählen fragt er einmal nach der Erlaubnis zum Bearbeiten.',
    modeReadonly: 'Dein Browser kann Dateien nur anzeigen, nicht umbenennen. Du kannst trotzdem alles einstellen und dann ein Skript herunterladen, das die Umbenennung ausführt – oder Chrome/Edge bzw. das Desktop-Programm nutzen.',
    modeFilesOnly: 'Einzeln gewählte oder hineingezogene Dateien kann der Browser nicht umbenennen – nur Vorschau, CSV und Skript. Zum direkten Umbenennen „Ordner wählen“ nutzen.',
    st_same: 'unverändert', st_ok: 'wird umbenannt', st_manual: 'von Hand', st_done: '✓ umbenannt', st_empty: '✗ Name leer', st_invalid: '✗ verbotenes Zeichen \\ / : * ? " < > |',
    st_trailing: '✗ endet mit Punkt/Leerzeichen', st_reserved: '✗ reservierter Name', st_long: '✗ zu lang', st_dup: '✗ Name doppelt', st_failed: '✗ Fehler: {0}',
    sumFiles: 'Dateien', sumChanges: 'werden umbenannt', sumErrors: 'Probleme', sumManual: 'von Hand',
    confirmText: '{0} Dateien werden umbenannt. Das lässt sich danach mit „Rückgängig“ zurücknehmen.', confirmMore: '… und {0} weitere',
    renaming: 'Benenne um … {0} von {1}', renamedOk: '{0} Dateien umbenannt.', renamedErr: '{0} umbenannt, {1} mit Fehler (siehe Status).', undoDone: 'Rückgängig gemacht: {0} Dateien.',
    noChanges: 'Es gibt nichts umzubenennen.', fixErrors: 'Bitte erst die {0} rot markierten Zeilen korrigieren oder abhaken.',
    resetRow: 'Zeile zurücksetzen', newNameFor: 'Neuer Name für {0}', includeRow: '{0} umbenennen',
    csvLoaded: '{0} Namen aus der CSV übernommen.', pasteApplied: '{0} Namen übernommen.', listing: 'Lese Dateien … {0}',
    moreRows: 'Es werden die ersten {0} von {1} Zeilen angezeigt; umbenannt werden alle angehakten.',
    errPermission: 'Keine Erlaubnis zum Bearbeiten erhalten. Ohne sie kann der Browser nur eine Vorschau zeigen.',
    errNoMove: 'Dieser Browser kann die Datei nicht umbenennen. Bitte das Skript oder das Desktop-Programm nutzen.',
    scriptSaved: 'Skript gespeichert. Lege es in den gewählten Ordner und starte es dort.',
    version: 'Version {0}', loaded: '{0} Dateien geladen.',
    help: `
<details class="help" open><summary>So geht’s</summary>
<ol><li><b>Ordner wählen</b> (oder Dateien hineinziehen).</li>
<li>Bei <b>Aufbau des neuen Namens</b> festlegen, wie die Namen aussehen sollen, z. B. <code>{jahr} - {name}</code> oder <code>{nr} {name}</code>. Aufräumen, Ersetzen und Schreibweise nach Bedarf einschalten.</li>
<li>In der <b>Vorschau</b> prüfen. Einzelne Namen kannst du direkt in der Tabelle ändern – diese Zeilen bleiben dann so, auch wenn du oben etwas umstellst.</li>
<li><b>Jetzt umbenennen</b>. Mit <b>Rückgängig</b> bekommst du die alten Namen zurück.</li></ol></details>
<details class="help"><summary>Platzhalter</summary><ul>
<li><code>{name}</code> – der bisherige Name nach Aufräumen und Ersetzen (ohne Endung)</li>
<li><code>{nr}</code> – fortlaufende Nummer in der gewählten Reihenfolge (Start, Schritt, Stellen einstellbar)</li>
<li><code>{jahr}</code> – Jahr aus dem Namen, aus dem Änderungsdatum oder fest eingegeben</li>
<li><code>{datum}</code> – Änderungsdatum der Datei als 2024-05-01</li>
<li><code>{ordner}</code> – Name des Ordners, in dem die Datei liegt</li>
<li><code>{original}</code> – der ursprüngliche Name ohne jede Änderung</li></ul>
<p>Englische Namen wie <code>{year}</code>, <code>{date}</code>, <code>{folder}</code> funktionieren auch.</p></details>
<details class="help"><summary>Jedem Film ein anderes Jahr geben</summary>
<p>Ist das Jahr nicht im Namen, gibt es zwei schnelle Wege: Trage es direkt in der Spalte <b>Neuer Name</b> ein, oder nutze <b>Liste einfügen</b> und füge z. B. aus einer Tabelle eine Zeile pro Datei ein. Mit dem Haken „Als {name} verwenden“ wird jede Zeile in den Aufbau oben eingesetzt.</p>
<p>Für wiederkehrende Listen: <b>CSV speichern</b>, in Excel die Spalte „neu“ ausfüllen, mit <b>CSV laden</b> wieder einlesen.</p></details>
<details class="help"><summary>Welcher Browser kann was?</summary>
<p><b>Chrome und Edge</b> (Computer) können nach „Ordner wählen“ direkt umbenennen. <b>Firefox und Safari</b> können nur eine Vorschau zeigen – dort lädst du mit <b>Skript Windows</b> bzw. <b>Skript Linux/Mac</b> eine kleine Datei herunter, legst sie in den Ordner und startest sie. Das <b>Desktop-Programm</b> (portable .exe für Windows, AppImage für Linux) kann immer direkt umbenennen und muss nicht installiert werden.</p></details>
<details class="help"><summary>Sicherheit</summary>
<p>Es wird nichts hochgeladen und nichts gelöscht. Doppelte Namen, verbotene Zeichen (<code>\\ / : * ? " &lt; &gt; |</code>) und reservierte Windows-Namen werden vorher erkannt und blockiert. Tauschen zwei Dateien ihre Namen, geht das automatisch über einen Zwischennamen. Die Dateiendung bleibt immer erhalten.</p></details>`
  },
  en: {
    skip: 'Skip to content', brand: 'Title Changer',
    theme: 'Colour mode', themeAuto: 'Auto', themeLight: 'Light', themeDark: 'Dark', themeContrast: 'Contrast', themeContrastDark: 'Contrast dark',
    zoom: 'Text size', zoomOut: 'Smaller text', zoomIn: 'Larger text', language: 'Language',
    title: 'Rename files',
    intro: 'Rename many files at once: add a year, a number or your own title, replace text or tidy up. You see every new name first and can edit any row by hand. Everything happens on your device – nothing is uploaded.',
    srcTitle: 'Choose files', pickFolder: 'Choose folder', pickFiles: 'Choose files (preview only)', recursive: 'Include subfolders',
    drop: '… or drag files or a folder here',
    filter: 'Only these file types', filterPh: 'mp4, mkv, jpg', filterHint: 'Empty = all files. Separate several with commas.',
    sort: 'Order (for numbers)', sortName: 'Name A–Z', sortNameDesc: 'Name Z–A', sortNatural: 'Name, natural numbers (2 before 10)',
    sortDate: 'Modified date, oldest first', sortDateDesc: 'Modified date, newest first', sortSize: 'Size, smallest first',
    rulesTitle: 'Set the new name', preset: 'Quick start:', presetNone: '– choose a template –',
    presetClean: 'Tidy up (numbers at the end, underscores, duplicates)', presetNumber: 'Number: 01 - Name',
    presetYearFront: 'Year first: 2012 - Name', presetYearBack: 'Year last: Name (2012)', presetDate: 'Date first: 2024-05-01 Name',
    resetRules: 'Reset rules',
    template: 'New name pattern', tokensAria: 'Insert placeholder',
    tplHint: 'Click a placeholder to insert it. Everything else is used as typed, e.g. “{year} - James Bond - {name}”. The file extension is always kept.',
    nrTitle: 'Number {nr}', nrStart: 'Start', nrStep: 'Step', nrPad: 'Digits',
    yearTitle: 'Year {year}', yearName: 'from the file name (e.g. “Holiday 2023”)', yearDate: 'from the file’s modified date', yearFixedOpt: 'type it in', yearFixed: 'Fixed year',
    yearHint: 'For a different year per file: edit the “New name” column or use “Paste list”.',
    caseTitle: 'Capitalisation', caseName: 'Name', caseKeep: 'unchanged', caseTitleOpt: 'Every Word Capitalised', caseSentence: 'First letter only',
    caseLower: 'all lower case', caseUpper: 'ALL UPPER CASE', extCase: 'Extension', extLower: 'lower (.jpg)', extUpper: 'upper (.JPG)',
    cleanTitle: 'Tidy up', dupStart: 'Remove repeated start (“A-A - Title” → “A - Title”)', cutNumbers: 'Remove long numbers at the end (“Title-0323082276”)',
    cutBrackets: 'Remove text in brackets', underscores: 'Replace _ and . with spaces', tidy: 'Remove double spaces and dashes at the edges',
    replaceTitle: 'Find and replace', addReplace: '+ Another replacement', find: 'Find', repl: 'Replace with', regex: 'Regular expression', cs: 'Match case', del: 'Remove replacement',
    regexErr: 'Error in regular expression “{0}”: {1}',
    prevTitle: 'Preview and rename', doRename: 'Rename now', undo: 'Undo', pasteList: 'Paste list', importCsv: 'Load CSV', exportCsv: 'Save CSV',
    scriptPs: 'Windows script (.ps1)', scriptSh: 'Linux/Mac script (.sh)', clearManual: 'Discard manual edits',
    tblCaption: 'Preview: old and new file name', checkAll: 'Select all', colOld: 'Current name', colNew: 'New name (editable)', colStatus: 'Status',
    empty: 'No files yet. Choose a folder above or drag files here.',
    keysHint: 'Tip: in the “New name” column, ↑ ↓ or Enter move to the next row, Esc resets the row.',
    helpTitle: 'Help', footer: 'Free and open source (MIT licence) · by', source: 'Source code on GitHub', download: 'Download the app', feedback: 'Report a bug',
    pasteTitle: 'Paste new names as a list', close: 'Close',
    pasteHint: 'One line per file, in preview order (ticked rows only). Without extension – it is kept. Empty line = leave the file unchanged.',
    pasteAsName: 'Use as {name} (pattern above stays active)', cancel: 'Cancel', apply: 'Apply', confirmTitle: 'Rename?',
    tok_name: 'Name', tok_nr: 'Number', tok_year: 'Year', tok_date: 'Date', tok_folder: 'Folder', tok_original: 'Original name',
    tokens: ['name', 'nr', 'year', 'date', 'folder', 'original'],
    modeNative: 'Desktop app: files are renamed directly.',
    modeFsa: 'Your browser can rename files directly. When you choose a folder it asks once for permission to edit.',
    modeReadonly: 'Your browser can only show files, not rename them. You can still set everything up and download a script that does the renaming – or use Chrome/Edge or the desktop app.',
    modeFilesOnly: 'The browser cannot rename single or dropped files – preview, CSV and script only. Use “Choose folder” to rename directly.',
    st_same: 'unchanged', st_ok: 'will be renamed', st_manual: 'by hand', st_done: '✓ renamed', st_empty: '✗ empty name', st_invalid: '✗ forbidden character \\ / : * ? " < > |',
    st_trailing: '✗ ends with dot/space', st_reserved: '✗ reserved name', st_long: '✗ too long', st_dup: '✗ duplicate name', st_failed: '✗ error: {0}',
    sumFiles: 'files', sumChanges: 'to rename', sumErrors: 'problems', sumManual: 'by hand',
    confirmText: '{0} files will be renamed. You can revert this afterwards with “Undo”.', confirmMore: '… and {0} more',
    renaming: 'Renaming … {0} of {1}', renamedOk: '{0} files renamed.', renamedErr: '{0} renamed, {1} failed (see status).', undoDone: 'Undone: {0} files.',
    noChanges: 'Nothing to rename.', fixErrors: 'Please fix or untick the {0} rows marked red first.',
    resetRow: 'Reset row', newNameFor: 'New name for {0}', includeRow: 'Rename {0}',
    csvLoaded: '{0} names taken from the CSV.', pasteApplied: '{0} names applied.', listing: 'Reading files … {0}',
    moreRows: 'Showing the first {0} of {1} rows; all ticked rows will be renamed.',
    errPermission: 'Permission to edit was not granted. Without it the browser can only show a preview.',
    errNoMove: 'This browser cannot rename the file. Please use the script or the desktop app.',
    scriptSaved: 'Script saved. Put it into the chosen folder and run it there.',
    version: 'Version {0}', loaded: '{0} files loaded.',
    help: `
<details class="help" open><summary>How it works</summary>
<ol><li><b>Choose folder</b> (or drag files in).</li>
<li>Under <b>New name pattern</b> set how names should look, e.g. <code>{year} - {name}</code> or <code>{nr} {name}</code>. Turn on tidy-up, replacements and capitalisation as needed.</li>
<li>Check the <b>preview</b>. You can edit single names right in the table – those rows then stay as typed, even if you change the rules above.</li>
<li><b>Rename now</b>. <b>Undo</b> brings the old names back.</li></ol></details>
<details class="help"><summary>Placeholders</summary><ul>
<li><code>{name}</code> – the current name after tidy-up and replacements (without extension)</li>
<li><code>{nr}</code> – running number in the chosen order (start, step and digits adjustable)</li>
<li><code>{year}</code> – year from the name, from the modified date, or typed in</li>
<li><code>{date}</code> – modified date as 2024-05-01</li>
<li><code>{folder}</code> – name of the folder the file is in</li>
<li><code>{original}</code> – the original name without any change</li></ul>
<p>German names like <code>{jahr}</code>, <code>{datum}</code>, <code>{ordner}</code> work too.</p></details>
<details class="help"><summary>A different year for every film</summary>
<p>If the year isn’t in the name, there are two quick ways: type it straight into the <b>New name</b> column, or use <b>Paste list</b> and paste one line per file, e.g. from a spreadsheet. With “Use as {name}” ticked each line is put into the pattern above.</p>
<p>For recurring lists: <b>Save CSV</b>, fill in the “new” column in Excel, and read it back with <b>Load CSV</b>.</p></details>
<details class="help"><summary>Which browser can do what?</summary>
<p><b>Chrome and Edge</b> (desktop) can rename directly after “Choose folder”. <b>Firefox and Safari</b> can only show a preview – there you download a small file with <b>Windows script</b> or <b>Linux/Mac script</b>, put it into the folder and run it. The <b>desktop app</b> (portable .exe for Windows, AppImage for Linux) can always rename directly and needs no installation.</p></details>
<details class="help"><summary>Safety</summary>
<p>Nothing is uploaded and nothing is deleted. Duplicate names, forbidden characters (<code>\\ / : * ? " &lt; &gt; |</code>) and reserved Windows names are detected and blocked beforehand. If two files swap names, this is handled automatically via a temporary name. The file extension is always kept.</p></details>`
  }
};
