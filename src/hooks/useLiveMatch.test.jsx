import { act, renderHook } from "@testing-library/react";
import useLiveMatch from "@/hooks/useLiveMatch";
import { MATCH_STATUS } from "@/constants/match.constants";

// A tiny stand-in for the shared Socket.IO client
const fakeSocket = vi.hoisted(() => {
  const handlers = new Map();
  return {
    connected: true,
    emitted: [],
    on: (event, fn) => handlers.set(event, [...(handlers.get(event) ?? []), fn]),
    off: (event, fn) =>
      handlers.set(
        event,
        (handlers.get(event) ?? []).filter((h) => h !== fn),
      ),
    emit(event, payload, ack) {
      this.emitted.push([event, payload]);
      ack?.(this.nextAck);
    },
    fire: (event, payload) => (handlers.get(event) ?? []).forEach((fn) => fn(payload)),
    reset() {
      handlers.clear();
      this.emitted = [];
      this.nextAck = undefined;
    },
  };
});

vi.mock("@/services/realtime", () => ({
  getSocket: () => fakeSocket,
  SOCKET_EVENT: {
    MATCH_UPDATE: "match:update",
    MATCH_WATCH: "match:watch",
    MATCH_UNWATCH: "match:unwatch",
  },
}));
vi.mock("@/services/match.service", () => ({ getLive: vi.fn().mockResolvedValue({ ok: false }) }));

const match = { id: "m1", status: MATCH_STATUS.LIVE, version: 3, homeScore: 0, awayScore: 0 };

afterEach(() => fakeSocket.reset());

describe("useLiveMatch over Socket.IO", () => {
  it("watches the match and applies the state from the watch reply", () => {
    fakeSocket.nextAck = { ok: true, state: { ...match, version: 4, homeScore: 1 } };
    const { result } = renderHook(() => useLiveMatch("m1", match));
    expect(fakeSocket.emitted[0]).toEqual(["match:watch", "m1"]);
    expect(result.current[0].homeScore).toBe(1);
  });

  it("applies newer pushes for this match only, never older ones", () => {
    fakeSocket.nextAck = { ok: true, state: match };
    const { result } = renderHook(() => useLiveMatch("m1", match));
    act(() => fakeSocket.fire("match:update", { ...match, version: 5, homeScore: 2 }));
    expect(result.current[0].homeScore).toBe(2);
    act(() => fakeSocket.fire("match:update", { ...match, version: 4, homeScore: 1 }));
    act(() => fakeSocket.fire("match:update", { ...match, id: "other", version: 9, homeScore: 7 }));
    expect(result.current[0].homeScore).toBe(2);
  });

  it("follows a scheduled match to kick-off, and stops watching when unmounted", () => {
    fakeSocket.nextAck = {
      ok: true,
      state: { ...match, status: MATCH_STATUS.SCHEDULED, version: 1 },
    };
    const scheduled = { ...match, status: MATCH_STATUS.SCHEDULED, version: 1 };
    const { result, unmount } = renderHook(() => useLiveMatch("m1", scheduled));
    act(() => fakeSocket.fire("match:update", { ...match, version: 2, status: MATCH_STATUS.LIVE }));
    expect(result.current[0].status).toBe(MATCH_STATUS.LIVE);
    unmount();
    expect(fakeSocket.emitted.at(-1)).toEqual(["match:unwatch", "m1"]);
  });

  it("doesn't watch finished matches", () => {
    renderHook(() => useLiveMatch("m1", { ...match, status: MATCH_STATUS.COMPLETED }));
    expect(fakeSocket.emitted).toEqual([]);
  });
});
