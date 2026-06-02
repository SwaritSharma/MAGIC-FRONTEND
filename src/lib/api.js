/**
 * MAGIC API client — wired to Spring Boot backend (feature/version-one).
 * Base path: /api/v1/*
 * Response envelope: ApiResponse<T> = { success, message, data, timestamp, path, correlationId }
 *   → interceptor unwraps `data` for callers.
 * Auth: Bearer accessToken; refreshToken stored separately; 401 triggers refresh; 401 on
 * refresh → logout.
 */
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "http://localhost:8080";
export const API_BASE = `${BACKEND_URL}/api/v1`;
export const WS_URL = `${BACKEND_URL}/ws`;

const api = axios.create({ baseURL: API_BASE, timeout: 60000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("magic_access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Refresh-token plumbing
let refreshPromise = null;
async function refreshAccessToken() {
  const refreshToken = localStorage.getItem("magic_refresh_token");
  if (!refreshToken) throw new Error("no refresh token");
  if (!refreshPromise) {
    refreshPromise = axios
      .post(`${API_BASE}/auth/refresh`, { refreshToken })
      .then((r) => {
        const env = r.data?.data || r.data;
        const access = env?.accessToken;
        const newRefresh = env?.refreshToken;
        if (access) localStorage.setItem("magic_access_token", access);
        if (newRefresh) localStorage.setItem("magic_refresh_token", newRefresh);
        return access;
      })
      .finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}

api.interceptors.response.use(
  // Unwrap ApiResponse envelope
  (response) => {
    const body = response.data;
    if (body && typeof body === "object" && "success" in body && "data" in body) {
      response.data = body.data;
    }
    return response;
  },
  async (error) => {
    const original = error.config || {};
    const status = error?.response?.status;
    // Try refresh once on 401 (skip auth endpoints to avoid loops)
    if (status === 401 && !original._retry && !original.url?.includes("/auth/")) {
      original._retry = true;
      try {
        const newAccess = await refreshAccessToken();
        if (newAccess) {
          original.headers = { ...(original.headers || {}), Authorization: `Bearer ${newAccess}` };
          return api(original);
        }
      } catch (_) {/* fall through */}
      localStorage.removeItem("magic_access_token");
      localStorage.removeItem("magic_refresh_token");
      if (typeof window !== "undefined" && !window.location.pathname.startsWith("/auth")) {
        window.location.href = "/auth/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// ===========================================================================
// AUTH (no auth required on these except logout/refresh body)
// ===========================================================================
export const authApi = {
  register: ({ email, password, displayName }) =>
    api.post("/auth/register", { email, password, displayName }).then((r) => r.data),
  login: ({ email, password }) =>
    api.post("/auth/login", { email, password }).then((r) => r.data),
  refresh: (refreshToken) => api.post("/auth/refresh", { refreshToken }).then((r) => r.data),
  logout: (refreshToken) => api.post("/auth/logout", { refreshToken }).then((r) => r.data),
  forgotPassword: (email) => api.post("/auth/forgot-password", { email }).then((r) => r.data),
  resetPassword: (token, newPassword) => api.post("/auth/reset-password", { token, newPassword }).then((r) => r.data),
  verifyEmail: (token) => api.post("/auth/verify-email", { token }).then((r) => r.data),
};

// ===========================================================================
// USERS
// ===========================================================================
export const userApi = {
  me: () => api.get("/users/me").then((r) => r.data),
  updateMe: (body) => api.put("/users/me", body).then((r) => r.data),  // {displayName, avatarUrl, pronouns, birthday, phoneNumber}
  preferences: () => api.get("/users/me/preferences").then((r) => r.data),
  updatePreferences: (body) => api.put("/users/me/preferences", body).then((r) => r.data),
};

// ===========================================================================
// RELATIONSHIP
// ===========================================================================
export const relationshipApi = {
  create: ({ name, partnerEmail }) => api.post("/relationships", { name, partnerEmail }).then((r) => r.data),
  current: () => api.get("/relationships/current").then((r) => r.data),
  get: (id) => api.get(`/relationships/${id}`).then((r) => r.data),
  rename: (id, name) => api.put(`/relationships/${id}`, null, { params: { name } }).then((r) => r.data),
  activities: (relationshipId, page = 0, size = 20) =>
    api.get(`/relationships/${relationshipId}/activities`, { params: { page, size } }).then((r) => r.data),
};

export const timelineApi = {
  list: () => api.get("/timeline").then((r) => r.data),
  create: (body) => api.post("/timeline", body).then((r) => r.data),  // {title, description, eventDate, category}
  update: (id, body) => api.put(`/timeline/${id}`, body).then((r) => r.data),
  delete: (id) => api.delete(`/timeline/${id}`).then((r) => r.data),
};

export const bucketApi = {
  list: () => api.get("/bucket-list").then((r) => r.data),
  create: (body) => api.post("/bucket-list", body).then((r) => r.data),  // {title, description, status: PENDING|IN_PROGRESS|COMPLETED, targetDate}
  update: (id, body) => api.put(`/bucket-list/${id}`, body).then((r) => r.data),
  delete: (id) => api.delete(`/bucket-list/${id}`).then((r) => r.data),
};

export const jokeApi = {
  list: () => api.get("/inside-jokes").then((r) => r.data),
  create: (body) => api.post("/inside-jokes", body).then((r) => r.data),  // {punchline, context}
  update: (id, body) => api.put(`/inside-jokes/${id}`, body).then((r) => r.data),
  delete: (id) => api.delete(`/inside-jokes/${id}`).then((r) => r.data),
};

// ===========================================================================
// DIARY
// ===========================================================================
export const diaryApi = {
  search: ({ keyword, page = 0, size = 20 } = {}) =>
    api.get("/diaries", { params: { keyword, page, size } }).then((r) => r.data),  // returns Page<>
  get: (id) => api.get(`/diaries/${id}`).then((r) => r.data),
  // body: { content, mood, tags[], isFavorite, entryDate (YYYY-MM-DD), moodIntensity (1-10), spotifyTrackId? }
  create: (body) => api.post("/diaries", body).then((r) => r.data),
  update: (id, body) => api.put(`/diaries/${id}`, body).then((r) => r.data),
  delete: (id) => api.delete(`/diaries/${id}`).then((r) => r.data),
  calendar: (start, end) => api.get("/diaries/calendar", { params: { start, end } }).then((r) => r.data),
};

// ===========================================================================
// MEMORY
// ===========================================================================
export const memoryApi = {
  // body: MemoryCreateRequest { relationshipId, title, caption, description, memoryDate, isFavorite, location,
  //                              type, memoryImportanceScore, anniversaryReminderDate, tags[], attachments[], spotifyTrackId }
  create: (body) => api.post("/memories", body).then((r) => r.data),
  get: (id) => api.get(`/memories/${id}`).then((r) => r.data),
  update: (id, body) => api.put(`/memories/${id}`, body).then((r) => r.data),
  delete: (id) => api.delete(`/memories/${id}`).then((r) => r.data),
  toggleFavorite: (id) => api.put(`/memories/${id}/favorite`).then((r) => r.data),
  search: (params = {}) => api.get("/memories/search", { params }).then((r) => r.data),  // Page<>
  // comments
  addComment: (memoryId, body) => api.post(`/memories/${memoryId}/comments`, body).then((r) => r.data),
  listComments: (memoryId) => api.get(`/memories/${memoryId}/comments`).then((r) => r.data),
  updateComment: (commentId, body) => api.put(`/memories/comments/${commentId}`, body).then((r) => r.data),
  deleteComment: (commentId) => api.delete(`/memories/comments/${commentId}`).then((r) => r.data),
};

// ===========================================================================
// MUSIC (Spotify-backed)
// ===========================================================================
export const musicApi = {
  search: (q, type = "track", limit = 20) =>
    api.get("/music/spotify/search", { params: { q, type, limit } }).then((r) => r.data),
  track: (spotifyId) => api.get(`/music/spotify/tracks/${spotifyId}`).then((r) => r.data),
  artist: (spotifyId) => api.get(`/music/spotify/artists/${spotifyId}`).then((r) => r.data),
  album: (spotifyId) => api.get(`/music/spotify/albums/${spotifyId}`).then((r) => r.data),
  // playlists
  playlists: (relationshipId) =>
    api.get("/music/playlists", { params: { relationshipId } }).then((r) => r.data),
  createPlaylist: (relationshipId, body) =>
    api.post("/music/playlists", body, { params: { relationshipId } }).then((r) => r.data),
  getPlaylist: (id) => api.get(`/music/playlists/${id}`).then((r) => r.data),
  updatePlaylist: (id, body) => api.put(`/music/playlists/${id}`, body).then((r) => r.data),
  deletePlaylist: (id) => api.delete(`/music/playlists/${id}`).then((r) => r.data),
  addTrack: (playlistId, spotifyTrackId) =>
    api.post(`/music/playlists/${playlistId}/tracks`, { spotifyTrackId }).then((r) => r.data),
  removeTrack: (playlistId, trackId) =>
    api.delete(`/music/playlists/${playlistId}/tracks/${trackId}`).then((r) => r.data),
  // favorites
  favorites: (relationshipId) =>
    api.get("/music/favorites", { params: { relationshipId } }).then((r) => r.data),
  addFavorite: ({ relationshipId, spotifyTrackId, note }) =>
    api.post("/music/favorites", { relationshipId, spotifyTrackId, note }).then((r) => r.data),
  removeFavorite: (relationshipId, favoriteId) =>
    api.delete(`/music/favorites/${favoriteId}`, { params: { relationshipId } }).then((r) => r.data),
};

// ===========================================================================
// NOTIFICATIONS
// ===========================================================================
export const notificationApi = {
  list: (page = 0, size = 20) => api.get("/notifications", { params: { page, size } }).then((r) => r.data),  // Page<>
  unreadCount: () => api.get("/notifications/unread-count").then((r) => r.data),  // { unreadCount }
  markRead: (id) => api.patch(`/notifications/${id}/read`).then((r) => r.data),
};

// ===========================================================================
// CHAT (Conversations + Messages — REST; live events via STOMP)
// ===========================================================================
export const chatApi = {
  createConversation: ({ relationshipId, type = "DIRECT" }) =>
    api.post("/conversations", { relationshipId, type }).then((r) => r.data),
  getConversation: (id) => api.get(`/conversations/${id}`).then((r) => r.data),
  listForRelationship: (relationshipId) =>
    api.get(`/conversations/relationship/${relationshipId}`).then((r) => r.data),
  sendMessage: (conversationId, body) =>
    api.post(`/conversations/${conversationId}/messages`, body).then((r) => r.data),  // {content, type, audioUrl?, durationSeconds?}
  listMessages: (conversationId, page = 0, size = 20) =>
    api.get(`/conversations/${conversationId}/messages`, { params: { page, size } }).then((r) => r.data),
  markMessageRead: (messageId) => api.put(`/messages/${messageId}/read`).then((r) => r.data),
  // reactions
  addReaction: (messageId, emoji) =>
    api.post(`/messages/${messageId}/reactions`, { emoji }).then((r) => r.data),
  listReactions: (messageId) => api.get(`/messages/${messageId}/reactions`).then((r) => r.data),
  removeReaction: (messageId, reactionId) =>
    api.delete(`/messages/${messageId}/reactions/${reactionId}`).then((r) => r.data),
};

// ===========================================================================
// TUFFY
// ===========================================================================
export const tuffyApi = {
  // request: { relationshipId, message } → response: { response }
  chat: ({ relationshipId, message }) =>
    api.post("/tuffy/chat", { relationshipId, message }).then((r) => r.data),
  history: (sessionId) => api.get(`/tuffy/history/${sessionId}`).then((r) => r.data),
  recommendations: (relationshipId, page = 0, size = 10) =>
    api.get("/tuffy/recommendations", { params: { relationshipId, page, size } }).then((r) => r.data),
  insights: (relationshipId) =>
    api.get("/tuffy/insights", { params: { relationshipId } }).then((r) => r.data),
};

// ===========================================================================
// TUFFY VOICE (multipart/form-data)
// ===========================================================================
export const tuffyVoiceApi = {
  /** audioBlob: Blob (webm/wav). Returns VoiceChatResponse. */
  chat: async ({ relationshipId, audioBlob, language = "en", format = "webm" }) => {
    const fd = new FormData();
    fd.append("relationshipId", relationshipId);
    fd.append("audioData", audioBlob, `voice.${format}`);
    fd.append("language", language);
    fd.append("format", format);
    const r = await api.post("/tuffy/voice/chat", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return r.data;
  },
  sessions: (relationshipId) =>
    api.get("/tuffy/voice/sessions", { params: { relationshipId } }).then((r) => r.data),
};
