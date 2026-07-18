import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import TopBar from "./TopBar.jsx";
import Dock, { MODULES } from "./Dock.jsx";
import CommandPalette from "./CommandPalette.jsx";
import { useAethel } from "../store/aethelStore.jsx";

import Launcher from "./modules/Launcher.jsx";
import MemoryGraph from "./modules/MemoryGraph.jsx";
import AICore from "./modules/AICore.jsx";
import Workspace from "./modules/Workspace.jsx";
import SettingsModule from "./modules/SettingsModule.jsx";
import Terminal from "./modules/Terminal.jsx";

const transition = { duration: 0.45, ease: [0.16, 1, 0.3, 1] };

export default function Desktop() {
  const { state, setActiveModule, setPaletteOpen, startAiCore } = useAethel();
  const active = state.activeModule;

  // Kick off the local model load now that the boot animation is finished.
  useEffect(() => {
    startAiCore();
  }, [startAiCore]);

  useEffect(() => {
    const onKey = (e) => {
      const meta = e.metaKey || e.ctrlKey;
      if (meta && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(!state.paletteOpen);
      } else if (e.key === "Escape") {
        setPaletteOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state.paletteOpen, setPaletteOpen]);

  const moduleNode = (() => {
    switch (active) {
      case "launcher":
        return <Launcher />;
      case "memory":
        return <MemoryGraph />;
      case "ai":
        return <AICore />;
      case "workspace":
        return <Workspace />;
      case "settings":
        return <SettingsModule />;
      case "terminal":
        return <Terminal />;
      default:
        return null;
    }
  })();

  const activeMeta = MODULES.find((m) => m.id === active);

  return (
    <div className="relative h-screen w-screen overflow-hidden text-white">
      <TopBar />

      <div className="flex h-[calc(100vh-3.5rem)] md:h-[calc(100vh-3.75rem)]">
        <Dock active={active} onSelect={setActiveModule} />

        <main className="relative flex-1 m-2 md:m-3 ml-2 md:ml-3 min-w-0">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
            className="relative h-full rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-xl overflow-hidden ring-soft"
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-white/5">
              <div className="flex items-center gap-2 min-w-0">
                {activeMeta && (
                  <activeMeta.icon
                    className="w-4 h-4 text-blue-300"
                    strokeWidth={1.8}
                  />
                )}
                <span className="text-[10px] uppercase tracking-[0.28em] text-gray-500">
                  Module
                </span>
                <span className="text-sm font-medium text-white truncate">
                  {activeMeta?.name}
                </span>
              </div>
              <div className="hidden sm:flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-gray-500">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(59,130,246,0.9)]" />
                Live
              </div>
            </div>

            <div className="relative h-[calc(100%-2.75rem)]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={transition}
                  className="absolute inset-0 overflow-auto"
                >
                  {moduleNode}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </main>
      </div>

      <CommandPalette />
    </div>
  );
}
