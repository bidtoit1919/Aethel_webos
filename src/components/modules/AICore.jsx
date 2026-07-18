import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain,
  Activity,
  Sparkles,
  Send,
  Zap,
  Gauge,
  Network,
  Trash2,
  Square,
  CircleAlert,
} from "lucide-react";
import { useAethel, useTheme } from "../../store/aethelStore.jsx";

const STATES = {
  Idle: {
    color: "text-emerald-300",
    dot: "bg-emerald-400",
  },
  Thinking: {
    color: "text-blue-300",
    dot: "bg-blue-400",
  },
  Learning: {
    color: "text-violet-300",
    dot: "bg-violet-400",
  },
};

function useDriftingMetric(initial, range, period = 1400) {
  const [v, setV] = useState(initial);
  useEffect(() => {
    const id = setInterval(() => {
      setV((p) => {
        const next = p + (Math.random() - 0.5) * range;
        return Math.max(
          initial - range * 4,
          Math.min(initial + range * 4, next)
        );
      });
    }, period);
    return () => clearInterval(id);
  }, [initial, range, period]);
  return v;
}

function Orb({ state, halo }) {
  return (
    <div className="relative w-[260px] h-[260px] sm:w-[300px] sm:h-[300px] flex items-center justify-center">
      {[0, 0.6, 1.2].map((d, i) => (
        <motion.span
          key={i}
          className="absolute inset-0 rounded-full"
          style={{
            background: `radial-gradient(closest-side, ${halo}, transparent 70%)`,
          }}
          animate={{
            scale: [0.9, 1.15, 0.95],
            opacity: [0.45, 0.0, 0.45],
          }}
          transition={{
            duration: 3.2,
            repeat: Infinity,
            ease: "easeInOut",
            delay: d,
          }}
        />
      ))}

      <motion.div
        animate={{
          scale: state === "Thinking" ? [1, 1.04, 1] : [1, 1.02, 1],
          rotate: [0, 6, -6, 0],
        }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-full"
        style={{
          background:
            "radial-gradient(circle at 30% 30%, #93c5fd, #6366f1 45%, #1e1b4b 100%)",
          boxShadow:
            "0 0 60px rgba(99,102,241,0.6), inset 0 0 40px rgba(0,0,0,0.4)",
        }}
      >
        <div className="absolute inset-3 rounded-full border border-white/20" />
        <div className="absolute inset-6 rounded-full border border-white/10" />
        <div className="absolute inset-10 rounded-full border border-white/10" />
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "conic-gradient(from 0deg, transparent 0%, rgba(255,255,255,0.35) 18%, transparent 36%, transparent 100%)",
            mixBlendMode: "overlay",
          }}
          animate={{ rotate: 360 }}
          transition={{
            duration: state === "Thinking" ? 6 : 14,
            repeat: Infinity,
            ease: "linear",
          }}
        />
        <Brain
          className="absolute inset-0 m-auto w-14 h-14 text-white/90 drop-shadow-lg"
          strokeWidth={1.4}
        />
      </motion.div>

      {[0, 1, 2, 3].map((i) => (
        <motion.span
          key={i}
          className="absolute w-1.5 h-1.5 rounded-full bg-blue-300 shadow-[0_0_10px_rgba(96,165,250,0.9)]"
          style={{ left: "50%", top: "50%" }}
          animate={{
            x: [
              Math.cos(i) * 110,
              Math.cos(i + Math.PI) * 110,
              Math.cos(i) * 110,
            ],
            y: [
              Math.sin(i) * 110,
              Math.sin(i + Math.PI) * 110,
              Math.sin(i) * 110,
            ],
            opacity: [0.2, 1, 0.2],
          }}
          transition={{
            duration: 7 + i * 0.7,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}

const PROMPTS = [
  "Summarize today's brief.",
  "What's the optimal time for deep work?",
  "Recall my open project threads.",
  "What's in my memory graph?",
];

function fmtBytes(n) {
  if (!n && n !== 0) return "—";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

function ModelStatusBanner({ status, progress, error, onRetry }) {
  if (status === "ready" || status === "idle") return null;

  if (status === "error") {
    return (
      <div className="flex items-start gap-3 p-3 rounded-xl bg-rose-500/[0.06] border border-rose-400/20 text-rose-200 text-xs">
        <CircleAlert className="w-4 h-4 mt-0.5 shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="font-semibold mb-0.5">Local model unavailable</div>
          <div className="text-rose-200/70 break-words">
            {error || "Worker reported an error. Using local fallback."}
          </div>
        </div>
        {onRetry && (
          <button
            onClick={onRetry}
            className="text-[10px] uppercase tracking-widest font-bold px-2 py-1 rounded-md border border-rose-400/30 hover:bg-rose-400/10"
          >
            Retry
          </button>
        )}
      </div>
    );
  }

  // loading
  const pct =
    progress && typeof progress.progress === "number"
      ? Math.round(progress.progress)
      : null;
  const file = progress?.file || progress?.name;
  return (
    <div className="p-3 rounded-xl bg-blue-500/[0.06] border border-blue-400/20 text-xs">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-blue-200">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-300 animate-pulse shadow-[0_0_8px_currentColor]" />
          <span className="font-semibold">Calibrating local reasoning core</span>
        </div>
        <span className="tabular-nums text-blue-200/70">
          {pct !== null ? `${pct}%` : "…"}
        </span>
      </div>
      {progress && (
        <>
          <div className="h-1 rounded-full bg-white/5 overflow-hidden mb-1.5">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-indigo-400 transition-[width] duration-300"
              style={{ width: `${pct ?? 12}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-gray-500">
            <span className="truncate pr-2">{file || "downloading…"}</span>
            <span className="tabular-nums shrink-0">
              {fmtBytes(progress.loaded)} / {fmtBytes(progress.total)}
            </span>
          </div>
        </>
      )}
      <div className="mt-1.5 text-[10px] text-blue-200/60">
        First-time setup only · model stays on this device after this.
      </div>
    </div>
  );
}

export default function AICore() {
  const { state, submitPrompt, clearAiLog, cancelGeneration } = useAethel();
  const theme = useTheme();
  const [prompt, setPrompt] = useState("");
  const scrollRef = useRef(null);

  const flavor = state.flavor || "Core";
  const halo = theme.flavorHalos[flavor] || theme.accent;

  // Derive visible state from real activity
  const derivedState = state.aiBusy
    ? "Thinking"
    : state.aiLog[state.aiLog.length - 1]?.role === "aethel"
    ? "Learning"
    : "Idle";

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [state.aiLog]);

  const tokens = useDriftingMetric(
    flavor === "Prime" ? 88 : flavor === "Nano" ? 28 : 48,
    6,
    900
  );
  const depth = useDriftingMetric(
    flavor === "Prime" ? 24 : flavor === "Nano" ? 6 : 12,
    0.8,
    1600
  );
  const heat = useDriftingMetric(
    flavor === "Prime" ? 58 : flavor === "Nano" ? 22 : 38,
    3,
    1800
  );
  const context = Math.min(
    100,
    35 + state.memoryNodes.length * 1.6 + state.notes.length * 0.8
  );

  const stats = useMemo(
    () => [
      {
        label: "Tokens/sec",
        value: Math.round(tokens),
        icon: Zap,
        color: "text-blue-300",
      },
      {
        label: "Cognition Depth",
        value: depth.toFixed(1),
        icon: Brain,
        color: "text-violet-300",
      },
      {
        label: "Context Field",
        value: `${Math.round(context)}%`,
        icon: Network,
        color: "text-emerald-300",
      },
      {
        label: "Thermal Load",
        value: `${Math.round(heat)}°`,
        icon: Gauge,
        color: "text-orange-300",
      },
    ],
    [tokens, depth, context, heat]
  );

  const submit = () => {
    const p = prompt.trim();
    if (!p || state.aiBusy) return;
    setPrompt("");
    submitPrompt(p);
  };

  return (
    <div className="p-5 md:p-8 grid lg:grid-cols-[1fr_360px] gap-6 h-full">
      <div className="relative flex flex-col min-h-0">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div>
            <div className="label">Aethel · {flavor} Core</div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tighter">
              Sovereign Intelligence
            </h1>
          </div>
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold">
            <span
              className={`w-1.5 h-1.5 rounded-full ${STATES[derivedState].dot} shadow-[0_0_8px_currentColor] ${STATES[derivedState].color}`}
            />
            <span className={STATES[derivedState].color}>
              {derivedState}
              {derivedState === "Thinking" ? "…" : ""}
            </span>
          </div>
        </div>

        <div className="relative flex-1 rounded-2xl bg-black/30 border border-white/10 overflow-hidden flex items-center justify-center min-h-[280px]">
          <Orb state={derivedState} halo={halo} />
        </div>

        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.label}
                className="p-3 rounded-xl bg-white/[0.04] border border-white/10"
              >
                <div className="flex items-center gap-2 mb-1">
                  <Icon className={`w-3.5 h-3.5 ${s.color}`} strokeWidth={2} />
                  <span className="label">{s.label}</span>
                </div>
                <div className="text-lg font-bold tabular-nums">{s.value}</div>
              </div>
            );
          })}
        </div>
      </div>

      <aside className="flex flex-col rounded-2xl bg-white/[0.04] border border-white/10 overflow-hidden min-h-0">
        <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-300" />
            <span className="text-sm font-medium">Reasoning Stream</span>
            {state.aiStatus === "ready" && (
              <span className="text-[10px] uppercase tracking-widest text-emerald-300/80">
                · local
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            {state.aiBusy && (
              <button
                onClick={cancelGeneration}
                className="p-1 rounded-md text-rose-300 hover:text-rose-200 hover:bg-rose-500/10 transition"
                title="Stop generating"
              >
                <Square className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={clearAiLog}
              className="p-1 rounded-md text-gray-500 hover:text-white hover:bg-white/[0.04] transition"
              title="Clear stream"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-sm"
        >
          <ModelStatusBanner
            status={state.aiStatus}
            progress={state.aiProgress}
            error={state.aiError}
          />
          <AnimatePresence initial={false}>
            {state.aiLog.map((l) => (
              <motion.div
                key={l.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`p-3 rounded-xl border ${
                  l.role === "user"
                    ? "bg-blue-500/10 border-blue-400/20 text-blue-100"
                    : l.role === "aethel"
                    ? "bg-white/[0.04] border-white/10 text-gray-200"
                    : "bg-emerald-500/5 border-emerald-400/15 text-emerald-200"
                }`}
              >
                <div className="text-[10px] uppercase tracking-widest text-gray-500 mb-1">
                  {l.role}
                </div>
                <div className="leading-relaxed whitespace-pre-wrap">
                  {l.text}
                  {l.streaming && (
                    <span className="inline-block w-1.5 h-3.5 align-text-bottom ml-0.5 bg-blue-300/80 animate-caret" />
                  )}
                  {l.streaming && !l.text && (
                    <span className="text-blue-300/60 italic text-xs">
                      thinking…
                    </span>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <div className="px-3 pb-3">
          <div className="flex flex-wrap gap-1.5 mb-2">
            {PROMPTS.map((p, i) => (
              <button
                key={i}
                onClick={() => setPrompt(p)}
                className="text-[10px] text-gray-400 hover:text-white px-2 py-1 rounded-full bg-white/[0.03] border border-white/10"
              >
                {p.length > 32 ? p.slice(0, 30) + "…" : p}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 p-2 rounded-xl bg-black/30 border border-white/10 focus-within:border-blue-400/50 transition">
            <Activity className="w-4 h-4 text-blue-300/80" />
            <input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              disabled={state.aiBusy}
              placeholder={
                state.aiBusy
                  ? "Aethel is thinking…"
                  : "Ask Aethel anything · stays local"
              }
              className="flex-1 bg-transparent outline-none text-sm placeholder:text-gray-600 disabled:opacity-60"
            />
            <button
              onClick={submit}
              disabled={state.aiBusy || !prompt.trim()}
              className="p-1.5 rounded-lg bg-blue-500 hover:bg-blue-400 disabled:bg-white/10 disabled:text-gray-500 transition text-white"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
