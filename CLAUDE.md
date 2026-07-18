# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

**Aethel OS** — a cinematic, glassmorphic single-page webapp that simulates a sovereign-intelligence operating system. Vite + React 18 + Tailwind + framer-motion + lucide-react, with an in-browser quantized LLM via `@huggingface/transformers` running in a Web Worker.

The visual language is a faithful extension of the canonical installer at `/home/kevals/aethel/aethel/src/App.jsx` (Tauri-based). When making visual changes, preserve: near-black `#050505` background, single large radial blue/indigo glow, `bg-white/[0.04] border border-white/10 rounded-2xl` glass, `from-blue-600 to-indigo-400` gradient brand mark rotated 12°, accent palette (blue-400 compute / purple-400 renderer / emerald-400 ok / orange-400 storage), uppercase `tracking-[0.22em]` labels, `cubic-bezier(0.16, 1, 0.3, 1)` motion. Tone: "Logic Clusters", "Renderer Link", "Volatile Memory", "Sovereign Agentic Mesh".

## Commands

```bash
npm install         # one-time dep install (includes @huggingface/transformers, ~140MB)
npm run dev         # Vite dev server on http://localhost:5173
npm run build       # production build to dist/
npm run preview     # serve the production build
```

No tests, no linter, no formatter — none configured.

## App flow

`src/App.jsx` owns a 3-phase finite state machine: `installer` → `boot` → `desktop`.

- **`Installer.jsx`** is a faithful port of the original Tauri installer (welcome → calibrating → installing). Tauri's `invoke("detect_hardware")` is replaced by browser probes in `hooks/useHardware.js` (`navigator.hardwareConcurrency`, `navigator.deviceMemory`, WebGL `UNMASKED_RENDERER`). Classification → `lib/classifyFlavor.js` returns Nano / Core / Prime.
- **`BootScreen.jsx`** plays a 3.8s animation themed to the chosen flavor, then calls `onReady`. **Pitfall:** `onReady` *must* be held in a ref inside BootScreen so parent re-renders (driven by AI worker progress events) do not cancel and restart the rAF loop — that bug previously caused the boot to loop 0→1% forever.
- **`Desktop.jsx`** mounts the shell (TopBar, Dock, module surface, CommandPalette) and calls `startAiCore()` on mount, which is what actually triggers the AI worker to begin loading the model. Without that call the model never downloads.

## Global state — `src/store/aethelStore.jsx`

A single React Context owns **all** state: session (flavor, hardware, active module, palette open), appearance (theme, glow, motion), settings (privacy/sovereignty toggles), data (notes, memory graph, AI log), and the AI worker.

- Read via `const { state, ...actions } = useAethel()`. Convenience: `useTheme()` returns the active palette from `THEMES`.
- **Persistence:** `localStorage` key `aethel.state.v2`. The `SESSION_ONLY` Set lists fields that are stripped before persisting (flavor, hardware, activeModule, paletteOpen, bootedAt, aiBusy, aiStatus, aiProgress, aiError, aiAutostart). When you add new state, decide whether it's session-only or durable, and update `SESSION_ONLY` accordingly.
- **Schema migrations:** bump the storage key (`v2` → `v3` …) when state shape changes incompatibly. `loadFromStorage` also defensively rewrites stale enum values (e.g. AI model IDs that no longer exist).
- Actions mutate state via the `update(patch | fn)` helper. Avoid calling `setState` directly outside of `update`.

## In-browser AI — `src/lib/aiWorker.js`

A Web Worker hosts `@huggingface/transformers` v3 and runs the LLM off the main thread.

**Wire protocol** (main ↔ worker):

```
main → worker : { type: "load",     model, device }
                { type: "generate", id, model, device, system, history, user, maxTokens, temperature }
                { type: "cancel" }
worker → main : { type: "status",   status: "loading"|"ready"|"error", model, device, error? }
                { type: "progress", data: { file, loaded, total, progress } }
                { type: "token",    id, delta }
                { type: "done",     id, text }
                { type: "error",    id?, error }
```

`AethelProvider` keeps `pendingHandlers: Map<id, { onToken, onDone, onError }>`. `submitPrompt` immediately appends a user message plus an empty assistant message with `streaming: true`, registers a handler, and posts `generate`. Tokens stream into the assistant message in place; on error or absent worker, it falls back to the local templated responder `reason()` (also exported from the store).

**Model load gating:** the load effect is gated on `state.aiAutostart`. `Desktop.jsx` flips this on mount. `submitPrompt` also opts in. This prevents the worker from spamming `progress` events into `AethelProvider` during the boot phase (see BootScreen pitfall above).

**Valid model IDs** come from `AI_MODELS`. Hugging Face returns `401` for repos that don't exist, which is misleading — verify with `curl -sL https://huggingface.co/<repo>/resolve/main/tokenizer.json` before adding new IDs. Canonical SmolLM2 lives under `HuggingFaceTB/SmolLM2-*-Instruct`, not `onnx-community/SmolLM2-*-Instruct` (that namespace uses an `-ONNX` suffix).

## Memory Graph

`computeLayout(nodes, links)` in the store does BFS radial layout outward from the `self` node. New nodes added at runtime (via `addMemoryNode`, `addNote`, or AI prompts) get positions automatically — no manual coordinates. Orphans (no path to `self`) are placed on an outer ring. Layout is recomputed each render — if you add many nodes, consider memoizing positions.

The graph in `components/modules/MemoryGraph.jsx` is plain SVG with mouse-drag pan, wheel-zoom, click-to-select, and a "Link" action that lets you connect two nodes by clicking a source then a target.

## Cross-module wiring

Modules don't prop-drill; they all read/write the store. Examples of intentional cross-module effects:

- Workspace's Quick Capture → `addNote()` → creates a memory node under `notes` + `self`, increments TopBar's memory gauge.
- AI Core's `submitPrompt` → indexes a memory node from the prompt, increments `tasksClosed` (visible as "Reasoning loops" KPI in Workspace).
- Settings → Intelligence Mode → mutates `state.flavor` → AI Core orb halo, TopBar badge, Terminal prompt, Workspace tagline all update.
- Terminal's `open <module>`, `mode <flavor>`, `theme <name>`, `note <text>`, `ai <prompt>` all dispatch real store actions.
- Command Palette (⌘K) executes the same actions.

## Things to be careful of

- **Don't reintroduce prop-drilling for `flavor`/`hardware`.** Everything reads from the store.
- **Don't break the Installer's exact look.** It's the user's reference and matches the Tauri original. The lucide-react icons we use map 1:1 to the original custom SVGs.
- **Strict Mode double-mounts** can trigger the calibration timeout twice. The calibration is idempotent so this is harmless, but be aware when adding new side effects.
- **The Web Worker chunk is ~880 KB and the ONNX WASM runtime is ~21 MB.** Both are lazy-loaded but listed by `npm run build`. Don't be alarmed.

## Reference

- `SETUP.md` is end-user setup instructions for Windows (for handing the zip to someone else). Not a dev guide.
- Tailwind extensions in `tailwind.config.js`: custom keyframes (`floatY`, `pulseRing`, `caret`, `shimmer`), `transitionTimingFunction.aethel`, custom `boxShadow.glow`. Use these instead of recreating ad-hoc styles.
- Component-level utility classes in `src/index.css`: `.glass`, `.glass-strong`, `.glass-inset`, `.label`, `.ring-soft`, `.grain`, `.animate-in-up`.
