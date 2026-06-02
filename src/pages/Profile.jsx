import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Loader2, LogOut } from "lucide-react";
import { useAuth, useTheme } from "@/lib/store";
import { userApi } from "@/lib/api";
import { PageContainer, PageHeader } from "@/components/Shared";
import { useNavigate } from "react-router-dom";

export default function Profile() {
  const { user, updateProfile, logout, refreshMe } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    displayName: user?.displayName || "",
    avatarUrl: user?.avatarUrl || "",
    pronouns: user?.pronouns || "",
    birthday: user?.birthday || "",
    phoneNumber: user?.phoneNumber || "",
  });
  const [prefs, setPrefs] = useState({ theme: "dark", language: "en", voiceActive: true, tuffyVoiceType: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => { userApi.preferences().then((p) => setPrefs((cur) => ({ ...cur, ...(p || {}) }))).catch(() => {}); }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { refreshMe(); }, []);
  useEffect(() => {
    setForm((f) => ({
      ...f,
      displayName: user?.displayName || f.displayName,
      avatarUrl: user?.avatarUrl || f.avatarUrl,
      pronouns: user?.pronouns || f.pronouns,
      birthday: user?.birthday || f.birthday,
      phoneNumber: user?.phoneNumber || f.phoneNumber,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.userId]);

  const save = async () => {
    setSaving(true);
    try {
      await updateProfile({
        displayName: form.displayName,
        avatarUrl: form.avatarUrl || null,
        pronouns: form.pronouns || null,
        birthday: form.birthday || null,
        phoneNumber: form.phoneNumber || null,
      });
      await userApi.updatePreferences(prefs);
      toast.success("Saved 💛");
    } catch (e) { toast.error(e?.response?.data?.message || "Couldn't save"); }
    finally { setSaving(false); }
  };

  return (
    <PageContainer className="max-w-3xl">
      <PageHeader accent="your space" title="Profile" subtitle="A few details that help Tuffy know you better." />

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="magic-card p-7">
        <div className="flex items-center gap-5 mb-6">
          <img src={form.avatarUrl || `https://api.dicebear.com/9.x/notionists/svg?seed=${user?.userId}`} alt="" className="w-20 h-20 rounded-full bg-muted" />
          <div>
            <div className="font-display text-2xl font-semibold">{user?.displayName}</div>
            <div className="text-sm text-muted-foreground">{user?.email}</div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Display name">
            <input data-testid="profile-name" value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} className="magic-input" />
          </Field>
          <Field label="Avatar URL">
            <input data-testid="profile-avatar" value={form.avatarUrl} onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })} className="magic-input" />
          </Field>
          <Field label="Pronouns">
            <input data-testid="profile-pronouns" value={form.pronouns} onChange={(e) => setForm({ ...form, pronouns: e.target.value })} className="magic-input" placeholder="she/her, they/them..." />
          </Field>
          <Field label="Birthday">
            <input data-testid="profile-birthday" type="date" value={form.birthday?.slice(0, 10) || ""} onChange={(e) => setForm({ ...form, birthday: e.target.value })} className="magic-input" />
          </Field>
          <Field label="Phone">
            <input data-testid="profile-phone" value={form.phoneNumber} onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })} className="magic-input" />
          </Field>
          <Field label="Tuffy voice type">
            <input data-testid="profile-tuffy-voice" value={prefs.tuffyVoiceType || ""} onChange={(e) => setPrefs({ ...prefs, tuffyVoiceType: e.target.value })} className="magic-input" placeholder="warm, playful..." />
          </Field>
        </div>

        <div className="flex justify-between items-center mt-6 flex-wrap gap-3">
          <button data-testid="profile-theme-btn" onClick={toggle} className="magic-btn-ghost">{theme === "light" ? "Switch to dark" : "Switch to light"}</button>
          <button data-testid="profile-save-btn" onClick={save} disabled={saving} className="magic-btn-primary">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save changes"}
          </button>
        </div>
      </motion.div>

      <button data-testid="profile-logout-btn" onClick={() => { logout(); navigate("/"); }} className="mt-6 magic-btn-ghost text-destructive">
        <LogOut className="w-4 h-4" /> Sign out
      </button>
    </PageContainer>
  );
}

function Field({ label, children, className = "" }) {
  return (
    <div className={className}>
      <label className="text-xs uppercase tracking-wider text-muted-foreground mb-2 block">{label}</label>
      {children}
    </div>
  );
}
