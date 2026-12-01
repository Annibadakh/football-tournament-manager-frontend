import { request } from "@/services/request";

// Reads never toast; the bell refreshes quietly in the background
const quiet = { errorToast: false };

export const listNotifications = (params, options) =>
  request({ method: "get", url: "/notifications", params }, options);

export const getUnreadCount = () =>
  request({ method: "get", url: "/notifications/unread-count" }, quiet);

export const markNotificationRead = (notificationId) =>
  request(
    { method: "patch", url: `/notifications/${notificationId}/read` },
    { successToast: false },
  );

export const markAllNotificationsRead = () =>
  request({ method: "post", url: "/notifications/read-all" });

export const getNotificationSettings = (options) =>
  request({ method: "get", url: "/me/notification-settings" }, options);

export const updateNotificationSettings = (data) =>
  request({ method: "patch", url: "/me/notification-settings", data });
