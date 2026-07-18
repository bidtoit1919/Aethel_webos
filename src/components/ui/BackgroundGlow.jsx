import React from "react";
import { motion } from "framer-motion";
import { useAethel, useTheme } from "../../store/aethelStore.jsx";

// Theme-aware drifting glows. Reads from store so theme/glow/motion sliders
// in Settings actually change the ambient field.
export default function BackgroundGlow() {
  const { state } = useAethel();
  const theme = useTheme();
  const glow = state.glow / 100; // 0..1
  const motionScale = state.motion / 100; // 0..1

  const baseTransition = (duration) => ({
    duration: duration / Math.max(0.3, motionScale),
    repeat: Infinity,
    ease: "easeInOut",
  });

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <motion.div
        aria-hidden
        className="absolute rounded-full"
        style={{
          width: 720,
          height: 720,
          left: "50%",
          top: "50%",
          marginLeft: -360,
          marginTop: -360,
          background: theme.halo1,
          filter: "blur(140px)",
          opacity: 0.4 + glow * 0.7,
        }}
        animate={
          motionScale > 0.1 ? { x: [0, 40, -30, 0], y: [0, -20, 30, 0] } : {}
        }
        transition={baseTransition(18)}
      />
      <motion.div
        aria-hidden
        className="absolute rounded-full"
        style={{
          width: 520,
          height: 520,
          right: -120,
          top: -120,
          background: theme.halo2,
          filter: "blur(120px)",
          opacity: 0.4 + glow * 0.7,
        }}
        animate={
          motionScale > 0.1 ? { x: [0, -30, 20, 0], y: [0, 30, -10, 0] } : {}
        }
        transition={baseTransition(22)}
      />
      <motion.div
        aria-hidden
        className="absolute rounded-full"
        style={{
          width: 480,
          height: 480,
          left: -100,
          bottom: -120,
          background: theme.halo3,
          filter: "blur(120px)",
          opacity: 0.4 + glow * 0.7,
        }}
        animate={
          motionScale > 0.1 ? { x: [0, 30, -20, 0], y: [0, -10, 20, 0] } : {}
        }
        transition={baseTransition(26)}
      />
      <div
        className="absolute inset-0 grain"
        style={{ opacity: 0.25 + glow * 0.2 }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at top, rgba(255,255,255,0.04), transparent 50%)",
        }}
      />
    </div>
  );
}
