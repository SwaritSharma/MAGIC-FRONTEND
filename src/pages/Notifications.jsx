import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Bell, Check } from "lucide-react";
import { notificationApi } from "@/lib/api";
import { PageContainer, PageHeader, Empty, Skeleton } from "@/components/Shared";

export default function Notifications() {
  const [page, setPage] = useState(null);

  const load = () => notificationApi.list(0, 50).then(setPage).catch(() => setPage({ content: [] }));
  useEffect(() => { load(); }, []);

  const markRead = async (id) => {
    await notificationApi.markRead(id);
    setPage((p) => ({ ...p, content: p.content.map((n) => n.id === id ? { ...n, isRead: true, read: true } : n) }));
  };

  const items = page?.content || [];

  return (
    <PageContainer>
      <PageHeader accent="activity" title="Your gentle updates" subtitle="Little nudges from your story." />

      {page === null ? (
        <div className="space-y-2">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-20" />)}</div>
      ) : items.length === 0 ? (
        <Empty icon={Bell} title="All quiet for now" desc="When something happens, you'll find it gently waiting here." />
      ) : (
        <div className="space-y-2">
          {items.map((n, i) => {
            const read = n.isRead || n.read;
            return (
              <motion.div key={n.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                className={`magic-card p-5 flex items-start gap-4 group ${!read ? "border-primary/40 bg-primary/5" : ""}`}>
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${!read ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>
                  <Bell className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium">{n.title}</div>
                  {n.message && <div className="text-sm text-muted-foreground mt-0.5">{n.message}</div>}
                  <div className="text-xs text-muted-foreground mt-1">{n.createdAt && new Date(n.createdAt).toLocaleString()} · {n.type}</div>
                </div>
                {!read && (
                  <button data-testid={`notif-read-${n.id}`} onClick={() => markRead(n.id)} className="text-primary hover:text-primary/80 text-sm flex items-center gap-1">
                    <Check className="w-4 h-4" /> Mark read
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </PageContainer>
  );
}
