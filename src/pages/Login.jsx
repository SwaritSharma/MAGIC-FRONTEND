import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useAuth } from "@/lib/store";
import Tuffy from "@/components/Tuffy";
import CosmicBg from "@/components/CosmicBg";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const { login, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    try {
      const u = await login({ email, password });
      toast.success(`Welcome back ✨`);
      // Push user into onboarding if no relationship yet
      navigate("/app");
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.response?.data?.detail || "Sign in failed");
    }
  };

  return (
    <div className="min-h-screen flex bg-background text-foreground relative overflow-hidden">
      <CosmicBg />
      {/* Left brand panel */}
      <div className="hidden lg:flex flex-1 relative items-center justify-center p-12 z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }}
          className="relative text-center"
        >
          <div className="absolute -inset-16 aurora opacity-60" />
          <div className="relative">
            <Tuffy size={220} withAura />
          </div>
          <p className="font-hand text-3xl text-primary mt-8 text-glow">welcome back, traveler.</p>
          <p className="text-muted-foreground mt-2 max-w-sm mx-auto">Your universe is right where you left it.</p>
        </motion.div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 relative z-10">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground mb-8 hover:text-foreground transition-colors">
            <Tuffy size={28} animated={false} /> <span className="font-display font-semibold tracking-tight">MAGIC</span>
          </Link>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-[10px] uppercase tracking-[0.25em] text-primary mb-4">
            <Sparkles className="w-3 h-3" /> Login · Return
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">Welcome back</h1>
          <p className="text-muted-foreground mt-3 mb-8">Tuffy's been waiting in the stars 🐾</p>
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-2 block">Email</label>
              <input data-testid="login-email-input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="magic-input" placeholder="you@magic.app" />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-2 block">Password</label>
              <input data-testid="login-password-input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="magic-input" placeholder="••••••••" />
            </div>
            <motion.button
              data-testid="login-submit-btn" type="submit" disabled={loading}
              whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
              className="magic-btn-primary w-full mt-2 text-base"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Enter universe <ArrowRight className="w-4 h-4" /></>}
            </motion.button>
          </form>
          <p className="text-sm text-muted-foreground mt-6 text-center">
            New to MAGIC? <Link data-testid="login-to-register-link" to="/auth/register" className="text-primary font-medium hover:underline">Begin your journey</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
