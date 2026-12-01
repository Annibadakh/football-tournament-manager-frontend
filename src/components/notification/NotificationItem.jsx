import { DEFAULT_NOTIFICATION_STYLE, NOTIFICATION_STYLE } from "@/constants/notification.constants";
import { formatRelativeTime } from "@/utils/date";
import { cn } from "@/utils/cn";

const TONE_CLASS = {
  brand: "bg-brand-50 text-brand-700 dark:bg-brand-900 dark:text-brand-200",
  success: "bg-brand-50 text-success dark:bg-brand-900 dark:text-brand-200",
  accent: "bg-accent-50 text-accent-700 dark:bg-accent-900 dark:text-accent-200",
  warning: "bg-amber-100 text-warning dark:bg-amber-950 dark:text-amber-300",
  danger: "bg-red-50 text-danger dark:bg-red-950 dark:text-red-300",
  muted: "bg-surface-muted text-fg-muted",
};

// One row in the bell dropdown and on the notifications page
const NotificationItem = ({ notification, onOpen, className = "" }) => {
  const { Icon, tone } = NOTIFICATION_STYLE[notification.type] ?? DEFAULT_NOTIFICATION_STYLE;
  const isUnread = !notification.isRead;

  return (
    <button
      type="button"
      onClick={() => onOpen(notification)}
      className={cn(
        "flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface-muted",
        isUnread && "bg-brand-50/60 dark:bg-brand-900/30",
        className,
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full",
          TONE_CLASS[tone],
        )}
      >
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "block text-sm leading-snug text-fg",
            isUnread ? "font-semibold" : "font-medium",
          )}
        >
          {notification.title}
        </span>
        {notification.body && (
          <span className="mt-0.5 line-clamp-2 block text-xs text-fg-muted">
            {notification.body}
          </span>
        )}
        <span className="mt-1 block text-xs text-fg-muted">
          {formatRelativeTime(notification.createdAt)}
        </span>
      </span>
      {isUnread && (
        <span className="mt-2 size-2 shrink-0 rounded-full bg-brand-600" aria-label="Unread" />
      )}
    </button>
  );
};

export default NotificationItem;
