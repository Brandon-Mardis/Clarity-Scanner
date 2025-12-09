import { useState, useCallback } from 'react';
import { ScanResult, ScanProgress } from '../types/FileNode';

interface DriveInfo {
    letter: string;
    label: string;
    size: number;
}

declare global {
    interface Window {
        electronAPI: {
            selectFolder: () => Promise<string | null>;
            startScan: (path: string) => Promise<ScanResult>;
            onScanProgress: (callback: (progress: ScanProgress) => void) => void;
            removeScanProgressListener: () => void;
            openInExplorer: (filePath: string) => void;
            deleteFile: (filePath: string) => Promise<boolean>;
            windowMinimize: () => void;
            windowMaximize: () => void;
            windowClose: () => void;
            getDrives: () => Promise<DriveInfo[]>;
        };
    }
}

interface UseScanReturn {
    scanResult: ScanResult | null;
    isScanning: boolean;
    progress: ScanProgress | null;
    error: string | null;
    selectAndScan: () => Promise<void>;
    scanPath: (path: string) => Promise<void>;
    rescan: () => Promise<void>;
    currentPath: string | null;
}

export function useScan(): UseScanReturn {
    const [scanResult, setScanResult] = useState<ScanResult | null>(null);
    const [isScanning, setIsScanning] = useState(false);
    const [progress, setProgress] = useState<ScanProgress | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [currentPath, setCurrentPath] = useState<string | null>(null);

    const performScan = useCallback(async (folderPath: string) => {
        setIsScanning(true);
        setError(null);
        setProgress(null);

        window.electronAPI.onScanProgress((prog) => {
            setProgress(prog);
        });

        try {
            const result = await window.electronAPI.startScan(folderPath);
            setScanResult(result);
            setCurrentPath(folderPath);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Scan failed');
        } finally {
            setIsScanning(false);
            window.electronAPI.removeScanProgressListener();
        }
    }, []);

    const selectAndScan = useCallback(async () => {
        const folderPath = await window.electronAPI.selectFolder();
        if (folderPath) {
            await performScan(folderPath);
        }
    }, [performScan]);

    const scanPath = useCallback(async (path: string) => {
        await performScan(path);
    }, [performScan]);

    const rescan = useCallback(async () => {
        if (currentPath) {
            await performScan(currentPath);
        }
    }, [currentPath, performScan]);

    return {
        scanResult,
        isScanning,
        progress,
        error,
        selectAndScan,
        scanPath,
        rescan,
        currentPath
    };
}
