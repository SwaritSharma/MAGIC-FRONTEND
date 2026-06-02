import { create } from "zustand";
import { persist } from "zustand/middleware";
import { authApi, userApi, relationshipApi } from "./api";
import { disconnectStomp } from "./stomp";

/**
 * Auth store — wired to Spring backend.
 *   Register: returns { userId, email, displayName } (NO token). UX flow auto-logins after.
 *   Login: returns { accessToken, refreshToken, userId, email, displayName }.
 *   `me` (from /users/me) returns { userId, displayName, avatarUrl, pronouns, birthday, phoneNumber }.
 */
export const useAuth = create(
  persist(
    (set, get) => ({
      user: null,            // merged: login basics + /users/me profile
      relationship: null,    // active relationship (or null if not yet created)
      loading: false,

      async register({ email, password, displayName }) {
        set({ loading: true });
        try {
          await authApi.register({ email, password, displayName });
          // Auto-login so the user lands in the app
          const r = await authApi.login({ email, password });
          localStorage.setItem("magic_access_token", r.accessToken);
          localStorage.setItem("magic_refresh_token", r.refreshToken);
          const profile = await userApi.me().catch(() => null);
          const u = { userId: r.userId, email: r.email, displayName: r.displayName, ...(profile || {}) };
          set({ user: u, loading: false });
          // also try to fetch current relationship (may 404 for new users)
          await get().refreshRelationship();
          return u;
        } catch (e) {
          set({ loading: false });
          throw e;
        }
      },

      async login({ email, password }) {
        set({ loading: true });
        try {
          const r = await authApi.login({ email, password });
          localStorage.setItem("magic_access_token", r.accessToken);
          localStorage.setItem("magic_refresh_token", r.refreshToken);
          const profile = await userApi.me().catch(() => null);
          const u = { userId: r.userId, email: r.email, displayName: r.displayName, ...(profile || {}) };
          set({ user: u, loading: false });
          await get().refreshRelationship();
          return u;
        } catch (e) {
          set({ loading: false });
          throw e;
        }
      },

      async refreshMe() {
        try {
          const profile = await userApi.me();
          set({ user: { ...(get().user || {}), ...profile } });
        } catch (_) {}
      },

      async refreshRelationship() {
        try {
          const rel = await relationshipApi.current();
          set({ relationship: rel });
          return rel;
        } catch (e) {
          // 404 → no relationship yet (expected for new users)
          set({ relationship: null });
          return null;
        }
      },

      async updateProfile(body) {
        const profile = await userApi.updateMe(body);
        set({ user: { ...(get().user || {}), ...profile } });
        return profile;
      },

      async createRelationship({ name, partnerEmail }) {
        const rel = await relationshipApi.create({ name, partnerEmail });
        set({ relationship: rel });
        return rel;
      },

      logout() {
        const rt = localStorage.getItem("magic_refresh_token");
        if (rt) authApi.logout(rt).catch(() => {});
        localStorage.removeItem("magic_access_token");
        localStorage.removeItem("magic_refresh_token");
        disconnectStomp();
        set({ user: null, relationship: null });
      },
    }),
    {
      name: "magic-auth",
      partialize: (s) => ({ user: s.user, relationship: s.relationship }),
    }
  )
);

export const useTheme = create(
  persist(
    (set, get) => ({
      theme: "dark",
      toggle() {
        const next = get().theme === "light" ? "dark" : "light";
        set({ theme: next });
        if (typeof document !== "undefined") {
          document.documentElement.classList.toggle("dark", next === "dark");
        }
      },
      apply() {
        if (typeof document !== "undefined") {
          document.documentElement.classList.toggle("dark", get().theme === "dark");
        }
      },
    }),
    { name: "magic-theme" }
  )
);
