import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Heart, Calendar, Sparkles, Smile, Plus, Trash2, Check } from "lucide-react";
import { timelineApi, bucketApi, jokeApi } from "@/lib/api";
import { PageContainer, PageHeader, Empty, Skeleton } from "@/components/Shared";

export default function Relationship() {
  const [timeline, setTimeline] = useState(null);
  const [bucket, setBucket] = useState(null);
  const [jokes, setJokes] = useState(null);
  const [tab, setTab] = useState("timeline");
  const [adding, setAdding] = useState(false);

  const reload = () => Promise.all([
    timelineApi.list().then(setTimeline).catch(() => setTimeline([])),
    bucketApi.list().then(setBucket).catch(() => setBucket([])),
    jokeApi.list().then(setJokes).catch(() => setJokes([])),
  ]);
  useEffect(() => { reload(); }, []);

  const tabs = [
    { id: "timeline", label: "Timeline", icon: Calendar },
    { id: "bucket", label: "Bucket list", icon: Sparkles },
    { id: "jokes", label: "Inside jokes", icon: Smile },
  ];

  return (
    <PageContainer>
      <PageHeader accent="our space · DI" title="Our story so far" subtitle="Milestones, dreams, and inside jokes that make us — us." />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Milestones", v: timeline?.length ?? "—" },
          { label: "Bucket items", v: bucket?.length ?? "—" },
          { label: "Bucket done", v: bucket ? `${bucket.filter((b) => b.status === "COMPLETED").length}/${bucket.length}` : "—" },
          { label: "Jokes", v: jokes?.length ?? "—" },
        ].map((s) => (
          <div key={s.label} className="magic-card p-5">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">{s.label}</div>
            <div className="font-display text-3xl font-semibold mt-2">{s.v}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto no-scrollbar">
        {tabs.map((t) => (
          <button key={t.id} data-testid={`rel-tab-${t.id}`} onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              tab === t.id ? "bg-primary text-primary-foreground" : "bg-muted text-foreground hover:bg-muted/80"
            }`}><t.icon className="w-4 h-4" /> {t.label}</button>
        ))}
        <button data-testid="rel-add-btn" onClick={() => setAdding(true)} className="ml-auto magic-btn-ghost text-sm"><Plus className="w-4 h-4" /> Add</button>
      </div>

      {tab === "timeline" && (
        timeline === null ? <Skeleton className="h-64" /> :
        timeline.length === 0 ? <Empty icon={Calendar} title="No milestones yet" desc="Add your first day, anniversary, or special moment." /> :
        <div className="relative pl-8 sm:pl-12">
          <div className="absolute left-3 sm:left-5 top-2 bottom-2 w-px bg-border" />
          {timeline.map((m, i) => (
            <motion.div key={m.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} className="relative mb-6">
              <div className="absolute -left-[22px] sm:-left-[34px] top-4 w-4 h-4 rounded-full bg-primary ring-4 ring-background" />
              <div className="magic-card p-5 group">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-hand text-primary text-xl">{m.eventDate && new Date(m.eventDate).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}</div>
                    <h3 className="font-display text-xl font-semibold mt-1">{m.title}</h3>
                    {m.description && <p className="text-muted-foreground mt-2">{m.description}</p>}
                    {m.category && <span className="magic-chip mt-3">{m.category}</span>}
                  </div>
                  <button data-testid={`rel-milestone-del-${m.id}`} onClick={async () => { await timelineApi.delete(m.id); reload(); }} className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {tab === "bucket" && (
        bucket === null ? <Skeleton className="h-64" /> :
        bucket.length === 0 ? <Empty icon={Sparkles} title="Empty bucket" desc="What's something you'd love to do together?" /> :
        <div className="grid sm:grid-cols-2 gap-4">
          {bucket.map((b, i) => {
            const done = b.status === "COMPLETED";
            return (
              <motion.div key={b.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className={`magic-card p-5 group flex items-start gap-4 ${done ? "opacity-60" : ""}`}>
                <button data-testid={`bucket-toggle-${b.id}`} onClick={async () => {
                  const next = done ? "PENDING" : "COMPLETED";
                  await bucketApi.update(b.id, { title: b.title, description: b.description || "", status: next, targetDate: b.targetDate });
                  reload();
                }} className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${done ? "bg-primary border-primary" : "border-border hover:border-primary"}`}>
                  {done && <Check className="w-3.5 h-3.5 text-primary-foreground" strokeWidth={3} />}
                </button>
                <div className="flex-1">
                  <h3 className={`font-display text-lg font-semibold ${done ? "line-through" : ""}`}>{b.title}</h3>
                  {b.description && <p className="text-sm text-muted-foreground mt-1">{b.description}</p>}
                  <span className="magic-chip mt-3">{b.status?.toLowerCase()}</span>
                </div>
                <button data-testid={`bucket-del-${b.id}`} onClick={async () => { await bucketApi.delete(b.id); reload(); }} className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"><Trash2 className="w-4 h-4" /></button>
              </motion.div>
            );
          })}
        </div>
      )}

      {tab === "jokes" && (
        jokes === null ? <Skeleton className="h-64" /> :
        jokes.length === 0 ? <Empty icon={Smile} title="No inside jokes saved" desc="Capture phrases only the two of you understand." /> :
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {jokes.map((j, i) => (
            <motion.div key={j.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1, rotate: (i % 3 - 1) * 1.2 }} transition={{ delay: i * 0.05 }}
              className="relative rounded-3xl p-6 bg-primary/10 border border-primary/20 backdrop-blur shadow-sm group">
              <p className="font-hand text-2xl leading-tight">"{j.punchline}"</p>
              {j.context && <p className="text-xs text-muted-foreground mt-3">{j.context}</p>}
              <button data-testid={`joke-del-${j.id}`} onClick={async () => { await jokeApi.delete(j.id); reload(); }} className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"><Trash2 className="w-4 h-4" /></button>
            </motion.div>
          ))}
        </div>
      )}

      {adding && <AddDialog tab={tab} onClose={() => setAdding(false)} onSaved={() => { setAdding(false); reload(); }} />}
    </PageContainer>
  );
}

function AddDialog({ tab, onClose, onSaved }) {
  const [form, setForm] = useState({ title: "", description: "", eventDate: new Date().toISOString().slice(0, 10), category: "", status: "PENDING", targetDate: "", punchline: "", context: "" });
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      if (tab === "timeline") await timelineApi.create({ title: form.title, description: form.description, eventDate: form.eventDate, category: form.category });
      if (tab === "bucket") await bucketApi.create({ title: form.title, description: form.description, status: form.status, targetDate: form.targetDate || null });
      if (tab === "jokes") await jokeApi.create({ punchline: form.punchline, context: form.context });
      toast.success("Saved 💛");
      onSaved();
    } catch (e) { toast.error(e?.response?.data?.message || "Couldn't save"); } finally { setSaving(false); }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} className="magic-card p-7 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
        <h3 className="font-display text-xl font-semibold mb-4">
          {tab === "timeline" ? "Add a milestone" : tab === "bucket" ? "Add to bucket list" : "Add inside joke"}
        </h3>
        <div className="space-y-3">
          {tab !== "jokes" && (
            <input data-testid="add-title-input" autoFocus value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" className="magic-input" />
          )}
          {tab === "timeline" && (<>
            <input data-testid="add-date-input" type="date" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} className="magic-input" />
            <input data-testid="add-category-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Category (optional)" className="magic-input" />
          </>)}
          {tab === "bucket" && (<>
            <select data-testid="add-status-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="magic-input">
              <option value="PENDING">Pending</option><option value="IN_PROGRESS">In progress</option><option value="COMPLETED">Completed</option>
            </select>
            <input data-testid="add-target-date" type="date" value={form.targetDate} onChange={(e) => setForm({ ...form, targetDate: e.target.value })} placeholder="Target date" className="magic-input" />
          </>)}
          {tab === "jokes" ? (<>
            <textarea data-testid="add-joke-input" autoFocus value={form.punchline} onChange={(e) => setForm({ ...form, punchline: e.target.value })} placeholder="The punchline..." className="magic-input min-h-[80px]" />
            <input data-testid="add-context-input" value={form.context} onChange={(e) => setForm({ ...form, context: e.target.value })} placeholder="Context (optional)" className="magic-input" />
          </>) : (
            <textarea data-testid="add-description-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description (optional)" className="magic-input min-h-[80px]" />
          )}
        </div>
        <div className="flex justify-end gap-2 mt-5">
          <button data-testid="add-cancel-btn" onClick={onClose} className="magic-btn-ghost">Cancel</button>
          <button data-testid="add-save-btn" disabled={saving} onClick={save} className="magic-btn-primary">Save</button>
        </div>
      </motion.div>
    </motion.div>
  );
}
