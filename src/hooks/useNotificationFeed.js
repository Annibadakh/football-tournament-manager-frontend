import { useCallback, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { selectReceivedNotifications } from "@/store/slices/notificationSlice";

/**
 * Notifications loaded from the API, plus any pushed since (newest first), with read state
 * applied locally after "mark read" / "mark all", so the list updates without a reload.
 */
const useNotificationFeed = (loadedItems, { unreadOnly = false } = {}) => {
  const received = useSelector(selectReceivedNotifications);
  const [readIds, setReadIds] = useState(() => new Set());

  const items = useMemo(() => {
    if (!loadedItems) return null;
    const loadedIds = new Set(loadedItems.map((item) => item.id));
    const newest = loadedItems[0]?.createdAt;
    // Pushes newer than what was loaded (older ones are already in the API list)
    const fresh = received.filter(
      (item) => !loadedIds.has(item.id) && (!newest || item.createdAt >= newest),
    );
    return [...fresh, ...loadedItems]
      .map((item) => (readIds.has(item.id) ? { ...item, isRead: true } : item))
      .filter((item) => !unreadOnly || !item.isRead);
  }, [loadedItems, received, readIds, unreadOnly]);

  const markRead = useCallback(
    (notification) => setReadIds((current) => new Set(current).add(notification.id)),
    [],
  );
  // Everything on screen (by id, so the browser clock doesn't matter); later loads come from the API
  const markAllRead = useCallback(
    () =>
      setReadIds((current) => {
        const next = new Set(current);
        items?.forEach((item) => next.add(item.id));
        return next;
      }),
    [items],
  );

  return { items, markRead, markAllRead };
};

export default useNotificationFeed;
