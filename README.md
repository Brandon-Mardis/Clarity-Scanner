<h1 align="center">Clarity Scanner</h1>

<p align="center">
  <img src="assets/hero.png" alt="Clarity Scanner" width="400" />
</p>

<p align="center">
  <a href="https://github.com/Brandon-Mardis/Clarity-Scanner/releases/latest">
    <img src="https://img.shields.io/badge/Download-Windows-0078D4?style=for-the-badge&logo=windows" alt="Download for Windows" />
  </a>
</p>

---

## Features

- **Sunburst Visualization** — Interactive chart that shows folder sizes at a glance
- **Click to Explore** — Drill down into any folder to see what's taking up space
- **Hover for Details** — See exact file sizes and percentages instantly
- **Fast Scanning** — Async file traversal for quick results

---

## Screenshots

<p align="center">
  <img src="assets/Welcome_Screen.png" alt="Welcome Screen" width="49%" />
  <img src="assets/Sunburst.png" alt="Sunburst Visualization" width="49%" />
</p>

---

## Built With

![Electron](https://img.shields.io/badge/Electron-2B2E3A?style=flat-square&logo=electron&logoColor=9FEAF9)
![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![D3.js](https://img.shields.io/badge/D3.js-F9A03C?style=flat-square&logo=d3.js&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)

---

<details>
<summary><strong>For Developers</strong></summary>

### Requirements
- Node.js 18+
- Windows 10/11 (64-bit)

### Quick Start
```bash
npm install
npm run dev
```

### Building
```bash
npm run build     # compile
npm run dist      # create Windows installer
```

The installer ends up in `release/`.

### Project Structure
- `src/main/` — Electron main process, file scanning
- `src/renderer/` — React UI, sunburst chart, components

</details>

---

## License

MIT © Brandon Mardis
