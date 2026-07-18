import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Wifi,
  WifiOff,
  Activity,
  Cpu,
  Search,
  Lock,
  Globe,
  Brain,
} from "lucide-react";
import Logo from "./ui/Logo.jsx";
import { useAethel } from "../store/aethelStore.jsx";

function useClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

function useOnline() {
  const [online, setOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    };
  }, []);
  return online;
}

// Memory % — climbs with how much you've stored, plus organic drift.
function useMemoryGauge(nodes, notes) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      const base = Math.min(82, 22 + nodes * 0.6 + notes * 1.2);
      setV((p) => {
        const target = base + (Math.random() - 0.5) * 6;
        return p + (target - p) * 0.35;
      });
    }, 1200);
    return () => clearInterval(id);
  }, [nodes, notes]);
  return v;
}

export default function TopBar() {
  const { state, setPaletteOpen } = useAethel();
  const now = useClock();
  const online = useOnline();
  const mem = useMemoryGauge(state.memoryNodes.length, state.notes.length);

  // Reachable to the outside? Online AND external egress allowed.
  const reachable = online && state.externalEgress;

  return (
    <motion.header
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-30 flex items-center justify-between gap-3 px-3 md:px-4 h-12 mx-2 md:mx-3 mt-2 md:mt-3 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-xl"
    >
      <div className="flex items-center gap-3 min-w-0">
        <Logo size={26} glow={false} />
        <div className="leading-none">
          <div className="text-[10px] uppercase tracking-[0.28em] text-gray-500">
            Aethel
          </div>
          <div className="text-xs font-bold text-white">
            {state.flavor || "Core"}
          </div>
        </div>
        <span className="ml-2 hidden md:flex items-center gap-1.5 px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-300 text-[10px] font-bold uppercase tracking-widest">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
          {state.sovereigntySealed ? "Sealed" : "Open"}
        </span>
        {state.stealth && (
          <span className="hidden md:flex items-center gap-1.5 px-2 py-1 rounded-full bg-white/[0.04] border border-white/10 text-gray-300 text-[10px] font-bold uppercase tracking-widest">
            <Lock className="w-2.5 h-2.5" /> Stealth
          </span>
        )}
      </div>

      <button
        onClick={() => setPaletteOpen(true)}
        className="group hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-gray-400 hover:text-white hover:border-white/20 transition-colors"
      >
        <Search className="w-3.5 h-3.5" />
        <span>Command Palette</span>
        <kbd className="ml-2 px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-gray-400 group-hover:text-white">
          ⌘K
        </kbd>
      </button>

      <div className="flex items-center gap-3 md:gap-4 text-xs text-gray-300">
        <div className="hidden sm:flex items-center gap-2">
          <Cpu className="w-3.5 h-3.5 text-blue-400" />
          <span className="text-[11px] tabular-nums">
            {Math.round(mem)}% mem
          </span>
          <div className="w-16 h-1 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-indigo-400 transition-[width] duration-700 ease-out"
              style={{ width: `${mem}%` }}
            />
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 text-[11px]">
          <Activity className="w-3.5 h-3.5 text-purple-400" />
          <span className="tabular-nums">
            {(0.8 + mem / 200).toFixed(2)} GHz
          </span>
        </div>
        <div
          className="flex items-center gap-1.5 text-[11px]"
          title={
            state.aiStatus === "ready"
              ? "Local reasoning core ready"
              : state.aiStatus === "loading"
              ? `Loading model${
                  state.aiProgress?.progress
                    ? ` · ${Math.round(state.aiProgress.progress)}%`
                    : "…"
                }`
              : state.aiStatus === "error"
              ? `AI error: ${state.aiError || ""}`
              : "AI idle"
          }
        >
          <Brain
            className={`w-3.5 h-3.5 ${
              state.aiStatus === "ready"
                ? "text-emerald-300"
                : state.aiStatus === "loading"
                ? "text-blue-300 animate-pulse"
                : state.aiStatus === "error"
                ? "text-rose-400"
                : "text-gray-500"
            }`}
          />
          <span className="hidden md:inline tabular-nums">
            {state.aiStatus === "loading" && state.aiProgress?.progress
              ? `${Math.round(state.aiProgress.progress)}%`
              : state.aiStatus}
          </span>
        </div>
        <div
          className="flex items-center gap-1.5 text-[11px]"
          title={
            reachable
              ? "External egress open"
              : state.externalEgress
              ? "Offline"
              : "Local only — egress sealed"
          }
        >
          {!online ? (
            <WifiOff className="w-3.5 h-3.5 text-rose-400" />
          ) : state.externalEgress ? (
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <Wifi className="w-3.5 h-3.5 text-blue-300" />
          )}
          <span className="hidden sm:inline">
            {!online ? "Offline" : state.externalEgress ? "Open" : "Local"}
          </span>
        </div>
        <div className="tabular-nums text-white font-medium text-[11px] md:text-xs">
          {now.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </div>
      </div>
    </motion.header>
  );
}
