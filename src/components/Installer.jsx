import React, { useEffect, useState } from "react";
import {
  Cpu,
  Zap,
  Shield,
  Activity,
  Check,
  Database,
  Globe,
  HardDrive,
  ChevronRight,
} from "lucide-react";
import Logo from "./ui/Logo.jsx";
import useHardware from "../hooks/useHardware.js";

// Ported faithfully from the Aethel installer. The Tauri `invoke` is replaced
// with browser-native hardware probes via useHardware. Layout, copy, and motion
// are preserved so the OS feels like a continuation, not a redesign.
export default function Installer({ onComplete }) {
  const [step, setStep] = useState("welcome");
  const [installProgress, setInstallProgress] = useState(0);
  const { hardware, flavor, isCalibrating, calibrate } = useHardware();

  useEffect(() => {
    if (step === "calibrating") calibrate();
  }, [step, calibrate]);

  useEffect(() => {
    if (step === "installing" && installProgress < 100) {
      const interval = setInterval(() => {
        setInstallProgress((prev) => {
          const next = prev + (Math.random() * 4 + 1);
          return next >= 100 ? 100 : next;
        });
      }, 250);
      return () => clearInterval(interval);
    }
  }, [step, installProgress]);

  const FlavorCard = ({ name, icon: Icon, desc, active, features }) => (
    <div
      className={`p-6 rounded-2xl border-2 transition-all duration-500 ${
        active
          ? "border-blue-500 bg-blue-500/10 shadow-[0_0_30px_rgba(59,130,246,0.3)] scale-[1.02]"
          : "border-white/10 bg-white/5 opacity-40"
      }`}
    >
      <div className="flex items-center gap-4 mb-4">
        <div className={`p-3 rounded-xl ${active ? "bg-blue-500" : "bg-white/10"}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <h3 className="text-xl font-bold text-white">{name}</h3>
      </div>
      <p className="text-sm text-gray-400 mb-6 leading-relaxed">{desc}</p>
      <ul className="space-y-2">
        {features.map((f, i) => (
          <li key={i} className="flex items-center gap-2 text-xs text-gray-300">
            <Check className="w-3 h-3 text-blue-400" /> {f}
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div className="h-screen overflow-hidden bg-[#050505] text-white flex flex-col items-center justify-center font-sans p-4 selection:bg-blue-500/30 overflow-y-auto relative">
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-4xl z-10">
        {step === "welcome" && (
          <div className="text-center space-y-8 animate-in-up">
            <div className="flex justify-center">
              <Logo size={96} />
            </div>
            <div className="space-y-4">
              <h1 className="text-5xl font-black tracking-tighter">AETHEL OS</h1>
              <p className="text-xl text-gray-400 font-light">
                The first truly agentic operating system.
              </p>
            </div>
            <button
              onClick={() => setStep("calibrating")}
              className="px-8 py-4 bg-white text-black font-bold rounded-full hover:scale-105 active:scale-95 transition-transform flex items-center gap-2 mx-auto group shadow-2xl shadow-white/5"
            >
              Begin Calibration{" "}
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        )}

        {step === "calibrating" && (
          <div className="space-y-12 animate-in-up">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold">Hardware Scoping</h2>
              {isCalibrating ? (
                <p className="text-gray-400 animate-pulse">
                  Analyzing system architecture for AI instructions...
                </p>
              ) : (
                <p className="text-emerald-400 font-medium flex items-center justify-center gap-2">
                  <Check className="w-4 h-4" /> System Map Finalized
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-6 bg-white/5 rounded-2xl border border-white/10 flex items-center gap-4 hover:border-white/20 transition-colors">
                <Cpu className="w-6 h-6 text-blue-400" />
                <div className="min-w-0">
                  <div className="text-xs text-gray-500 uppercase tracking-widest font-bold">
                    Logic Clusters
                  </div>
                  <div className="text-sm font-medium">{hardware.cpu}</div>
                </div>
              </div>
              <div className="p-6 bg-white/5 rounded-2xl border border-white/10 flex items-center gap-4 hover:border-white/20 transition-colors">
                <Activity className="w-6 h-6 text-purple-400" />
                <div className="min-w-0">
                  <div className="text-xs text-gray-500 uppercase tracking-widest font-bold">
                    Renderer Link
                  </div>
                  <div className="text-sm font-medium truncate">{hardware.gpu}</div>
                </div>
              </div>
              <div className="p-6 bg-white/5 rounded-2xl border border-white/10 flex items-center gap-4 hover:border-white/20 transition-colors">
                <Database className="w-6 h-6 text-emerald-400" />
                <div className="min-w-0">
                  <div className="text-xs text-gray-500 uppercase tracking-widest font-bold">
                    Volatile Memory
                  </div>
                  <div className="text-sm font-medium">{hardware.ram}</div>
                </div>
              </div>
              <div className="p-6 bg-white/5 rounded-2xl border border-white/10 flex items-center gap-4 hover:border-white/20 transition-colors">
                <HardDrive className="w-6 h-6 text-orange-400" />
                <div className="min-w-0">
                  <div className="text-xs text-gray-500 uppercase tracking-widest font-bold">
                    Calibration Target
                  </div>
                  <div className="text-sm font-bold text-blue-400">
                    {isCalibrating ? "Wait..." : `Aethel ${flavor}`}
                  </div>
                </div>
              </div>
            </div>

            {!isCalibrating && (
              <div
                className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in-up"
                style={{ animationDelay: "0.2s" }}
              >
                <FlavorCard
                  name="Nano"
                  icon={Globe}
                  active={flavor === "Nano"}
                  desc="Lean shell for cloud-powered reasoning."
                  features={["Remote Inference", "Zero Local Load", "Always Snappy"]}
                />
                <FlavorCard
                  name="Core"
                  icon={Zap}
                  active={flavor === "Core"}
                  desc="Balanced hybrid for mobile productivity."
                  features={["NPU Backgrounds", "Smart Offloading", "Daily Driver"]}
                />
                <FlavorCard
                  name="Prime"
                  icon={Shield}
                  active={flavor === "Prime"}
                  desc="Sovereign tier for heavy workloads."
                  features={[
                    "100% Local Intelligence",
                    "GPU Acceleration",
                    "Total Privacy",
                  ]}
                />
              </div>
            )}

            {!isCalibrating && (
              <div
                className="flex justify-center pt-8 animate-in-up"
                style={{ animationDelay: "0.4s" }}
              >
                <button
                  onClick={() => setStep("installing")}
                  className="px-12 py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-500 shadow-xl shadow-blue-600/20 transition-all hover:scale-105 active:scale-95"
                >
                  Apply {flavor} Configuration
                </button>
              </div>
            )}
          </div>
        )}

        {step === "installing" && (
          <div className="text-center space-y-8 max-w-md mx-auto animate-in-up">
            <div className="w-full bg-white/10 h-3 rounded-full overflow-hidden relative border border-white/5 shadow-inner">
              <div
                className="bg-gradient-to-r from-blue-600 to-indigo-400 h-full absolute left-0 top-0 transition-all duration-300 ease-out shadow-[0_0_15px_rgba(59,130,246,0.5)]"
                style={{ width: `${installProgress}%` }}
              />
            </div>
            <div className="space-y-2">
              <h2
                className={`text-2xl font-bold transition-colors duration-500 ${
                  installProgress === 100 ? "text-emerald-400" : "text-white"
                }`}
              >
                {installProgress === 100 ? "System Sovereign" : "Deploying Aethel..."}
              </h2>
              <p className="text-gray-400 text-sm">
                {installProgress === 100
                  ? "Reboot to enter your new OS."
                  : `Configuring ${flavor} layers... ${Math.round(installProgress)}%`}
              </p>
            </div>
            <div className="p-4 bg-black/40 backdrop-blur-md rounded-xl text-left font-mono text-[10px] text-blue-300/80 border border-white/10 shadow-inner h-36 overflow-hidden flex flex-col justify-end">
              <div className="opacity-40">{`> Downloading Aethel-${flavor}-v1.0.iso...`}</div>
              <div className="opacity-60">{`> CPU Match: ${hardware.cpu}`}</div>
              <div className="opacity-80">{`> Memory Optimization: ${hardware.ram}`}</div>
              <div className="text-blue-200">{`> Building Sovereign Agentic Mesh...`}</div>
              {installProgress > 80 && (
                <div className="text-emerald-400">{`> Local Memory Indexed. Tuning eBPF scheduler...`}</div>
              )}
              {installProgress === 100 && (
                <div className="text-white font-bold animate-pulse mt-1">
                  {`> [SUCCESS] Aethel OS is ready.`}
                </div>
              )}
            </div>

            {installProgress === 100 && (
              <button
                onClick={() => onComplete?.({ hardware, flavor })}
                className="px-8 py-3 bg-white text-black font-bold rounded-xl animate-in-up hover:scale-105 transition-all mt-4"
              >
                Enter Aethel
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
