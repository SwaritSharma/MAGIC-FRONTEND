import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Images, Plus, Heart, Trash2, X } from "lucide-react";
import { memoryApi } from "@/lib/api";
import { useAuth } from "@/lib/store";
import { PageContainer, PageHeader, Empty, Skeleton } from "@/components/Shared";

/**
 * NOTE: Backend stores attachments by `s3Key` (uploaded to S3 by the backend).
 * For MVP UX without an upload UI, we accept a public image URL and pass it
 * as `s3Key` plus content-type/size. Once you wire S3 presigned uploads,
 * replace `attachments` payload with the real s3Key returned from the upload step.
 */
const SAMPLE_IMAGES = [
  "https://images.unsplash.com/photo-1501901609772-df0848060b33?w=900",
  "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=900",
  "https://images.unsplash.com/photo-1518621736915-f3b1c41bfd00?w=900",
  "https://images.unsplash.com/photo-1502635385003-ee1e6a1a742d?w=900",
  "https://images.unsplash.com/photo-1519677100203-a0e668c92439?w=900",
];

const imgFor = (m) => {
  const att = m?.attachments?.[0];
  if (!att) return null;
  if (att.s3Key?.startsWith("http")) return att.s3Key;
  return att.s3Key;
};

export default function Memories() {
  const { relationship } = useAuth();
  const [items, setItems] = useState(null);
  const [open, setOpen] = useState(null);
  const [adding, setAdding] = useState(false);

  const reload = () => {
    if (!relationship?.id) return setItems([]);
    return memoryApi.search({ relationshipId: relationship.id, page: 0, size: 100 })
      .then((p) => setItems(p?.content || []))
      .catch(() => setItems([]));
  };
  useEffect(() => { reload(); /* eslint-disable-next-line */ }, [relationship?.id]);

  const toggleFav = async (id) => {
    const m = await memoryApi.toggleFavorite(id);
    setItems((arr) => arr.map((x) => x.id === id ? m : x));
  };
  const del = async (id) => {
    if (!window.confirm("Delete this memory?")) return;
    await memoryApi.delete(id);
    setItems((arr) => arr.filter((x) => x.id !== id));
    toast.success("Removed");
    setOpen(null);
  };

  return (
    <PageContainer>
      <PageHeader accent="memories · our" title="Little moments, kept forever" subtitle="A scrapbook of the days that mattered."
        action={<button data-testid="mem-add-btn" onClick={() => setAdding(true)} className="magic-btn-primary"><Plus className="w-4 h-4" /> Add memory</button>} />

      {items === null ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">{[...Array(8)].map((_, i) => <Skeleton key={i} className="aspect-square" />)}</div>
      ) : items.length === 0 ? (
        <Empty icon={Images} title="No memories yet" desc="Drop in a photo and a few words — make the first one count."
          action={<button onClick={() => setAdding(true)} className="magic-btn-primary mt-2"><Plus className="w-4 h-4" /> Add</button>} />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((m, i) => (
            <motion.button key={m.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0, rotate: (i % 5 - 2) * 0.8 }} transition={{ delay: i * 0.04 }}
              onClick={() => setOpen(m)} data-testid={`mem-card-${m.id}`}
              className="group relative bg-card border border-border/40 p-3 pb-10 rounded-xl shadow-md hover:shadow-[0_20px_60px_-15px_hsl(var(--primary)/0.4)] hover:-translate-y-1 hover:border-primary/30 transition-all">
              <div className="aspect-square overflow-hidden rounded-md bg-muted">
                {imgFor(m) ? <img src={imgFor(m)} alt={m.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" /> : <div className="w-full h-full bg-muted/40" />}
              </div>
              <div className="absolute bottom-2 left-3 right-3 font-hand text-center text-foreground text-lg leading-tight truncate">{m.title}</div>
              {m.isFavorite && <Heart className="absolute top-5 right-5 w-5 h-5 text-primary fill-primary" />}
            </motion.button>
          ))}
        </div>
      )}

      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={() => setOpen(null)} className="fixed inset-0 z-50 bg-black/80 backdrop-blur flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} onClick={(e) => e.stopPropagation()} className="bg-card rounded-3xl max-w-3xl w-full overflow-hidden grid md:grid-cols-2 max-h-[90vh]">
            {imgFor(open) && <img src={imgFor(open)} alt={open.title} className="w-full h-full object-cover max-h-[50vh] md:max-h-none" />}
            <div className="p-7 flex flex-col">
              <div className="flex items-start justify-between gap-3 mb-2">
                <h2 className="font-display text-2xl font-semibold">{open.title}</h2>
                <button onClick={() => setOpen(null)} data-testid="mem-detail-close" className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
              </div>
              <div className="text-sm text-muted-foreground">{open.memoryDate}</div>
              {open.caption && <p className="mt-3 text-foreground/90 italic">{open.caption}</p>}
              {open.description && <p className="mt-4 text-foreground/80 leading-relaxed">{open.description}</p>}
              {open.tags && [...open.tags].length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">{[...open.tags].map((t) => <span key={t} className="magic-chip">#{t}</span>)}</div>
              )}
              <div className="mt-auto pt-6 flex items-center justify-between">
                <button data-testid="mem-detail-fav" onClick={() => toggleFav(open.id)} className="magic-btn-ghost">
                  <Heart className={`w-4 h-4 ${open.isFavorite ? "fill-primary text-primary" : ""}`} /> {open.isFavorite ? "Loved" : "Love"}
                </button>
                <button data-testid="mem-detail-del" onClick={() => del(open.id)} className="text-muted-foreground hover:text-destructive transition-colors"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}

      {adding && <AddMemory rel={relationship} onClose={() => setAdding(false)} onSaved={() => { setAdding(false); reload(); }} />}
    </PageContainer>
  );
}

function AddMemory({ rel, onClose, onSaved }) {
  const [form, setForm] = useState({ title: "", caption: "", description: "", imageUrl: SAMPLE_IMAGES[0], tags: "", memoryDate: new Date().toISOString().slice(0, 10) });
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!rel?.id) return toast.error("Create your space first");
    if (!form.title || !form.imageUrl) return toast.error("Title and image required");
    setSaving(true);
    try {
      await memoryApi.create({
        relationshipId: rel.id,
        title: form.title,
        caption: form.caption,
        description: form.description,
        memoryDate: form.memoryDate,
        isFavorite: false,
        tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
        attachments: [{
          s3Key: form.imageUrl,           // accepts URL until S3 upload UI is wired
          contentType: "image/jpeg",
          fileSize: 100000,
          displayOrder: 0,
          type: "IMAGE",
        }],
      });
      toast.success("Memory saved 💛");
      onSaved();
    } catch (e) { toast.error(e?.response?.data?.message || "Couldn't save"); } finally { setSaving(false); }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={onClose} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} onClick={(e) => e.stopPropagation()} className="magic-card p-7 max-w-lg w-full">
        <h3 className="font-display text-xl font-semibold mb-4">Add a memory</h3>
        <div className="space-y-3">
          <input data-testid="mem-add-title" autoFocus value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" className="magic-input" />
          <input data-testid="mem-add-date" type="date" value={form.memoryDate} onChange={(e) => setForm({ ...form, memoryDate: e.target.value })} className="magic-input" />
          <input data-testid="mem-add-url" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="Image URL (or S3 key once uploaded)" className="magic-input" />
          <div className="grid grid-cols-5 gap-2">
            {SAMPLE_IMAGES.map((u) => (
              <button key={u} onClick={() => setForm({ ...form, imageUrl: u })} className={`aspect-square overflow-hidden rounded-xl border-2 ${form.imageUrl === u ? "border-primary" : "border-transparent"}`}>
                <img src={u} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
          <input data-testid="mem-add-caption" value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} placeholder="Caption (optional)" className="magic-input" />
          <textarea data-testid="mem-add-desc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description (optional)" className="magic-input min-h-[80px]" />
          <input data-testid="mem-add-tags" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="Tags, comma separated" className="magic-input" />
        </div>
        <div className="flex justify-end gap-2 mt-5">
          <button data-testid="mem-add-cancel" onClick={onClose} className="magic-btn-ghost">Cancel</button>
          <button data-testid="mem-add-save" onClick={save} disabled={saving} className="magic-btn-primary">Save</button>
        </div>
      </motion.div>
    </motion.div>
  );
}
