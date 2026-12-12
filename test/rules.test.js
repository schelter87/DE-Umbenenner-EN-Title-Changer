// Tests für assets/rules.js – Aufruf: node --test test/rules.test.js
const test = require('node:test');
const assert = require('node:assert');
const UB = require('../assets/rules.js');
const ctx = r => ({ nr: 1, replacers: UB.makeReplacers(r.replace) });
const name = (n, extra) => { const r = Object.assign({}, UB.DEFAULT_RULES, extra); return UB.apply({ name: n, mtime: Date.UTC(2024, 4, 1) }, r, ctx(r)); };

test('Aufräumen: doppelter Anfang und Zahl am Ende', () => {
  assert.strictEqual(name('James Bond 007-James Bond 007 - Skyfall-0323082276.mp4', { dupStart: true, cutNumbers: true }).base, 'James Bond 007 - Skyfall');
});
test('Punkte: „Dr. No“ und „1.5“ bleiben', () => {
  assert.strictEqual(name('jagt Dr. No.mp4', { underscores: true }).base, 'jagt Dr. No');
  assert.strictEqual(name('Mein.Film_v1.5.mkv', { underscores: true }).base, 'Mein Film v1.5');
});
test('Platzhalter und leeres Jahr', () => {
  assert.strictEqual(name('Urlaub 2023.jpg', { template: '{jahr} - {name}' }).base, '2023 - Urlaub 2023');
  assert.strictEqual(name('Notiz.txt', { template: '{jahr} - {name}' }).base, 'Notiz');
  assert.strictEqual(name('a.txt', { template: '{nr} {date} {name}', nrPad: 3 }).base, '001 2024-05-01 a');
});
test('Prüfung: doppelt, verboten, reserviert', () => {
  const rows = ['a.txt', 'b.txt', 'c.txt', 'd.txt'].map(n => ({ name: n, folder: '', active: true, manual: null }));
  rows[0].manual = 'x'; rows[1].manual = 'X'; rows[2].manual = 'a:b'; rows[3].manual = 'con';
  UB.compute(rows, UB.DEFAULT_RULES);
  assert.deepStrictEqual(rows.map(r => r.status), ['dup', 'dup', 'invalid', 'reserved']);
});
test('Tausch a ↔ b über Zwischennamen', async () => {
  const fs = { 'a.txt': 'A', 'b.txt': 'B' };
  const rows = [{ name: 'a.txt', folder: '' }, { name: 'b.txt', folder: '' }];
  const ops = [{ row: rows[0], from: 'a.txt', to: 'b.txt' }, { row: rows[1], from: 'b.txt', to: 'a.txt' }];
  const res = await UB.execute(ops, async (row, n) => { const cur = row.cur || row.name; if (n in fs) throw new Error('exists'); fs[n] = fs[cur]; delete fs[cur]; row.cur = n; });
  assert.ok(res.every(r => r.ok)); assert.deepStrictEqual(fs, { 'b.txt': 'A', 'a.txt': 'B' });
});
