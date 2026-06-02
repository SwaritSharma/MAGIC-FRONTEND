import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Toaster } from "sonner";
import { useAuth, useTheme } from "@/lib/store";
import AppShell from "@/components/AppShell";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Onboarding from "@/pages/Onboarding";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import Relationship from "@/pages/Relationship";
import Diary from "@/pages/Diary";
import DiaryEditor from "@/pages/DiaryEditor";
import Memories from "@/pages/Memories";
import Music from "@/pages/Music";
import Notifications from "@/pages/Notifications";
import TuffyChat from "@/pages/TuffyChat";
import TuffyVoice from "@/pages/TuffyVoice";
import PartnerChat from "@/pages/PartnerChat";
import Profile from "@/pages/Profile";

function Protected({ children, requireRelationship = true }) {
  const { user, relationship } = useAuth();
  const token = localStorage.getItem("magic_access_token");
  if (!user || !token) return <Navigate to="/auth/login" replace />;
  if (requireRelationship && !relationship) return <Navigate to="/onboarding" replace />;
  return children;
}

function RouteFade({ children }) {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="h-full"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

function AppRoutes() {
  return (
    <RouteFade>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/auth/login" element={<Login />} />
        <Route path="/auth/register" element={<Register />} />
        <Route path="/onboarding" element={<Protected requireRelationship={false}><Onboarding /></Protected>} />
        <Route element={<Protected><AppShell /></Protected>}>
          <Route path="/app" element={<Dashboard />} />
          <Route path="/app/relationship" element={<Relationship />} />
          <Route path="/app/diary" element={<Diary />} />
          <Route path="/app/diary/new" element={<DiaryEditor />} />
          <Route path="/app/memories" element={<Memories />} />
          <Route path="/app/music" element={<Music />} />
          <Route path="/app/notifications" element={<Notifications />} />
          <Route path="/app/tuffy" element={<TuffyChat />} />
          <Route path="/app/tuffy/voice" element={<TuffyVoice />} />
          <Route path="/app/chat" element={<PartnerChat />} />
          <Route path="/app/profile" element={<Profile />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </RouteFade>
  );
}

export default function App() {
  const apply = useTheme((s) => s.apply);
  const { refreshMe, refreshRelationship, user } = useAuth();
  useEffect(() => {
    apply();
    if (localStorage.getItem("magic_access_token") && user) {
      refreshMe();
      refreshRelationship();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <BrowserRouter>
      <AppRoutes />
      <Toaster position="top-center" theme="system" richColors />
    </BrowserRouter>
  );
}
