// Schmale Schnittstelle zwischen der Seite und dem Desktop-Programm.
// contextIsolation und sandbox bleiben an, nodeIntegration bleibt aus.
'use strict';
const { contextBridge, ipcRenderer, webUtils } = require('electron');
const strs = a => (Array.isArray(a) ? a : []).map(String);

contextBridge.exposeInMainWorld('ubNative', {
  kind: 'electron',
  version: () => ipcRenderer.invoke('ub:version'),
  pickFolder: () => ipcRenderer.invoke('ub:pick-folder'),
  list: (dir, recursive) => ipcRenderer.invoke('ub:list', [String(dir)], !!recursive),
  listPaths: (paths, recursive) => ipcRenderer.invoke('ub:list', strs(paths), !!recursive),
  rename: (abs, newName) => ipcRenderer.invoke('ub:rename', String(abs), String(newName)),
  openUrl: u => ipcRenderer.invoke('ub:open-url', String(u)),
  log: text => ipcRenderer.invoke('ub:log', String(text)),
  pathForFile: file => { try { return webUtils.getPathForFile(file) || ''; } catch (e) { return ''; } }
});
