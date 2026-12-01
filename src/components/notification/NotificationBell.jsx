import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Bell, BellOff } from "lucide-react";
import NotificationItem from "@/components/notification/NotificationItem";
import SectionLoader from "@/components/ui/SectionLoader";
import useNotificationFeed from "@/hooks/useNotificationFeed";
import useOpenNotification from "@/hooks/useOpenNotification";
import { BELL_PAGE_SIZE } from "@/constants/notification.constants";
import { ROUTES } from "@/constants/routes.constants";
import { listNotifications, markAllNotificationsRead } from "@/services/notification.service";
import { selectIsVerified } from "@/store/slices/authSlice";
import {
  allNotificationsRead,
  selectUnreadCount,
  setUnreadCount,
} from "@/store/slices/notificationSlice";

const badgeLabel = (count) => (count > 99 ? "99+" : String(count));

// Header bell: unread badge and a dropdown of the newest notifications
const NotificationBell = () => {
  const dispatch = useDispatch();
  const isVerified = useSelector(selectIsVerified);
  const unreadCount = useSelector(selectUnreadCount);
  const panelRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [loaded, setLoaded] = useState(null);
  const { items, markRead, markAllRead } = useNotificationFeed(loaded);

  const close = useCallback(() => setIsOpen(false), []);
  const openNotification = useOpenNotification({ onRead: markRead, onDone: close });

  useEffect(() => {
    if (!isOpen) return undefined;
    let isActive = true;
    listNotifications({ pageSize: BELL_PAGE_SIZE }, { errorToast: false }).then((res) => {
      if (!isActive) return;
      setLoaded(res.ok ? res.data : []);
      if (res.ok) dispatch(setUnreadCount(res.meta.unreadCount));
    });
    const handlePointerDown = (event) => {
      if (!panelRef.current?.contains(event.target)) setIsOpen(false);
    };
    const handleKeyDown = (event) => event.key === "Escape" && setIsOpen(false);
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      isActive = false;
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, dispatch]);

  const handleMarkAll = async () => {
    const res = await markAllNotificationsRead();
    if (!res.ok) return;
    dispatch(allNotificationsRead());
    markAllRead();
  };

  if (!isVerified) return null;

  return (
    <div ref={panelRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
        className="relative rounded-lg p-2 text-fg-muted hover:bg-surface-muted hover:text-fg"
      >
        <Bell className="size-5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent-500 px-1 text-[10px] leading-none font-bold text-white ring-2 ring-surface">
            {badgeLabel(unreadCount)}
          </span>
        )}
      </button>
      {isOpen && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="fixed inset-x-3 top-16 z-50 flex max-h-[min(32rem,calc(100dvh-5rem))] flex-col rounded-xl border border-line bg-surface shadow-lg sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-2 sm:w-96"
        >
          <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
            <p className="font-brand text-base font-bold text-fg">Notifications</p>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAll}
                className="text-xs font-semibold text-link hover:underline"
              >
                Mark all as read
              </button>
            )}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-1.5">
            {items === null && <SectionLoader className="min-h-32" label="Loading notifications" />}
            {items?.length === 0 && (
              <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
                <BellOff className="size-6 text-fg-muted" aria-hidden="true" />
                <p className="text-sm text-fg-muted">
                  No notifications yet. Team, match and award updates will show up here.
                </p>
              </div>
            )}
            {items?.slice(0, BELL_PAGE_SIZE).map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onOpen={openNotification}
              />
            ))}
          </div>
          <Link
            to={ROUTES.NOTIFICATIONS}
            onClick={close}
            className="border-t border-line px-4 py-3 text-center text-sm font-semibold text-link hover:bg-surface-muted"
          >
            See all notifications
          </Link>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
