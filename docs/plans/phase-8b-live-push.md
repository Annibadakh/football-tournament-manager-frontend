# Phase 8B: Instant live scores (frontend)

Backend plan and decisions: `football-tournament-manager-backend/docs/plans/phase-8-notifications-launch.md` (8B).

- One shared Socket.IO connection (`services/realtime.js`) for notifications and live scores. Visitors connect without a token; after log in / log out it reconnects so the server sees the new identity. A rejected token is refreshed once and retried.
- `useLiveMatch` watches a match while it is scheduled or live, so kick-off and every goal or card appear immediately, for anyone. Older versions are ignored, so a scorer's own update and the push never fight. Polling stays as the fallback: every 10 s without the socket, every 60 s with it, paused in hidden tabs.
- The match page says "Live: updates instantly" while connected.

Tests: hook tests with a fake socket (watch reply applied, newer pushes only, other matches ignored, scheduled → live, unwatch on leave, finished matches not watched). Browser: logged-out visitor sees kick-off and goals without polling; a signed-in viewer gets both scores and notifications over one connection.
