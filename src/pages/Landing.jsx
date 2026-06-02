import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Heart, BookHeart, Sparkles, Images, Music2, Star } from "lucide-react";
import Tuffy from "@/components/Tuffy";
import CosmicBg from "@/components/CosmicBg";

const features = [
  { icon: Sparkles, label: "Talk to Tuffy" },
  { icon: BookHeart, label: "Private diary" },
  { icon: Images, label: "Memory vault" },
  { icon: Music2, label: "Shared playlists" },
  { icon: Heart, label: "Milestones & jokes" },
];

export default function Landing() {
  return (
    <div className="min-h-screen relative overflow-hidden bg-background text-foreground">
      <CosmicBg />

      <nav className="relative z-10 flex items-center justify-between px-6 sm:px-12 py-6">
        <motion.div
          initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3"
        >
          <Tuffy size={40} />
          <div>
            <div className="font-display text-xl font-bold leading-none tracking-tight">MAGIC</div>
            <div className="text-[10px] tracking-[0.3em] text-muted-foreground uppercase mt-1">a universe for two</div>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2">
          <Link data-testid="landing-login-link" to="/auth/login" className="magic-btn-ghost text-sm">Sign in</Link>
          <Link data-testid="landing-register-btn" to="/auth/register" className="magic-btn-primary text-sm">
            Enter universe <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </nav>

      <section className="relative z-10 px-6 sm:px-12 pt-10 sm:pt-20 pb-24 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-xs uppercase tracking-[0.2em] text-primary mb-6"
            >
              <Star className="w-3 h-3 fill-primary" /> Welcome to MAGIC
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.05 }}
              className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold tracking-[-0.035em] leading-[0.98] text-balance"
            >
              A cozy little <span className="gradient-text">universe</span> for your love story.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.15 }}
              className="text-lg text-muted-foreground mt-6 max-w-xl leading-relaxed"
            >
              MAGIC holds your memories, your moods, your music, your milestones — and a gentle companion named Tuffy
              who listens, remembers, and cheers you on.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.25 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              <Link data-testid="hero-register-btn" to="/auth/register" className="magic-btn-primary text-base group">
                Begin your journey
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link data-testid="hero-login-link" to="/auth/login" className="magic-btn-ghost text-base">I already have one</Link>
            </motion.div>

            <motion.div
              initial="hidden" animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.4 } } }}
              className="mt-12 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground"
            >
              {features.map((f) => (
                <motion.div
                  key={f.label}
                  variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}
                  className="flex items-center gap-2"
                >
                  <f.icon className="w-4 h-4 text-primary" /> {f.label}
                </motion.div>
              ))}
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.2, type: "spring", bounce: 0.3 }}
            className="lg:col-span-5 relative"
          >
            <div className="absolute -inset-10 aurora opacity-60" />
            <div className="relative magic-card-glass p-10 flex flex-col items-center text-center overflow-hidden">
              <div className="relative">
                <Tuffy size={200} withAura />
              </div>
              <p className="font-hand text-3xl text-primary mt-6 text-glow">"I'll be right here with you."</p>
              <div className="mt-6 w-full bg-background/40 backdrop-blur rounded-2xl p-4 text-left border border-border/50">
                <div className="text-[10px] uppercase tracking-[0.25em] text-primary mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3" /> Tuffy says
                </div>
                <div className="text-sm leading-relaxed text-foreground/90">
                  Tell me about your day, share a photo, or just sit with me a while. We can write something pretty together.
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
        className="relative z-10 text-center text-xs text-muted-foreground/60 tracking-[0.3em] uppercase pb-8"
      >
        ✦ Magic · 2026 ✦
      </motion.div>
    </div>
  );
}
