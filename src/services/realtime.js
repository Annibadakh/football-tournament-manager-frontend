import { io } from "socket.io-client";
import env from "@/config/env";
import store from "@/store";
import { refreshAccessToken } from "@/services/session";

/**
 * One shared Socket.IO connection to the API origin (not /api/v1), opened on first use:
 * signed-in users for notifications, anyone on a live match page for score updates.
 * The access token is read on every (re)connect, so a refreshed token is picked up.
 */
const socketOrigin = () => new URL(env.apiBaseUrl).origin;
const RETRY_AFTER_REFRESH_MS = 30000;

let socket = null;
let lastRefreshAt = 0;

export const getSocket = () => {
  if (socket) return socket;
  socket = io(socketOrigin(), {
    // Visitors connect without a token (read-only match rooms)
    auth: (send) => {
      const token = store.getState().auth.accessToken;
      send(token ? { token } : {});
    },
    transports: ["websocket", "polling"],
    reconnectionDelayMax: 30000,
  });
  // A rejected token stops the socket; refresh it once (or fall back to visitor) and retry
  socket.on("connect_error", async (error) => {
    if (error.message !== "unauthorized" || Date.now() - lastRefreshAt < RETRY_AFTER_REFRESH_MS)
      return;
    lastRefreshAt = Date.now();
    await refreshAccessToken();
    socket.connect();
  });
  return socket;
};

// After log in / log out the server must see the new identity (private room or none)
export const reconnectSocket = () => {
  if (!socket) return;
  socket.disconnect();
  socket.connect();
};

export const SOCKET_EVENT = Object.freeze({
  NOTIFICATION: "notification",
  MATCH_UPDATE: "match:update",
  MATCH_WATCH: "match:watch",
  MATCH_UNWATCH: "match:unwatch",
});
