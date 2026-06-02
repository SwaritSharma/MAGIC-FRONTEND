import React from "react";
import { motion } from "framer-motion";

/**
 * Tuffy — cosmic companion (SVG). Renders a fluffy creature with a glowing
 * lavender aura and sparkles for the MAGIC universe.
 */
export default function Tuffy({ size = 80, mood = "happy", animated = true, withAura = false, className = "" }) {
  const wrap = animated
    ? { animate: { y: [0, -3, 0], scale: [1, 1.02, 1] }, transition: { repeat: Infinity, duration: 3.2, ease: "easeInOut" } }
    : {};

  return (
    <motion.div {...wrap} className={"relative inline-block " + className} style={{ width: size, height: size }}>
      {withAura && (
        <>
          <motion.div
            className="absolute inset-[-40%] rounded-full pointer-events-none"
            style={{
              background: "radial-gradient(circle, hsl(266 100% 70% / 0.45) 0%, hsl(266 100% 70% / 0.0) 60%)",
              filter: "blur(20px)",
            }}
            animate={{ scale: [1, 1.12, 1], opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
          />
          <Sparkles size={size} />
        </>
      )}
      <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden="true" className="relative z-10">
        <defs>
          <radialGradient id="furG" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#F4E9FF" />
            <stop offset="55%" stopColor="#C7A8F7" />
            <stop offset="100%" stopColor="#7B5BC4" />
          </radialGradient>
          <radialGradient id="earG" cx="50%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#A47BE6" />
            <stop offset="100%" stopColor="#5A3FA0" />
          </radialGradient>
          <radialGradient id="cheekG" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF95C5" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FF95C5" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="eyeShine" cx="30%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#C8A4FF" />
            <stop offset="100%" stopColor="#1A0E33" />
          </radialGradient>
        </defs>
        <path d="M22 50 Q10 70 26 92 Q34 80 38 60 Z" fill="url(#earG)" />
        <path d="M98 50 Q110 70 94 92 Q86 80 82 60 Z" fill="url(#earG)" />
        <ellipse cx="60" cy="62" rx="40" ry="38" fill="url(#furG)" />
        <circle cx="36" cy="72" r="10" fill="url(#cheekG)" />
        <circle cx="84" cy="72" r="10" fill="url(#cheekG)" />
        {mood === "sleepy" ? (
          <>
            <path d="M44 64 Q50 68 56 64" stroke="#1A0E33" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d="M64 64 Q70 68 76 64" stroke="#1A0E33" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx="50" cy="63" rx="4" ry="5" fill="url(#eyeShine)" />
            <ellipse cx="70" cy="63" rx="4" ry="5" fill="url(#eyeShine)" />
            <circle cx="51.5" cy="61.5" r="1.4" fill="#fff" />
            <circle cx="71.5" cy="61.5" r="1.4" fill="#fff" />
          </>
        )}
        <path d="M60 38 L61.2 41 L64 42 L61.2 43 L60 46 L58.8 43 L56 42 L58.8 41 Z" fill="#F4E9FF" opacity="0.9" />
        <ellipse cx="60" cy="76" rx="4.5" ry="3.2" fill="#1A0E33" />
        <path d="M60 79 Q60 83 56 84 M60 79 Q60 83 64 84" stroke="#1A0E33" strokeWidth="2" fill="none" strokeLinecap="round" />
        {mood === "happy" && <ellipse cx="60" cy="86" rx="3" ry="2" fill="#FF95C5" />}
      </svg>
    </motion.div>
  );
}

function Sparkles({ size }) {
  const sparks = [
    { x: "5%", y: "10%", d: 0 },
    { x: "85%", y: "15%", d: 0.6 },
    { x: "92%", y: "60%", d: 1.2 },
    { x: "10%", y: "75%", d: 0.3 },
    { x: "78%", y: "88%", d: 0.9 },
  ];
  return (
    <>
      {sparks.map((s, i) => (
        <motion.div
          key={i}
          className="absolute z-0"
          style={{ left: s.x, top: s.y, width: 8, height: 8 }}
          animate={{ scale: [0, 1, 0], opacity: [0, 1, 0], rotate: [0, 180] }}
          transition={{ duration: 2.4, repeat: Infinity, delay: s.d, ease: "easeInOut" }}
        >
          <svg viewBox="0 0 12 12" className="w-full h-full">
            <path d="M6 0 L7.2 4.8 L12 6 L7.2 7.2 L6 12 L4.8 7.2 L0 6 L4.8 4.8 Z" fill="#E6D4FF" />
          </svg>
        </motion.div>
      ))}
    </>
  );
}
