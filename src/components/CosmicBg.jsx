import React from "react";
import { motion } from "framer-motion";

// Cosmic background — animated aurora + stars. Use behind hero sections.
export default function CosmicBg({ subtle = false, className = "" }) {
  return (
    <div className={"absolute inset-0 overflow-hidden pointer-events-none " + className}>
      <div className="absolute inset-0 cosmic-bg" />
      <div className={"absolute inset-0 stars " + (subtle ? "opacity-40" : "opacity-80")} />
      {!subtle && (
        <>
          <motion.div
            className="absolute -top-1/3 -left-1/4 w-[60vw] h-[60vw] rounded-full"
            style={{ background: "radial-gradient(circle, hsl(266 100% 55% / 0.35), transparent 60%)", filter: "blur(60px)" }}
            animate={{ x: [0, 50, 0], y: [0, 30, 0] }}
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute -bottom-1/3 -right-1/4 w-[55vw] h-[55vw] rounded-full"
            style={{ background: "radial-gradient(circle, hsl(282 90% 60% / 0.28), transparent 60%)", filter: "blur(70px)" }}
            animate={{ x: [0, -40, 0], y: [0, -30, 0] }}
            transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute top-1/3 right-1/4 w-[40vw] h-[40vw] rounded-full"
            style={{ background: "radial-gradient(circle, hsl(220 90% 60% / 0.18), transparent 60%)", filter: "blur(80px)" }}
            animate={{ x: [0, 60, 0], y: [0, -40, 0] }}
            transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
          />
        </>
      )}
      <div className="absolute inset-0 grain-overlay" />
    </div>
  );
}
