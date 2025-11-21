const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const isDev = require('electron-is-dev');

let mainWindow;
let displayWindow;

function createMainWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
        },
        title: 'Karate Scoreboard - Control Panel',
    });

    const startUrl = isDev
        ? 'http://localhost:3000'
        : `file://${path.join(__dirname, '../build/index.html')}`;

    mainWindow.loadURL(startUrl);

    if (isDev) {
        mainWindow.webContents.openDevTools();
    }

    mainWindow.on('closed', () => {
        mainWindow = null;
        if (displayWindow) {
            displayWindow.close();
        }
    });
}

function createDisplayWindow() {
    if (displayWindow) {
        displayWindow.focus();
        return;
    }

    displayWindow = new BrowserWindow({
        width: 1920,
        height: 1080,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
        },
        title: 'Karate Scoreboard - Display',
        fullscreen: true,
    });

    const startUrl = isDev
        ? 'http://localhost:3000?display=true'
        : `file://${path.join(__dirname, '../build/index.html')}?display=true`;

    displayWindow.loadURL(startUrl);

    // Wait for the window to be ready before sending updates
    displayWindow.webContents.on('did-finish-load', () => {
        console.log('Display window loaded and ready');
        // Request initial data sync from control panel
        if (mainWindow) {
            mainWindow.webContents.send('request-sync');
        }
    });

    displayWindow.on('closed', () => {
        displayWindow = null;
    });
}

// IPC handlers for communication between windows
ipcMain.on('score-update', (event, data) => {
    if (displayWindow && !displayWindow.isDestroyed()) {
        displayWindow.webContents.send('score-update', data);
    }
});

ipcMain.on('sync-data', (event, data) => {
    if (displayWindow && !displayWindow.isDestroyed()) {
        displayWindow.webContents.send('score-update', data);
    }
});

ipcMain.on('open-display', () => {
    if (!displayWindow) {
        createDisplayWindow();
    }
});

ipcMain.on('close-display', () => {
    if (displayWindow) {
        displayWindow.close();
    }
});

app.on('ready', createMainWindow);

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (mainWindow === null) {
        createMainWindow();
    }
});
