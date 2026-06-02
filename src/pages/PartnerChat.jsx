import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Heart, Loader2 } from "lucide-react";
import { chatApi } from "@/lib/api";
import { subscribe, publish, connectStomp } from "@/lib/stomp";
import { useAuth } from "@/lib/store";

export default function PartnerChat() {
  const { user, relationship } = useAuth();
  const [conv, setConv] = useState(null);
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [typingPartner, setTypingPartner] = useState(false);
  const [partnerOnline, setPartnerOnline] = useState(false);
  const scrollRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const initRef = useRef(false);

  // Load conversation + message history
  useEffect(() => {
    if (!relationship?.id) return;
    if (initRef.current) return;
    initRef.current = true;
    
    (async () => {
      try {
        let list = await chatApi.listForRelationship(relationship.id);
        let c = list?.find(x => x.type === "DIRECT");
        if (!c) c = await chatApi.createConversation({ relationshipId: relationship.id, type: "DIRECT" });
        setConv(c);
        const page = await chatApi.listMessages(c.id, 0, 50);
        setMsgs([...(page?.content || [])].reverse());  // backend returns desc; we display asc
      } catch (e) { console.error("PartnerChat load error:", e); }
    })();
  }, [relationship?.id]);

  // STOMP subscriptions
  useEffect(() => {
    if (!conv?.id) return;
    let offMsg, offTyping, offPresence;
    (async () => {
      try {
        await connectStomp();
        offMsg = await subscribe(`/topic/conversations/${conv.id}/messages`, (m) => {
          console.log("STOMP MESSAGE RECEIVED:", m);
          if (!m) return;
          setMsgs((arr) => arr.find((x) => x.id === m.id) ? arr : [...arr, m]);
        });
        offTyping = await subscribe(`/topic/conversations/${conv.id}/typing`, (t) => {
          if (!t || t.userId === user?.userId) return;
          setTypingPartner(!!t.typing);
        });
        offPresence = await subscribe(`/topic/presence`, (p) => {
          if (p && p.userId === relationship?.partnerId) {
            setPartnerOnline(p.online);
          }
        });
      } catch (_) { /* server may not be reachable in this preview */ }
    })();
    return () => { offMsg && offMsg(); offTyping && offTyping(); offPresence && offPresence(); };
  }, [conv?.id, user?.userId, relationship?.partnerId]);

  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [msgs, typingPartner]);

  const onType = (v) => {
    setInput(v);
    if (!conv?.id) return;
    publish(`/app/chat/typing`, { conversationId: conv.id, userId: user?.userId, typing: true }).catch(() => {});
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      publish(`/app/chat/typing`, { conversationId: conv.id, userId: user?.userId, typing: false }).catch(() => {});
    }, 1500);
  };

  const send = async () => {
    console.log("SEND CLICKED!", { input, convId: conv?.id });
    const text = input.trim(); if (!text || !conv?.id) return;
    setInput(""); setSending(true);
    try {
      const m = await chatApi.sendMessage(conv.id, { content: text, type: "TEXT" });
      setMsgs((arr) => arr.find((x) => x.id === m.id) ? arr : [...arr, m]);
    } catch (e) {
      console.error("PartnerChat send error:", e);
    } finally { setSending(false); }
  };

  return (
    <div className="h-screen flex flex-col">
      <div className="px-5 sm:px-8 py-4 border-b border-border bg-card/60 backdrop-blur-xl flex items-center gap-4 sticky top-0 z-30">
        <div className="w-11 h-11 rounded-full bg-primary/15 text-primary flex items-center justify-center font-display text-lg font-semibold overflow-hidden">
          {relationship?.partnerAvatarUrl ? (
            <img src={relationship.partnerAvatarUrl} alt="partner" className="w-full h-full object-cover" />
          ) : (
            relationship?.partnerName?.[0]?.toUpperCase() || "P"
          )}
        </div>
        <div className="flex-1">
          <div className="font-display text-lg font-semibold">{relationship?.partnerName || "Partner"}</div>
          <div className="text-xs text-secondary flex items-center gap-1">
            <span className={`w-1.5 h-1.5 rounded-full ${partnerOnline ? "bg-green-500 animate-pulse" : "bg-muted-foreground"}`} /> 
            {partnerOnline ? "online" : (conv ? "offline" : "connecting...")}
          </div>
        </div>
        <Heart className="w-5 h-5 text-primary" />
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 sm:px-8 py-8 max-w-3xl w-full mx-auto pb-32 md:pb-24">
        {msgs.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <div className="font-hand text-2xl text-primary mb-2">Say hi 💛</div>Start the conversation.
          </div>
        )}

        <AnimatePresence initial={false}>
          {msgs.map((m, i) => {
            const mine = m.senderId === user?.userId;
            const prev = msgs[i - 1];
            const sameSender = prev && prev.senderId === m.senderId;
            return (
              <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className={`flex mb-1.5 ${mine ? "justify-end" : "justify-start"} ${sameSender ? "mt-0.5" : "mt-4"}`}>
                <div className={`group relative max-w-[75%] px-4 py-2.5 ${mine ? "bg-primary text-primary-foreground rounded-[24px] rounded-br-md" : "bg-card border border-border rounded-[24px] rounded-bl-md"}`}>
                  <p className="leading-relaxed whitespace-pre-wrap">{m.content}</p>
                  <div className={`text-[10px] mt-1 ${mine ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                    {m.createdAt && new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {typingPartner && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start mb-3 mt-2">
            <div className="bg-card border border-border rounded-[24px] rounded-bl-md px-4 py-3 flex items-center gap-1.5">
              {[0, 1, 2].map((i) => (
                <motion.span key={i} animate={{ y: [0, -3, 0] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }} className="w-1.5 h-1.5 rounded-full bg-muted-foreground" />
              ))}
            </div>
          </motion.div>
        )}
      </div>

      <div className="fixed bottom-0 inset-x-0 md:left-64 z-20 bg-background/80 backdrop-blur-xl border-t border-border px-5 sm:px-8 py-4 pb-20 md:pb-4">
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="max-w-3xl mx-auto flex items-end gap-2 magic-card !rounded-3xl p-2 pl-5">
          <textarea data-testid="chat-input" value={input} onChange={(e) => onType(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            rows={1} placeholder={conv ? "Message your partner..." : "Connecting..."}
            className="flex-1 bg-transparent border-none focus:outline-none resize-none py-2 max-h-32" disabled={!conv} />
          <button data-testid="chat-send-btn" type="submit" disabled={sending || !input.trim() || !conv}
            className="w-11 h-11 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-40 hover:scale-105 active:scale-95 transition-transform">
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </form>
      </div>
    </div>
  );
}
