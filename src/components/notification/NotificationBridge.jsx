import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { getUnreadCount } from "@/services/notification.service";
import { getSocket, reconnectSocket, SOCKET_EVENT } from "@/services/realtime";
import { selectCurrentUser, selectIsVerified } from "@/store/slices/authSlice";
import { notificationReceived, setUnreadCount } from "@/store/slices/notificationSlice";

/**
 * Keeps the bell up to date for a signed-in, verified user: listens for pushed notifications
 * and re-reads the unread count on (re)connect and when the tab comes back, so nothing is
 * missed while the socket was down. Renders nothing.
 */
const NotificationBridge = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(selectCurrentUser);
  const isVerified = useSelector(selectIsVerified);
  const userId = isVerified ? user?.id : null;

  useEffect(() => {
    // Log in / log out: the shared socket reconnects so the server sees who it is
    reconnectSocket();
    if (!userId) return undefined;
    let isActive = true;
    const refreshCount = async () => {
      const res = await getUnreadCount();
      if (isActive && res.ok) dispatch(setUnreadCount(res.data.unreadCount));
    };
    const handleNotification = ({ notification }) => {
      dispatch(notificationReceived(notification));
      toast(notification.title, {
        description: notification.body ?? undefined,
        action: notification.link
          ? { label: "View", onClick: () => navigate(notification.link) }
          : undefined,
      });
    };

    const socket = getSocket();
    socket.on("connect", refreshCount);
    socket.on(SOCKET_EVENT.NOTIFICATION, handleNotification);
    const handleVisibility = () => document.visibilityState === "visible" && refreshCount();
    document.addEventListener("visibilitychange", handleVisibility);
    refreshCount();

    return () => {
      isActive = false;
      document.removeEventListener("visibilitychange", handleVisibility);
      socket.off("connect", refreshCount);
      socket.off(SOCKET_EVENT.NOTIFICATION, handleNotification);
    };
  }, [userId, dispatch, navigate]);

  return null;
};

export default NotificationBridge;
