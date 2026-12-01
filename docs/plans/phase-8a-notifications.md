# Phase 8A: Notifications (frontend)

Backend plan and decisions: `football-tournament-manager-backend/docs/plans/phase-8-notifications-launch.md`.

## What the app does
- **Bell** in both headers (verified users): unread badge, dropdown with the newest 8, mark all as read, link to the full page. A new notification arrives instantly (Socket.IO) with a toast that has a "View" button.
- **`/dashboard/notifications`** (sidebar and account menu): All / Unread tabs, older pages on demand, **Email me about** switches (Matches & schedule, Team & registration, Awards; each saves immediately).
- Opening a notification marks it read and goes to its page (match, team, tournament, dashboard for invites).
- If the socket drops, the count is re-read on reconnect and whenever the tab becomes visible.

## Files
`services/notification.service.js`, `services/realtime.js` (socket to the API origin; reads the current access token on every reconnect), `store/slices/notificationSlice.js`, `components/notification/*`, `hooks/useNotificationFeed.js`, `hooks/useOpenNotification.js`, `pages/dashboard/notifications/*`, `constants/notification.constants.js` (types mirror the backend, icon + tone per type, email groups).

## Tests
Unit: slice (dedupe, count floor, reset on logout), relative time, feed merge + local read state, item, bell badge/dropdown, hidden for unverified accounts. Browser: live push → toast + badge, open → read + navigate, switch persists after reload, unread tab + mark all, phone dark mode with no sideways scroll.
