import React, { useState, useEffect } from 'react';
import './WelcomeScreen.css';

interface DriveInfo {
    letter: string;
    label: string;
    size: number;
}

interface WelcomeScreenProps {
    onScan: () => void;
    onScanDrive: (drivePath: string) => void;
}

export default function WelcomeScreen({ onScan, onScanDrive }: WelcomeScreenProps) {
    const [drives, setDrives] = useState<DriveInfo[]>([]);

    useEffect(() => {
        const fetchDrives = async () => {
            try {
                const detectedDrives = await window.electronAPI?.getDrives?.();
                if (detectedDrives && detectedDrives.length > 0) {
                    setDrives(detectedDrives);
                }
            } catch (err) {
                console.log('Could not detect drives');
            }
        };
        fetchDrives();
    }, []);

    return (
        <div className="welcome-screen">
            <div className="welcome-content fade-in">
                <div className="welcome-visual">
                    <svg viewBox="0 0 300 160" className="welcome-rings">
                        <defs>
                            <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="#4A9EFF" stopOpacity="0.1" />
                                <stop offset="50%" stopColor="#4A9EFF" stopOpacity="0.6" />
                                <stop offset="100%" stopColor="#4A9EFF" stopOpacity="0.1" />
                            </linearGradient>
                        </defs>
                        <g transform="translate(150, 150)">
                            <path
                                d="M -130 0 A 130 130 0 0 1 130 0"
                                fill="none"
                                stroke="url(#ringGrad)"
                                strokeWidth="3"
                                strokeLinecap="round"
                                className="welcome-ring welcome-ring-1"
                                opacity="0.4"
                            />
                            <path
                                d="M -90 0 A 90 90 0 0 1 90 0"
                                fill="none"
                                stroke="url(#ringGrad)"
                                strokeWidth="3"
                                strokeLinecap="round"
                                className="welcome-ring welcome-ring-2"
                                opacity="0.6"
                            />
                            <path
                                d="M -50 0 A 50 50 0 0 1 50 0"
                                fill="none"
                                stroke="url(#ringGrad)"
                                strokeWidth="3"
                                strokeLinecap="round"
                                className="welcome-ring welcome-ring-3"
                                opacity="0.8"
                            />
                        </g>
                    </svg>
                </div>

                <h1 className="welcome-title">Visualize Your Storage</h1>

                <p className="welcome-desc">
                    See where your disk space is going.
                </p>

                <button className="welcome-btn" onClick={onScan}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2v11z" />
                    </svg>
                    Select Folder
                </button>

                {drives.length > 0 && (
                    <div className="drive-pills">
                        <span className="drive-label">Quick scan</span>
                        {drives.map((drive) => (
                            <button
                                key={drive.letter}
                                className="drive-pill"
                                onClick={() => onScanDrive(`${drive.letter}:\\`)}
                            >
                                {drive.label}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
