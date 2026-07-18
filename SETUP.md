# Aethel OS — Setup (Windows)

A futuristic sovereign-intelligence webapp. Runs entirely in your browser, including a real local language model.

## Prerequisites

- **Windows 10 or 11**
- **Node.js 20.x or 22.x LTS** — https://nodejs.org → "Windows Installer (.msi)" → accept defaults
- **Chrome, Edge, or Brave** (latest). WebGPU (Chrome/Edge 113+) makes the AI ~10× faster but isn't required.
- **~1.5 GB free disk** for dependencies + AI model cache
- Internet on first run

Verify Node installed: open PowerShell and run

```powershell
node --version
npm --version
```

## Install

1. Extract this folder anywhere (e.g. `C:\Users\<you>\aethel-os\`)
2. Open it in PowerShell (right-click the folder → "Open in Terminal")
3. Run:

```powershell
npm install
```

(One-time, ~1–2 minutes. Downloads ~140 MB of dev dependencies.)

## Run

```powershell
npm run dev
```

Open the URL it prints (usually `http://localhost:5173`) in Chrome or Edge.

Stop with **Ctrl+C** in the terminal.

## First-time AI model

- The brain icon in the top-right starts downloading the language model (~200 MB) once you reach the desktop.
- First prompt waits for the download to finish.
- Model is cached after — subsequent runs are instant.

If replies feel slow (no GPU): open **Settings → Intelligence Mode → Local reasoning core** and switch the model to **SmolLM2 · 135M** (~80 MB, much faster on CPU).

## Tips

- `⌘K` / `Ctrl+K` opens the command palette
- The Terminal accepts real commands — try `help`, `ai who are you`, `note "first thought"`, `nodes`, `theme Eclipse`, `mode Prime`
- Captures in Workspace and prompts in AI Core both add nodes to the Memory Graph
- All state persists to `localStorage`; "Factory reset" in Settings → Sovereignty wipes it
