import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { hideSplashWhenReady, isAppReady } from "@/utils/splash";

const setup = () => {
  document.body.innerHTML = '<div id="root"></div><div id="splash"></div>';
  return { root: document.getElementById("root"), splash: document.getElementById("splash") };
};

const loader = () => "<div data-app-loader></div>";

describe("splash handover", () => {
  let clock;
  beforeEach(() => {
    vi.useFakeTimers();
    clock = 0;
  });
  afterEach(() => vi.useRealTimers());

  const advance = async (ms) => {
    clock += ms;
    await vi.advanceTimersByTimeAsync(ms);
  };
  const start = (root, splash) => hideSplashWhenReady({ root, splash, now: () => clock });

  it("treats an empty root or one with a loader as not ready", () => {
    const { root } = setup();
    expect(isAppReady(root)).toBe(false);
    root.innerHTML = `<main>${loader()}</main>`;
    expect(isAppReady(root)).toBe(false);
    root.innerHTML = "<main>Page</main>";
    expect(isAppReady(root)).toBe(true);
  });

  it("stays at least 3 s even when the page is ready at once", async () => {
    const { root, splash } = setup();
    root.innerHTML = "<main>Page</main>";
    start(root, splash);
    await advance(2900);
    expect(splash.classList.contains("is-leaving")).toBe(false);
    await advance(200);
    expect(splash.classList.contains("is-leaving")).toBe(true);
    await advance(400);
    expect(document.getElementById("splash")).toBeNull();
  });

  it("waits past 3 s while a page loader is showing, then leaves", async () => {
    const { root, splash } = setup();
    root.innerHTML = loader();
    start(root, splash);
    await advance(4000);
    expect(splash.classList.contains("is-leaving")).toBe(false);
    root.innerHTML = "<main>Page</main>";
    await Promise.resolve(); // let the MutationObserver see the page at 4 s
    await advance(100);
    expect(splash.classList.contains("is-leaving")).toBe(false);
    await advance(100);
    expect(splash.classList.contains("is-leaving")).toBe(true);
  });

  it("gives up after the safety limit", async () => {
    const { root, splash } = setup();
    root.innerHTML = loader();
    start(root, splash);
    await advance(12100);
    expect(splash.classList.contains("is-leaving")).toBe(true);
  });
});
