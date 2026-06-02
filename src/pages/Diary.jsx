import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { BookHeart, Plus, Trash2, ChevronRight } from "lucide-react";
import { diaryApi } from "@/lib/api";
import { PageContainer, PageHeader, Empty, Skeleton } from "@/components/Shared";

const moodEmoji = { HAPPY: "😊", LOVE: "🥰", CALM: "🌿", SAD: "🥺", ANGRY: "😤", ANXIOUS: "😟", EXCITED: "✨", GRATEFUL: "💛", LONELY: "🌙" };
const moodBg = {
  HAPPY: "from-amber-500/15 to-amber-500/5 border-amber-500/20",
  LOVE: "from-pink-500/15 to-rose-500/5 border-pink-500/20",
  CALM: "from-emerald-500/15 to-emerald-500/5 border-emerald-500/20",
  SAD: "from-blue-500/15 to-blue-500/5 border-blue-500/20",
  ANGRY: "from-red-500/15 to-red-500/5 border-red-500/20",
  ANXIOUS: "from-violet-500/15 to-violet-500/5 border-violet-500/20",
  EXCITED: "from-yellow-500/15 to-yellow-500/5 border-yellow-500/20",
};

export default function Diary() {
  const [items, setItems] = useState(null);
  const [open, setOpen] = useState(null);

  const load = () => diaryApi.search({ page: 0, size: 50 }).then((d) => setItems(d?.content || [])).catch(() => setItems([]));
  useEffect(() => { load(); }, []);

  const del = async (id) => {
    if (!window.confirm("Delete this entry?")) return;
    await diaryApi.delete(id);
    setItems((i) => i.filter((x) => x.id !== id));
    toast.success("Entry removed");
    setOpen(null);
  };

  return (
    <PageContainer>
      <PageHeader accent="diary · emotional sanctuary" title="A quiet place to think" subtitle="Your private journal. Only you (and Tuffy, gently) see what's here."
        action={<Link to="/app/diary/new" data-testid="diary-new-btn" className="magic-btn-primary"><Plus className="w-4 h-4" /> New entry</Link>} />

      {items === null ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{[...Array(6)].map((_, i) => <Skeleton key={i} className="h-48" />)}</div>
      ) : items.length === 0 ? (
        <Empty icon={BookHeart} title="Your story starts here" desc="Write your first entry. Anything you're feeling — Tuffy will keep it safe."
          action={<Link to="/app/diary/new" className="magic-btn-primary mt-2"><Plus className="w-4 h-4" /> Write</Link>} />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((d, i) => (
            <motion.button key={d.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              onClick={() => setOpen(d)} data-testid={`diary-card-${d.id}`}
              className={`text-left bg-gradient-to-br ${moodBg[d.mood] || moodBg.CALM} rounded-3xl p-6 border hover:-translate-y-1 transition-all shadow-sm group backdrop-blur`}>
              <div className="flex items-center justify-between mb-3">
                <div className="text-3xl">{moodEmoji[d.mood] || "💛"}</div>
                <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
              </div>
              <div className="text-xs text-muted-foreground mb-1">{d.entryDate}</div>
              <p className="text-sm text-foreground/80 line-clamp-5 leading-relaxed">{d.content}</p>
              {d.tags?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">{d.tags.slice(0, 3).map((t) => <span key={t} className="text-xs text-muted-foreground">#{t}</span>)}</div>
              )}
            </motion.button>
          ))}
        </div>
      )}

      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={() => setOpen(null)} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} onClick={(e) => e.stopPropagation()}
            className={`bg-gradient-to-br ${moodBg[open.mood] || moodBg.CALM} rounded-3xl p-8 max-w-2xl w-full max-h-[85vh] overflow-y-auto border backdrop-blur-xl`}>
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="text-3xl mb-2">{moodEmoji[open.mood]}</div>
                <div className="text-sm text-muted-foreground mt-1">{open.entryDate} · intensity {open.moodIntensity ?? "—"}/10</div>
              </div>
              <button data-testid="diary-detail-del-btn" onClick={() => del(open.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="w-5 h-5" /></button>
            </div>
            <p className="whitespace-pre-wrap leading-relaxed">{open.content}</p>
            {open.tags?.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">{open.tags.map((t) => <span key={t} className="magic-chip">#{t}</span>)}</div>
            )}
            <div className="mt-6 text-right">
              <button data-testid="diary-detail-close" onClick={() => setOpen(null)} className="magic-btn-ghost">Close</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </PageContainer>
  );
}
