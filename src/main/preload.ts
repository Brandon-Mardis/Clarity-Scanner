import { contextBridge, ipcRenderer } from 'electron';

// Type definitions
interface ScanResult {
    root: FileNode;
    totalSize: number;
    fileCount: number;
    folderCount: number;
    scanTime: number;
}

interface FileNode {
    name: string;
    path: string;
    size: number;
    isDirectory: boolean;
    children?: FileNode[];
    extension?: string;
}

interface ScanProgress {
    currentPath: string;
    filesScanned: number;
    foldersScanned: number;
}

interface DriveInfo {
    letter: string;
    label: string;
    size: number;
}

// Expose protected methods to the renderer process
contextBridge.exposeInMainWorld('electronAPI', {
    // Folder selection
    selectFolder: (): Promise<string | null> => {
        return ipcRenderer.invoke('dialog:selectFolder');
    },

    // Scanning
    startScan: (folderPath: string): Promise<ScanResult> => {
        return ipcRenderer.invoke('scan:start', folderPath);
    },

    onScanProgress: (callback: (progress: ScanProgress) => void): void => {
        ipcRenderer.on('scan:progress', (_event, progress) => callback(progress));
    },

    removeScanProgressListener: (): void => {
        ipcRenderer.removeAllListeners('scan:progress');
    },

    // File operations
    openInExplorer: (filePath: string): void => {
        ipcRenderer.invoke('file:openInExplorer', filePath);
    },

    deleteFile: (filePath: string): Promise<boolean> => {
        return ipcRenderer.invoke('file:delete', filePath);
    },

    // Window controls (for custom title bar)
    windowMinimize: (): void => {
        ipcRenderer.invoke('window:minimize');
    },

    windowMaximize: (): void => {
        ipcRenderer.invoke('window:maximize');
    },

    windowClose: (): void => {
        ipcRenderer.invoke('window:close');
    },

    // System info
    getDrives: (): Promise<DriveInfo[]> => {
        return ipcRenderer.invoke('system:getDrives');
    }
});
