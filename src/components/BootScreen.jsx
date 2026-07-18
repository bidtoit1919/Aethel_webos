import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Cpu, Activity, Database, HardDrive, Shield } from "lucide-react";
import Logo from "./ui/Logo.jsx";
import { FLAVOR_META } from "../lib/classifyFlavor.js";

// Boots the OS into the flavor recommended by the installer. Runs after
// the installer's "Enter Aethel" hand-off.
export default function BootScreen({ flavor = "Core", hardware, onReady }) {
  const lines = useMemo(
    () => [
      { t: "Mounting sovereign rootfs", val: "/dev/aethel0", icon: HardDrive },
      { t: "Calibrating intelligence layer", val: `${flavor} profile`, icon: Shield },
      { t: "Linking renderer", val: hardware?.gpu || "Generic Adapter", icon: Activity },
      { t: "Allocating logic clusters", val: hardware?.cpu || "—", icon: Cpu },
      { t: "Indexing volatile memory", val: hardware?.ram || "—", icon: Database },
      { t: "Loading agentic mesh", val: "OK", icon: Shield },
    ],
    [flavor, hardware]
  );

  const [progress, setProgress] = useState(0);
  const [revealed, setRevealed] = useState(0);

  // Pin onReady so parent re-renders don't restart the boot animation.
  // (The AI worker fires frequent progress events; without this, every
  //  state update would cancel + restart the rAF and progress loops 0→0.)
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  const linesLen = lines.length;
  useEffect(() => {
    const start = performance.now();
    const total = 3800;
    let raf;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / total);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(eased * 100);
      setRevealed(Math.min(linesLen, Math.floor(eased * linesLen) + 1));
      if (t < 1) raf = requestAnimationFrame(tick);
      else setTimeout(() => onReadyRef.current?.(), 450);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [linesLen]);

  const meta = FLAVOR_META[flavor] || FLAVOR_META.Core;

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#050505] text-white flex items-center justify-center">
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[120px] pointer-events-none"
        style={{ background: meta.halo }}
      />
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-md px-6 z-10"
      >
        <div className="flex justify-center mb-8">
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <Logo size={88} />
          </motion.div>
        </div>

        <div className="text-center space-y-2 mb-8">
          <div className="text-[10px] uppercase tracking-[0.32em] text-gray-500">
            Aethel · {flavor}
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            Calibrating Intelligence Layer
          </h1>
          <p className="text-sm text-gray-400">
            Booting sovereign agentic mesh
          </p>
        </div>

        <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden border border-white/5">
          <div
            className="h-full bg-gradient-to-r from-blue-600 to-indigo-400 shadow-[0_0_15px_rgba(59,130,246,0.5)] transition-[width] duration-150 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-6 p-4 bg-black/40 backdrop-blur-md rounded-xl border border-white/10 font-mono text-[11px] leading-relaxed h-48 overflow-hidden">
          {lines.slice(0, revealed).map((l, i) => {
            const Icon = l.icon;
            const isLast = i === revealed - 1 && revealed < lines.length;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center gap-2 text-blue-200/90"
              >
                <Icon className="w-3 h-3 text-blue-400/80 shrink-0" />
                <span className="text-gray-300">{l.t}</span>
                <span className="text-gray-600">··</span>
                <span
                  className={
                    isLast
                      ? "text-blue-300 animate-pulse"
                      : "text-emerald-300/90"
                  }
                >
                  {isLast ? "…" : l.val}
                </span>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-6 text-center text-[10px] uppercase tracking-[0.32em] text-gray-600">
          Sovereign Intelligence · {Math.round(progress)}%
        </div>
      </motion.div>
    </div>
  );
}
