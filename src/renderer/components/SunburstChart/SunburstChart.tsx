import React, { useRef, useEffect, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { FileNode, HierarchyNode } from '../../types/FileNode';
import './SunburstChart.css';

interface SunburstChartProps {
    data: FileNode | null;
    isScanning: boolean;
    onNodeHover: (node: FileNode | null) => void;
    onNodeClick: (node: FileNode) => void;
    focusedPath: string | null;
}

interface ContextMenuState {
    visible: boolean;
    x: number;
    y: number;
    node: FileNode | null;
}

interface TooltipState {
    visible: boolean;
    x: number;
    y: number;
    name: string;
}

export default function SunburstChart({
    data,
    isScanning,
    onNodeHover,
    onNodeClick,
    focusedPath
}: SunburstChartProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [dimensions, setDimensions] = useState({ width: 900, height: 500 });
    const [hoveredPath, setHoveredPath] = useState<string | null>(null);
    const [pinnedNode, setPinnedNode] = useState<FileNode | null>(null);
    const [contextMenu, setContextMenu] = useState<ContextMenuState>({
        visible: false, x: 0, y: 0, node: null
    });
    const [tooltip, setTooltip] = useState<TooltipState>({
        visible: false, x: 0, y: 0, name: ''
    });

    useEffect(() => {
        const updateDimensions = () => {
            if (containerRef.current) {
                const rect = containerRef.current.getBoundingClientRect();
                setDimensions({ width: rect.width, height: rect.height });
            }
        };
        updateDimensions();
        window.addEventListener('resize', updateDimensions);
        return () => window.removeEventListener('resize', updateDimensions);
    }, []);

    useEffect(() => {
        const handleClick = () => setContextMenu(prev => ({ ...prev, visible: false }));
        window.addEventListener('click', handleClick);
        return () => window.removeEventListener('click', handleClick);
    }, []);

    const hierarchy = useMemo(() => {
        if (!data) return null;

        const root = d3.hierarchy<HierarchyNode>(data as HierarchyNode)
            .sum((d: HierarchyNode) => {
                if (!d.children || d.children.length === 0) {
                    return Math.max(d.size, 1000);
                }
                return 0;
            })
            .sort((a, b) => (b.value || 0) - (a.value || 0));

        if (!root.value) return null;
        return d3.partition<HierarchyNode>().size([Math.PI, 1])(root);
    }, [data]);

    const handleMouseEnter = (node: d3.HierarchyRectangularNode<HierarchyNode>, e: React.MouseEvent) => {
        if (!pinnedNode) {
            setHoveredPath(node.data.path);
            onNodeHover(node.data as FileNode);
        }
        // Show tooltip
        setTooltip({
            visible: true,
            x: e.clientX,
            y: e.clientY,
            name: node.data.name
        });
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (tooltip.visible) {
            setTooltip(prev => ({ ...prev, x: e.clientX, y: e.clientY }));
        }
    };

    const handleMouseLeave = () => {
        if (!pinnedNode) {
            setHoveredPath(null);
            onNodeHover(null);
        }
        setTooltip({ visible: false, x: 0, y: 0, name: '' });
    };

    const handleClick = (node: d3.HierarchyRectangularNode<HierarchyNode>) => {
        onNodeClick(node.data as FileNode);
    };

    const handleContextMenu = (e: React.MouseEvent, node: d3.HierarchyRectangularNode<HierarchyNode>) => {
        e.preventDefault();
        setContextMenu({ visible: true, x: e.clientX, y: e.clientY, node: node.data as FileNode });
    };

    const handleOpenInExplorer = () => {
        if (contextMenu.node) window.electronAPI?.openInExplorer?.(contextMenu.node.path);
        setContextMenu(prev => ({ ...prev, visible: false }));
    };

    const handleDeleteFile = () => {
        if (contextMenu.node && window.confirm(`Delete "${contextMenu.node.name}"?`)) {
            window.electronAPI?.deleteFile?.(contextMenu.node.path);
        }
        setContextMenu(prev => ({ ...prev, visible: false }));
    };

    const handlePin = () => {
        if (contextMenu.node) {
            if (pinnedNode?.path === contextMenu.node.path) {
                // Unpin if already pinned
                setPinnedNode(null);
                onNodeHover(null);
            } else {
                // Pin the node
                setPinnedNode(contextMenu.node);
                onNodeHover(contextMenu.node);
                setHoveredPath(contextMenu.node.path);
            }
        }
        setContextMenu(prev => ({ ...prev, visible: false }));
    };

    const handleUnpin = () => {
        setPinnedNode(null);
        setHoveredPath(null);
        onNodeHover(null);
    };

    if (isScanning) {
        return (
            <div className="sunburst-container" ref={containerRef}>
                <div className="sunburst-loading">
                    <div className="loading-rings">
                        <div className="ring ring-1"></div>
                        <div className="ring ring-2"></div>
                        <div className="ring ring-3"></div>
                    </div>
                    <span>Analyzing...</span>
                </div>
            </div>
        );
    }

    if (!hierarchy) {
        return (
            <div className="sunburst-container" ref={containerRef}>
                <div className="sunburst-empty"><span>Select a folder</span></div>
            </div>
        );
    }

    const { width, height } = dimensions;
    const centerX = width / 2;
    const centerY = height;
    const maxRadius = Math.min(width / 2, height) * 0.88;
    const innerHoleRadius = maxRadius * 0.15;

    const maxDepth = 4;
    const nodes = hierarchy.descendants().filter(d => d.depth > 0 && d.depth <= maxDepth);

    const radiusRange = maxRadius - innerHoleRadius;
    const ringWidth = radiusRange / maxDepth;
    const ringGap = 4;

    return (
        <div className="sunburst-container" ref={containerRef}>
            {/* Pinned indicator */}
            {pinnedNode && (
                <div className="pinned-indicator" onClick={handleUnpin}>
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z" />
                    </svg>
                    <span>{pinnedNode.name}</span>
                    <span className="unpin-hint">Click to unpin</span>
                </div>
            )}

            <svg className="sunburst-svg" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMax meet">
                <defs>
                    <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="8" result="blur" />
                        <feFlood floodColor="#4A9EFF" floodOpacity="0.3" />
                        <feComposite in2="blur" operator="in" />
                        <feMerge>
                            <feMergeNode />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                <g transform={`translate(${centerX}, ${centerY})`}>
                    {nodes
                        .sort((a, b) => b.depth - a.depth)
                        .map((node, i) => {
                            const innerR = innerHoleRadius + (node.depth - 1) * ringWidth + ringGap;
                            const outerR = innerHoleRadius + node.depth * ringWidth - ringGap;

                            const startAngle = node.x0 - Math.PI / 2;
                            const endAngle = node.x1 - Math.PI / 2;
                            const arcSpan = endAngle - startAngle;

                            if (arcSpan < 0.02) return null;

                            const isHovered = hoveredPath === node.data.path;
                            const isPinned = pinnedNode?.path === node.data.path;

                            const arc = d3.arc()
                                .innerRadius(innerR)
                                .outerRadius(outerR)
                                .startAngle(startAngle)
                                .endAngle(endAngle)
                                .cornerRadius(12)
                                .padAngle(0.015);

                            const pathD = arc({} as any);
                            if (!pathD) return null;

                            const opacity = 0.5 + (node.depth * 0.12);
                            const hue = 210 + (i % 5) * 8;
                            const saturation = 70 + (node.depth * 5);
                            const lightness = 50 + (i % 3) * 8;

                            return (
                                <path
                                    key={`${node.data.path}-${i}`}
                                    d={pathD}
                                    fill={`hsla(${hue}, ${saturation}%, ${lightness}%, ${opacity})`}
                                    stroke={isPinned ? '#4A9EFF' : 'transparent'}
                                    strokeWidth={isPinned ? 2 : 0}
                                    className="sunburst-arc"
                                    style={{
                                        filter: (isHovered || isPinned) ? 'url(#softGlow)' : 'none',
                                        opacity: (isHovered || isPinned) ? 1 : 0.85
                                    }}
                                    onMouseEnter={(e) => handleMouseEnter(node, e)}
                                    onMouseMove={handleMouseMove}
                                    onMouseLeave={handleMouseLeave}
                                    onClick={() => handleClick(node)}
                                    onContextMenu={(e) => handleContextMenu(e, node)}
                                />
                            );
                        })}

                    <circle r={innerHoleRadius - 4} fill="rgba(10, 10, 15, 0.8)" />
                </g>
            </svg>

            {/* Tooltip */}
            {tooltip.visible && !pinnedNode && (
                <div
                    className="arc-tooltip"
                    style={{ left: tooltip.x + 12, top: tooltip.y - 8 }}
                >
                    {tooltip.name}
                </div>
            )}

            {/* Context menu */}
            {contextMenu.visible && contextMenu.node && (
                <div className="context-menu" style={{ left: contextMenu.x, top: contextMenu.y }}>
                    <div className="context-menu-header">{contextMenu.node.name}</div>
                    <button onClick={handlePin}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z" />
                        </svg>
                        {pinnedNode?.path === contextMenu.node.path ? 'Unpin' : 'Pin'}
                    </button>
                    <button onClick={handleOpenInExplorer}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2v11z" />
                        </svg>
                        Open in Explorer
                    </button>
                    <button onClick={handleDeleteFile} className="danger">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                        Delete
                    </button>
                </div>
            )}
        </div>
    );
}
