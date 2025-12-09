import React, { useState } from 'react';
import { useScan } from './hooks/useScan';
import Header from './components/Header/Header';
import SunburstChart from './components/SunburstChart/SunburstChart';
import Sidebar from './components/Sidebar/Sidebar';
import StatusBar from './components/StatusBar/StatusBar';
import WelcomeScreen from './components/WelcomeScreen/WelcomeScreen';
import { FileNode } from './types/FileNode';

import './App.css';

export default function App() {
    const { scanResult, isScanning, progress, error, selectAndScan, scanPath, rescan } = useScan();
    const [selectedNode, setSelectedNode] = useState<FileNode | null>(null);
    const [focusedNode, setFocusedNode] = useState<FileNode | null>(null);

    const handleNodeHover = (node: FileNode | null) => {
        setSelectedNode(node);
    };

    const handleNodeClick = (node: FileNode) => {
        if (node.isDirectory && node.children && node.children.length > 0) {
            setFocusedNode(focusedNode?.path === node.path ? null : node);
        }
    };

    const handleBreadcrumbClick = () => {
        setFocusedNode(null);
    };

    const handleScanDrive = (drivePath: string) => {
        scanPath(drivePath);
    };

    const displayRoot = focusedNode || scanResult?.root || null;

    return (
        <div className="app">
            <Header
                onScan={selectAndScan}
                onRescan={rescan}
                isScanning={isScanning}
                hasScanResult={!!scanResult}
            />

            <main className="app-content">
                {!scanResult && !isScanning && (
                    <WelcomeScreen
                        onScan={selectAndScan}
                        onScanDrive={handleScanDrive}
                    />
                )}

                {(scanResult || isScanning) && (
                    <>
                        <div className="visualization-area">
                            <SunburstChart
                                data={displayRoot}
                                isScanning={isScanning}
                                onNodeHover={handleNodeHover}
                                onNodeClick={handleNodeClick}
                                focusedPath={focusedNode?.path || null}
                            />
                        </div>

                        <Sidebar
                            selectedNode={selectedNode}
                            focusedNode={focusedNode}
                            scanResult={scanResult}
                            onBreadcrumbClick={handleBreadcrumbClick}
                        />
                    </>
                )}
            </main>

            <StatusBar
                isScanning={isScanning}
                progress={progress}
                scanResult={scanResult}
                error={error}
            />
        </div>
    );
}
