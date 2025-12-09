import React from 'react';
import { ScanProgress, ScanResult, formatBytes, formatTime } from '../../types/FileNode';
import './StatusBar.css';

interface StatusBarProps {
    isScanning: boolean;
    progress: ScanProgress | null;
    scanResult: ScanResult | null;
    error: string | null;
}

export default function StatusBar({ isScanning, progress, scanResult, error }: StatusBarProps) {
    return (
        <footer className="status-bar">
            <div className="status-left">
                {error && (
                    <span className="status-error">
                        <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
                        </svg>
                        {error}
                    </span>
                )}

                {isScanning && progress && (
                    <span className="status-scanning">
                        <span className="status-dot pulse"></span>
                        Scanning: {progress.filesScanned.toLocaleString()} files, {progress.foldersScanned.toLocaleString()} folders
                    </span>
                )}

                {!isScanning && scanResult && (
                    <span className="status-complete">
                        <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                        </svg>
                        Scan complete in {formatTime(scanResult.scanTime)}
                    </span>
                )}
            </div>

            <div className="status-right">
                {scanResult && (
                    <>
                        <span className="status-stat">
                            <strong>{scanResult.fileCount.toLocaleString()}</strong> files
                        </span>
                        <span className="status-divider">•</span>
                        <span className="status-stat">
                            <strong>{scanResult.folderCount.toLocaleString()}</strong> folders
                        </span>
                        <span className="status-divider">•</span>
                        <span className="status-stat">
                            <strong>{formatBytes(scanResult.totalSize)}</strong> total
                        </span>
                    </>
                )}
            </div>
        </footer>
    );
}
