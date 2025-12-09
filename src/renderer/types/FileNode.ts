// Type definitions for the renderer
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

// Hierarchical node for D3 visualization
export interface HierarchyNode {
    name: string;
    path: string;
    size: number;
    isDirectory: boolean;
    extension?: string;
    children?: HierarchyNode[];
    value?: number;
    depth?: number;
}

// Arc data after D3 partition layout
export interface ArcData {
    x0: number;
    x1: number;
    y0: number;
    y1: number;
    data: HierarchyNode;
    depth: number;
    parent?: ArcData;
}

// Color mapping for file extensions
export const FILE_COLORS: Record<string, string> = {
    // Documents
    pdf: '#FF3B8B',
    doc: '#007AFF',
    docx: '#007AFF',
    txt: '#8B8B9A',
    md: '#8B8B9A',

    // Images
    jpg: '#32D7E4',
    jpeg: '#32D7E4',
    png: '#32D7E4',
    gif: '#32D7E4',
    svg: '#32D7E4',
    webp: '#32D7E4',

    // Video
    mp4: '#AF52DE',
    mkv: '#AF52DE',
    avi: '#AF52DE',
    mov: '#AF52DE',
    webm: '#AF52DE',

    // Audio
    mp3: '#FF9500',
    wav: '#FF9500',
    flac: '#FF9500',
    ogg: '#FF9500',

    // Code
    js: '#F7DF1E',
    ts: '#3178C6',
    jsx: '#61DAFB',
    tsx: '#61DAFB',
    py: '#3776AB',
    java: '#ED8B00',
    cpp: '#00599C',
    c: '#00599C',
    cs: '#512BD4',
    html: '#E34F26',
    css: '#1572B6',

    // Archives
    zip: '#7B61FF',
    rar: '#7B61FF',
    '7z': '#7B61FF',
    tar: '#7B61FF',
    gz: '#7B61FF',

    // Executables
    exe: '#00D1FF',
    msi: '#00D1FF',
    dll: '#5A5A6A',

    // Data
    json: '#00D1FF',
    xml: '#00D1FF',
    csv: '#00D1FF',
    sql: '#CC2927',

    // Default
    default: '#5A5A6A',
    folder: '#00D1FF'
};

// Get color for a file based on extension
export function getFileColor(node: FileNode | HierarchyNode): string {
    if (node.isDirectory) {
        return FILE_COLORS.folder;
    }

    const ext = node.extension?.toLowerCase() || '';
    return FILE_COLORS[ext] || FILE_COLORS.default;
}

// Format bytes to human readable
export function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';

    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const k = 1024;
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    const value = bytes / Math.pow(k, i);

    return `${value.toFixed(value < 10 ? 1 : 0)} ${units[i]}`;
}

// Format time in milliseconds to readable string
export function formatTime(ms: number): string {
    if (ms < 1000) return `${ms}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;

    const mins = Math.floor(ms / 60000);
    const secs = Math.floor((ms % 60000) / 1000);
    return `${mins}m ${secs}s`;
}
