import React, { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Home, Heart, BookHeart, Images, Music2, Bell, MessageCircle,
  Sparkles, Sun, Moon, LogOut, User, Mic
} from "lucide-react";
import { useAuth, useTheme } from "@/lib/store";
import { notifApi } from "@/lib/api";
import Tuffy from "@/components/Tuffy";

const nav = [
  { to: "/app", label: "Home", icon: Home, end: true },
  { to: "/app/tuffy", label: "Tuffy", icon: Sparkles, accent: true },
  { to: "/app/relationship", label: "Our Space", icon: Heart },
  { to: "/app/chat", label: "Chat", icon: MessageCircle },
  { to: "/app/diary", label: "Diary", icon: BookHeart },
  { to: "/app/memories", label: "Memories", icon: Images },
  { to: "/app/music", label: "Music", icon: Music2 },
];

export default function AppShell() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const data = await notificationApi.unreadCount();
        if (mounted) setUnread(data?.unreadCount ?? 0);
      } catch {}
    };
    load();
    const t = setInterval(load, 20000);
    return () => { mounted = false; clearInterval(t); };
  }, []);

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Sidebar (desktop) */}
      <aside className="hidden md:flex flex-col w-64 shrink-0 border-r border-border bg-card/40 backdrop-blur-2xl sticky top-0 h-screen p-5 z-30 relative">
        <div className="absolute inset-0 stars opacity-20 pointer-events-none" />
        <button
          data-testid="logo-home-btn"
          onClick={() => navigate("/app")}
          className="flex items-center gap-3 mb-8 group"
        >
          <Tuffy size={42} animated />
          <div className="text-left">
            <div className="font-display text-xl font-bold tracking-tight leading-none">MAGIC</div>
            <div className="text-[11px] text-muted-foreground tracking-wider uppercase mt-1">with Tuffy</div>
          </div>
        </button>

        <nav className="flex-1 space-y-1">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              data-testid={`nav-${n.label.toLowerCase()}-link`}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                } ${n.accent ? "relative" : ""}`
              }
            >
              {({ isActive }) => (
                <>
                  <n.icon className={`w-5 h-5 ${isActive ? "" : ""}`} strokeWidth={1.7} />
                  <span>{n.label}</span>
                  {n.accent && (
                    <span className="ml-auto text-[10px] uppercase tracking-wider bg-primary/15 text-primary px-2 py-0.5 rounded-full">AI</span>
                  )}
                </>
              )}
            </NavLink>
          ))}
          <NavLink
            to="/app/notifications"
            data-testid="nav-notifications-link"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all ${
                isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`
            }
          >
            <Bell className="w-5 h-5" strokeWidth={1.7} />
            <span>Activity</span>
            {unread > 0 && (
              <span data-testid="unread-badge" className="ml-auto bg-primary text-primary-foreground text-[10px] font-semibold px-2 py-0.5 rounded-full">
                {unread}
              </span>
            )}
          </NavLink>
        </nav>

        <div className="mt-6 pt-6 border-t border-border space-y-1">
          <button
            data-testid="theme-toggle-btn"
            onClick={toggle}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-all"
          >
            {theme === "light" ? <Moon className="w-5 h-5" strokeWidth={1.7} /> : <Sun className="w-5 h-5" strokeWidth={1.7} />}
            <span>{theme === "light" ? "Dark mode" : "Light mode"}</span>
          </button>
          <NavLink
            to="/app/profile"
            data-testid="nav-profile-link"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-3 rounded-2xl transition-all ${isActive ? "bg-muted" : "hover:bg-muted"}`
            }
          >
            <img src={user?.avatarUrl || `https://api.dicebear.com/9.x/notionists/svg?seed=${user?.userId || 'magic'}`} alt="" className="w-9 h-9 rounded-full bg-muted" />
            <div className="text-left min-w-0">
              <div className="text-sm font-medium truncate">{user?.displayName}</div>
              <div className="text-[11px] text-muted-foreground truncate">{user?.email}</div>
            </div>
          </NavLink>
          <button
            data-testid="logout-btn"
            onClick={() => { logout(); navigate("/"); }}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-xs text-muted-foreground hover:text-destructive transition-colors"
          >
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0 overflow-x-hidden">
        <Outlet />
      </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-card/95 backdrop-blur-xl border-t border-border px-2 pt-2 pb-3 flex justify-around">
        {[nav[0], nav[1], nav[2], nav[4], { to: "/app/profile", label: "You", icon: User }].map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            data-testid={`mobile-nav-${n.label.toLowerCase()}`}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-3 py-1.5 rounded-2xl text-[11px] ${
                isActive ? "text-primary" : "text-muted-foreground"
              }`
            }
          >
            <n.icon className="w-5 h-5" strokeWidth={1.8} />
            <span>{n.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
