import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Brain,
  Network,
  Workflow,
  Settings as Cog,
  TerminalSquare,
  Search,
  Sparkles,
  FileText,
  Lock,
  Shield,
  Cpu,
  Eye,
} from "lucide-react";
import { useAethel } from "../../store/aethelStore.jsx";

export default function Launcher() {
  const { setActiveModule, submitPrompt, state } = useAethel();
  const [q, setQ] = useState("");

  const APPS = useMemo(
    () => [
      {
        id: "ai",
        name: "AI Core",
        icon: Brain,
        hint: "Sovereign reasoning",
        color: "from-blue-500 to-indigo-400",
        action: () => setActiveModule("ai"),
      },
      {
        id: "memory",
        name: "Memory",
        icon: Network,
        hint: `${state.memoryNodes.length} nodes indexed`,
        color: "from-violet-500 to-fuchsia-400",
        action: () => setActiveModule("memory"),
      },
      {
        id: "workspace",
        name: "Workspace",
        icon: Workflow,
        hint: "Today's surface",
        color: "from-emerald-500 to-teal-400",
        action: () => setActiveModule("workspace"),
      },
      {
        id: "terminal",
        name: "Terminal",
        icon: TerminalSquare,
        hint: "aethel> shell",
        color: "from-slate-500 to-zinc-400",
        action: () => setActiveModule("terminal"),
      },
      {
        id: "settings",
        name: "Settings",
        icon: Cog,
        hint: "System tuning",
        color: "from-sky-500 to-cyan-400",
        action: () => setActiveModule("settings"),
      },
      {
        id: "compose",
        name: "Compose",
        icon: FileText,
        hint: "Quick capture",
        color: "from-amber-500 to-orange-400",
        action: () => setActiveModule("workspace"),
      },
      {
        id: "brief",
        name: "Brief",
        icon: Sparkles,
        hint: "Ask Aethel today",
        color: "from-blue-500 to-cyan-400",
        action: () => {
          setActiveModule("ai");
          submitPrompt("Give me today's brief.");
        },
      },
      {
        id: "vault",
        name: "Vault",
        icon: Lock,
        hint: "Privacy controls",
        color: "from-zinc-600 to-slate-500",
        action: () => setActiveModule("settings"),
      },
      {
        id: "sovereign",
        name: "Sovereignty",
        icon: Shield,
        hint: "Policy core",
        color: "from-indigo-500 to-violet-400",
        action: () => setActiveModule("settings"),
      },
      {
        id: "hardware",
        name: "Hardware",
        icon: Cpu,
        hint: state.flavor || "Calibration target",
        color: "from-blue-500 to-indigo-400",
        action: () => setActiveModule("settings"),
      },
      {
        id: "appearance",
        name: "Appearance",
        icon: Eye,
        hint: "Theme & motion",
        color: "from-pink-500 to-rose-400",
        action: () => setActiveModule("settings"),
      },
    ],
    [setActiveModule, submitPrompt, state.memoryNodes.length, state.flavor]
  );

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return APPS;
    return APPS.filter(
      (a) =>
        a.name.toLowerCase().includes(s) || a.hint.toLowerCase().includes(s)
    );
  }, [q, APPS]);

  return (
    <div className="p-6 md:p-10 h-full">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <div className="label">Launcher</div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tighter">
            Open anything
          </h1>
          <p className="text-sm text-gray-400 mt-2">
            Surfaces respond to your active context.
          </p>
        </div>

        <div className="flex items-center gap-3 mx-auto max-w-md mb-8 px-4 py-3 rounded-2xl bg-black/30 border border-white/10 focus-within:border-blue-400/50 transition">
          <Search className="w-4 h-4 text-gray-500" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search apps & surfaces"
            className="flex-1 bg-transparent outline-none text-sm placeholder:text-gray-600"
          />
          <Sparkles className="w-4 h-4 text-blue-300" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {filtered.map((a, i) => {
            const Icon = a.icon;
            return (
              <motion.button
                key={a.id}
                onClick={a.action}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.02, duration: 0.4 }}
                className="group relative p-4 rounded-2xl bg-white/[0.04] border border-white/10 hover:border-white/25 text-left transition"
              >
                <div
                  className={`w-11 h-11 mb-3 rounded-xl bg-gradient-to-br ${a.color} flex items-center justify-center shadow-lg`}
                >
                  <Icon className="w-5 h-5 text-white" strokeWidth={1.8} />
                </div>
                <div className="font-semibold text-sm">{a.name}</div>
                <div className="text-[11px] text-gray-500 mt-0.5 truncate">
                  {a.hint}
                </div>
                <span
                  className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{
                    background:
                      "radial-gradient(closest-side, rgba(99,102,241,0.10), transparent 70%)",
                  }}
                />
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
