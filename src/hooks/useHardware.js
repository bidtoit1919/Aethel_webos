import { useCallback, useState } from "react";
import { classifyFlavor } from "../lib/classifyFlavor.js";

const formatRam = (gb) => {
  if (!gb) return "Unspecified";
  return gb >= 1 ? `${gb} GB` : `${Math.round(gb * 1024)} MB`;
};

// Probe the WebGL renderer string via the unmasked debug extension.
function detectGPU() {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");
    if (!gl) return { name: "Software Renderer", tier: 0 };
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    const raw = dbg
      ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)
      : gl.getParameter(gl.RENDERER);
    const s = String(raw || "Unknown GPU");
    const lower = s.toLowerCase();
    let tier = 1;
    if (
      lower.includes("rtx") ||
      lower.includes("radeon rx") ||
      lower.includes("apple m") ||
      lower.includes("ada") ||
      lower.includes("rdna") ||
      lower.includes("ampere")
    )
      tier = 2;
    if (
      lower.includes("intel") ||
      lower.includes("uhd") ||
      lower.includes("swiftshader") ||
      lower.includes("llvmpipe")
    )
      tier = Math.min(tier, 1);
    if (lower.includes("swiftshader") || lower.includes("llvmpipe")) tier = 0;
    return { name: s, tier };
  } catch {
    return { name: "Unknown Renderer", tier: 0 };
  }
}

// Heuristic NPU presence — there's no portable browser API, so we infer.
function detectNPU(ua, gpuName) {
  const u = (ua || "").toLowerCase();
  const g = (gpuName || "").toLowerCase();
  if (g.includes("apple m")) return "Apple Neural Engine (16-core)";
  if (u.includes("snapdragon")) return "Qualcomm Hexagon NPU";
  if (u.includes("pixel")) return "Google Tensor TPU";
  if (g.includes("intel") && /core ultra|meteor lake|lunar lake/i.test(u))
    return "Intel AI Boost NPU";
  return "Software Inference Layer";
}

export default function useHardware() {
  const [hardware, setHardware] = useState({
    cpu: "Detecting...",
    gpu: "Detecting...",
    npu: "Detecting...",
    ram: "Detecting...",
  });
  const [flavor, setFlavor] = useState(null);
  const [isCalibrating, setIsCalibrating] = useState(false);

  const calibrate = useCallback(async () => {
    setIsCalibrating(true);

    // Theatrical pause to match installer cadence
    await new Promise((r) => setTimeout(r, 4000));

    const threads = navigator.hardwareConcurrency || 4;
    const ramGB = navigator.deviceMemory || 8;
    const { name: gpuName, tier: gpuTier } = detectGPU();
    const ua = navigator.userAgent || "";

    const next = {
      cpu: `${threads} Logic Threads`,
      gpu: gpuName,
      ram: formatRam(ramGB),
      npu: detectNPU(ua, gpuName),
    };
    const flavorDetected = classifyFlavor({ threads, ramGB, gpuTier });

    setHardware(next);
    setFlavor(flavorDetected);
    setIsCalibrating(false);
    return { hardware: next, flavor: flavorDetected };
  }, []);

  return { hardware, flavor, isCalibrating, calibrate, setFlavor };
}
