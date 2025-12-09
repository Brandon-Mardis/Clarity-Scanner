import fs from 'fs';
import path from 'path';

export interface FileNode {
    name: string;
    path: string;
    size: number;
    isDirectory: boolean;
    children?: FileNode[];
    extension?: string;
}

export interface ScanResult {
    root: FileNode;
    totalSize: number;
    fileCount: number;
    folderCount: number;
    scanTime: number;
}

export interface ScanProgress {
    currentPath: string;
    filesScanned: number;
    foldersScanned: number;
}

type ProgressCallback = (progress: ScanProgress) => void;

// Recursively scan a directory and build the file tree
export async function scanDirectory(
    rootPath: string,
    onProgress?: ProgressCallback
): Promise<ScanResult> {
    const startTime = Date.now();
    let fileCount = 0;
    let folderCount = 0;

    async function scanNode(nodePath: string): Promise<FileNode> {
        const stats = await fs.promises.stat(nodePath);
        const name = path.basename(nodePath);

        if (stats.isDirectory()) {
            folderCount++;

            // Report progress periodically
            if (onProgress && folderCount % 50 === 0) {
                onProgress({
                    currentPath: nodePath,
                    filesScanned: fileCount,
                    foldersScanned: folderCount
                });
            }

            let children: FileNode[] = [];
            let totalSize = 0;

            try {
                const entries = await fs.promises.readdir(nodePath);

                // Process entries in parallel for speed
                const childPromises = entries.map(async (entry) => {
                    try {
                        const childPath = path.join(nodePath, entry);
                        return await scanNode(childPath);
                    } catch {
                        // Skip files we can't access (permissions, etc.)
                        return null;
                    }
                });

                const results = await Promise.all(childPromises);
                children = results.filter((child): child is FileNode => child !== null);

                // Sort: folders first, then by size descending
                children.sort((a, b) => {
                    if (a.isDirectory && !b.isDirectory) return -1;
                    if (!a.isDirectory && b.isDirectory) return 1;
                    return b.size - a.size;
                });

                totalSize = children.reduce((sum, child) => sum + child.size, 0);
            } catch {
                // Can't read directory contents
            }

            return {
                name,
                path: nodePath,
                size: totalSize,
                isDirectory: true,
                children
            };
        } else {
            fileCount++;
            const ext = path.extname(name).toLowerCase().slice(1);

            return {
                name,
                path: nodePath,
                size: stats.size,
                isDirectory: false,
                extension: ext || undefined
            };
        }
    }

    const root = await scanNode(rootPath);
    const scanTime = Date.now() - startTime;

    return {
        root,
        totalSize: root.size,
        fileCount,
        folderCount,
        scanTime
    };
}

// Format bytes into human-readable string
export function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';

    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const k = 1024;
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${units[i]}`;
}
