import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Search, Play, Pause, Plus, Heart } from "lucide-react";
import { musicApi } from "@/lib/api";
import { useAuth } from "@/lib/store";
import { PageContainer, PageHeader, Skeleton } from "@/components/Shared";

const fmt = (ms) => {
  if (!ms) return "—";
  const s = Math.round(ms / 1000); const m = Math.floor(s / 60); const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
};

export default function Music() {
  const { relationship } = useAuth();
  const [tracks, setTracks] = useState(null);
  const [playlists, setPlaylists] = useState([]);
  const [q, setQ] = useState("");
  const [playing, setPlaying] = useState(null);

  useEffect(() => { if (relationship?.id) musicApi.playlists(relationship.id).then(setPlaylists).catch(() => {}); }, [relationship?.id]);

  useEffect(() => {
    if (!q || q.trim().length < 2) { setTracks([]); return; }
    const t = setTimeout(() => {
      musicApi.search(q.trim()).then((res) => setTracks(res?.tracks || res?.items?.tracks || [])).catch(() => setTracks([]));
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const addToPlaylist = async (pid, spotifyId) => {
    try { await musicApi.addTrack(pid, spotifyId); musicApi.playlists(relationship.id).then(setPlaylists); toast.success("Added"); }
    catch (e) { toast.error(e?.response?.data?.message || "Couldn't add"); }
  };

  const fav = async (spotifyId) => {
    if (!relationship?.id) return toast.error("Create your space first");
    try { await musicApi.addFavorite({ relationshipId: relationship.id, spotifyTrackId: spotifyId, note: "" }); toast.success("Loved 💛"); }
    catch (e) { toast.error(e?.response?.data?.message || "Couldn't favorite"); }
  };

  return (
    <PageContainer>
      <PageHeader accent="music · our" title="Songs that feel like us" subtitle="Search Spotify, build playlists, save the songs that matter." />

      <AnimatePresence>
        {playing && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-40 magic-card-glass px-5 py-3 flex items-center gap-4 max-w-md w-[calc(100%-2rem)]">
            {playing.cover && <img src={playing.cover} alt="" className="w-12 h-12 rounded-xl object-cover" />}
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate">{playing.title}</div>
              <div className="text-xs text-muted-foreground truncate">{playing.artist}</div>
            </div>
            {playing.previewUrl && <audio src={playing.previewUrl} autoPlay controls className="hidden" />}
            <button data-testid="music-pause-btn" onClick={() => setPlaying(null)} className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
              <Pause className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {playlists.length > 0 && (
        <div className="mb-10">
          <h2 className="font-display text-xl font-semibold mb-4">Your playlists</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {playlists.map((p) => (
              <motion.div key={p.id} whileHover={{ y: -4 }} className="magic-card overflow-hidden flex p-4 gap-4">
                <div className="w-20 h-20 rounded-2xl bg-primary/15 text-primary flex items-center justify-center text-3xl">{p.coverEmoji || "💜"}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-display text-lg font-semibold truncate">{p.name}</div>
                  <div className="text-sm text-muted-foreground truncate">{p.description || `${p.trackCount} tracks`}</div>
                  <div className="text-xs text-muted-foreground mt-2">{p.trackCount} songs</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      <div className="relative mb-5">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input data-testid="music-search-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search Spotify — songs, artists..." className="magic-input pl-12" />
      </div>

      {tracks === null ? (
        <div className="space-y-2">{[...Array(6)].map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
      ) : tracks.length === 0 ? (
        <div className="text-center text-muted-foreground py-12">{q ? `No songs for "${q}"` : "Type to search Spotify"}</div>
      ) : (
        <div className="space-y-2">
          {tracks.map((t, i) => {
            const cover = t.album?.images?.[0]?.url || t.coverArtUrl;
            const artist = t.artists?.map((a) => a.name).join(", ") || t.artistName;
            const sid = t.id || t.spotifyId;
            const item = { id: sid, title: t.name || t.title, artist, cover, previewUrl: t.preview_url || t.previewUrl };
            return (
              <motion.div key={sid} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                className="magic-card p-3 flex items-center gap-4 group hover:bg-muted/40 transition-colors">
                <button data-testid={`music-play-${sid}`} onClick={() => setPlaying(playing?.id === sid ? null : item)} className="relative w-14 h-14 shrink-0 rounded-xl overflow-hidden bg-muted">
                  {cover && <img src={cover} alt="" className="w-full h-full object-cover" />}
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    {playing?.id === sid ? <Pause className="w-5 h-5 text-white" /> : <Play className="w-5 h-5 text-white" />}
                  </div>
                </button>
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{item.title}</div>
                  <div className="text-sm text-muted-foreground truncate">{artist}</div>
                </div>
                <div className="text-sm text-muted-foreground hidden sm:block">{fmt(t.duration_ms || t.durationMs)}</div>
                <button data-testid={`music-fav-${sid}`} onClick={() => fav(sid)} className="p-2 rounded-full hover:bg-muted"><Heart className="w-4 h-4 text-muted-foreground" /></button>
                {playlists[0] && (
                  <button data-testid={`music-add-${sid}`} onClick={() => addToPlaylist(playlists[0].id, sid)} className="p-2 rounded-full hover:bg-muted" title={`Add to ${playlists[0].name}`}>
                    <Plus className="w-4 h-4 text-muted-foreground" />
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
