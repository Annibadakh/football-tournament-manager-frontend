import { createSlice } from "@reduxjs/toolkit";
import { clearSession } from "@/store/slices/authSlice";

const MAX_RECEIVED = 20;

// The bell's state: unread count, plus notifications pushed while the app is open (newest first)
const initialState = { unreadCount: 0, received: [] };

const notificationSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    setUnreadCount: (state, action) => {
      state.unreadCount = Math.max(0, action.payload);
    },
    // A push from the server (Socket.IO)
    notificationReceived: (state, action) => {
      if (state.received.some((item) => item.id === action.payload.id)) return;
      state.received = [action.payload, ...state.received].slice(0, MAX_RECEIVED);
      if (!action.payload.isRead) state.unreadCount += 1;
    },
    notificationRead: (state) => {
      state.unreadCount = Math.max(0, state.unreadCount - 1);
    },
    allNotificationsRead: (state) => {
      state.unreadCount = 0;
    },
  },
  extraReducers: (builder) => builder.addCase(clearSession, () => initialState),
});

export const { setUnreadCount, notificationReceived, notificationRead, allNotificationsRead } =
  notificationSlice.actions;

export const selectUnreadCount = (state) => state.notifications.unreadCount;
export const selectReceivedNotifications = (state) => state.notifications.received;

export default notificationSlice.reducer;
