import React from "react";
import { motion } from "framer-motion";
import {
  LayoutGrid,
  Network,
  Brain,
  Workflow,
  Settings as Cog,
  TerminalSquare,
} from "lucide-react";

export const MODULES = [
  { id: "launcher", name: "Launcher", icon: LayoutGrid },
  { id: "memory", name: "Memory Graph", icon: Network },
  { id: "ai", name: "AI Core", icon: Brain },
  { id: "workspace", name: "Workspace", icon: Workflow },
  { id: "settings", name: "Settings", icon: Cog },
  { id: "terminal", name: "Terminal", icon: TerminalSquare },
];

export default function Dock({ active, onSelect }) {
  return (
    <motion.aside
      initial={{ x: -16, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
      className="relative z-20 ml-2 md:ml-3 my-2 md:my-3 p-2 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-xl flex md:flex-col items-center gap-1.5"
    >
      {MODULES.map((m) => {
        const Icon = m.icon;
        const isActive = active === m.id;
        return (
          <button
            key={m.id}
            onClick={() => onSelect(m.id)}
            className="group relative flex items-center justify-center w-11 h-11 rounded-xl transition-colors"
            aria-label={m.name}
          >
            {isActive && (
              <motion.span
                layoutId="dock-active"
                className="absolute inset-0 rounded-xl bg-blue-500/15 border border-blue-400/40 shadow-[0_0_20px_rgba(59,130,246,0.35)]"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            <Icon
              className={`relative w-5 h-5 transition-colors ${
                isActive
                  ? "text-blue-300"
                  : "text-gray-400 group-hover:text-white"
              }`}
              strokeWidth={1.8}
            />
            <span className="pointer-events-none absolute left-12 top-1/2 -translate-y-1/2 whitespace-nowrap px-2 py-1 text-[10px] uppercase tracking-widest font-bold rounded-md bg-black/70 border border-white/10 backdrop-blur opacity-0 group-hover:opacity-100 transition-opacity hidden md:block">
              {m.name}
            </span>
          </button>
        );
      })}
    </motion.aside>
  );
}
