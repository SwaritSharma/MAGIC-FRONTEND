import React, { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { ArrowRight, ArrowLeft, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/store";
import Tuffy from "@/components/Tuffy";

/**
 * Spring backend requires:
 *  - User profile fields: displayName, avatarUrl, pronouns, birthday, phoneNumber
 *  - Relationship: separate creation { name, partnerEmail }
 * This onboarding (a) collects profile bits, (b) creates the relationship.
 */
export default function Onboarding() {
  const { user, relationship, updateProfile, createRelationship } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [data, setData] = useState({
    pronouns: user?.pronouns || "",
    birthday: user?.birthday || "",
    relationshipName: "",
    partnerEmail: "",
  });
  const [saving, setSaving] = useState(false);

  if (!user) return <Navigate to="/auth/login" replace />;
  if (relationship) return <Navigate to="/app" replace />;

  const steps = [
    {
      title: `Hi ${user.displayName}, I'm Tuffy.`,
      sub: "I'll be your little companion. Let's set up your cozy space — it only takes a moment.",
      body: <Tuffy size={160} withAura />,
      next: "Let's begin",
    },
    {
      title: "Tell me a bit about you",
      sub: "Just the soft details — you can always change them later.",
      body: (
        <div className="space-y-3 w-full">
          <input
            data-testid="onb-pronouns-input"
            value={data.pronouns}
            onChange={(e) => setData({ ...data, pronouns: e.target.value })}
            placeholder="Pronouns (e.g. she/her, they/them)"
            className="magic-input"
          />
          <input
            data-testid="onb-birthday-input"
            type="date"
            value={data.birthday || ""}
            onChange={(e) => setData({ ...data, birthday: e.target.value })}
            className="magic-input"
          />
        </div>
      ),
    },
    {
      title: "Name your space",
      sub: "It can be playful — \"Us\", \"M&A\", \"Cosmic Two\"…",
      body: (
        <input
          data-testid="onb-rel-name-input"
          autoFocus
          value={data.relationshipName}
          onChange={(e) => setData({ ...data, relationshipName: e.target.value })}
          placeholder="What should we call your space?"
          className="magic-input text-lg text-center"
        />
      ),
    },
    {
      title: "Your partner's email",
      sub: "We'll invite them to join your universe. (You can also start solo and invite later.)",
      body: (
        <input
          data-testid="onb-partner-email-input"
          type="email"
          autoFocus
          value={data.partnerEmail}
          onChange={(e) => setData({ ...data, partnerEmail: e.target.value })}
          placeholder="partner@email.com"
          className="magic-input text-lg text-center"
        />
      ),
    },
  ];

  const finish = async () => {
    if (!data.relationshipName) return toast.error("Give your space a name");
    setSaving(true);
    try {
      // Save profile (only if user provided pronouns/birthday — displayName is required by backend)
      const profileBody = {
        displayName: user.displayName,
        ...(data.pronouns ? { pronouns: data.pronouns } : {}),
        ...(data.birthday ? { birthday: data.birthday } : {}),
        ...(user.avatarUrl ? { avatarUrl: user.avatarUrl } : {}),
      };
      await updateProfile(profileBody);
      await createRelationship({ name: data.relationshipName, partnerEmail: data.partnerEmail });
      toast.success("All set ✨");
      navigate("/app");
    } catch (e) {
      const msg = e?.response?.data?.message || "Couldn't save. Try again.";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const s = steps[step];
  const last = step === steps.length - 1;

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background text-foreground relative overflow-hidden">
      <div className="absolute inset-0 cosmic-bg" />
      <div className="absolute inset-0 stars opacity-60" />
      <div className="absolute inset-0 grain-overlay" />
      <div className="relative w-full max-w-xl">
        <div className="flex items-center gap-2 mb-8">
          {steps.map((_, i) => (
            <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-500 ${i <= step ? "bg-primary shadow-[0_0_12px_hsl(var(--primary))]" : "bg-border"}`} />
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3 }}
            className="magic-card-glass p-8 sm:p-12 text-center"
          >
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance">{s.title}</h2>
            <p className="text-muted-foreground mt-3 text-balance">{s.sub}</p>
            <div className="my-8 flex justify-center">{s.body}</div>
            <div className="flex items-center justify-between gap-3">
              <button
                data-testid="onb-back-btn"
                onClick={() => setStep(Math.max(0, step - 1))}
                disabled={step === 0}
                className="magic-btn-ghost disabled:opacity-30"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              {last ? (
                <button data-testid="onb-finish-btn" onClick={finish} disabled={saving} className="magic-btn-primary">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Enter universe <ArrowRight className="w-4 h-4" /></>}
                </button>
              ) : (
                <button data-testid="onb-next-btn" onClick={() => setStep(step + 1)} className="magic-btn-primary">
                  {s.next || "Next"} <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
