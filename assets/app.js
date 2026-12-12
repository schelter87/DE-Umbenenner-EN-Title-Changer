/* Umbenenner / Title Changer – Oberfläche.
 * Quellen: Desktop-Programm (window.ubNative), Chrome/Edge (File System Access API) oder nur Vorschau (Dateiauswahl, Firefox, Safari).
 * Die Regeln selbst stehen in assets/rules.js (UB), die Texte in assets/i18n.js (UB_TEXT). */
(function () {
  'use strict';
  const VERSION = 'v1';   // gleich halten mit VERSION in sw.js
  const MAX_ROWS = 3000;  // so viele Zeilen werden höchstens angezeigt
  const $ = id => document.getElementById(id);
  const native = window.ubNative || null;
  const canPick = 'showDirectoryPicker' in window;
  const canMove = typeof FileSystemFileHandle !== 'undefined' && 'move' in FileSystemFileHandle.prototype;

  /* ---------- Einstellungen ---------- */
  const KEY = 'umbenenner-settings';
  let settings = {};
  try { settings = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
  let saveTimer = 0;
  function save() { clearTimeout(saveTimer); saveTimer = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (e) {} }, 300); }

  const clone = o => JSON.parse(JSON.stringify(o));
  let rules = Object.assign(clone(UB.DEFAULT_RULES), settings.rules || {});
  if (!Array.isArray(rules.replace) || !rules.replace.length) rules.replace = clone(UB.DEFAULT_RULES.replace);

  /* ---------- Sprache ---------- */
  const qLang = new URLSearchParams(location.search).get('lang');
  let lang = ['de', 'en'].includes(qLang) ? qLang : (settings.lang || ((navigator.language || 'de').toLowerCase().startsWith('de') ? 'de' : 'en'));
  let T = UB_TEXT[lang];
  const t = (k, ...a) => String(T[k] != null ? T[k] : (UB_TEXT.de[k] != null ? UB_TEXT.de[k] : k)).replace(/\{(\d)\}/g, (m, i) => a[i] != null ? a[i] : '');

  function applyLang() {
    T = UB_TEXT[lang];
    document.documentElement.lang = lang;
    document.title = lang === 'de' ? 'Umbenenner – viele Dateien auf einmal umbenennen | Title Changer' : 'Title Changer – rename many files at once | Umbenenner';
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    $('helpBody').innerHTML = T.help;
    document.querySelectorAll('input[name=lang]').forEach(r => { r.checked = r.value === lang; });
    renderTokens(); renderReplace(); updateModeNote(); renderTable(); setVersion();
  }

  /* ---------- Farbmodus und Zoom ---------- */
  const ZOOMS = [0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2];
  function setTheme(v) { document.documentElement.dataset.theme = v; settings.theme = v; save(); document.querySelectorAll('input[name=theme]').forEach(r => { r.checked = r.value === v; }); }
  function setZoom(z) {
    z = Math.min(2, Math.max(0.8, z)); settings.zoom = z; save();
    document.documentElement.style.setProperty('--z', z); $('zoomVal').textContent = Math.round(z * 100) + ' %';
  }
  function stepZoom(dir) { const z = settings.zoom || 1; let i = ZOOMS.findIndex(x => x >= z - 0.001); if (i < 0) i = ZOOMS.length - 1; setZoom(ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, i + dir))]); }

  /* ---------- Zustand ---------- */
  let rows = [];          // alle geladenen Dateien
  let view = [];          // gefiltert und sortiert
  let source = 'none';    // none | native | fsa | files
  let lastOps = null;     // für „Rückgängig“
  let busy = false;
  let nextId = 1;

  function updateModeNote() {
    const el = $('modeNote');
    let text, warn = false;
    if (native) text = t('modeNative');
    else if (source === 'files') { text = t('modeFilesOnly'); warn = true; }
    else if (canPick && canMove) text = t('modeFsa');
    else { text = t('modeReadonly'); warn = true; }
    el.textContent = text; el.classList.toggle('warn', warn);
    const can = canRename();
    $('doRename').setAttribute('aria-disabled', String(!can));
  }
  const canRename = () => source === 'native' || (source === 'fsa' && canMove);

  function message(text, isWarn) {
    const el = $('msg'); el.hidden = !text; el.textContent = text || ''; el.classList.toggle('warn', !!isWarn);
  }

  /* ---------- Dateien laden ---------- */
  function setRows(list, src) {
    rows = list.map(f => Object.assign({ id: nextId++, checked: true, manual: null, manualExt: null, nameOverride: null, done: false, failed: null }, f));
    source = src; lastOps = null; $('undo').hidden = true;
    message(rows.length ? t('loaded', rows.length) : '');
    updateModeNote(); refreshView();
  }

  async function pickFolder() {
    const recursive = $('recursive').checked;
    try {
      if (native) {
        const dir = await native.pickFolder(); if (!dir) return;
        message(t('listing', ''));
        const res = await native.list(dir, recursive);
        if (res.error) { message(res.error, true); return; }
        setRows(res.files, 'native');
      } else if (canPick) {
        const dir = await window.showDirectoryPicker({ id: 'umbenenner', mode: canMove ? 'readwrite' : 'read' });
        message(t('listing', ''));
        const out = []; await walkHandle(dir, '', recursive, out);
        setRows(out, canMove ? 'fsa' : 'files');
      } else {
        // Firefox / Safari: Ordner über <input webkitdirectory> – nur Vorschau und Skript
        const inp = document.createElement('input'); inp.type = 'file'; inp.webkitdirectory = true; inp.multiple = true;
        inp.addEventListener('change', () => {
          const out = [];
          for (const f of inp.files) {
            const parts = (f.webkitRelativePath || f.name).split('/'); parts.shift(); // gewählten Ordner selbst weglassen
            const name = parts.pop(); const folder = parts.join('/');
            if (!recursive && folder) continue;
            out.push({ name, folder, size: f.size, mtime: f.lastModified });
          }
          setRows(out, 'files');
        });
        inp.click();
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      message(e && e.name === 'NotAllowedError' ? t('errPermission') : String(e && e.message || e), true);
    }
  }
  async function walkHandle(dir, prefix, recursive, out) {
    for await (const h of dir.values()) {
      if (h.kind === 'file') {
        let size = 0, mtime = 0; try { const f = await h.getFile(); size = f.size; mtime = f.lastModified; } catch (e) {}
        out.push({ name: h.name, folder: prefix, size, mtime, handle: h });
        if (out.length % 200 === 0) message(t('listing', out.length));
      } else if (recursive) await walkHandle(h, prefix ? prefix + '/' + h.name : h.name, recursive, out);
    }
  }
  function fromFileList(files) {
    setRows([...files].map(f => ({ name: f.name, folder: '', size: f.size, mtime: f.lastModified })), 'files');
  }

  async function onDrop(ev) {
    ev.preventDefault(); $('drop').classList.remove('on');
    const dt = ev.dataTransfer; if (!dt) return;
    const recursive = $('recursive').checked;
    try {
      if (native) {
        const paths = [...dt.files].map(f => native.pathForFile(f)).filter(Boolean);
        if (!paths.length) return;
        const res = await native.listPaths(paths, recursive);
        if (res.error) { message(res.error, true); return; }
        setRows(res.files, 'native'); return;
      }
      const items = [...dt.items].filter(i => i.kind === 'file');
      if (items.length && 'getAsFileSystemHandle' in DataTransferItem.prototype && canMove) {
        const handles = (await Promise.all(items.map(i => i.getAsFileSystemHandle()))).filter(Boolean);
        const out = [];
        for (const h of handles) {
          if (h.kind === 'directory') {
            if ((await h.requestPermission({ mode: 'readwrite' })) !== 'granted') { message(t('errPermission'), true); return; }
            await walkHandle(h, handles.length > 1 ? h.name : '', recursive, out);
          } else {
            let size = 0, mtime = 0; try { const f = await h.getFile(); size = f.size; mtime = f.lastModified; } catch (e) {}
            out.push({ name: h.name, folder: '', size, mtime, handle: h });
          }
        }
        setRows(out, 'fsa'); return;
      }
      // Ohne Schreibzugriff: Ordner über webkitGetAsEntry auflisten
      const entries = items.map(i => i.webkitGetAsEntry && i.webkitGetAsEntry()).filter(Boolean);
      if (!entries.length) { fromFileList(dt.files); return; }
      const out = [];
      const single = entries.length === 1 && entries[0].isDirectory;
      async function walk(entry, folder) {
        if (entry.isFile) {
          const f = await new Promise(res => entry.file(res, () => res(null)));
          out.push({ name: entry.name, folder, size: f ? f.size : 0, mtime: f ? f.lastModified : 0 });
        } else if (entry.isDirectory) {
          const reader = entry.createReader(); let batch;
          const sub = folder === null ? '' : (folder ? folder + '/' : '') + entry.name;
          do { batch = await new Promise(res => reader.readEntries(res, () => res([]))); for (const e of batch) if (e.isFile || recursive) await walk(e, sub); } while (batch.length);
        }
      }
      for (const e of entries) await walk(e, single ? null : '');
      setRows(out, 'files');
    } catch (e) { message(String(e && e.message || e), true); }
  }

  /* ---------- Ansicht: filtern, sortieren, berechnen ---------- */
  function typeFilter() {
    const list = $('filter').value.split(/[,;\s]+/).map(s => s.trim().replace(/^\*?\./, '').toLowerCase()).filter(Boolean);
    return list.length ? n => { const e = UB.splitExt(n)[1].slice(1).toLowerCase(); return list.includes(e); } : () => true;
  }
  function sorter() {
    const mode = $('sort').value;
    const plain = new Intl.Collator(lang, { sensitivity: 'base' });
    const nat = new Intl.Collator(lang, { sensitivity: 'base', numeric: true });
    const byName = (c) => (a, b) => c.compare(a.folder, b.folder) || c.compare(a.name, b.name);
    switch (mode) {
      case 'name-desc': return (a, b) => byName(plain)(b, a);
      case 'natural': return byName(nat);
      case 'date': return (a, b) => (a.mtime - b.mtime) || byName(nat)(a, b);
      case 'date-desc': return (a, b) => (b.mtime - a.mtime) || byName(nat)(a, b);
      case 'size': return (a, b) => (a.size - b.size) || byName(nat)(a, b);
      default: return byName(plain);
    }
  }
  function refreshView() {
    const ok = typeFilter();
    view = rows.filter(r => ok(r.name)).sort(sorter());
    const inView = new Set(view);
    rows.forEach(r => { r.inView = inView.has(r); });
    renderTable();
  }
  // Berechnet alle Zeilen; Dateien außerhalb des Filters behalten ihren Namen, zählen aber für doppelte Namen mit.
  function computeAll() {
    for (const r of rows) r.active = r.inView && r.checked;
    const others = rows.filter(r => !r.inView);
    return UB.compute(view.concat(others), rules);
  }

  /* ---------- Tabelle ---------- */
  let rowEls = new Map();
  function renderTable() {
    const tb = $('tbody'); tb.textContent = ''; rowEls = new Map();
    $('empty').hidden = view.length > 0;
    const frag = document.createDocumentFragment();
    view.slice(0, MAX_ROWS).forEach((r, i) => {
      const tr = document.createElement('tr'); tr.dataset.id = r.id;
      const label = (r.folder ? r.folder + '/' : '') + r.name;
      tr.innerHTML = '<td class="c-chk"><input type="checkbox"></td><td class="c-nr"></td><td class="c-old"></td>' +
        '<td class="c-new"><div class="newname"><input type="text" spellcheck="false" autocomplete="off"><span class="ext"></span><button type="button" class="reset">↺</button></div></td>' +
        '<td class="c-st"><span class="st"></span></td>';
      const [chk, inp, ext, reset, st] = [tr.querySelector('.c-chk input'), tr.querySelector('.newname input'), tr.querySelector('.ext'), tr.querySelector('.reset'), tr.querySelector('.st')];
      chk.checked = r.checked; chk.setAttribute('aria-label', t('includeRow', label));
      tr.children[1].textContent = i + 1;
      const old = tr.children[2];
      if (r.folder) { const d = document.createElement('span'); d.className = 'dir'; d.textContent = r.folder + '/'; old.appendChild(d); }
      old.appendChild(document.createTextNode(r.name));
      inp.setAttribute('aria-label', t('newNameFor', label));
      reset.setAttribute('aria-label', t('resetRow')); reset.title = t('resetRow');
      rowEls.set(r.id, { tr, chk, inp, ext, reset, st });
      frag.appendChild(tr);
    });
    tb.appendChild(frag);
    if (view.length > MAX_ROWS) {
      const tr = document.createElement('tr'); tr.innerHTML = '<td colspan="5" class="more"></td>';
      tr.firstChild.textContent = t('moreRows', MAX_ROWS, view.length); tb.appendChild(tr);
    }
    update();
  }
  // Werte in der Tabelle auffrischen, ohne sie neu aufzubauen (Eingabefeld mit Fokus bleibt unberührt)
  function update() {
    const res = computeAll();
    const focused = document.activeElement;
    for (const r of view) {
      const el = rowEls.get(r.id); if (!el) continue;
      const active = r.active && !r.done && !r.failed;
      const base = active ? r.newBase : UB.splitExt(r.name)[0];
      const ext = active ? r.newExt : UB.splitExt(r.name)[1];
      if (el.inp !== focused && el.inp.value !== base) el.inp.value = base;
      el.inp.disabled = !r.checked;
      el.ext.textContent = ext;
      el.reset.hidden = r.manual == null && r.nameOverride == null;
      el.tr.classList.toggle('manual', r.manual != null);
      el.tr.classList.toggle('off', !r.checked);
      el.chk.checked = r.checked;
      const s = r.status || 'same';
      el.st.className = 'st ' + (UB.ERRORS.includes(s) || s === 'failed' ? 'st-err' : 'st-' + s);
      el.st.textContent = s === 'failed' ? t('st_failed', r.failed) : t('st_' + s);
      el.inp.setAttribute('aria-invalid', String(UB.ERRORS.includes(s)));
    }
    const manual = view.filter(r => r.active && r.manual != null && r.status !== 'same').length;
    const sum = $('summary');
    sum.innerHTML = '';
    const add = (n, k, bad) => { const s = document.createElement('span'); if (bad) s.className = 'bad'; const b = document.createElement('b'); b.textContent = n; s.append(b, t(k)); sum.appendChild(s); };
    if (view.length) {
      add(view.length, 'sumFiles'); add(res.changes.length, 'sumChanges');
      if (manual) add(manual, 'sumManual');
      if (res.errors.length) add(res.errors.length, 'sumErrors', true);
    }
    const re = res.regexErrors[0];
    $('regexError').textContent = re ? t('regexErr', re.find, re.error) : '';
    $('checkAll').checked = view.length > 0 && view.every(r => r.checked);
    $('checkAll').indeterminate = view.some(r => r.checked) && !view.every(r => r.checked);
    return res;
  }
  function rulesChanged() {
    for (const r of rows) { r.done = false; r.failed = null; }
    settings.rules = rules; save(); update();
  }

  /* ---------- Regeln: Bedienelemente ---------- */
  const RULE_INPUTS = ['template', 'nrStart', 'nrStep', 'nrPad', 'yearMode', 'yearFixed', 'caseMode', 'extCase'];
  const RULE_CHECKS = ['dupStart', 'cutNumbers', 'cutBrackets', 'underscores', 'tidy'];
  function syncRulesUI() {
    for (const k of RULE_INPUTS) $(k).value = rules[k] != null ? rules[k] : '';
    for (const k of RULE_CHECKS) $(k).checked = !!rules[k];
    $('yearFixed').hidden = rules.yearMode !== 'fixed';
    renderReplace();
  }
  function renderTokens() {
    const box = $('tokens'); box.textContent = '';
    for (const k of T.tokens) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'tok'; b.textContent = '{' + k + '}';
      b.title = t('tok_' + k); b.setAttribute('aria-label', t('tok_' + k) + ' {' + k + '}');
      b.addEventListener('click', () => {
        const inp = $('template'); const s = inp.selectionStart != null ? inp.selectionStart : inp.value.length, e = inp.selectionEnd != null ? inp.selectionEnd : s;
        inp.value = inp.value.slice(0, s) + '{' + k + '}' + inp.value.slice(e);
        inp.focus(); inp.setSelectionRange(s + k.length + 2, s + k.length + 2);
        inp.dispatchEvent(new Event('input'));
      });
      box.appendChild(b);
    }
  }
  function renderReplace() {
    const box = $('replaceList'); box.textContent = '';
    rules.replace.forEach((r, i) => {
      const d = document.createElement('div'); d.className = 'rep';
      d.innerHTML = '<input type="text" spellcheck="false" autocomplete="off"><input type="text" spellcheck="false" autocomplete="off"><button type="button" class="del">×</button>' +
        '<div class="opts"><label class="chk"><input type="checkbox"> <span></span></label><label class="chk"><input type="checkbox"> <span></span></label></div>';
      const [find, repl] = d.querySelectorAll('input[type=text]');
      const [rx, cs] = d.querySelectorAll('input[type=checkbox]');
      const [rxL, csL] = d.querySelectorAll('.opts span');
      find.value = r.find || ''; repl.value = r.repl || ''; rx.checked = !!r.regex; cs.checked = !!r.cs;
      find.placeholder = t('find'); repl.placeholder = t('repl');
      find.setAttribute('aria-label', t('find') + ' ' + (i + 1)); repl.setAttribute('aria-label', t('repl') + ' ' + (i + 1));
      rxL.textContent = t('regex'); csL.textContent = t('cs');
      const del = d.querySelector('.del'); del.setAttribute('aria-label', t('del') + ' ' + (i + 1)); del.title = t('del');
      find.addEventListener('input', () => { r.find = find.value; rulesChanged(); });
      repl.addEventListener('input', () => { r.repl = repl.value; rulesChanged(); });
      rx.addEventListener('change', () => { r.regex = rx.checked; rulesChanged(); });
      cs.addEventListener('change', () => { r.cs = cs.checked; rulesChanged(); });
      del.addEventListener('click', () => {
        rules.replace.splice(i, 1); if (!rules.replace.length) rules.replace.push({ find: '', repl: '', regex: false, cs: false });
        renderReplace(); rulesChanged();
        const f = $('replaceList').querySelectorAll('input[type=text]')[Math.max(0, (i - 1) * 2)]; if (f) f.focus();
      });
      box.appendChild(d);
    });
  }
  function applyPreset(p) {
    const y = lang === 'de' ? '{jahr}' : '{year}', dt = lang === 'de' ? '{datum}' : '{date}';
    if (p === 'clean') Object.assign(rules, { dupStart: true, cutNumbers: true, underscores: true, tidy: true });
    if (p === 'number') Object.assign(rules, { template: '{nr} - {name}', nrStart: 1, nrStep: 1, nrPad: 2 });
    if (p === 'yearFront') Object.assign(rules, { template: y + ' - {name}' });
    if (p === 'yearBack') Object.assign(rules, { template: '{name} (' + y + ')' });
    if (p === 'date') Object.assign(rules, { template: dt + ' {name}' });
    syncRulesUI(); rulesChanged();
  }

  /* ---------- Handänderungen, Liste, CSV ---------- */
  function setManualFromFull(r, full) {
    // Nur eine echte Endung (z. B. .mp4) abtrennen – „jagt Dr. No“ bleibt ganz
    let [b, e] = UB.splitExt(full);
    if (!/^\.[A-Za-z0-9]{1,6}$/.test(e)) { b = full; e = ''; }
    r.manual = b; r.manualExt = e || null;
    r.nameOverride = null; r.done = false; r.failed = null;
  }
  function pasteApply() {
    const lines = $('pasteText').value.replace(/\r/g, '').split('\n');
    if (lines.length && lines[lines.length - 1] === '') lines.pop();
    const asName = $('pasteAsName').checked;
    const targets = view.filter(r => r.checked);
    let n = 0;
    targets.forEach((r, i) => {
      if (i >= lines.length) return;
      const line = lines[i].trim();
      r.done = false; r.failed = null;
      if (!line) { r.manual = UB.splitExt(r.name)[0]; r.manualExt = UB.splitExt(r.name)[1]; r.nameOverride = null; return; }
      if (asName) { r.nameOverride = line; r.manual = null; r.manualExt = null; } else setManualFromFull(r, line);
      n++;
    });
    update(); message(t('pasteApplied', n));
  }
  function exportCsv() {
    computeAll();
    const head = lang === 'de' ? ['ordner', 'alt', 'neu'] : ['folder', 'old', 'new'];
    const data = [head].concat(view.map(r => [r.folder || '', r.name, r.target || r.name]));
    download(lang === 'de' ? 'umbenennen.csv' : 'rename.csv', UB.toCsv(data), 'text/csv');
  }
  async function importCsv(file) {
    const text = await file.text();
    const data = UB.parseCsv(text); if (!data.length) return;
    const h = data[0].map(x => x.trim().toLowerCase());
    let iF = h.findIndex(x => x === 'ordner' || x === 'folder'), iO = h.findIndex(x => x === 'alt' || x === 'old'), iN = h.findIndex(x => x === 'neu' || x === 'new');
    let body = data.slice(1);
    if (iO < 0 || iN < 0) { body = data; if (data[0].length >= 3) { iF = 0; iO = 1; iN = 2; } else { iF = -1; iO = 0; iN = 1; } }
    const map = new Map(rows.map(r => [((r.folder || '') + '/' + r.name).toLowerCase(), r]));
    const byName = new Map(rows.map(r => [r.name.toLowerCase(), r]));
    let n = 0;
    for (const line of body) {
      const old = (line[iO] || '').trim(), neu = (line[iN] || '').trim(); if (!old || !neu) continue;
      const r = iF >= 0 ? map.get(((line[iF] || '').trim() + '/' + old).toLowerCase()) : byName.get(old.toLowerCase());
      if (!r) continue;
      if (neu !== r.name) { setManualFromFull(r, neu); n++; }
    }
    update(); message(t('csvLoaded', n));
  }
  function download(name, text, type) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function plannedOps() { return view.filter(r => r.active && (r.status === 'ok' || r.status === 'manual')).map(r => ({ row: r, from: r.name, to: r.target })); }
  function scriptDownload(kind) {
    const res = computeAll(); update();
    if (res.errors.length) { message(t('fixErrors', res.errors.length), true); focusFirstError(); return; }
    const ops = plannedOps(); if (!ops.length) { message(t('noChanges'), true); return; }
    download(kind === 'ps' ? 'umbenennen.ps1' : 'umbenennen.sh', UB.script(ops, kind), kind === 'ps' ? 'text/plain' : 'application/x-sh');
    message(t('scriptSaved'));
  }
  function focusFirstError() {
    const r = view.find(x => UB.ERRORS.includes(x.status)); const el = r && rowEls.get(r.id);
    if (el) { el.inp.focus(); el.tr.scrollIntoView({ block: 'center' }); }
  }

  /* ---------- Umbenennen ---------- */
  function renameFn() {
    if (source === 'native') return async (row, n) => {
      const r = await native.rename(row.abs, n);
      if (!r || !r.ok) throw new Error(r && r.error || 'Fehler');
      row.abs = r.path;
    };
    return async (row, n) => {
      if (!row.handle || !row.handle.move) throw new Error(t('errNoMove'));
      await row.handle.move(n);
    };
  }
  async function run(ops, isUndo) {
    busy = true; const prog = $('progress'); prog.hidden = false; const bar = prog.firstElementChild; bar.style.width = '0';
    document.querySelectorAll('#doRename, #undo').forEach(b => b.disabled = true);
    try {
      const results = await UB.execute(ops, renameFn(), (i, n) => { bar.style.width = Math.round(i / n * 100) + '%'; message(t('renaming', i, n)); });
      const good = [];
      for (const x of results) {
        const r = x.op.row;
        if (x.ok) { r.name = x.op.to; r.manual = null; r.manualExt = null; r.nameOverride = null; r.done = !isUndo; r.failed = null; good.push({ row: r, from: x.op.from, to: x.op.to }); }
        else { r.failed = x.error; if (x.op.cur && x.op.cur !== r.name) r.name = x.op.cur; }
      }
      const bad = results.length - good.length;
      if (isUndo) { lastOps = null; message(t('undoDone', good.length), bad > 0); }
      else { lastOps = good.length ? good : null; message(bad ? t('renamedErr', good.length, bad) : t('renamedOk', good.length), bad > 0); }
      $('undo').hidden = !lastOps;
      refreshView();
      if (native) native.log((isUndo ? 'Rückgängig: ' : 'Umbenannt: ') + good.length + ' ok, ' + bad + ' Fehler');
    } finally {
      busy = false; prog.hidden = true;
      document.querySelectorAll('#doRename, #undo').forEach(b => b.disabled = false);
    }
  }
  async function doRename() {
    if (busy) return;
    if (!canRename()) { message(source === 'files' ? t('modeFilesOnly') : t('modeReadonly'), true); return; }
    const res = computeAll(); update();
    if (res.errors.length) { message(t('fixErrors', res.errors.length), true); focusFirstError(); return; }
    const ops = plannedOps(); if (!ops.length) { message(t('noChanges'), true); return; }
    $('confirmText').textContent = t('confirmText', ops.length);
    const ul = $('confirmList'); ul.textContent = '';
    ops.slice(0, 40).forEach(o => { const li = document.createElement('li'); li.textContent = o.from + '  →  ' + o.to; ul.appendChild(li); });
    if (ops.length > 40) { const li = document.createElement('li'); li.textContent = t('confirmMore', ops.length - 40); ul.appendChild(li); }
    const dlg = $('dlgConfirm');
    dlg.returnValue = ''; dlg.showModal();
    dlg.addEventListener('close', function once() {
      dlg.removeEventListener('close', once);
      if (dlg.returnValue === 'ok') run(ops, false);
    });
  }
  function undo() {
    if (busy || !lastOps) return;
    run(lastOps.slice().reverse().map(o => ({ row: o.row, from: o.to, to: o.from })), true);
  }

  /* ---------- Version ---------- */
  async function setVersion() {
    let s = t('version', VERSION);
    if (native) { try { s += ' · App ' + await native.version(); } catch (e) {} }
    $('version').textContent = s;
  }

  /* ---------- Ereignisse ---------- */
  document.querySelectorAll('input[name=theme]').forEach(r => r.addEventListener('change', () => setTheme(r.value)));
  document.querySelectorAll('input[name=lang]').forEach(r => r.addEventListener('change', () => {
    lang = r.value; settings.lang = lang; save(); message('');
    const u = new URL(location.href); u.searchParams.set('lang', lang); try { history.replaceState(null, '', u); } catch (e) {}
    applyLang();
  }));
  $('zoomIn').addEventListener('click', () => stepZoom(1));
  $('zoomOut').addEventListener('click', () => stepZoom(-1));

  $('pickFolder').addEventListener('click', pickFolder);
  $('pickFiles').addEventListener('change', e => { if (e.target.files.length) fromFileList(e.target.files); e.target.value = ''; });
  const drop = $('drop');
  ['dragenter', 'dragover'].forEach(ev => document.addEventListener(ev, e => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) { e.preventDefault(); drop.classList.add('on'); } }));
  document.addEventListener('dragleave', e => { if (!e.relatedTarget) drop.classList.remove('on'); });
  document.addEventListener('drop', onDrop);

  $('filter').addEventListener('input', refreshView);
  $('sort').addEventListener('change', refreshView);
  for (const k of RULE_INPUTS) $(k).addEventListener('input', () => {
    const v = $(k).value; rules[k] = ['nrStart', 'nrStep', 'nrPad'].includes(k) ? (v === '' ? '' : +v) : v;
    if (k === 'yearMode') $('yearFixed').hidden = v !== 'fixed';
    rulesChanged();
  });
  for (const k of RULE_CHECKS) $(k).addEventListener('change', () => { rules[k] = $(k).checked; rulesChanged(); });
  $('addReplace').addEventListener('click', () => {
    rules.replace.push({ find: '', repl: '', regex: false, cs: false }); renderReplace();
    const ins = $('replaceList').querySelectorAll('input[type=text]'); ins[ins.length - 2].focus();
  });
  $('preset').addEventListener('change', e => { if (e.target.value) applyPreset(e.target.value); e.target.value = ''; });
  $('resetRules').addEventListener('click', () => { rules = clone(UB.DEFAULT_RULES); syncRulesUI(); rulesChanged(); });

  // Tabelle: Haken, Eingaben, Tastatur
  const tbody = $('tbody');
  const rowOf = el => { const tr = el.closest('tr'); const id = tr && +tr.dataset.id; return rows.find(r => r.id === id); };
  tbody.addEventListener('change', e => {
    if (e.target.matches('.c-chk input')) { const r = rowOf(e.target); r.checked = e.target.checked; update(); }
  });
  tbody.addEventListener('input', e => {
    if (!e.target.matches('.newname input')) return;
    const r = rowOf(e.target);
    if (r.manual == null) r.manualExt = r.newExt != null ? r.newExt : UB.splitExt(r.name)[1];
    r.manual = e.target.value; r.nameOverride = null; r.done = false; r.failed = null;
    update();
  });
  tbody.addEventListener('click', e => {
    const b = e.target.closest('.reset'); if (!b) return;
    const r = rowOf(b); r.manual = null; r.manualExt = null; r.nameOverride = null; update();
    rowEls.get(r.id).inp.focus();
  });
  tbody.addEventListener('keydown', e => {
    if (!e.target.matches('.newname input')) return;
    const tr = e.target.closest('tr');
    const go = sib => { let n = tr[sib]; while (n && !n.querySelector('.newname input:not([disabled])')) n = n[sib]; if (n) { const i = n.querySelector('.newname input'); i.focus(); i.select(); } };
    if (e.key === 'ArrowDown' || (e.key === 'Enter' && !e.shiftKey)) { e.preventDefault(); go('nextElementSibling'); }
    else if (e.key === 'ArrowUp' || (e.key === 'Enter' && e.shiftKey)) { e.preventDefault(); go('previousElementSibling'); }
    else if (e.key === 'Escape') { const r = rowOf(e.target); r.manual = null; r.manualExt = null; r.nameOverride = null; e.target.blur(); update(); e.target.focus(); }
  });
  tbody.addEventListener('focusout', e => { if (e.target.matches('.newname input')) update(); });
  $('checkAll').addEventListener('change', e => { view.forEach(r => { r.checked = e.target.checked; }); update(); });

  $('doRename').addEventListener('click', doRename);
  $('undo').addEventListener('click', undo);
  $('pasteList').addEventListener('click', () => { $('pasteText').value = ''; $('dlgPaste').returnValue = ''; $('dlgPaste').showModal(); $('pasteText').focus(); });
  $('dlgPaste').addEventListener('close', () => { if ($('dlgPaste').returnValue === 'ok') pasteApply(); });
  $('importCsv').addEventListener('change', e => { const f = e.target.files[0]; if (f) importCsv(f); e.target.value = ''; });
  $('exportCsv').addEventListener('click', exportCsv);
  $('scriptPs').addEventListener('click', () => scriptDownload('ps'));
  $('scriptSh').addEventListener('click', () => scriptDownload('sh'));
  $('clearManual').addEventListener('click', () => { rows.forEach(r => { r.manual = null; r.manualExt = null; r.nameOverride = null; }); update(); });

  /* ---------- Start ---------- */
  setTheme(settings.theme || 'auto');
  setZoom(settings.zoom || 1);
  syncRulesUI();
  if (native) { $('pickFilesLbl').hidden = true; }
  applyLang();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  // Für Tests im Browser
  window.UBApp = { setRows, get rows() { return rows; }, update };
})();
