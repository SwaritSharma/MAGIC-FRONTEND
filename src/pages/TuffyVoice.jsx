import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Mic, X, ArrowLeft } from "lucide-react";
import Tuffy from "@/components/Tuffy";
import { tuffyVoiceApi } from "@/lib/api";
import { useAuth } from "@/lib/store";

function Waveform({ active }) {
  return (
    <div className="flex items-center gap-1.5 h-16">
      {[...Array(28)].map((_, i) => (
        <motion.span key={i} animate={active ? { scaleY: [0.3, 1 + Math.random() * 0.8, 0.4] } : { scaleY: 0.3 }}
          transition={{ duration: 0.5 + Math.random() * 0.4, repeat: Infinity, repeatType: "mirror", delay: i * 0.04 }}
          className="w-1.5 rounded-full bg-primary origin-center" style={{ height: "100%" }} />
      ))}
    </div>
  );
}

export default function TuffyVoice() {
  const navigate = useNavigate();
  const { relationship } = useAuth();
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [status, setStatus] = useState("idle");  // idle | listening | thinking | speaking
  const [reply, setReply] = useState(null);
  const [sessions, setSessions] = useState([]);
  const recRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => {
    if (!relationship?.id) return;
    tuffyVoiceApi.sessions(relationship.id).then(setSessions).catch(() => {});
  }, [relationship?.id]);

  useEffect(() => {
    let id;
    if (recording) id = setInterval(() => setSeconds((s) => s + 1), 1000);
    else setSeconds(0);
    return () => clearInterval(id);
  }, [recording]);

  const start = async () => {
    if (!relationship?.id) return toast.error("Create your space first");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/ogg";
      const rec = new MediaRecorder(stream, { mimeType: mime });
      chunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data?.size > 0) chunksRef.current.push(e.data); };
      rec.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: mime });
        stream.getTracks().forEach((t) => t.stop());
        setStatus("thinking");
        try {
          const res = await tuffyVoiceApi.chat({
            relationshipId: relationship.id,
            audioBlob: blob,
            language: "en",
            format: mime.includes("webm") ? "webm" : "ogg",
          });
          setStatus("speaking");
          setReply(res);
          if (res?.audioUrl) {
            const a = new Audio(res.audioUrl);
            a.play().catch(() => {});
            a.onended = () => setStatus("idle");
          } else {
            setTimeout(() => setStatus("idle"), 4000);
          }
          tuffyVoiceApi.sessions(relationship.id).then(setSessions).catch(() => {});
        } catch (e) {
          toast.error(e?.response?.data?.message || "Voice failed");
          setStatus("idle");
        }
      };
      rec.start();
      recRef.current = rec;
      setRecording(true);
      setStatus("listening");
    } catch (e) { toast.error("Mic access denied"); }
  };

  const stop = () => {
    if (recRef.current && recRef.current.state !== "inactive") recRef.current.stop();
    setRecording(false);
  };

  const mmss = `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;

  return (
    <div className="min-h-screen flex flex-col bg-background relative overflow-hidden text-foreground">
      <div className="absolute inset-0 cosmic-bg pointer-events-none" />
      <div className="absolute inset-0 stars opacity-50 pointer-events-none" />
      <div className="relative z-10 px-5 sm:px-8 py-4 flex items-center justify-between">
        <button data-testid="voice-back-btn" onClick={() => navigate("/app/tuffy")} className="magic-btn-ghost"><ArrowLeft className="w-4 h-4" /> Chat</button>
        <div className="text-[10px] uppercase tracking-[0.3em] text-primary">Voice · With Tuffy</div>
        <div className="w-20" />
      </div>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6">
        <div className="absolute -inset-10 aurora opacity-50 -z-10" />
        <motion.div animate={status === "speaking" ? { scale: [1, 1.05, 1] } : {}} transition={{ duration: 1.4, repeat: status === "speaking" ? Infinity : 0 }}>
          <Tuffy size={220} animated withAura mood={status === "thinking" ? "sleepy" : "happy"} />
        </motion.div>
        <div className="font-hand text-primary text-3xl mt-6 text-glow">
          {status === "idle" && "I'm right here."}
          {status === "listening" && "I'm listening..."}
          {status === "thinking" && "Hmm... let me think ✨"}
          {status === "speaking" && "Here's a thought."}
        </div>
        <div className="text-sm text-muted-foreground mt-1">{recording ? mmss : "Tap to start"}</div>
        <div className="mt-10 w-full max-w-md"><Waveform active={recording || status === "speaking"} /></div>

        {reply?.tuffyResponse && status !== "listening" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="magic-card-glass max-w-md w-full p-5 mt-8">
            {reply.transcript && <div className="text-xs text-muted-foreground mb-2">You: {reply.transcript}</div>}
            <div className="text-[10px] uppercase tracking-wider text-primary mb-2">Tuffy</div>
            <p className="leading-relaxed">{reply.tuffyResponse}</p>
            {reply.detectedMood && <div className="mt-3 text-xs text-muted-foreground">mood detected: {reply.detectedMood}</div>}
          </motion.div>
        )}

        <div className="mt-10">
          {!recording ? (
            <button data-testid="voice-start-btn" onClick={start}
              className="relative w-24 h-24 rounded-full text-primary-foreground flex items-center justify-center hover:scale-105 active:scale-95 transition-transform glow-primary"
              style={{ background: "linear-gradient(135deg, hsl(266 100% 65%), hsl(282 90% 60%))" }}>
              <motion.span animate={{ scale: [1, 1.3, 1], opacity: [0.6, 0, 0.6] }} transition={{ duration: 2.4, repeat: Infinity }} className="absolute inset-0 rounded-full bg-primary/40" />
              <Mic className="w-8 h-8 relative" />
            </button>
          ) : (
            <button data-testid="voice-stop-btn" onClick={stop}
              className="relative w-20 h-20 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-transform">
              <X className="w-7 h-7" />
              <motion.span animate={{ scale: [1, 1.4], opacity: [0.5, 0] }} transition={{ duration: 1.4, repeat: Infinity }} className="absolute inset-0 rounded-full bg-destructive/40" />
            </button>
          )}
        </div>
      </div>

      {sessions.length > 0 && (
        <div className="relative z-10 px-5 sm:px-8 py-6 max-w-3xl mx-auto w-full">
          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Recent voice sessions</div>
          <div className="space-y-2">
            {sessions.slice(0, 3).map((s) => (
              <div key={s.id} className="magic-card p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/15 text-primary flex items-center justify-center"><Mic className="w-4 h-4" /></div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{s.lastTranscript || `Session ${s.id?.slice(0, 8)}`}</div>
                  <div className="text-xs text-muted-foreground">{s.createdAt && new Date(s.createdAt).toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
