import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { markNotificationRead } from "@/services/notification.service";
import { notificationRead } from "@/store/slices/notificationSlice";

// Opening a notification marks it read (once) and goes to its link
const useOpenNotification = ({ onRead, onDone } = {}) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return useCallback(
    async (notification) => {
      if (!notification.isRead) {
        const res = await markNotificationRead(notification.id);
        if (res.ok) {
          dispatch(notificationRead());
          onRead?.(res.data);
        }
      }
      onDone?.();
      if (notification.link) navigate(notification.link);
    },
    [dispatch, navigate, onRead, onDone],
  );
};

export default useOpenNotification;
