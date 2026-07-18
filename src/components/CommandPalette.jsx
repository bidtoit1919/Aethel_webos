import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  LayoutGrid,
  Network,
  Brain,
  Workflow,
  Settings as Cog,
  TerminalSquare,
  Sparkles,
  Lock,
  Eye,
  Cpu,
  Shield,
  Droplets,
  Moon,
  Sun,
  CornerDownLeft,
  Zap,
} from "lucide-react";
import { useAethel, THEMES } from "../store/aethelStore.jsx";

const ORDER = ["App", "Action", "Theme", "Mode", "Memory"];

export default function CommandPalette() {
  const { state, ...a } = useAethel();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef(null);
  const open = state.paletteOpen;
  const close = () => a.setPaletteOpen(false);

  useEffect(() => {
    if (open) {
      setQuery("");
      setCursor(0);
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  const items = useMemo(() => {
    const base = [
      // Apps
      { id: "app:launcher", kind: "App", label: "Launcher", icon: LayoutGrid, run: () => a.setActiveModule("launcher") },
      { id: "app:memory", kind: "App", label: "Memory Graph", icon: Network, run: () => a.setActiveModule("memory") },
      { id: "app:ai", kind: "App", label: "AI Core", icon: Brain, run: () => a.setActiveModule("ai") },
      { id: "app:workspace", kind: "App", label: "Workspace", icon: Workflow, run: () => a.setActiveModule("workspace") },
      { id: "app:settings", kind: "App", label: "Settings", icon: Cog, run: () => a.setActiveModule("settings") },
      { id: "app:terminal", kind: "App", label: "Terminal", icon: TerminalSquare, run: () => a.setActiveModule("terminal") },

      // Actions
      { id: "act:brief", kind: "Action", label: "Ask Aethel for today's brief", icon: Sparkles,
        run: () => { a.setActiveModule("ai"); a.submitPrompt("Give me today's brief."); } },
      { id: "act:stealth", kind: "Action",
        label: state.stealth ? "Disable stealth runtime" : "Enable stealth runtime",
        icon: Lock, run: () => a.setStealth(!state.stealth) },
      { id: "act:egress", kind: "Action",
        label: state.externalEgress ? "Seal external egress" : "Open external egress",
        icon: Shield, run: () => a.setExternalEgress(!state.externalEgress) },
      { id: "act:reseal", kind: "Action", label: "Re-seal sovereignty", icon: Lock,
        run: () => a.reSealSovereignty() },
      { id: "act:hw", kind: "Action", label: "Open Hardware Profile", icon: Cpu,
        run: () => a.setActiveModule("settings") },

      // Themes
      { id: "thm:Aurora", kind: "Theme", label: "Theme · Aurora", icon: Droplets, run: () => a.setTheme("Aurora") },
      { id: "thm:Eclipse", kind: "Theme", label: "Theme · Eclipse", icon: Moon, run: () => a.setTheme("Eclipse") },
      { id: "thm:Solstice", kind: "Theme", label: "Theme · Solstice", icon: Sun, run: () => a.setTheme("Solstice") },
      { id: "thm:Mesh", kind: "Theme", label: "Theme · Mesh", icon: Sparkles, run: () => a.setTheme("Mesh") },

      // Modes
      { id: "mod:Nano", kind: "Mode", label: "Mode · Nano (cloud)", icon: Zap, run: () => a.setFlavor("Nano") },
      { id: "mod:Core", kind: "Mode", label: "Mode · Core (hybrid)", icon: Zap, run: () => a.setFlavor("Core") },
      { id: "mod:Prime", kind: "Mode", label: "Mode · Prime (sovereign)", icon: Zap, run: () => a.setFlavor("Prime") },
    ];

    // Memory nodes (only show top matches when querying)
    const memItems = state.memoryNodes.slice(0, 50).map((n) => ({
      id: `mem:${n.id}`,
      kind: "Memory",
      label: n.label,
      icon: Network,
      run: () => a.setActiveModule("memory"),
    }));

    return [...base, ...memItems];
  }, [state.stealth, state.externalEgress, state.memoryNodes, a]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? items.filter(
          (i) =>
            i.label.toLowerCase().includes(q) ||
            i.kind.toLowerCase().includes(q)
        )
      : items.filter((i) => i.kind !== "Memory"); // hide memory list when not searching
    const grouped = ORDER.map((kind) => ({
      kind,
      items: list.filter((i) => i.kind === kind),
    })).filter((g) => g.items.length);
    const flat = grouped.flatMap((g) => g.items);
    return { grouped, flat };
  }, [query, items]);

  useEffect(() => {
    setCursor(0);
  }, [query]);

  const choose = (item) => {
    if (!item) return;
    item.run();
    close();
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((c) => Math.min(filtered.flat.length - 1, c + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((c) => Math.max(0, c - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(filtered.flat[cursor]);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-md"
            onClick={close}
          />
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-xl bg-[#0a0a0d]/85 border border-white/10 backdrop-blur-2xl rounded-2xl shadow-2xl shadow-blue-900/20 overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-white/5">
              <Search className="w-4 h-4 text-gray-500" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Search apps, actions, themes, modes, memory…"
                className="flex-1 bg-transparent outline-none text-sm placeholder:text-gray-600 text-white"
              />
              <kbd className="text-[10px] text-gray-500 border border-white/10 rounded px-1.5 py-0.5">
                Esc
              </kbd>
            </div>

            <div className="max-h-[55vh] overflow-y-auto py-1">
              {filtered.grouped.length === 0 && (
                <div className="p-8 text-center text-sm text-gray-500">
                  No matches for "{query}"
                </div>
              )}
              {filtered.grouped.map((group) => (
                <div key={group.kind} className="py-1.5">
                  <div className="px-4 pb-1 text-[10px] uppercase tracking-[0.24em] font-bold text-gray-600">
                    {group.kind}
                  </div>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const globalIndex = filtered.flat.findIndex(
                      (x) => x.id === item.id
                    );
                    const isActive = globalIndex === cursor;
                    return (
                      <button
                        key={item.id}
                        onMouseEnter={() => setCursor(globalIndex)}
                        onClick={() => choose(item)}
                        className={`w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors ${
                          isActive
                            ? "bg-blue-500/10 text-white"
                            : "text-gray-300 hover:bg-white/[0.03]"
                        }`}
                      >
                        <Icon
                          className={`w-4 h-4 ${
                            isActive ? "text-blue-300" : "text-gray-500"
                          }`}
                          strokeWidth={1.8}
                        />
                        <span className="flex-1 truncate">{item.label}</span>
                        {isActive && (
                          <span className="flex items-center gap-1 text-[10px] text-gray-500">
                            Run <CornerDownLeft className="w-3 h-3" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between px-4 py-2 border-t border-white/5 text-[10px] uppercase tracking-widest text-gray-500">
              <span>
                Aethel Index · {items.length - state.memoryNodes.length} commands
                · {state.memoryNodes.length} memory
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                {THEMES[state.theme]?.label || state.theme}
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
