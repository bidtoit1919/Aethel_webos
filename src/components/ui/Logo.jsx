import React from "react";
import { Zap } from "lucide-react";

// The installer's signature mark: gradient cube rotated 12°, Zap counter-rotated.
export default function Logo({ size = 96, className = "", glow = true }) {
  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      {glow && (
        <div
          className="absolute inset-0 rounded-3xl blur-2xl opacity-70"
          style={{
            background:
              "radial-gradient(closest-side, rgba(99,102,241,0.55), transparent 70%)",
          }}
        />
      )}
      <div
        className="relative w-full h-full rounded-3xl rotate-12 flex items-center justify-center shadow-2xl"
        style={{
          background:
            "linear-gradient(135deg, #2563eb 0%, #6366f1 50%, #818cf8 100%)",
        }}
      >
        <Zap
          className="-rotate-12 text-white drop-shadow"
          style={{ width: size * 0.5, height: size * 0.5 }}
          strokeWidth={2.2}
        />
      </div>
    </div>
  );
}
