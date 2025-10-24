const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Basic communication
  ping: () => ipcRenderer.invoke('ping'),
  
  // App info
  getVersion: () => ipcRenderer.invoke('get-version'),
  
  // Window controls
  minimizeToTray: () => ipcRenderer.invoke('minimize-to-tray'),
  
  // Notifications
  showNotification: (title, body) => 
    ipcRenderer.invoke('show-notification', { title, body }),
  
  // Data management
  exportData: (data) => ipcRenderer.invoke('export-data', data),
  importData: () => ipcRenderer.invoke('import-data'),
  
  // Receive messages from main process
  onOpenSection: (callback) => {
    ipcRenderer.on('open-section', (event, sectionId) => callback(sectionId));
  },
  
  onOpenSettings: (callback) => {
    ipcRenderer.on('open-settings', () => callback());
  },
  
  onToggleTheme: (callback) => {
    ipcRenderer.on('toggle-theme', () => callback());
  },
  
  onShowAbout: (callback) => {
    ipcRenderer.on('show-about', () => callback());
  },
  
  // Remove listeners
  removeListener: (channel) => {
    ipcRenderer.removeAllListeners(channel);
  }
});

// Log that preload script is ready
console.log('⚡ Preload script loaded successfully');