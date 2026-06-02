import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, BookHeart, Images, Music2, Heart, ArrowRight, MessageCircle, Star } from "lucide-react";
import { useAuth } from "@/lib/store";
import { timelineApi, bucketApi, diaryApi, memoryApi } from "@/lib/api";
import { PageContainer, Skeleton } from "@/components/Shared";
import Tuffy from "@/components/Tuffy";

export default function Dashboard() {
  const { user, relationship } = useAuth();
  const [stats, setStats] = useState({ timeline: 0, bucketTotal: 0, bucketDone: 0, memories: 0, diary: 0 });
  const [recentDiary, setRecentDiary] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [tl, bk, dy] = await Promise.all([
          timelineApi.list().catch(() => []),
          bucketApi.list().catch(() => []),
          diaryApi.search({ page: 0, size: 5 }).catch(() => null),
        ]);
        let mem = { totalElements: 0 };
        if (relationship?.id) {
          mem = await memoryApi.search({ relationshipId: relationship.id, page: 0, size: 1 }).catch(() => ({ totalElements: 0 }));
        }
        setStats({
          timeline: Array.isArray(tl) ? tl.length : 0,
          bucketTotal: Array.isArray(bk) ? bk.length : 0,
          bucketDone: Array.isArray(bk) ? bk.filter((b) => b.status === "COMPLETED").length : 0,
          memories: mem?.totalElements ?? 0,
          diary: dy?.totalElements ?? 0,
        });
        setRecentDiary(dy?.content || []);
      } finally { setLoading(false); }
    })();
  }, [relationship?.id]);

  // Days together — backend Relationship has createdAt
  const days = relationship?.createdAt
    ? Math.max(0, Math.floor((Date.now() - new Date(relationship.createdAt).getTime()) / 86400000))
    : 0;

  const hour = new Date().getHours();
  const greet = hour < 5 ? "Still up?" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const nick = user?.displayName?.split(" ")[0] || "you";

  return (
    <div className="relative">
      <div className="absolute inset-0 stars opacity-20 pointer-events-none" />
      <PageContainer>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between gap-4 mb-10 flex-wrap relative">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-[10px] uppercase tracking-[0.25em] text-primary mb-3">
              <Star className="w-3 h-3 fill-primary" /> Home · Center
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight">
              {greet}, <span className="gradient-text">{nick}</span>.
            </h1>
            <p className="text-muted-foreground mt-2">{relationship ? `Welcome back to ${relationship.name} ✨` : "Tuffy is glad to see you back. ✨"}</p>
          </div>
            <Link to="/app/tuffy" data-testid="dashboard-talk-tuffy-btn" className="magic-btn-primary">
              <Sparkles className="w-4 h-4" /> Talk to Tuffy
            </Link>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-6 gap-5" style={{ perspective: 1200 }}>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="md:col-span-4 magic-card p-8 relative overflow-hidden group">
            <div className="absolute -right-6 -bottom-6 opacity-40"><Tuffy size={220} withAura /></div>
            <div className="absolute inset-0 cosmic-bg opacity-50 pointer-events-none" />
            <div className="relative">
              <div className="text-[10px] uppercase tracking-[0.25em] text-primary flex items-center gap-2"><Sparkles className="w-3 h-3" /> Tuffy says</div>
              <p className="font-display text-2xl sm:text-3xl mt-3 leading-snug max-w-md font-semibold">
                Tell me about your day — even small moments matter ✨
              </p>
              <Link to="/app/tuffy" className="inline-flex items-center gap-2 mt-6 text-primary font-medium hover:gap-3 transition-all" data-testid="dashboard-tuffy-card-link">
                Open conversation <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="md:col-span-2 magic-card p-7 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-primary/20 blur-3xl" />
            <div className="relative">
              <Heart className="w-6 h-6 text-primary" />
              <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground mt-3">Days together</div>
            </div>
            <div className="relative">
              <div className="font-display text-5xl sm:text-6xl font-bold tracking-tight mt-2 gradient-text">{loading ? "—" : days}</div>
              <div className="text-sm text-muted-foreground mt-1">{relationship?.name || "set up your space"}</div>
            </div>
          </motion.div>

          {[
            { to: "/app/memories", label: "Memory vault", v: stats.memories, sub: "moments saved", Icon: Images, testid: "dashboard-memories-link" },
            { to: "/app/diary", label: "Emotional sanctuary", v: stats.diary, sub: "entries written", Icon: BookHeart, testid: "dashboard-diary-link" },
            { to: "/app/relationship", label: "Bucket list", v: `${stats.bucketDone}/${stats.bucketTotal}`, sub: "dreams completed", Icon: Sparkles, testid: "dashboard-bucket-link" },
          ].map((t) => (
            <motion.div key={t.to} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="md:col-span-2 magic-card p-7 hover:-translate-y-1 transition-transform">
              <Link to={t.to} data-testid={t.testid} className="block">
                <t.Icon className="w-6 h-6 text-primary" />
                <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground mt-3">{t.label}</div>
                <div className="font-display text-3xl font-bold mt-2">{loading ? <Skeleton className="h-8 w-16" /> : t.v}</div>
                <div className="text-sm text-muted-foreground mt-1">{t.sub}</div>
              </Link>
            </motion.div>
          ))}

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="md:col-span-3 magic-card p-7">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Recent diary</div>
                <div className="font-display text-xl font-bold mt-1">How you've been</div>
              </div>
              <Link to="/app/diary/new" data-testid="dashboard-new-diary-btn" className="magic-btn-ghost text-sm">+ New</Link>
            </div>
            {recentDiary.length === 0 ? (
              <div className="text-sm text-muted-foreground">No entries yet. <Link to="/app/diary/new" className="text-primary">Write your first</Link>.</div>
            ) : (
              <div className="space-y-2">
                {recentDiary.slice(0, 3).map((d) => (
                  <div key={d.id} className="flex items-start gap-3 p-3 rounded-2xl hover:bg-muted/40 transition-colors">
                    <div className="text-2xl">{moodEmoji(d.mood)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{(d.content || "").slice(0, 60) || "(no content)"}</div>
                      <div className="text-xs text-muted-foreground">{d.entryDate}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="md:col-span-3 magic-card p-7 relative overflow-hidden">
            <div className="absolute -bottom-10 -right-10 w-40 h-40 rounded-full bg-accent/20 blur-3xl" />
            <div className="relative">
              <MessageCircle className="w-6 h-6 text-primary" />
              <div className="font-display text-xl font-bold mt-3">Send a little note</div>
              <p className="text-sm text-muted-foreground mt-1 mb-4">Real-time chat with your partner via WebSocket.</p>
              <Link to="/app/chat" data-testid="dashboard-chat-link" className="magic-btn-primary text-sm">
                Open chat <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </PageContainer>
    </div>
  );
}

function moodEmoji(m) {
  const map = { HAPPY: "😊", LOVE: "🥰", CALM: "🌿", SAD: "🥺", ANGRY: "😤", ANXIOUS: "😟", EXCITED: "✨", GRATEFUL: "💛", LONELY: "🌙" };
  return map[m] || "💛";
}
