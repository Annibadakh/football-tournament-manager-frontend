import { act, render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import NotificationBell from "@/components/notification/NotificationBell";
import NotificationItem from "@/components/notification/NotificationItem";
import useNotificationFeed from "@/hooks/useNotificationFeed";
import * as notificationService from "@/services/notification.service";
import { createAppStore } from "@/store";
import { clearSession, SESSION_STATUS } from "@/store/slices/authSlice";
import notificationReducer, {
  allNotificationsRead,
  notificationRead,
  notificationReceived,
  setUnreadCount,
} from "@/store/slices/notificationSlice";
import { ACCOUNT_ROLE, ACCOUNT_STATUS } from "@/constants/user.constants";
import { NOTIFICATION_TYPE } from "@/constants/notification.constants";
import { formatRelativeTime } from "@/utils/date";

const note = (id, createdAt, extra = {}) => ({
  id,
  type: NOTIFICATION_TYPE.MATCH_RESCHEDULED,
  title: `Note ${id}`,
  body: null,
  link: `/matches/${id}`,
  isRead: false,
  createdAt,
  ...extra,
});

const verifiedUser = {
  id: "u-1",
  fullName: "Asha",
  accountRole: ACCOUNT_ROLE.MEMBER,
  accountStatus: ACCOUNT_STATUS.VERIFIED,
};

const makeStore = (notifications) =>
  createAppStore({
    auth: { user: verifiedUser, accessToken: "t", status: SESSION_STATUS.READY },
    ...(notifications && { notifications }),
  });

const withProviders = (store) =>
  function Wrapper({ children }) {
    return (
      <Provider store={store}>
        <MemoryRouter>{children}</MemoryRouter>
      </Provider>
    );
  };

afterEach(() => vi.restoreAllMocks());

describe("notification slice", () => {
  const empty = { unreadCount: 0, received: [] };

  it("counts pushes once and keeps the newest first", () => {
    let state = notificationReducer(empty, notificationReceived(note("a", "2026-12-01T10:00:00Z")));
    state = notificationReducer(state, notificationReceived(note("b", "2026-12-01T10:05:00Z")));
    state = notificationReducer(state, notificationReceived(note("b", "2026-12-01T10:05:00Z")));
    expect(state.unreadCount).toBe(2);
    expect(state.received.map((item) => item.id)).toEqual(["b", "a"]);
  });

  it("never goes below zero and resets on logout", () => {
    let state = notificationReducer(empty, setUnreadCount(1));
    state = notificationReducer(state, notificationRead());
    state = notificationReducer(state, notificationRead());
    expect(state.unreadCount).toBe(0);
    state = notificationReducer(state, setUnreadCount(5));
    expect(notificationReducer(state, allNotificationsRead()).unreadCount).toBe(0);
    expect(notificationReducer(state, clearSession())).toEqual(empty);
  });
});

describe("relative time", () => {
  const now = new Date("2026-12-01T12:00:00Z");
  it.each([
    ["2026-12-01T11:59:40Z", "just now"],
    ["2026-12-01T11:55:00Z", "5 min ago"],
    ["2026-12-01T09:00:00Z", "3 h ago"],
    ["2026-11-30T09:00:00Z", "yesterday"],
  ])("%s → %s", (value, expected) => expect(formatRelativeTime(value, now)).toBe(expected));
});

describe("useNotificationFeed", () => {
  const loaded = [note("b", "2026-12-01T10:00:00Z"), note("a", "2026-12-01T09:00:00Z")];

  it("adds newer pushes on top without duplicates, and applies local read state", () => {
    const store = makeStore({
      unreadCount: 2,
      received: [note("c", "2026-12-01T11:00:00Z"), note("b", "2026-12-01T10:00:00Z")],
    });
    const { result } = renderHook(() => useNotificationFeed(loaded), {
      wrapper: withProviders(store),
    });
    expect(result.current.items.map((item) => item.id)).toEqual(["c", "b", "a"]);

    act(() => result.current.markRead({ id: "b" }));
    expect(result.current.items.find((item) => item.id === "b").isRead).toBe(true);
    act(() => result.current.markAllRead());
    expect(result.current.items.every((item) => item.isRead)).toBe(true);
  });

  it("hides read items on the Unread tab", () => {
    const store = makeStore();
    const { result } = renderHook(() => useNotificationFeed(loaded, { unreadOnly: true }), {
      wrapper: withProviders(store),
    });
    act(() => result.current.markRead({ id: "a" }));
    expect(result.current.items.map((item) => item.id)).toEqual(["b"]);
  });

  it("waits for the first load", () => {
    const { result } = renderHook(() => useNotificationFeed(null), {
      wrapper: withProviders(makeStore()),
    });
    expect(result.current.items).toBeNull();
  });
});

describe("NotificationItem", () => {
  it("shows title, body and an unread dot, and opens on click", async () => {
    const onOpen = vi.fn();
    const item = note("x", new Date().toISOString(), { body: "Now Sat 6 Dec" });
    render(<NotificationItem notification={item} onOpen={onOpen} />);
    expect(screen.getByText("Note x")).toBeInTheDocument();
    expect(screen.getByText("Now Sat 6 Dec")).toBeInTheDocument();
    expect(screen.getByLabelText("Unread")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button"));
    expect(onOpen).toHaveBeenCalledWith(item);
  });
});

describe("NotificationBell", () => {
  it("shows the unread badge and the latest notifications", async () => {
    vi.spyOn(notificationService, "listNotifications").mockResolvedValue({
      ok: true,
      data: [note("n1", new Date().toISOString(), { title: "Fixtures are out" })],
      meta: { unreadCount: 3 },
    });
    render(<NotificationBell />, {
      wrapper: withProviders(makeStore({ unreadCount: 120, received: [] })),
    });
    const bell = screen.getByRole("button", { name: "Notifications, 120 unread" });
    expect(screen.getByText("99+")).toBeInTheDocument();
    await userEvent.click(bell);
    expect(await screen.findByText("Fixtures are out")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See all notifications" })).toBeInTheDocument();
    // The list response refreshes the count
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("is hidden for accounts that aren't verified", () => {
    const store = createAppStore({
      auth: {
        user: { ...verifiedUser, accountStatus: ACCOUNT_STATUS.PENDING_VERIFICATION },
        accessToken: "t",
        status: SESSION_STATUS.READY,
      },
    });
    render(<NotificationBell />, { wrapper: withProviders(store) });
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
