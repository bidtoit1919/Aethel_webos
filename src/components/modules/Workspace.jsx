import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  FileText,
  Calendar,
  Brain,
  Network,
  TrendingUp,
  CheckCircle2,
  Sparkles,
  Send,
  Trash2,
} from "lucide-react";
import { useAethel, useTheme } from "../../store/aethelStore.jsx";
import { FLAVOR_META } from "../../lib/classifyFlavor.js";

const ROUTINES = [
  {
    id: "morning",
    title: "Morning Sync",
    time: "07:30",
    desc: "Reasoning warm-up · indexes overnight memory.",
    icon: Brain,
    accent: "text-blue-300",
  },
  {
    id: "deepwork",
    title: "Deep Work",
    time: "10:00 – 12:30",
    desc: "Local-only inference · notifications muted.",
    icon: Activity,
    accent: "text-emerald-300",
  },
  {
    id: "brief",
    title: "Brief Review",
    time: "16:45",
    desc: "Aethel drafts a private summary of the day.",
    icon: FileText,
    accent: "text-violet-300",
  },
];

function fmtTimeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.floor(h / 24);
  return `${d}d`;
}

export default function Workspace() {
  const { state, addNote, removeNote, submitPrompt } = useAethel();
  const theme = useTheme();
  const flavor = state.flavor || "Core";
  const meta = FLAVOR_META[flavor] || FLAVOR_META.Core;
  const halo = theme.flavorHalos[flavor] || theme.accent;

  const [capture, setCapture] = useState("");
  const [activeRoutines, setActiveRoutines] = useState({
    morning: true,
    deepwork: true,
    brief: true,
  });

  // Force re-render every 30s so "time ago" stays fresh
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(id);
  }, []);

  const sessionMin = Math.max(
    1,
    Math.floor((Date.now() - state.bootedAt) / 60000)
  );

  const KPIS = [
    {
      label: "Reasoning loops",
      value: String(state.tasksClosed),
      icon: CheckCircle2,
      color: "text-emerald-300",
    },
    {
      label: "Memory size",
      value: `${state.memoryNodes.length} nodes`,
      icon: Network,
      color: "text-violet-300",
    },
    {
      label: "Sovereign uptime",
      value:
        sessionMin > 60
          ? `${Math.floor(sessionMin / 60)}h ${sessionMin % 60}m`
          : `${sessionMin}m`,
      icon: TrendingUp,
      color: "text-blue-300",
    },
  ];

  const submitCapture = () => {
    const v = capture.trim();
    if (!v) return;
    addNote(v);
    setCapture("");
  };

  const summarize = () => {
    submitPrompt("Give me a private brief of today's surface.");
  };

  return (
    <div className="p-6 md:p-8 grid lg:grid-cols-[1.4fr_1fr] gap-6 h-full">
      <div className="space-y-5 min-w-0">
        <div>
          <div className="label">Workspace · {flavor}</div>
          <h1 className="text-3xl font-black tracking-tighter">
            Today's surface
          </h1>
          <p className="text-sm text-gray-400 mt-1">{meta.tagline}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {KPIS.map((k) => {
            const Icon = k.icon;
            return (
              <div
                key={k.label}
                className="p-4 rounded-2xl bg-white/[0.04] border border-white/10"
              >
                <div className="flex items-center gap-2 mb-1">
                  <Icon className={`w-3.5 h-3.5 ${k.color}`} />
                  <span className="label">{k.label}</span>
                </div>
                <div className="text-xl font-bold">{k.value}</div>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl bg-white/[0.04] border border-white/10 overflow-hidden">
          <div className="px-5 py-3 border-b border-white/5 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-300" />
            <span className="text-sm font-medium">Routines</span>
          </div>
          <div className="divide-y divide-white/5">
            {ROUTINES.map((r, i) => {
              const Icon = r.icon;
              const on = activeRoutines[r.id];
              return (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.4 }}
                  className="px-5 py-4 flex items-center gap-3 hover:bg-white/[0.02] transition"
                >
                  <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center shrink-0">
                    <Icon className={`w-4 h-4 ${r.accent}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <div className="font-medium">{r.title}</div>
                      <span className="text-[10px] uppercase tracking-widest text-gray-500">
                        {r.time}
                      </span>
                    </div>
                    <div className="text-xs text-gray-400 mt-0.5">{r.desc}</div>
                  </div>
                  <button
                    onClick={() =>
                      setActiveRoutines((s) => ({ ...s, [r.id]: !s[r.id] }))
                    }
                    className={`text-[10px] uppercase tracking-widest font-bold px-2.5 py-1 rounded-full border transition ${
                      on
                        ? "bg-emerald-500/10 border-emerald-400/30 text-emerald-300"
                        : "bg-white/[0.03] border-white/10 text-gray-500 hover:text-white"
                    }`}
                  >
                    {on ? "Active" : "Paused"}
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl bg-white/[0.04] border border-white/10 overflow-hidden">
          <div className="px-5 py-3 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-300" />
              <span className="text-sm font-medium">
                Captures · {state.notes.length}
              </span>
            </div>
            {state.notes.length > 0 && (
              <span className="text-[10px] uppercase tracking-widest text-gray-500">
                Encrypted · local
              </span>
            )}
          </div>
          <div className="divide-y divide-white/5 max-h-64 overflow-y-auto">
            {state.notes.length === 0 && (
              <div className="px-5 py-6 text-xs text-gray-500 text-center">
                Nothing captured yet. Anything you write below indexes into the
                memory graph.
              </div>
            )}
            <AnimatePresence initial={false}>
              {state.notes.map((n) => (
                <motion.div
                  key={n.id}
                  layout
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  className="px-5 py-3 flex items-start gap-3 group"
                >
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-gray-200 whitespace-pre-wrap break-words">
                      {n.body}
                    </div>
                    <div className="text-[10px] uppercase tracking-widest text-gray-500 mt-1">
                      {fmtTimeAgo(n.ts)} ago
                    </div>
                  </div>
                  <button
                    onClick={() => removeNote(n.id)}
                    className="opacity-0 group-hover:opacity-100 transition p-1 rounded-md text-gray-500 hover:text-rose-300"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <aside className="space-y-5">
        <div className="rounded-2xl p-5 bg-white/[0.04] border border-white/10 relative overflow-hidden">
          <div
            className="absolute -inset-px rounded-2xl pointer-events-none"
            style={{
              background: `radial-gradient(closest-side, ${halo}, transparent 70%)`,
              opacity: 0.3,
            }}
          />
          <div className="relative">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-blue-300" />
              <span className="label">Brief</span>
            </div>
            <p className="text-sm text-gray-200 leading-relaxed mb-3">
              {state.notes.length === 0
                ? `You haven't captured anything today. Aethel suggests starting with a single observation before deep work.`
                : `${state.notes.length} captures indexed today across ${state.memoryNodes.length} nodes. Aethel can summarize them into a private brief.`}
            </p>
            <button
              onClick={summarize}
              disabled={state.aiBusy}
              className="text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-400 disabled:bg-white/10 disabled:text-gray-500 text-white font-medium transition"
            >
              <Brain className="w-3 h-3" /> Draft brief in AI Core
            </button>
          </div>
        </div>

        <div className="rounded-2xl p-5 bg-white/[0.04] border border-white/10">
          <div className="label mb-3">Quick capture</div>
          <textarea
            placeholder="Capture a thought · stays local"
            rows={4}
            value={capture}
            onChange={(e) => setCapture(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") submitCapture();
            }}
            className="w-full bg-black/30 border border-white/10 rounded-xl p-3 text-sm text-white placeholder:text-gray-600 outline-none focus:border-blue-400/50 resize-none transition"
          />
          <div className="flex items-center justify-between mt-2">
            <div className="text-[10px] uppercase tracking-widest text-gray-500">
              ⌘+↩ to save
            </div>
            <button
              onClick={submitCapture}
              disabled={!capture.trim()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-400 disabled:bg-white/10 disabled:text-gray-500 text-white text-xs font-bold transition"
            >
              <Send className="w-3 h-3" />
              Capture
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
