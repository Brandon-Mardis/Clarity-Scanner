import React from 'react';
import './Header.css';

interface HeaderProps {
    onScan: () => void;
    onRescan: () => void;
    isScanning: boolean;
    hasScanResult: boolean;
}

export default function Header({ onScan, onRescan, isScanning, hasScanResult }: HeaderProps) {
    const handleMinimize = () => window.electronAPI?.windowMinimize?.();
    const handleMaximize = () => window.electronAPI?.windowMaximize?.();
    const handleClose = () => window.electronAPI?.windowClose?.();

    return (
        <header className="header">
            <div className="header-drag-region"></div>

            {/* Left: Logo and buttons */}
            <div className="header-left">
                <div className="logo">
                    <svg viewBox="0 0 32 20" className="logo-icon">
                        <defs>
                            <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="#4A9EFF" stopOpacity="0.3" />
                                <stop offset="50%" stopColor="#4A9EFF" stopOpacity="1" />
                                <stop offset="100%" stopColor="#4A9EFF" stopOpacity="0.3" />
                            </linearGradient>
                        </defs>
                        <g transform="translate(16, 18)">
                            <path d="M -14 0 A 14 14 0 0 1 14 0" fill="none" stroke="url(#logoGrad)" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
                            <path d="M -10 0 A 10 10 0 0 1 10 0" fill="none" stroke="url(#logoGrad)" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
                            <path d="M -6 0 A 6 6 0 0 1 6 0" fill="none" stroke="url(#logoGrad)" strokeWidth="2" strokeLinecap="round" opacity="1" />
                        </g>
                    </svg>
                    <span className="logo-text">Clarity</span>
                </div>

                <div className="header-actions">
                    {hasScanResult && !isScanning && (
                        <button className="header-btn ghost" onClick={onRescan}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                <path d="M1 4v6h6M23 20v-6h-6" />
                                <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15" />
                            </svg>
                            Rescan
                        </button>
                    )}
                    <button
                        className="header-btn primary"
                        onClick={onScan}
                        disabled={isScanning}
                    >
                        {isScanning ? (
                            <>
                                <span className="spinner"></span>
                                Scanning
                            </>
                        ) : (
                            <>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2v11z" />
                                </svg>
                                Select Folder
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Right: Window controls */}
            <div className="window-controls">
                <button className="win-btn" onClick={handleMinimize}>
                    <svg viewBox="0 0 12 12"><rect x="2" y="5.5" width="8" height="1" fill="currentColor" /></svg>
                </button>
                <button className="win-btn" onClick={handleMaximize}>
                    <svg viewBox="0 0 12 12"><rect x="2" y="2" width="8" height="8" rx="1" fill="none" stroke="currentColor" strokeWidth="1" /></svg>
                </button>
                <button className="win-btn close" onClick={handleClose}>
                    <svg viewBox="0 0 12 12"><path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.2" /></svg>
                </button>
            </div>
        </header>
    );
}
