// electron/preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  navigate: (path) => ipcRenderer.send('navigate', path),
  onNavigate: (callback) => ipcRenderer.on('navigate', callback),
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  isElectron: true
});