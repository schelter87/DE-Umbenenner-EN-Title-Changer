/* Umbenenner / Title Changer – Regeln ohne Oberfläche.
 * Berechnet neue Namen, prüft sie und führt Umbenennungen in sicherer Reihenfolge aus.
 * Läuft im Browser (window.UB) und in Node (module.exports, für Tests). */
(function (root) {
  'use strict';

  const INVALID = /[\\/:*?"<>|\u0000-\u001f]/;
  const RESERVED = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/i;
  const MAX_LEN = 255;
  const ERRORS = ['empty', 'invalid', 'trailing', 'reserved', 'long', 'dup'];

  const DEFAULT_RULES = {
    template: '{name}',
    replace: [{ find: '', repl: '', regex: false, cs: false }],
    dupStart: false,      // „X-X - Titel“ → „X - Titel“
    cutNumbers: false,    // lange Zahlen am Ende entfernen (ab 6 Ziffern)
    cutBrackets: false,   // (…) und […] entfernen
    underscores: false,   // _ und . zu Leerzeichen
    tidy: true,           // doppelte Leerzeichen und Trennzeichen am Rand entfernen
    caseMode: 'keep',     // keep | lower | upper | title | sentence
    extCase: 'keep',      // keep | lower | upper
    nrStart: 1, nrStep: 1, nrPad: 2,
    yearMode: 'name',     // name | date | fixed
    yearFixed: ''
  };

  function splitExt(name) {
    const i = name.lastIndexOf('.');
    return i > 0 && i < name.length - 1 ? [name.slice(0, i), name.slice(i)] : [name, ''];
  }
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pad = (n, w) => { const s = String(Math.abs(n)); return (n < 0 ? '-' : '') + (s.length >= w ? s : '0'.repeat(w - s.length) + s); };
  const isoDate = ms => { if (!ms) return ''; const d = new Date(ms); return d.getFullYear() + '-' + pad(d.getMonth() + 1, 2) + '-' + pad(d.getDate(), 2); };

  function titleCase(s) { return s.toLowerCase().replace(/(^|[\s\-_(\[])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()); }
  function sentenceCase(s) { const l = s.toLowerCase(); const i = l.search(/\p{L}/u); return i < 0 ? l : l.slice(0, i) + l[i].toUpperCase() + l.slice(i + 1); }

  function tidy(s) {
    return s.replace(/\s+/g, ' ')
      .replace(/(\s*-\s*){2,}/g, ' - ')
      .replace(/\(\s*\)|\[\s*\]/g, '')
      .replace(/\s+([,.)\]])/g, '$1')
      .replace(/^[\s\-_,]+|[\s\-_,]+$/g, '')
      .replace(/\s+/g, ' ').trim();
  }

  // Ein Suchen-und-Ersetzen-Schritt. Ungültiger regulärer Ausdruck → Fehlertext statt Absturz.
  function makeReplacers(list) {
    const out = [];
    for (const r of list || []) {
      if (!r || !r.find) continue;
      try {
        const re = new RegExp(r.regex ? r.find : esc(r.find), r.cs ? 'gu' : 'giu');
        out.push(s => s.replace(re, r.regex ? (r.repl || '') : () => r.repl || ''));
      } catch (e) { out.push({ error: String(e.message || e), find: r.find }); }
    }
    return out;
  }

  // Erstes Jahr 1900–2099 im Namen
  function yearFromName(s) { const m = /(?:^|\D)((?:19|20)\d{2})(?!\d)/.exec(s); return m ? m[1] : ''; }

  /* Neuen Namen für eine Datei berechnen.
   * file: { name, folder, mtime }  ctx: { nr, replacers }  → neuer Grundname (ohne Endung) und Endung */
  function apply(file, rules, ctx) {
    const [base, ext] = splitExt(file.name);
    let s = base;
    if (file.nameOverride != null) s = file.nameOverride;   // aus „Liste einfügen“ als {name}
    else {
      for (const f of ctx.replacers) if (typeof f === 'function') s = f(s);
      if (rules.dupStart) s = s.replace(/^(.{3,}?)[\s\-_.]*\1(?=$|[\s\-_.])/u, '$1');
      if (rules.cutNumbers) s = s.replace(/[\s\-_.]*\d{6,}$/, '');
      if (rules.cutBrackets) s = s.replace(/\s*[([][^()[\]]*[)\]]/g, '');
      if (rules.underscores) s = s.replace(/_+/g, ' ').replace(/(?<=\S)\.+(?=\S)(?<!\d\.(?=\d))/g, ' ');   // „Dr. No“ und „1.5“ bleiben
    }
    let year = '';
    if (rules.yearMode === 'fixed') year = String(rules.yearFixed || '').trim();
    else if (rules.yearMode === 'date') year = file.mtime ? String(new Date(file.mtime).getFullYear()) : '';
    else year = yearFromName(base);
    const folder = (file.folder || '').split('/').pop() || '';
    const nr = ctx.nr == null ? '' : pad(ctx.nr, Math.max(1, Math.min(9, +rules.nrPad || 1)));
    const tpl = rules.template && rules.template.trim() ? rules.template : '{name}';
    const tokens = {
      name: s, nr, nummer: nr, jahr: year, year, datum: isoDate(file.mtime), date: isoDate(file.mtime),
      ordner: folder, folder, original: base
    };
    s = tpl.replace(/\{(\w+)\}/g, (m, k) => Object.prototype.hasOwnProperty.call(tokens, k.toLowerCase()) ? tokens[k.toLowerCase()] : m);
    if (rules.caseMode === 'lower') s = s.toLowerCase();
    else if (rules.caseMode === 'upper') s = s.toUpperCase();
    else if (rules.caseMode === 'title') s = titleCase(s);
    else if (rules.caseMode === 'sentence') s = sentenceCase(s);
    if (rules.tidy) s = tidy(s);
    let e = ext;
    if (rules.extCase === 'lower') e = e.toLowerCase(); else if (rules.extCase === 'upper') e = e.toUpperCase();
    return { base: s, ext: e };
  }

  // Ist der Name als Dateiname erlaubt (Windows-Regeln, gelten dann auch überall sonst)?
  function checkName(full) {
    if (!full || !full.trim()) return 'empty';
    if (INVALID.test(full)) return 'invalid';
    if (/[ .]$/.test(full)) return 'trailing';
    if (RESERVED.test(splitExt(full)[0]) || RESERVED.test(full)) return 'reserved';
    if (full.length > MAX_LEN) return 'long';
    return '';
  }

  /* Alle Zeilen berechnen und prüfen.
   * rows: [{ name, folder, mtime, active, manual (Grundname oder null), done }]
   * Ergebnis je Zeile: row.target (vollständiger neuer Name), row.status
   * status: same | ok | manual | done | empty | invalid | trailing | reserved | long | dup */
  function compute(rows, rules) {
    const replacers = makeReplacers(rules.replace);
    const regexErrors = replacers.filter(r => typeof r !== 'function');
    let nr = +rules.nrStart || 0; const step = Number.isFinite(+rules.nrStep) && +rules.nrStep !== 0 ? +rules.nrStep : 1;
    for (const r of rows) {
      if (!r.active) { r.target = r.name; r.status = 'same'; continue; }
      if (r.done) { r.target = r.name; r.status = 'done'; nr += step; continue; }
      if (r.failed) { r.target = r.name; r.status = 'failed'; nr += step; continue; }
      const ext = splitExt(r.name)[1];
      let base, e;
      if (r.manual != null) { base = r.manual; e = r.manualExt != null ? r.manualExt : ext; }
      else ({ base, ext: e } = apply(r, rules, { nr, replacers }));
      nr += step;
      r.newBase = base; r.newExt = e;
      r.target = base + e;
      const err = checkName(r.target);
      r.status = err || (r.target === r.name ? 'same' : (r.manual != null ? 'manual' : 'ok'));
    }
    // Doppelte Namen im selben Ordner (ohne Groß-/Kleinschreibung, wie unter Windows)
    const seen = new Map();
    for (const r of rows) {
      const k = (r.folder || '') + '/' + r.target.toLowerCase();
      if (!seen.has(k)) seen.set(k, []);
      seen.get(k).push(r);
    }
    for (const list of seen.values()) if (list.length > 1) for (const r of list) if (r.active && r.status !== 'same' && r.status !== 'done') r.status = 'dup';
    const changes = rows.filter(r => r.active && (r.status === 'ok' || r.status === 'manual'));
    const errors = rows.filter(r => ERRORS.includes(r.status));
    return { changes, errors, regexErrors };
  }

  /* Umbenennen in sicherer Reihenfolge.
   * ops: [{ row, from, to }]  renameFn(row, newName) → Promise (wirft bei Fehler)
   * Zeigt ein Ziel auf einen Namen, der selbst gerade umbenannt wird (Tausch a↔b, nur Groß-/Kleinschreibung),
   * geht die Datei erst über einen vorübergehenden Namen. */
  async function execute(ops, renameFn, onStep) {
    const key = (folder, n) => (folder || '') + '/' + n.toLowerCase();
    const sources = new Set(ops.map(o => key(o.row.folder, o.from)));
    const stamp = Date.now().toString(36);
    const results = [];
    let i = 0, done = 0;
    for (const op of ops) {
      op.cur = op.from;
      if (sources.has(key(op.row.folder, op.to))) {
        const tmp = '~ub-' + stamp + '-' + (i++) + splitExt(op.from)[1];
        try { await renameFn(op.row, tmp); op.cur = tmp; }
        catch (e) { op.error = String(e && e.message || e); }
      }
    }
    for (const op of ops) {
      if (op.error) { results.push({ op, ok: false, error: op.error }); continue; }
      try { await renameFn(op.row, op.to); op.cur = op.to; results.push({ op, ok: true }); }
      catch (e) {
        const error = String(e && e.message || e);
        if (op.cur !== op.from) { try { await renameFn(op.row, op.from); op.cur = op.from; } catch (e2) {} }
        results.push({ op, ok: false, error });
      }
      if (onStep) onStep(++done, ops.length);
    }
    return results;
  }

  /* Skript zum Umbenennen (für Browser ohne Schreibzugriff): PowerShell oder Bash */
  function script(ops, kind) {
    const key = (folder, n) => (folder || '') + '/' + n.toLowerCase();
    const sources = new Set(ops.map(o => key(o.row.folder, o.from)));
    const rel = (folder, n) => (folder ? folder + '/' : '') + n;
    const lines = [];
    const tmps = [];
    let i = 0;
    const stamp = Date.now().toString(36);
    if (kind === 'ps') {
      const q = s => "'" + s.replace(/'/g, "''").replace(/\//g, '\\') + "'";
      lines.push('# Umbenenner / Title Changer – ' + ops.length + ' Dateien', '# Ins Hauptverzeichnis der Dateien legen und mit Rechtsklick → „Mit PowerShell ausführen“ starten.',
        '$ErrorActionPreference = \'Continue\'', 'Set-Location -LiteralPath $PSScriptRoot', '');
      for (const o of ops) {
        let from = o.from;
        if (sources.has(key(o.row.folder, o.to))) { const t = '~ub-' + stamp + '-' + (i++) + splitExt(o.from)[1]; lines.push('Rename-Item -LiteralPath ' + q(rel(o.row.folder, from)) + ' -NewName ' + q(t)); from = t; }
        tmps.push([o, from]);
      }
      for (const [o, from] of tmps) lines.push('Rename-Item -LiteralPath ' + q(rel(o.row.folder, from)) + ' -NewName ' + q(o.to));
      lines.push('', "Write-Host 'Fertig.'", "Read-Host 'Enter zum Schließen'");
      return '﻿' + lines.join('\r\n') + '\r\n';
    }
    const q = s => "'" + s.replace(/'/g, "'\\''") + "'";
    lines.push('#!/usr/bin/env bash', '# Umbenenner / Title Changer – ' + ops.length + ' Dateien', 'cd "$(dirname "$0")" || exit 1', '');
    for (const o of ops) {
      let from = o.from;
      if (sources.has(key(o.row.folder, o.to))) { const t = '~ub-' + stamp + '-' + (i++) + splitExt(o.from)[1]; lines.push('mv -n -- ' + q(rel(o.row.folder, from)) + ' ' + q(rel(o.row.folder, t))); from = t; }
      tmps.push([o, from]);
    }
    for (const [o, from] of tmps) lines.push('mv -n -- ' + q(rel(o.row.folder, from)) + ' ' + q(rel(o.row.folder, o.to)));
    lines.push('echo Fertig.');
    return lines.join('\n') + '\n';
  }

  /* CSV (Semikolon, Excel-freundlich) */
  function csvCell(s) { s = String(s == null ? '' : s); return /[;"\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  function toCsv(rows) { return '﻿' + rows.map(r => r.map(csvCell).join(';')).join('\r\n') + '\r\n'; }
  function parseCsv(text) {
    text = text.replace(/^﻿/, '');
    const first = text.split(/\r?\n/, 1)[0];
    const sep = (first.match(/;/g) || []).length >= (first.match(/,/g) || []).length ? ';' : (first.includes('\t') ? '\t' : ',');
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"') q = true;
      else if (c === sep || c === '\t' && sep === '\t') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(r => r.some(x => x.trim()));
  }

  const UB = { DEFAULT_RULES, ERRORS, splitExt, apply, compute, checkName, execute, script, toCsv, parseCsv, makeReplacers, tidy, yearFromName };
  if (typeof module !== 'undefined' && module.exports) module.exports = UB; else root.UB = UB;
})(typeof window !== 'undefined' ? window : globalThis);
