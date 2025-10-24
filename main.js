const { app, BrowserWindow, ipcMain, Menu, Tray, nativeImage, shell } = require('electron');
const path = require('path');

let mainWindow;
let tray;

// Create main window
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 720,
    minWidth: 900,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      enableRemoteModule: false
    },
    show: false,
    backgroundColor: '#FFFFFF',
    titleBarStyle: 'hiddenInset', // macOS style
    frame: true,
    transparent: false,
    icon: path.join(__dirname, 'src', 'assets', 'logo.svg')
  });

  // Load the app
  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));

  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    
    // Center the window
    mainWindow.center();
    
    // Focus the window
    mainWindow.focus();
  });

  // Handle window close
  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
      return false;
    }
    return true;
  });

  // Open external links in browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  // Development mode
  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools();
  }
}

// Create system tray
function createTray() {
  // Create tray icon (you can use a proper .png file)
  const icon = nativeImage.createFromPath(path.join(__dirname, 'src', 'assets', 'logo.svg'));
  tray = new Tray(icon.resize({ width: 16, height: 16 }));
  
  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'إظهار التطبيق',
      click: () => {
        mainWindow.show();
        mainWindow.focus();
      }
    },
    {
      label: 'أذكار الصباح',
      click: () => {
        mainWindow.show();
        mainWindow.webContents.send('open-section', 'morning');
      }
    },
    {
      label: 'أذكار المساء',
      click: () => {
        mainWindow.show();
        mainWindow.webContents.send('open-section', 'evening');
      }
    },
    { type: 'separator' },
    {
      label: 'الإعدادات',
      click: () => {
        mainWindow.show();
        mainWindow.webContents.send('open-settings');
      }
    },
    { type: 'separator' },
    {
      label: 'الخروج',
      click: () => {
        app.isQuitting = true;
        app.quit();
      }
    }
  ]);
  
  tray.setToolTip('حصن المسلم');
  tray.setContextMenu(contextMenu);
  
  // Show window on tray click
  tray.on('click', () => {
    if (mainWindow.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

// Create application menu
function createMenu() {
  const template = [
    {
      label: 'ملف',
      submenu: [
        {
          label: 'نافذة جديدة',
          accelerator: 'CmdOrCtrl+N',
          click: () => createWindow()
        },
        { type: 'separator' },
        {
          label: 'الإعدادات',
          accelerator: 'CmdOrCtrl+,',
          click: () => {
            mainWindow.webContents.send('open-settings');
          }
        },
        { type: 'separator' },
        {
          label: 'الخروج',
          accelerator: 'CmdOrCtrl+Q',
          click: () => {
            app.isQuitting = true;
            app.quit();
          }
        }
      ]
    },
    {
      label: 'تعديل',
      submenu: [
        { label: 'تراجع', accelerator: 'CmdOrCtrl+Z', role: 'undo' },
        { label: 'إعادة', accelerator: 'Shift+CmdOrCtrl+Z', role: 'redo' },
        { type: 'separator' },
        { label: 'قص', accelerator: 'CmdOrCtrl+X', role: 'cut' },
        { label: 'نسخ', accelerator: 'CmdOrCtrl+C', role: 'copy' },
        { label: 'لصق', accelerator: 'CmdOrCtrl+V', role: 'paste' },
        { label: 'تحديد الكل', accelerator: 'CmdOrCtrl+A', role: 'selectAll' }
      ]
    },
    {
      label: 'عرض',
      submenu: [
        {
          label: 'تبديل المظهر',
          accelerator: 'CmdOrCtrl+D',
          click: () => {
            mainWindow.webContents.send('toggle-theme');
          }
        },
        { type: 'separator' },
        { label: 'إعادة تحميل', accelerator: 'CmdOrCtrl+R', role: 'reload' },
        { label: 'تكبير', accelerator: 'CmdOrCtrl+Plus', role: 'zoomIn' },
        { label: 'تصغير', accelerator: 'CmdOrCtrl+-', role: 'zoomOut' },
        { label: 'حجم طبيعي', accelerator: 'CmdOrCtrl+0', role: 'resetZoom' },
        { type: 'separator' },
        { label: 'ملء الشاشة', accelerator: 'F11', role: 'togglefullscreen' }
      ]
    },
    {
      label: 'أقسام',
      submenu: [
        {
          label: 'أذكار الصباح',
          accelerator: 'CmdOrCtrl+1',
          click: () => mainWindow.webContents.send('open-section', 'morning')
        },
        {
          label: 'أذكار المساء',
          accelerator: 'CmdOrCtrl+2',
          click: () => mainWindow.webContents.send('open-section', 'evening')
        },
        {
          label: 'أذكار النوم',
          accelerator: 'CmdOrCtrl+3',
          click: () => mainWindow.webContents.send('open-section', 'sleep')
        },
        {
          label: 'أذكار الصلاة',
          accelerator: 'CmdOrCtrl+4',
          click: () => mainWindow.webContents.send('open-section', 'salah')
        },
        { type: 'separator' },
        {
          label: 'المفضلة',
          accelerator: 'CmdOrCtrl+F',
          click: () => mainWindow.webContents.send('open-section', 'favorite')
        }
      ]
    },
    {
      label: 'نافذة',
      submenu: [
        { label: 'تصغير', accelerator: 'CmdOrCtrl+M', role: 'minimize' },
        { label: 'تقريب', role: 'zoom' },
        { type: 'separator' },
        { label: 'إظهار الكل', role: 'unhide' }
      ]
    },
    {
      label: 'مساعدة',
      submenu: [
        {
          label: 'دليل الاستخدام',
          click: () => {
            shell.openExternal('https://github.com/yourusername/husn-muslim-desktop#readme');
          }
        },
        {
          label: 'بلّغ عن مشكلة',
          click: () => {
            shell.openExternal('https://github.com/yourusername/husn-muslim-desktop/issues');
          }
        },
        { type: 'separator' },
        {
          label: 'عن التطبيق',
          click: () => {
            mainWindow.webContents.send('show-about');
          }
        }
      ]
    }
  ];

  // Add Developer menu in development
  if (process.env.NODE_ENV === 'development') {
    template.push({
      label: 'مطور',
      submenu: [
        { label: 'أدوات المطور', accelerator: 'F12', role: 'toggleDevTools' },
        { type: 'separator' },
        { label: 'إعادة تشغيل', accelerator: 'CmdOrCtrl+Shift+R', role: 'forceReload' }
      ]
    });
  }

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

// App ready
app.whenReady().then(() => {
  createWindow();
  createMenu();
  createTray();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    } else {
      mainWindow.show();
    }
  });
});

// Quit when all windows are closed
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Prevent multiple instances
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
      mainWindow.show();
    }
  });
}

// ==================== IPC Handlers ====================

// Simple ping-pong
ipcMain.handle('ping', async () => {
  return 'pong';
});

// Get app version
ipcMain.handle('get-version', async () => {
  return app.getVersion();
});

// Minimize to tray
ipcMain.handle('minimize-to-tray', async () => {
  mainWindow.hide();
  return true;
});

// Show notification
ipcMain.handle('show-notification', async (event, { title, body }) => {
  const { Notification } = require('electron');
  
  if (Notification.isSupported()) {
    new Notification({
      title: title,
      body: body,
      icon: path.join(__dirname, 'src', 'assets', 'logo.svg')
    }).show();
  }
  
  return true;
});

// Export data
ipcMain.handle('export-data', async (event, data) => {
  const { dialog } = require('electron');
  
  const { filePath } = await dialog.showSaveDialog(mainWindow, {
    title: 'حفظ البيانات',
    defaultPath: `husn-muslim-backup-${Date.now()}.json`,
    filters: [
      { name: 'JSON Files', extensions: ['json'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });
  
  if (filePath) {
    const fs = require('fs').promises;
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
    return { success: true, path: filePath };
  }
  
  return { success: false };
});

// Import data
ipcMain.handle('import-data', async () => {
  const { dialog } = require('electron');
  
  const { filePaths } = await dialog.showOpenDialog(mainWindow, {
    title: 'استيراد البيانات',
    filters: [
      { name: 'JSON Files', extensions: ['json'] },
      { name: 'All Files', extensions: ['*'] }
    ],
    properties: ['openFile']
  });
  
  if (filePaths && filePaths.length > 0) {
    const fs = require('fs').promises;
    const data = await fs.readFile(filePaths[0], 'utf-8');
    return { success: true, data: JSON.parse(data) };
  }
  
  return { success: false };
});

// Handle app closing
app.on('before-quit', () => {
  app.isQuitting = true;
});

console.log('🚀 حصن المسلم - التطبيق يعمل');
console.log(`📍 المسار: ${app.getAppPath()}`);
console.log(`📦 الإصدار: ${app.getVersion()}`);