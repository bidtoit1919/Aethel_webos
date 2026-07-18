// Classify hardware profile → Aethel flavor (Nano / Core / Prime)
//
// Mirrors the installer's three-tier model:
//   Nano  — lean shell, cloud-powered reasoning
//   Core  — balanced hybrid, mobile productivity
//   Prime — sovereign tier, local heavy workloads
export function classifyFlavor({ threads, ramGB, gpuTier }) {
  // gpuTier: 0 = sw/integrated, 1 = mid, 2 = discrete/strong
  const score =
    Math.min(threads || 1, 32) * 1.2 +
    Math.min(ramGB || 1, 64) * 1.5 +
    (gpuTier || 0) * 14;

  if (score >= 70) return "Prime";
  if (score >= 30) return "Core";
  return "Nano";
}

export const FLAVOR_META = {
  Nano: {
    tagline: "Lean shell for cloud-powered reasoning.",
    features: ["Remote Inference", "Zero Local Load", "Always Snappy"],
    accent: "from-sky-500 to-blue-400",
    halo: "rgba(56,189,248,0.35)",
  },
  Core: {
    tagline: "Balanced hybrid for mobile productivity.",
    features: ["NPU Backgrounds", "Smart Offloading", "Daily Driver"],
    accent: "from-blue-600 to-indigo-400",
    halo: "rgba(99,102,241,0.40)",
  },
  Prime: {
    tagline: "Sovereign tier for heavy workloads.",
    features: ["100% Local Intelligence", "GPU Acceleration", "Total Privacy"],
    accent: "from-indigo-500 to-violet-400",
    halo: "rgba(139,92,246,0.40)",
  },
};
