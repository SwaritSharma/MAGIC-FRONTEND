import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useAuth } from "@/lib/store";
import Tuffy from "@/components/Tuffy";
import CosmicBg from "@/components/CosmicBg";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";

export default function Register() {
  const navigate = useNavigate();
  const { register, loading } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (password.length < 8) return toast.error("Password should be at least 8 characters");
    try {
      await register({ email, password, displayName: name });
      toast.success("Welcome to MAGIC ✨");
      navigate("/onboarding");
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.response?.data?.detail || "Sign up failed");
    }
  };

  return (
    <div className="min-h-screen flex bg-background text-foreground relative overflow-hidden">
      <CosmicBg />
      <div className="hidden lg:flex flex-1 relative items-center justify-center p-12 z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }}
          className="relative text-center"
        >
          <div className="absolute -inset-16 aurora opacity-60" />
          <div className="relative">
            <Tuffy size={220} withAura />
          </div>
          <p className="font-hand text-3xl text-primary mt-8 text-glow">a universe begins.</p>
          <p className="text-muted-foreground mt-2 max-w-sm mx-auto">Two minutes from now, your story takes flight.</p>
        </motion.div>
      </div>
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 relative z-10">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground mb-8 hover:text-foreground transition-colors">
            <Tuffy size={28} animated={false} /> <span className="font-display font-semibold tracking-tight">MAGIC</span>
          </Link>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-[10px] uppercase tracking-[0.25em] text-primary mb-4">
            <Sparkles className="w-3 h-3" /> Signup · Begin
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">Begin your journey</h1>
          <p className="text-muted-foreground mt-3 mb-8">It's free, soft, and yours.</p>
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-2 block">Your name</label>
              <input data-testid="register-name-input" required value={name} onChange={(e) => setName(e.target.value)} className="magic-input" placeholder="What should Tuffy call you?" />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-2 block">Email</label>
              <input data-testid="register-email-input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="magic-input" placeholder="you@magic.app" />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground mb-2 block">Password</label>
              <input data-testid="register-password-input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="magic-input" placeholder="At least 8 characters" />
            </div>
            <motion.button
              data-testid="register-submit-btn" type="submit" disabled={loading}
              whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
              className="magic-btn-primary w-full mt-2 text-base"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Create account <ArrowRight className="w-4 h-4" /></>}
            </motion.button>
          </form>
          <p className="text-sm text-muted-foreground mt-6 text-center">
            Already a traveler? <Link data-testid="register-to-login-link" to="/auth/login" className="text-primary font-medium hover:underline">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
