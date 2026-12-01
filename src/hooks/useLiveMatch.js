import { useCallback, useEffect, useRef, useState } from "react";
import { LIVE_POLL_CONNECTED_MS, LIVE_POLL_MS, MATCH_STATUS } from "@/constants/match.constants";
import { getLive } from "@/services/match.service";
import { getSocket, SOCKET_EVENT } from "@/services/realtime";

const isPageVisible = () =>
  typeof document === "undefined" || document.visibilityState !== "hidden";

// Matches that can still change: watch them for kick-off and every goal after
const WATCHED_STATUSES = [MATCH_STATUS.SCHEDULED, MATCH_STATUS.LIVE];

/**
 * Keeps a match's state fresh: instant updates over Socket.IO (anyone, no login needed) while the
 * match can still change, plus a light poll as the fallback — every 10 s while live without a
 * socket, every 60 s with one. Only newer versions are applied. Polling pauses while the tab is
 * hidden and catches up when it comes back.
 */
const useLiveMatch = (matchId, initial) => {
  const [live, setLive] = useState(() => initial && { ...initial, receivedAt: Date.now() });
  const versionRef = useRef(initial?.version);
  const [isConnected, setIsConnected] = useState(false);
  const status = live?.status;
  const isWatched = WATCHED_STATUSES.includes(status);
  const isLive = status === MATCH_STATUS.LIVE;

  const apply = useCallback((next) => {
    if (!next || next.unchanged) return;
    if (versionRef.current && next.version <= versionRef.current) return;
    versionRef.current = next.version;
    setLive((current) => ({ ...current, ...next, receivedAt: Date.now() }));
  }, []);

  // Instant updates
  useEffect(() => {
    if (!isWatched) return undefined;
    const socket = getSocket();
    const watch = () =>
      socket.emit(SOCKET_EVENT.MATCH_WATCH, matchId, (ack) => {
        setIsConnected(Boolean(ack?.ok));
        if (ack?.ok) apply(ack.state);
      });
    const handleUpdate = (state) => state?.id === matchId && apply(state);
    const handleDisconnect = () => setIsConnected(false);

    socket.on("connect", watch);
    socket.on("disconnect", handleDisconnect);
    socket.on(SOCKET_EVENT.MATCH_UPDATE, handleUpdate);
    if (socket.connected) watch();
    return () => {
      socket.emit(SOCKET_EVENT.MATCH_UNWATCH, matchId);
      socket.off("connect", watch);
      socket.off("disconnect", handleDisconnect);
      socket.off(SOCKET_EVENT.MATCH_UPDATE, handleUpdate);
    };
  }, [matchId, isWatched, apply]);

  // Fallback polling (only while live)
  useEffect(() => {
    if (!isLive) return undefined;
    let isCurrent = true;
    let timer = null;
    const poll = async () => {
      const res = await getLive(matchId, versionRef.current, { errorToast: false });
      if (isCurrent && res.ok) apply(res.data);
    };
    const start = () => {
      if (timer || !isPageVisible()) return;
      timer = setInterval(poll, isConnected ? LIVE_POLL_CONNECTED_MS : LIVE_POLL_MS);
    };
    const stop = () => {
      clearInterval(timer);
      timer = null;
    };
    const onVisibilityChange = () => {
      if (isPageVisible()) {
        poll();
        start();
      } else stop();
    };
    start();
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      isCurrent = false;
      stop();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [matchId, isLive, isConnected, apply]);

  // Callers apply their own fresh state (e.g. after a scorer action)
  const replace = useCallback((next) => {
    versionRef.current = next.version;
    setLive((current) => ({ ...current, ...next, receivedAt: Date.now() }));
  }, []);

  // isConnected: instant updates are on (callers can say "updates instantly")
  return [live, replace, isConnected];
};

export default useLiveMatch;
