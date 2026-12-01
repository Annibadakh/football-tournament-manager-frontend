import { io } from "socket.io-client";
import env from "@/config/env";
import store from "@/store";

// One Socket.IO connection to the API origin (not /api/v1). The token is read on every
// (re)connect, so a refreshed access token is picked up automatically.
const socketOrigin = () => new URL(env.apiBaseUrl).origin;

export const connectRealtime = () =>
  io(socketOrigin(), {
    auth: (send) => send({ token: store.getState().auth.accessToken }),
    transports: ["websocket", "polling"],
    reconnectionDelayMax: 30000,
  });

export const SOCKET_EVENT = Object.freeze({ NOTIFICATION: "notification" });
