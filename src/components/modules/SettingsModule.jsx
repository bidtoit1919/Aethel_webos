import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Eye,
  Brain,
  Shield,
  Cpu,
  Lock,
  Sun,
  Moon,
  Droplets,
  Sparkles,
  Zap,
  Activity,
  Database,
  HardDrive,
  RotateCcw,
} from "lucide-react";
import {
  useAethel,
  THEMES,
  AI_MODELS,
  AI_DEVICES,
} from "../../store/aethelStore.jsx";

const TABS = [
  { id: "appearance", label: "Appearance", icon: Eye },
  { id: "intel", label: "Intelligence Mode", icon: Brain },
  { id: "privacy", label: "Privacy", icon: Shield },
  { id: "hardware", label: "Hardware Profile", icon: Cpu },
  { id: "sovereignty", label: "Sovereignty", icon: Lock },
];

const THEME_ICONS = {
  Aurora: Droplets,
  Eclipse: Moon,
  Solstice: Sun,
  Mesh: Sparkles,
};

function Toggle({ on, onChange, label, hint }) {
  return (
    <button
      onClick={() => onChange(!on)}
      className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/[0.03] border border-white/10 hover:border-white/20 transition text-left"
    >
      <div className="min-w-0 pr-4">
        <div className="text-sm font-medium">{label}</div>
        {hint && <div className="text-[11px] text-gray-500 mt-0.5">{hint}</div>}
      </div>
      <span
        className={`shrink-0 relative w-9 h-5 rounded-full transition-colors ${
          on ? "bg-blue-500" : "bg-white/10"
        }`}
      >
        <motion.span
          className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow"
          animate={{ x: on ? 16 : 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      </span>
    </button>
  );
}

function Segmented({ value, onChange, options }) {
  return (
    <div className="inline-flex rounded-xl bg-white/[0.04] border border-white/10 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
            value === o.value
              ? "bg-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.4)]"
              : "text-gray-400 hover:text-white"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Slider({ value, onChange, min = 0, max = 100, label, unit = "" }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm">{label}</span>
        <span className="text-xs text-gray-400 tabular-nums">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full accent-blue-500"
      />
    </div>
  );
}

export default function SettingsModule() {
  const { state, ...a } = useAethel();
  const [tab, setTab] = useState("appearance");
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="p-6 md:p-8 grid md:grid-cols-[220px_1fr] gap-6 h-full">
      <nav className="space-y-1">
        <div className="label mb-3">Settings</div>
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-sm transition ${
                active
                  ? "bg-blue-500/10 border border-blue-400/30 text-white"
                  : "text-gray-400 hover:text-white border border-transparent hover:bg-white/[0.03]"
              }`}
            >
              <Icon
                className={`w-4 h-4 ${
                  active ? "text-blue-300" : "text-gray-500"
                }`}
                strokeWidth={1.8}
              />
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>

      <AnimatePresence mode="wait">
        <motion.section
          key={tab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-5 min-w-0"
        >
          {tab === "appearance" && (
            <>
              <div>
                <div className="label">Theme</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {Object.keys(THEMES).map((name) => {
                    const Icon = THEME_ICONS[name] || Sparkles;
                    const active = state.theme === name;
                    return (
                      <button
                        key={name}
                        onClick={() => a.setTheme(name)}
                        className={`px-3 py-2 rounded-xl border text-sm flex items-center gap-2 transition ${
                          active
                            ? "bg-blue-500/10 border-blue-400/30 text-white shadow-[0_0_15px_rgba(59,130,246,0.25)]"
                            : "bg-white/[0.03] border-white/10 text-gray-300 hover:border-white/20"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {name}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10">
                  <Slider
                    value={state.glow}
                    onChange={a.setGlow}
                    label="Ambient glow"
                    unit="%"
                  />
                </div>
                <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10">
                  <Slider
                    value={state.motion}
                    onChange={a.setMotion}
                    label="Motion intensity"
                    unit="%"
                  />
                </div>
              </div>
              <Toggle
                on
                onChange={() => {}}
                label="Frosted surfaces"
                hint="Glassmorphism across system surfaces. Always on."
              />
            </>
          )}

          {tab === "intel" && (
            <>
              <div>
                <div className="label mb-3">Intelligence Mode</div>
                <Segmented
                  value={state.flavor || "Core"}
                  onChange={a.setFlavor}
                  options={[
                    { value: "Nano", label: "Nano" },
                    { value: "Core", label: "Core" },
                    { value: "Prime", label: "Prime" },
                  ]}
                />
                <div className="text-[11px] text-gray-500 mt-2">
                  Applied across AI Core, TopBar, Terminal, and Workspace.
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-white/[0.04] border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-4 h-4 text-blue-300" />
                    <span className="text-sm font-medium">Reasoning latency</span>
                  </div>
                  <div className="text-2xl font-black tabular-nums">
                    {state.flavor === "Nano"
                      ? "120 ms"
                      : state.flavor === "Prime"
                      ? "32 ms"
                      : "70 ms"}
                  </div>
                  <div className="text-[11px] text-gray-500 mt-1">
                    {state.flavor === "Prime"
                      ? "Local sovereign · GPU accelerated"
                      : state.flavor === "Nano"
                      ? "Cloud · always-snappy shell"
                      : "Hybrid · smart offloading"}
                  </div>
                </div>
                <div className="p-5 rounded-2xl bg-white/[0.04] border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <Brain className="w-4 h-4 text-violet-300" />
                    <span className="text-sm font-medium">Cognition depth</span>
                  </div>
                  <div className="text-2xl font-black tabular-nums">
                    {state.flavor === "Nano"
                      ? "6"
                      : state.flavor === "Prime"
                      ? "24"
                      : "12"}{" "}
                    layers
                  </div>
                  <div className="text-[11px] text-gray-500 mt-1">
                    Token-conditioned routing
                  </div>
                </div>
              </div>
              <Toggle
                on={state.cloudFallback}
                onChange={a.setCloudFallback}
                label="Cloud fallback"
                hint="Allow remote inference when local resources are saturated."
              />

              <div className="rounded-2xl p-5 bg-white/[0.04] border border-white/10 space-y-4">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div>
                    <div className="label">Local reasoning core</div>
                    <div className="text-sm font-medium mt-0.5">
                      In-browser language model
                    </div>
                  </div>
                  <span
                    className={`text-[10px] uppercase tracking-widest font-bold px-2.5 py-1 rounded-full border flex items-center gap-1.5 ${
                      state.aiStatus === "ready"
                        ? "bg-emerald-500/10 border-emerald-400/30 text-emerald-300"
                        : state.aiStatus === "loading"
                        ? "bg-blue-500/10 border-blue-400/30 text-blue-300"
                        : state.aiStatus === "error"
                        ? "bg-rose-500/10 border-rose-400/30 text-rose-300"
                        : "bg-white/[0.04] border-white/10 text-gray-400"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        state.aiStatus === "ready"
                          ? "bg-emerald-400"
                          : state.aiStatus === "loading"
                          ? "bg-blue-400 animate-pulse"
                          : state.aiStatus === "error"
                          ? "bg-rose-400"
                          : "bg-gray-500"
                      }`}
                    />
                    {state.aiStatus}
                  </span>
                </div>

                <div>
                  <div className="label mb-2">Model</div>
                  <div className="space-y-1.5">
                    {AI_MODELS.map((m) => {
                      const active = state.aiModel === m.id;
                      return (
                        <button
                          key={m.id}
                          onClick={() => a.setAiModel(m.id)}
                          className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border text-left transition ${
                            active
                              ? "bg-blue-500/10 border-blue-400/30 text-white"
                              : "bg-white/[0.03] border-white/10 text-gray-300 hover:border-white/20"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-medium">
                              {m.label}
                            </div>
                            <div className="text-[10px] uppercase tracking-widest text-gray-500">
                              {m.sizeHint}
                            </div>
                          </div>
                          {active && (
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 shadow-[0_0_8px_currentColor]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="label mb-2">Compute</div>
                  <Segmented
                    value={state.aiDevice}
                    onChange={a.setAiDevice}
                    options={AI_DEVICES.map((d) => ({
                      value: d.id,
                      label: d.label,
                    }))}
                  />
                  <div className="text-[11px] text-gray-500 mt-2">
                    Auto prefers WebGPU when available, falls back to CPU.
                  </div>
                </div>

                {state.aiError && (
                  <div className="text-[11px] text-rose-300/90 break-words">
                    {state.aiError}
                  </div>
                )}
              </div>
            </>
          )}

          {tab === "privacy" && (
            <>
              <Toggle
                on={state.stealth}
                onChange={a.setStealth}
                label="Stealth runtime"
                hint="Suppress outbound metadata; keep inference fully local."
              />
              <Toggle
                on={state.telemetry}
                onChange={a.setTelemetry}
                label="Anonymous telemetry"
                hint="Emit aggregated runtime metrics. Off by default."
              />
              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10">
                <Slider
                  value={state.memoryRetention}
                  onChange={a.setMemoryRetention}
                  label="Memory retention window"
                  unit=" days"
                  min={7}
                  max={365}
                />
              </div>
              <div className="p-4 rounded-2xl bg-emerald-500/[0.06] border border-emerald-400/20 text-sm text-emerald-200/90 flex items-start gap-3">
                <Shield className="w-4 h-4 mt-0.5 shrink-0" />
                <div>
                  Aethel is currently storing all reasoning artifacts on this
                  device in an encrypted volume. {state.notes.length} captured
                  notes · {state.memoryNodes.length} indexed nodes.
                </div>
              </div>
            </>
          )}

          {tab === "hardware" && (
            <>
              <div className="label">Detected hardware</div>
              <div className="grid sm:grid-cols-2 gap-3">
                {[
                  {
                    icon: Cpu,
                    color: "text-blue-400",
                    label: "Logic Clusters",
                    value: state.hardware?.cpu,
                  },
                  {
                    icon: Activity,
                    color: "text-purple-400",
                    label: "Renderer Link",
                    value: state.hardware?.gpu,
                  },
                  {
                    icon: Database,
                    color: "text-emerald-400",
                    label: "Volatile Memory",
                    value: state.hardware?.ram,
                  },
                  {
                    icon: HardDrive,
                    color: "text-orange-400",
                    label: "Neural Path",
                    value: state.hardware?.npu,
                  },
                ].map((row) => {
                  const Icon = row.icon;
                  return (
                    <div
                      key={row.label}
                      className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center gap-3"
                    >
                      <Icon className={`w-5 h-5 ${row.color}`} />
                      <div className="min-w-0">
                        <div className="label">{row.label}</div>
                        <div className="text-sm font-medium truncate">
                          {row.value || "—"}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10">
                <div className="text-sm font-medium mb-3">Scheduler</div>
                <Segmented
                  value={state.scheduler}
                  onChange={a.setScheduler}
                  options={[
                    { value: "eBPF Adaptive", label: "eBPF Adaptive" },
                    { value: "Latency-First", label: "Latency-First" },
                    { value: "Battery", label: "Battery" },
                  ]}
                />
              </div>
            </>
          )}

          {tab === "sovereignty" && (
            <>
              <div className="p-5 rounded-2xl bg-white/[0.04] border border-white/10">
                <div className="flex items-center gap-2 mb-1">
                  <Lock className="w-4 h-4 text-blue-300" />
                  <span className="text-sm font-medium">Sovereign Seal</span>
                </div>
                <p className="text-xs text-gray-400 mb-4">
                  Locks the agentic mesh to this device's keypair. All cognition
                  stays bound to your hardware lineage.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={a.reSealSovereignty}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-bold shadow-[0_0_20px_rgba(59,130,246,0.35)] transition"
                  >
                    Re-seal Sovereignty
                  </button>
                  <span className="text-[11px] text-emerald-300 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    {state.sovereigntySealed ? "Sealed" : "Open"}
                  </span>
                </div>
              </div>
              <Toggle
                on={state.federated}
                onChange={a.setFederated}
                label="Federated reach"
                hint="Allow signed peer-to-peer routines with other Aethel nodes."
              />
              <Toggle
                on={state.externalEgress}
                onChange={a.setExternalEgress}
                label="External API egress"
                hint="Permit selected agentic tools to reach the open web."
              />
              <div className="p-5 rounded-2xl bg-rose-500/[0.04] border border-rose-400/20">
                <div className="flex items-center gap-2 mb-1">
                  <RotateCcw className="w-4 h-4 text-rose-300" />
                  <span className="text-sm font-medium">Factory reset</span>
                </div>
                <p className="text-xs text-gray-400 mb-3">
                  Wipes captured memory, notes, AI log, and all preferences.
                  Hardware profile and flavor are preserved.
                </p>
                {!confirmReset ? (
                  <button
                    onClick={() => setConfirmReset(true)}
                    className="px-4 py-2 rounded-xl bg-white/[0.04] border border-white/10 hover:border-rose-400/40 text-sm transition"
                  >
                    Begin reset
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        a.resetAll();
                        setConfirmReset(false);
                      }}
                      className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-sm font-bold transition"
                    >
                      Confirm wipe
                    </button>
                    <button
                      onClick={() => setConfirmReset(false)}
                      className="px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-gray-300"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </motion.section>
      </AnimatePresence>
    </div>
  );
}
