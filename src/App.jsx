import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AethelProvider, useAethel } from "./store/aethelStore.jsx";
import Installer from "./components/Installer.jsx";
import BootScreen from "./components/BootScreen.jsx";
import Desktop from "./components/Desktop.jsx";
import BackgroundGlow from "./components/ui/BackgroundGlow.jsx";

// Flow: installer → boot → desktop
// The installer ports your canonical onboarding code. On "Enter Aethel" we
// hand the recommended flavor + detected hardware to the store, run a boot
// sequence themed to that flavor, then the Desktop shell takes over.
function Shell() {
  const { state, setFlavor, setHardware } = useAethel();
  const [phase, setPhase] = useState("installer");

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#050505] text-white">
      {phase === "desktop" && <BackgroundGlow />}

      <AnimatePresence mode="wait">
        {phase === "installer" && (
          <motion.div
            key="installer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0"
          >
            <Installer
              onComplete={({ hardware, flavor }) => {
                setHardware(hardware);
                setFlavor(flavor);
                setPhase("boot");
              }}
            />
          </motion.div>
        )}

        {phase === "boot" && (
          <motion.div
            key="boot"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0"
          >
            <BootScreen
              flavor={state.flavor}
              hardware={state.hardware}
              onReady={() => setPhase("desktop")}
            />
          </motion.div>
        )}

        {phase === "desktop" && (
          <motion.div
            key="desktop"
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            <Desktop />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <AethelProvider>
      <Shell />
    </AethelProvider>
  );
}
