# Clarity Scanner

A modern disk space analyzer that shows where your storage is going. Uses a semi-circular sunburst chart to visualize folder sizes - hover to see details, click to dive deeper.

Built with Electron, React, TypeScript, and D3.js. Everything runs locally on your machine.

## Requirements

- Windows 10/11 (64-bit)

## Quick Start

```bash
npm install
npm run dev
```

## Building

```bash
npm run build     # compile
npm run dist      # create Windows installer
```

The installer ends up in `release/`.

## What's Inside

- `src/main/` – Electron main process, file scanning
- `src/renderer/` – React UI, sunburst chart, components

## License

MIT © Brandon Mardis
