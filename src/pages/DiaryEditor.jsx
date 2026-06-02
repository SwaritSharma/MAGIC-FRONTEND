import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { ArrowLeft, Loader2 } from "lucide-react";
import { diaryApi } from "@/lib/api";
import { PageContainer } from "@/components/Shared";

const moods = [
  { id: "HAPPY", emoji: "😊", label: "Happy" },
  { id: "LOVE", emoji: "🥰", label: "Loved" },
  { id: "CALM", emoji: "🌿", label: "Calm" },
  { id: "EXCITED", emoji: "✨", label: "Excited" },
  { id: "GRATEFUL", emoji: "💛", label: "Grateful" },
  { id: "ANXIOUS", emoji: "😟", label: "Anxious" },
  { id: "SAD", emoji: "🥺", label: "Sad" },
  { id: "ANGRY", emoji: "😤", label: "Frustrated" },
  { id: "LONELY", emoji: "🌙", label: "Lonely" },
];

export default function DiaryEditor() {
  const navigate = useNavigate();
  const [content, setContent] = useState("");
  const [mood, setMood] = useState("CALM");
  const [intensity, setIntensity] = useState(5);
  const [tags, setTags] = useState("");
  const [favorite, setFavorite] = useState(false);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!content.trim()) return toast.error("Write something — anything 💛");
    setSaving(true);
    try {
      await diaryApi.create({
        content: content.trim(),
        mood,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
        isFavorite: favorite,
        entryDate: new Date().toISOString().slice(0, 10),
        moodIntensity: Number(intensity),
      });
      toast.success("Saved 💛");
      navigate("/app/diary");
    } catch (e) { toast.error(e?.response?.data?.message || "Couldn't save"); } finally { setSaving(false); }
  };

  return (
    <PageContainer className="max-w-3xl">
      <button data-testid="diary-editor-back" onClick={() => navigate("/app/diary")} className="magic-btn-ghost mb-6"><ArrowLeft className="w-4 h-4" /> Back</button>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="magic-card p-7 sm:p-10">
        <div className="font-hand text-primary text-2xl mb-2">{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</div>
        <textarea data-testid="diary-editor-content" autoFocus value={content} onChange={(e) => setContent(e.target.value)}
          placeholder="What's on your heart today?" className="w-full mt-5 bg-transparent border-none focus:outline-none placeholder:text-muted-foreground/50 leading-relaxed text-lg resize-none min-h-[280px]" />

        <div className="mt-8 pt-6 border-t border-border">
          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-3">How does today feel?</div>
          <div className="flex flex-wrap gap-2">
            {moods.map((m) => (
              <button key={m.id} data-testid={`mood-btn-${m.id.toLowerCase()}`} onClick={() => setMood(m.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border transition-all ${mood === m.id ? "border-primary bg-primary/10" : "border-border hover:border-primary/40"}`}>
                <span className="text-xl">{m.emoji}</span> <span className="text-sm">{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <label className="text-xs uppercase tracking-wider text-muted-foreground mb-2 block">Intensity ({intensity}/10)</label>
          <input data-testid="diary-intensity" type="range" min="1" max="10" value={intensity} onChange={(e) => setIntensity(e.target.value)} className="w-full accent-primary" />
        </div>

        <div className="mt-4">
          <input data-testid="diary-editor-tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="Tags, comma separated (optional)" className="magic-input" />
        </div>

        <label className="mt-4 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={favorite} onChange={(e) => setFavorite(e.target.checked)} data-testid="diary-favorite" className="accent-primary" /> Mark as favorite
        </label>

        <div className="mt-8 flex justify-end gap-2">
          <button data-testid="diary-editor-cancel" onClick={() => navigate("/app/diary")} className="magic-btn-ghost">Discard</button>
          <button data-testid="diary-editor-save" onClick={save} disabled={saving} className="magic-btn-primary">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save entry"}
          </button>
        </div>
      </motion.div>
    </PageContainer>
  );
}
