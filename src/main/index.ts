import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron';
import path from 'path';
import { scanDirectory, ScanResult } from './scanner/fileScanner';

let mainWindow: BrowserWindow | null = null;

// Windows taskbar grouping
if (process.platform === 'win32') {
    app.setAppUserModelId('com.brandonmardis.clarityscanner');
}

function getIconPath(): string {
    if (app.isPackaged) {
        return path.join(process.resourcesPath, 'assets', 'icon.ico');
    }
    return path.join(__dirname, '../../assets/icon.ico');
}

function createWindow(): void {
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1000,
        minHeight: 700,
        backgroundColor: '#000000',
        icon: getIconPath(),
        frame: false,
        titleBarStyle: 'hidden',
        titleBarOverlay: false,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js')
        }
    });

    if (process.env.NODE_ENV === 'development') {
        mainWindow.loadURL('http://localhost:5173');
        mainWindow.webContents.openDevTools();
    } else {
        mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
    }

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

// App lifecycle
app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (mainWindow === null) {
        createWindow();
    }
});

// Window controls for custom title bar
ipcMain.handle('window:minimize', () => {
    mainWindow?.minimize();
});

ipcMain.handle('window:maximize', () => {
    if (mainWindow?.isMaximized()) {
        mainWindow.unmaximize();
    } else {
        mainWindow?.maximize();
    }
});

ipcMain.handle('window:close', () => {
    mainWindow?.close();
});

// Get available drives (Windows)
ipcMain.handle('system:getDrives', async (): Promise<{ letter: string; label: string; size: number }[]> => {
    const drives: { letter: string; label: string; size: number }[] = [];

    if (process.platform === 'win32') {
        const letters = 'CDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
        for (const letter of letters) {
            const drivePath = `${letter}:\\`;
            try {
                const stats = await import('fs').then(fs => fs.promises.stat(drivePath));
                if (stats) {
                    drives.push({ letter, label: `${letter}:`, size: 0 });
                }
            } catch {
                // Drive doesn't exist
            }
        }
    }

    return drives;
});

// Folder selection dialog
ipcMain.handle('dialog:selectFolder', async (): Promise<string | null> => {
    const result = await dialog.showOpenDialog(mainWindow!, {
        properties: ['openDirectory'],
        title: 'Select a folder to scan'
    });

    if (result.canceled || result.filePaths.length === 0) {
        return null;
    }
    return result.filePaths[0];
});

// Start scanning
ipcMain.handle('scan:start', async (_event, folderPath: string): Promise<ScanResult> => {
    return await scanDirectory(folderPath, (progress) => {
        mainWindow?.webContents.send('scan:progress', progress);
    });
});

// Open in Explorer
ipcMain.handle('file:openInExplorer', async (_event, filePath: string): Promise<void> => {
    shell.showItemInFolder(filePath);
});

// Delete to recycle bin
ipcMain.handle('file:delete', async (_event, filePath: string): Promise<boolean> => {
    try {
        await shell.trashItem(filePath);
        return true;
    } catch {
        return false;
    }
});
