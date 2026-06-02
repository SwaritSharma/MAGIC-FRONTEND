import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { Send, Mic, Trash2, Loader2, Sparkles } from "lucide-react";
import { tuffyApi } from "@/lib/api";
import Tuffy from "@/components/Tuffy";
import { useAuth } from "@/lib/store";

const SUGGESTIONS = ["I had a rough day...", "Tell me something hopeful 🌿", "Help me plan a date night", "I'm feeling a bit anxious"];

function ThinkingDots() {
  return (
    <div className="flex items-center gap-1.5 py-2 px-1">
      {[0, 1, 2].map((i) => (
        <motion.span key={i} animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }} className="w-2 h-2 rounded-full bg-primary" />
      ))}
    </div>
  );
}

export default function TuffyChat() {
  const { user, relationship } = useAuth();
  const [msgs, setMsgs] = useState([]);  // local-only for MVP (backend chat returns only {response})
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [msgs, sending]);

  const send = async (text) => {
    if (!relationship?.id) { return; }
    const t = (text ?? input).trim();
    if (!t || sending) return;
    setInput("");
    const userMsg = { id: `u-${Date.now()}`, role: "user", content: t };
    setMsgs((m) => [...m, userMsg]);
    setSending(true);
    try {
      const res = await tuffyApi.chat({ relationshipId: relationship.id, message: t });
      const reply = res?.response || "*tilts head* I'm here.";
      setMsgs((m) => [...m, { id: `t-${Date.now()}`, role: "tuffy", content: reply }]);
    } catch (e) {
      setMsgs((m) => [...m, { id: `err-${Date.now()}`, role: "tuffy", content: "*small whimper* — couldn't reach you for a moment. Try again?" }]);
    } finally { setSending(false); }
  };

  return (
    <div className="h-screen flex flex-col">
      <div className="px-5 sm:px-8 py-4 border-b border-border bg-card/60 backdrop-blur-xl flex items-center gap-4 sticky top-0 z-30 relative overflow-hidden">
        <div className="absolute inset-0 stars opacity-20 pointer-events-none" />
        <div className="relative"><Tuffy size={48} withAura /></div>
        <div className="flex-1 min-w-0 relative">
          <div className="font-display text-lg font-bold flex items-center gap-2">
            Tuffy
            <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] bg-secondary/20 text-secondary px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" /> online
            </span>
          </div>
          <div className="text-xs text-muted-foreground">your cosmic companion</div>
        </div>
        <Link to="/app/tuffy/voice" data-testid="tuffy-voice-link" className="magic-btn-ghost text-sm relative"><Mic className="w-4 h-4" /> Voice</Link>
        <button data-testid="tuffy-clear-btn" onClick={() => setMsgs([])} className="text-muted-foreground hover:text-destructive p-2 rounded-full hover:bg-muted relative"><Trash2 className="w-4 h-4" /></button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 sm:px-8 py-8 max-w-3xl w-full mx-auto pb-32 md:pb-24">
        {msgs.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-12 relative">
            <div className="absolute inset-0 aurora opacity-40 -z-10" />
            <Tuffy size={140} withAura />
            <h2 className="font-display text-3xl font-bold mt-6 gradient-text">Hi {user?.displayName?.split(" ")[0] || "friend"} ✨</h2>
            <p className="text-muted-foreground mt-2 max-w-md mx-auto">Whatever's on your mind, I'm listening.</p>
            <div className="mt-8 flex flex-wrap gap-2 justify-center">
              {SUGGESTIONS.map((s) => (
                <button key={s} data-testid={`tuffy-suggestion-${s.slice(0, 10).replace(/\s/g, '-')}`} onClick={() => send(s)}
                  className="px-4 py-2 rounded-full border border-border hover:border-primary hover:bg-primary/10 text-sm transition-all hover:-translate-y-0.5">{s}</button>
              ))}
            </div>
          </motion.div>
        )}

        <AnimatePresence initial={false}>
          {msgs.map((m, i) => (
            <motion.div key={m.id || i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}
              className={`flex gap-3 mb-5 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              {m.role !== "user" && <div className="shrink-0 mt-1"><Tuffy size={36} animated={false} /></div>}
              <div data-testid={`msg-${m.role}-${m.id}`} className={`max-w-[78%] px-5 py-3 ${m.role === "user" ? "bg-primary text-primary-foreground rounded-[28px] rounded-br-md" : "bg-card border border-border rounded-[28px] rounded-bl-md"}`}>
                <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {sending && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3 mb-5">
            <div className="shrink-0 mt-1"><Tuffy size={36} /></div>
            <div className="bg-card border border-border rounded-[28px] rounded-bl-md px-5 py-3"><ThinkingDots /></div>
          </motion.div>
        )}
      </div>

      <div className="fixed bottom-0 inset-x-0 md:left-64 z-20 bg-background/80 backdrop-blur-xl border-t border-border px-5 sm:px-8 py-4 pb-20 md:pb-4">
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="max-w-3xl mx-auto flex items-end gap-2 magic-card !rounded-3xl p-2 pl-5">
          <textarea data-testid="tuffy-input" value={input} onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            rows={1} placeholder={relationship ? "Tell Tuffy anything..." : "Create your space first to talk to Tuffy"}
            className="flex-1 bg-transparent border-none focus:outline-none resize-none py-2 max-h-32" disabled={!relationship} />
          <button data-testid="tuffy-send-btn" type="submit" disabled={sending || !input.trim() || !relationship}
            className="w-11 h-11 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-40 hover:scale-105 active:scale-95 transition-transform">
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </form>
      </div>
    </div>
  );
}
