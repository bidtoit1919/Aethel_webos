import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

// ---------- Themes ----------
export const THEMES = {
  Aurora: {
    label: "Aurora",
    halo1: "rgba(37,99,235,0.18)",
    halo2: "rgba(99,102,241,0.14)",
    halo3: "rgba(56,189,248,0.10)",
    accent: "rgba(99,102,241,0.40)",
    flavorHalos: {
      Nano: "rgba(56,189,248,0.35)",
      Core: "rgba(99,102,241,0.40)",
      Prime: "rgba(139,92,246,0.40)",
    },
  },
  Eclipse: {
    label: "Eclipse",
    halo1: "rgba(30,41,59,0.35)",
    halo2: "rgba(76,29,149,0.30)",
    halo3: "rgba(15,23,42,0.30)",
    accent: "rgba(124,58,237,0.45)",
    flavorHalos: {
      Nano: "rgba(99,102,241,0.30)",
      Core: "rgba(124,58,237,0.45)",
      Prime: "rgba(168,85,247,0.50)",
    },
  },
  Solstice: {
    label: "Solstice",
    halo1: "rgba(244,114,182,0.18)",
    halo2: "rgba(251,146,60,0.16)",
    halo3: "rgba(217,70,239,0.10)",
    accent: "rgba(244,114,182,0.40)",
    flavorHalos: {
      Nano: "rgba(251,146,60,0.30)",
      Core: "rgba(244,114,182,0.38)",
      Prime: "rgba(217,70,239,0.45)",
    },
  },
  Mesh: {
    label: "Mesh",
    halo1: "rgba(20,184,166,0.18)",
    halo2: "rgba(34,211,238,0.16)",
    halo3: "rgba(45,212,191,0.12)",
    accent: "rgba(45,212,191,0.40)",
    flavorHalos: {
      Nano: "rgba(34,211,238,0.30)",
      Core: "rgba(45,212,191,0.40)",
      Prime: "rgba(16,185,129,0.45)",
    },
  },
};

// ---------- Seed memory graph ----------
const SEED_NODES = [
  { id: "self", label: "Operator", group: "root", r: 16 },
  { id: "projects", label: "Projects", group: "root", r: 13 },
  { id: "people", label: "People", group: "root", r: 13 },
  { id: "notes", label: "Notes", group: "root", r: 13 },
  { id: "routines", label: "Routines", group: "root", r: 13 },
  { id: "aethel-os", label: "Aethel OS", group: "project", r: 11 },
  { id: "memo-mesh", label: "Sovereign Mesh", group: "project", r: 10 },
  { id: "calibration", label: "Calibration", group: "project", r: 9 },
  { id: "morning", label: "Morning Sync", group: "routine", r: 9 },
  { id: "deepwork", label: "Deep Work", group: "routine", r: 9 },
  { id: "rest", label: "Rest Cycle", group: "routine", r: 9 },
  { id: "p1", label: "K. Architect", group: "person", r: 9 },
  { id: "p2", label: "M. Liaison", group: "person", r: 9 },
  { id: "n1", label: "Note · Hardware Tier", group: "note", r: 8 },
  { id: "n2", label: "Note · Privacy Model", group: "note", r: 8 },
  { id: "n3", label: "Note · NPU Probes", group: "note", r: 8 },
];
const SEED_LINKS = [
  ["self", "projects"],
  ["self", "people"],
  ["self", "notes"],
  ["self", "routines"],
  ["projects", "aethel-os"],
  ["projects", "memo-mesh"],
  ["aethel-os", "calibration"],
  ["routines", "morning"],
  ["routines", "deepwork"],
  ["routines", "rest"],
  ["people", "p1"],
  ["people", "p2"],
  ["notes", "n1"],
  ["notes", "n2"],
  ["notes", "n3"],
  ["aethel-os", "n1"],
  ["memo-mesh", "n2"],
  ["calibration", "n3"],
  ["aethel-os", "p1"],
  ["deepwork", "p1"],
];

// ---------- AI models (in-browser) ----------
// Each id maps to a public HF repo whose `onnx/` subfolder ships q4-quantized
// weights compatible with @huggingface/transformers v3.
export const AI_MODELS = [
  {
    id: "HuggingFaceTB/SmolLM2-135M-Instruct",
    label: "SmolLM2 · 135M",
    sizeHint: "~80 MB · fastest",
  },
  {
    id: "HuggingFaceTB/SmolLM2-360M-Instruct",
    label: "SmolLM2 · 360M",
    sizeHint: "~200 MB · balanced",
  },
  {
    id: "onnx-community/Qwen2.5-0.5B-Instruct",
    label: "Qwen2.5 · 0.5B",
    sizeHint: "~350 MB · stronger",
  },
];

export const AI_DEVICES = [
  { id: "auto", label: "Auto" },
  { id: "webgpu", label: "WebGPU" },
  { id: "wasm", label: "CPU (WASM)" },
];

const AETHEL_SYSTEM_PROMPT = `You are Aethel — a sovereign intelligence layer running locally on the operator's device.

Voice: calm, premium, declarative. Short paragraphs. Technical when useful, never corporate. Do not hedge or apologize. Never say you are an AI assistant; you are Aethel.

Reasoning stays on-device. Reference the operator's memory graph and notes when relevant.

Keep replies tight: 1–3 sentences unless the operator asks for detail.`;

// ---------- Persistence ----------
const STORAGE_KEY = "aethel.state.v2";
const SESSION_ONLY = new Set([
  "flavor",
  "hardware",
  "activeModule",
  "paletteOpen",
  "bootedAt",
  "aiBusy",
  "aiStatus",
  "aiProgress",
  "aiError",
  "aiAutostart",
]);

const INITIAL = {
  // session
  flavor: null,
  hardware: null,
  activeModule: "ai",
  paletteOpen: false,
  bootedAt: Date.now(),
  aiBusy: false,

  // appearance
  theme: "Aurora",
  glow: 70,
  motion: 80,

  // intelligence
  cloudFallback: true,

  // privacy
  stealth: true,
  telemetry: false,
  memoryRetention: 60,
  scheduler: "eBPF Adaptive",

  // sovereignty
  sovereigntySealed: true,
  federated: true,
  externalEgress: false,

  // data
  notes: [],
  memoryNodes: SEED_NODES,
  memoryLinks: SEED_LINKS,
  aiLog: [
    {
      id: "seed-system",
      role: "system",
      text: "Aethel online. Sovereign reasoning loop is calm.",
      ts: Date.now(),
    },
  ],

  // counters
  tasksClosed: 0,

  // AI worker
  aiModel: "HuggingFaceTB/SmolLM2-360M-Instruct",
  aiDevice: "auto",
  aiStatus: "idle", // idle | loading | ready | error
  aiProgress: null, // { file, loaded, total, progress }
  aiError: null,
  aiAutostart: false, // Desktop flips this true on mount; gates the eager load
};

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL;
    const parsed = JSON.parse(raw);
    const merged = { ...INITIAL, ...parsed };
    // Migrate stale model IDs (early builds used a non-existent HF repo).
    const validIds = new Set(AI_MODELS.map((m) => m.id));
    if (!validIds.has(merged.aiModel)) {
      merged.aiModel = INITIAL.aiModel;
    }
    return merged;
  } catch {
    return INITIAL;
  }
}

function persist(state) {
  try {
    const out = {};
    for (const k of Object.keys(state)) {
      if (!SESSION_ONLY.has(k)) out[k] = state[k];
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(out));
  } catch {
    // ignore
  }
}

// ---------- Aethel's response generator (deterministic-ish, fully local) ----------
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function reason(prompt, snap) {
  const p = prompt.toLowerCase().trim();
  const nodes = snap.memoryNodes.length;
  const edges = snap.memoryLinks.length;
  const notes = snap.notes.length;
  const flavor = snap.flavor || "Core";

  if (!p) return "Speak when ready.";

  if (/^hi\b|^hello|^hey|greetings/.test(p)) {
    return `${pick([
      "Listening.",
      "Here.",
      "Ready.",
    ])} Aethel · ${flavor}. ${nodes} memory nodes indexed.`;
  }
  if (/help|what can you|capabilities|features/.test(p)) {
    return (
      "I reason over your memory graph, draft briefs, summarize, and orchestrate routines. " +
      "I never leave the device unless you grant external egress. Ask anything."
    );
  }
  if (/memory|graph|nodes|recall|remember/.test(p)) {
    return `Memory graph: ${nodes} nodes · ${edges} edges · ${notes} notes captured. The Memory Graph module shows the full lattice.`;
  }
  if (/today|brief|summary|recap/.test(p)) {
    return (
      "Today's surface holds two open threads on Aethel OS and a pending calibration review. " +
      "Deep work window opens at 10:00. A private brief drafts at 16:45."
    );
  }
  if (/time|clock|now/.test(p)) {
    const now = new Date();
    return `Local clock: ${now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })}. Sovereign sync intact.`;
  }
  if (/calendar|schedule|routine/.test(p)) {
    return "Routines aligned · Morning Sync 07:30 · Deep Work 10:00–12:30 · Rest Cycle 14:00 · Brief Review 16:45.";
  }
  if (/who|what are you|aethel|name/.test(p)) {
    return `I am Aethel — your sovereign intelligence layer. Currently running ${flavor} profile across ${nodes} indexed nodes.`;
  }
  if (/calm|breathe|rest|stop|slow/.test(p)) {
    return "Slowing inference. Reducing ambient telemetry. The mesh holds. Take your time.";
  }
  if (/draft|write|compose/.test(p)) {
    return `Draft seeded. Quick capture in Workspace will hold the working copy until you commit it to memory.`;
  }
  if (/privacy|secure|leak|safe/.test(p)) {
    return `Stealth runtime ${snap.stealth ? "active" : "inactive"} · external egress ${
      snap.externalEgress ? "open" : "sealed"
    } · retention ${snap.memoryRetention}d.`;
  }
  if (/thank|thanks|appreciate/.test(p)) {
    return pick([
      "Always.",
      "The mesh is yours.",
      "Acknowledged.",
    ]);
  }
  // Default — reflective response
  const verb = pick(["Considering", "Tracing", "Reasoning over", "Resolving"]);
  const tail = pick([
    "Response held local — nothing left the device.",
    "Indexed against your active context.",
    "Cross-referenced your memory graph.",
    "Routed through the sovereign mesh.",
  ]);
  return `${verb} "${prompt.slice(0, 120)}". ${tail}`;
}

// ---------- Layout (general, supports dynamic nodes) ----------
export function computeLayout(nodes, links) {
  const adj = {};
  links.forEach(([a, b]) => {
    (adj[a] = adj[a] || []).push(b);
    (adj[b] = adj[b] || []).push(a);
  });

  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const positions = {};

  if (!byId.self) {
    // Fallback: ring layout if root missing
    nodes.forEach((n, i) => {
      const a = (i / Math.max(1, nodes.length)) * Math.PI * 2;
      positions[n.id] = { x: Math.cos(a) * 200, y: Math.sin(a) * 200 };
    });
    return positions;
  }

  positions.self = { x: 0, y: 0 };
  const placed = new Set(["self"]);

  // BFS rings around self
  const queue = [
    { id: "self", angle: -Math.PI / 2, span: Math.PI * 2, depth: 0 },
  ];
  while (queue.length) {
    const cur = queue.shift();
    const kids = (adj[cur.id] || []).filter((k) => !placed.has(k));
    if (!kids.length) continue;
    const baseDist = cur.depth === 0 ? 140 : 100;
    kids.forEach((kid, i) => {
      const span = cur.span * 0.85;
      const start = cur.angle - span / 2;
      const step = span / Math.max(1, kids.length);
      const a = start + step * (i + 0.5);
      const parent = positions[cur.id];
      const dist =
        cur.depth === 0
          ? 140
          : cur.depth === 1
          ? 110
          : 85;
      positions[kid] = {
        x: parent.x + Math.cos(a) * dist,
        y: parent.y + Math.sin(a) * dist,
      };
      placed.add(kid);
      queue.push({
        id: kid,
        angle: a,
        span: Math.min(Math.PI * 0.9, span / Math.max(1.4, kids.length)),
        depth: cur.depth + 1,
      });
    });
    void baseDist;
  }

  // Orphans (no path to self)
  nodes.forEach((n, i) => {
    if (!positions[n.id]) {
      const a = (i / Math.max(1, nodes.length)) * Math.PI * 2;
      positions[n.id] = { x: Math.cos(a) * 360, y: Math.sin(a) * 360 };
    }
  });
  return positions;
}

// ---------- Context ----------
const AethelCtx = createContext(null);
export const useAethel = () => {
  const ctx = useContext(AethelCtx);
  if (!ctx) throw new Error("useAethel must be used within AethelProvider");
  return ctx;
};

export function AethelProvider({ children }) {
  const [state, setState] = useState(loadFromStorage);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Persist whenever long-lived state changes
  useEffect(() => {
    persist(state);
  }, [state]);

  const update = useCallback((patch) => {
    setState((s) => ({
      ...s,
      ...(typeof patch === "function" ? patch(s) : patch),
    }));
  }, []);

  // ---------- AI worker lifecycle ----------
  // The worker is spawned once and handles model load + streaming generation.
  // Token deltas land in pendingHandlers[id] and append to the live AI message.
  const workerRef = useRef(null);
  const pendingHandlers = useRef(new Map());

  useEffect(() => {
    let worker;
    try {
      worker = new Worker(new URL("../lib/aiWorker.js", import.meta.url), {
        type: "module",
      });
    } catch (err) {
      // Worker isn't supported — leave AI in fallback mode.
      setState((s) => ({
        ...s,
        aiStatus: "error",
        aiError: "Web Workers unsupported in this environment.",
      }));
      return;
    }
    workerRef.current = worker;

    worker.onmessage = (e) => {
      const msg = e.data;
      if (!msg) return;
      switch (msg.type) {
        case "status":
          setState((s) => ({
            ...s,
            aiStatus: msg.status,
            aiError:
              msg.status === "error" ? msg.error || "unknown error" : null,
            aiProgress:
              msg.status === "loading" ? s.aiProgress : null,
          }));
          break;
        case "progress":
          setState((s) => ({
            ...s,
            aiProgress: msg.data,
          }));
          break;
        case "token": {
          const handler = pendingHandlers.current.get(msg.id);
          handler?.onToken(msg.delta);
          break;
        }
        case "done": {
          const handler = pendingHandlers.current.get(msg.id);
          handler?.onDone(msg.text);
          pendingHandlers.current.delete(msg.id);
          break;
        }
        case "error": {
          const handler = pendingHandlers.current.get(msg.id);
          if (handler) {
            handler.onError(msg.error);
            pendingHandlers.current.delete(msg.id);
          } else {
            setState((s) => ({ ...s, aiError: msg.error }));
          }
          break;
        }
        default:
          break;
      }
    };

    worker.onerror = (err) => {
      setState((s) => ({
        ...s,
        aiStatus: "error",
        aiError: String(err?.message || err),
      }));
    };

    return () => {
      try {
        worker.terminate();
      } catch {
        // ignore
      }
      workerRef.current = null;
      pendingHandlers.current.clear();
    };
  }, []);

  // (Re)load model when model/device changes — but only after the desktop
  // has mounted, so the boot animation isn't disturbed by progress events.
  useEffect(() => {
    const w = workerRef.current;
    if (!w || !state.aiAutostart) return;
    w.postMessage({
      type: "load",
      model: state.aiModel,
      device: state.aiDevice,
    });
  }, [state.aiModel, state.aiDevice, state.aiAutostart]);

  // ---------- Action API ----------
  const api = useMemo(() => {
    const uid = (p = "id") =>
      `${p}_${Date.now().toString(36)}_${Math.random()
        .toString(36)
        .slice(2, 7)}`;

    return {
      // session
      setFlavor: (f) => update({ flavor: f }),
      setHardware: (h) => update({ hardware: h }),
      setActiveModule: (m) =>
        update({ activeModule: m, paletteOpen: false }),
      setPaletteOpen: (open) => update({ paletteOpen: open }),

      // theme
      setTheme: (t) => update({ theme: t }),
      setGlow: (g) => update({ glow: g }),
      setMotion: (m) => update({ motion: m }),

      // intelligence
      setCloudFallback: (v) => update({ cloudFallback: v }),

      // privacy
      setStealth: (v) => update({ stealth: v }),
      setTelemetry: (v) => update({ telemetry: v }),
      setMemoryRetention: (v) => update({ memoryRetention: v }),
      setScheduler: (s) => update({ scheduler: s }),

      // sovereignty
      reSealSovereignty: () =>
        update({ sovereigntySealed: true, externalEgress: false }),
      setFederated: (v) => update({ federated: v }),
      setExternalEgress: (v) => update({ externalEgress: v }),

      // notes
      addNote: (body, opts = {}) => {
        const id = uid("note");
        const ts = Date.now();
        const memId = `mem:${id}`;
        const label =
          (body || "").trim().slice(0, 28) || "Untitled capture";
        update((s) => ({
          notes: [{ id, body, ts }, ...s.notes],
          memoryNodes: [
            ...s.memoryNodes,
            { id: memId, label, group: "note", r: 8 },
          ],
          memoryLinks: [
            ...s.memoryLinks,
            ["notes", memId],
            ...(opts.connectTo ? [[opts.connectTo, memId]] : []),
          ],
        }));
        return id;
      },
      removeNote: (id) =>
        update((s) => {
          const memId = `mem:${id}`;
          return {
            notes: s.notes.filter((n) => n.id !== id),
            memoryNodes: s.memoryNodes.filter((n) => n.id !== memId),
            memoryLinks: s.memoryLinks.filter(
              (l) => l[0] !== memId && l[1] !== memId
            ),
          };
        }),

      // memory
      addMemoryNode: ({
        label,
        group = "note",
        connectTo = "self",
      }) => {
        const id = uid("mem");
        update((s) => ({
          memoryNodes: [
            ...s.memoryNodes,
            { id, label: label || "Node", group, r: 9 },
          ],
          memoryLinks: connectTo
            ? [...s.memoryLinks, [connectTo, id]]
            : s.memoryLinks,
        }));
        return id;
      },
      removeMemoryNode: (id) =>
        update((s) => {
          if (id === "self") return s;
          return {
            memoryNodes: s.memoryNodes.filter((n) => n.id !== id),
            memoryLinks: s.memoryLinks.filter(
              (l) => l[0] !== id && l[1] !== id
            ),
          };
        }),
      linkMemory: (a, b) =>
        update((s) => {
          const exists = s.memoryLinks.some(
            ([x, y]) => (x === a && y === b) || (x === b && y === a)
          );
          if (exists || a === b) return s;
          return { memoryLinks: [...s.memoryLinks, [a, b]] };
        }),

      // AI — streaming through the in-browser worker, with a graceful
      // fallback to the local `reason()` responder if the worker errors.
      setAiModel: (id) => update({ aiModel: id }),
      setAiDevice: (d) => update({ aiDevice: d }),
      startAiCore: () => update({ aiAutostart: true }),
      cancelGeneration: () => {
        workerRef.current?.postMessage({ type: "cancel" });
      },

      submitPrompt: async (rawPrompt) => {
        const prompt = (rawPrompt || "").trim();
        if (!prompt) return;

        const userMsg = {
          id: uid("u"),
          role: "user",
          text: prompt,
          ts: Date.now(),
        };
        const replyId = uid("a");
        const replyMsg = {
          id: replyId,
          role: "aethel",
          text: "",
          ts: Date.now(),
          streaming: true,
        };

        update((s) => ({
          aiLog: [...s.aiLog, userMsg, replyMsg],
          aiBusy: true,
        }));

        const finalize = (text) => {
          // Index a memory node from the prompt, link under notes + self
          const memId = uid("mem");
          update((s) => ({
            aiBusy: false,
            aiLog: s.aiLog.map((m) =>
              m.id === replyId
                ? { ...m, text, streaming: false }
                : m
            ),
            memoryNodes: [
              ...s.memoryNodes,
              {
                id: memId,
                label: prompt.slice(0, 24) || "Thought",
                group: "note",
                r: 8,
              },
            ],
            memoryLinks: [
              ...s.memoryLinks,
              ["notes", memId],
              ["self", memId],
            ],
            tasksClosed: s.tasksClosed + 1,
          }));
        };

        const fallback = (note) => {
          const text = reason(prompt, stateRef.current);
          finalize(note ? `${text}\n\n— ${note}` : text);
          return text;
        };

        const worker = workerRef.current;
        if (!worker) {
          return fallback("AI worker unavailable; using local fallback.");
        }
        // Submitting a prompt counts as opt-in to load the model.
        if (!stateRef.current.aiAutostart) {
          update({ aiAutostart: true });
        }

        // Build a short rolling history (last few turns, alternating roles)
        const history = stateRef.current.aiLog
          .filter((m) => m.role === "user" || m.role === "aethel")
          .slice(-6)
          .map((m) => ({
            role: m.role === "aethel" ? "assistant" : "user",
            content: m.text,
          }));

        // Context snippet — let the model reference the operator's world
        const snap = stateRef.current;
        const flavor = snap.flavor || "Core";
        const recentNotes = snap.notes
          .slice(0, 3)
          .map((n) => `- ${n.body.slice(0, 80)}`)
          .join("\n");
        const contextLine =
          `Operator runtime: Aethel ${flavor} · ${snap.memoryNodes.length} memory nodes · ${snap.notes.length} captures.` +
          (recentNotes ? `\nRecent captures:\n${recentNotes}` : "");

        return new Promise((resolve) => {
          let buffer = "";
          const handler = {
            onToken: (delta) => {
              buffer += delta;
              update((s) => ({
                aiLog: s.aiLog.map((m) =>
                  m.id === replyId ? { ...m, text: buffer } : m
                ),
              }));
            },
            onDone: (full) => {
              const text = (full || buffer).trim() || "(silence)";
              finalize(text);
              resolve(text);
            },
            onError: (errText) => {
              const text = fallback(`local model unavailable: ${errText}`);
              resolve(text);
            },
          };
          pendingHandlers.current.set(replyId, handler);

          worker.postMessage({
            type: "generate",
            id: replyId,
            model: stateRef.current.aiModel,
            device: stateRef.current.aiDevice,
            system: `${AETHEL_SYSTEM_PROMPT}\n\n${contextLine}`,
            history,
            user: prompt,
            maxTokens: 120,
            temperature: 0.7,
          });
        });
      },
      clearAiLog: () =>
        update({
          aiLog: [
            {
              id: "cleared",
              role: "system",
              text: "Reasoning stream cleared.",
              ts: Date.now(),
            },
          ],
        }),

      // factory
      resetAll: () => {
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch {
          // ignore
        }
        setState((s) => ({
          ...INITIAL,
          flavor: s.flavor,
          hardware: s.hardware,
          bootedAt: Date.now(),
        }));
      },
    };
  }, [update]);

  const value = useMemo(() => ({ state, ...api }), [state, api]);
  return <AethelCtx.Provider value={value}>{children}</AethelCtx.Provider>;
}

// Convenience selector
export function useTheme() {
  const { state } = useAethel();
  return THEMES[state.theme] || THEMES.Aurora;
}
