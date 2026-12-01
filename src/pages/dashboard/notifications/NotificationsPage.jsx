import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { BellOff, CheckCheck } from "lucide-react";
import NotificationItem from "@/components/notification/NotificationItem";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import PageHeader from "@/components/ui/PageHeader";
import SectionLoader from "@/components/ui/SectionLoader";
import Tabs from "@/components/ui/Tabs";
import useNotificationFeed from "@/hooks/useNotificationFeed";
import useOpenNotification from "@/hooks/useOpenNotification";
import EmailSettingsCard from "@/pages/dashboard/notifications/EmailSettingsCard";
import { NOTIFICATIONS_PAGE_SIZE } from "@/constants/notification.constants";
import { listNotifications, markAllNotificationsRead } from "@/services/notification.service";
import {
  allNotificationsRead,
  selectUnreadCount,
  setUnreadCount,
} from "@/store/slices/notificationSlice";

const FILTER = Object.freeze({ ALL: "all", UNREAD: "unread" });
const EMPTY_PAGE = { items: null, page: 1, totalPages: 1 };

const NotificationsPage = () => {
  const dispatch = useDispatch();
  const unreadCount = useSelector(selectUnreadCount);
  const [filter, setFilter] = useState(FILTER.ALL);
  const [pages, setPages] = useState(EMPTY_PAGE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const unreadOnly = filter === FILTER.UNREAD;
  const { items, markRead, markAllRead } = useNotificationFeed(pages.items, { unreadOnly });
  const openNotification = useOpenNotification({ onRead: markRead });

  const fetchPage = useCallback(
    (page) => listNotifications({ page, pageSize: NOTIFICATIONS_PAGE_SIZE, unreadOnly }),
    [unreadOnly],
  );

  const applyPage = useCallback(
    (res, page) => {
      if (!res.ok) return;
      dispatch(setUnreadCount(res.meta.unreadCount));
      setPages((current) => ({
        items: page === 1 ? res.data : [...(current.items ?? []), ...res.data],
        page,
        totalPages: res.meta.totalPages,
      }));
    },
    [dispatch],
  );

  useEffect(() => {
    let isActive = true;
    fetchPage(1).then((res) => isActive && applyPage(res, 1));
    return () => {
      isActive = false;
    };
  }, [fetchPage, applyPage]);

  const handleFilterChange = (value) => {
    setPages(EMPTY_PAGE);
    setFilter(value);
  };

  const handleLoadMore = async () => {
    setIsLoadingMore(true);
    const nextPage = pages.page + 1;
    applyPage(await fetchPage(nextPage), nextPage);
    setIsLoadingMore(false);
  };

  const handleMarkAll = async () => {
    const res = await markAllNotificationsRead();
    if (!res.ok) return;
    dispatch(allNotificationsRead());
    markAllRead();
  };

  const tabs = [
    { value: FILTER.ALL, label: "All" },
    { value: FILTER.UNREAD, label: unreadCount ? `Unread (${unreadCount})` : "Unread" },
  ];

  return (
    <>
      <PageHeader
        title="Notifications"
        subtitle="Team, match and award updates"
        actions={
          unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleMarkAll}
              startIcon={<CheckCheck className="size-4" />}
            >
              Mark all as read
            </Button>
          )
        }
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <Card className="min-w-0" bodyClassName="p-0">
          <Tabs items={tabs} value={filter} onChange={handleFilterChange} className="px-2" />
          <div className="p-2">
            {items === null && <SectionLoader className="min-h-60" label="Loading notifications" />}
            {items?.length === 0 && (
              <EmptyState
                icon={BellOff}
                title={unreadOnly ? "You're all caught up" : "No notifications yet"}
                description="Team requests, fixtures, schedule changes, results and awards will show up here."
              />
            )}
            {items?.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onOpen={openNotification}
              />
            ))}
            {items?.length > 0 && pages.page < pages.totalPages && (
              <div className="flex justify-center p-3">
                <Button variant="ghost" onClick={handleLoadMore} loading={isLoadingMore}>
                  Load older notifications
                </Button>
              </div>
            )}
          </div>
        </Card>
        <EmailSettingsCard />
      </div>
    </>
  );
};

export default NotificationsPage;
