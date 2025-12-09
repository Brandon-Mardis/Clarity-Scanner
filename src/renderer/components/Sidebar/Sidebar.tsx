import React from 'react';
import { FileNode, ScanResult, formatBytes } from '../../types/FileNode';
import './Sidebar.css';

interface SidebarProps {
    selectedNode: FileNode | null;
    focusedNode: FileNode | null;
    scanResult: ScanResult | null;
    onBreadcrumbClick: () => void;
}

// Get color matching the sunburst wheel - blue palette with variations
const getDepthColor = (index: number): string => {
    const hue = 210 + (index % 5) * 8;
    const saturation = 70 + (index % 3) * 10;
    const lightness = 50 + (index % 4) * 8;
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
};

export default function Sidebar({
    selectedNode,
    focusedNode,
    scanResult,
    onBreadcrumbClick
}: SidebarProps) {
    const node = selectedNode || focusedNode || scanResult?.root;

    if (!node) {
        return (
            <aside className="sidebar">
                <div className="sidebar-empty">
                    <p>Hover to inspect</p>
                </div>
            </aside>
        );
    }

    const isRoot = node === scanResult?.root;
    const totalSize = scanResult?.totalSize || node.size;
    const percentage = totalSize > 0 ? ((node.size / totalSize) * 100).toFixed(1) : '0';

    return (
        <aside className="sidebar">
            {focusedNode && !isRoot && (
                <button className="back-btn" onClick={onBreadcrumbClick}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M19 12H5M12 19l-7-7 7-7" />
                    </svg>
                    Back
                </button>
            )}

            {/* Header with folder/file icon */}
            <div className="node-header">
                <div className="node-icon">
                    {node.isDirectory ? (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                        </svg>
                    ) : (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" />
                            <path d="M14 2v6h6" />
                        </svg>
                    )}
                </div>
                <div className="node-info">
                    <h2 className="node-name">{node.name}</h2>
                    <span className="node-meta">
                        {node.isDirectory ? 'Folder' : (node.extension?.toUpperCase() || 'File')}
                    </span>
                </div>
            </div>

            {/* Stats pills */}
            <div className="stats-row">
                <div className="stat-pill primary">
                    <span className="stat-val">{formatBytes(node.size)}</span>
                </div>
                <div className="stat-pill">
                    <span className="stat-val">{percentage}%</span>
                </div>
                {node.isDirectory && node.children && (
                    <div className="stat-pill">
                        <span className="stat-val">{node.children.length}</span>
                        <span className="stat-label">items</span>
                    </div>
                )}
            </div>

            {/* Totals for root */}
            {scanResult && node === scanResult.root && (
                <div className="totals-row">
                    <span>{scanResult.fileCount.toLocaleString()} files</span>
                    <span className="dot">·</span>
                    <span>{scanResult.folderCount.toLocaleString()} folders</span>
                </div>
            )}

            {/* Path - larger and more readable */}
            <div className="path-section">
                <code className="path-text">{node.path}</code>
            </div>

            {/* Children with matching colors */}
            {node.isDirectory && node.children && node.children.length > 0 && (
                <div className="children-section">
                    <span className="section-label">Largest</span>
                    <ul className="children-list">
                        {node.children.slice(0, 6).map((child, index) => (
                            <li key={child.path} className="child-row">
                                <div
                                    className="child-dot"
                                    style={{ background: getDepthColor(index) }}
                                />
                                <span className="child-name">{child.name}</span>
                                <span className="child-size">{formatBytes(child.size)}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </aside>
    );
}
