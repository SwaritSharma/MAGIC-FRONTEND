/**
 * STOMP WebSocket client for real-time chat (typing, presence, new messages).
 * Endpoint: ${BACKEND}/ws (SockJS).
 * Auth: JWT passed via STOMP connect header `Authorization: Bearer <token>`
 *   — the backend's JwtChannelInterceptor reads this on CONNECT.
 *
 * Topic conventions (typical Spring chat patterns):
 *   /topic/conversation/{conversationId}            — new messages
 *   /topic/conversation/{conversationId}/typing     — typing indicators
 *   /topic/relationship/{relationshipId}/presence   — partner online/offline
 *   /user/queue/errors                              — user-specific errors
 *
 * Send destinations:
 *   /app/chat.typing/{conversationId}               — typing notifications
 */
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import { WS_URL } from "./api";

let client = null;
let connectPromise = null;
const subs = new Map();

export function getStompClient() {
  return client;
}

export function connectStomp() {
  if (client && client.connected) return Promise.resolve(client);
  if (connectPromise) return connectPromise;

  const token = localStorage.getItem("magic_access_token");
  connectPromise = new Promise((resolve, reject) => {
    client = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      reconnectDelay: 4000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
      debug: (str) => console.log('STOMP DEBUG:', str),
      onConnect: () => { console.log('STOMP CONNECTED!'); resolve(client); },
      onStompError: (frame) => { console.error('STOMP ERROR:', frame); reject(new Error(frame.headers?.message || "STOMP error")); },
      onWebSocketError: (e) => { console.error('STOMP WS ERROR:', e); reject(e); },
    });
    client.activate();
  });
  return connectPromise;
}

export async function subscribe(topic, callback) {
  const c = await connectStomp();
  const sub = c.subscribe(topic, (msg) => {
    try {
      const body = msg.body ? JSON.parse(msg.body) : null;
      callback(body, msg);
    } catch {
      callback(msg.body, msg);
    }
  });
  subs.set(sub.id, sub);
  return () => { try { sub.unsubscribe(); subs.delete(sub.id); } catch (_) {} };
}

export async function publish(destination, body) {
  const c = await connectStomp();
  c.publish({ destination, body: typeof body === "string" ? body : JSON.stringify(body) });
}

export function disconnectStomp() {
  try {
    subs.forEach((s) => { try { s.unsubscribe(); } catch (_) {} });
    subs.clear();
    if (client) client.deactivate();
  } catch (_) {}
  client = null;
  connectPromise = null;
}
