// First-open splash (#splash in index.html) handover.
// The splash stays on top until BOTH:
//   - it has been visible for at least MIN_VISIBLE_MS (one full kick-off animation), and
//   - the first page has finished loading: no page or section loader is on screen.
// So a first visit shows one loader only, never the splash followed by the page loader.
// MAX_VISIBLE_MS is a safety net so a slow or stuck request can't hide the app forever.

export const SPLASH_MIN_VISIBLE_MS = 3000;
export const SPLASH_MAX_VISIBLE_MS = 12000;
// The page must stay loader-free this long, so the gap between a lazy page arriving
// and it starting its own data request doesn't count as "ready"
const SETTLE_MS = 150;
const FADE_MS = 300;

export const LOADER_SELECTOR = "[data-app-loader]";

export const isAppReady = (root) =>
  Boolean(root?.firstElementChild) && !root.querySelector(LOADER_SELECTOR);

export const hideSplashWhenReady = ({
  splash = document.getElementById("splash"),
  root = document.getElementById("root"),
  now = () => performance.now(),
  minMs = SPLASH_MIN_VISIBLE_MS,
  maxMs = SPLASH_MAX_VISIBLE_MS,
} = {}) => {
  if (!splash || !root) return () => {};

  let readySince = null;
  let timer = null;
  let done = false;

  const finish = () => {
    if (done) return;
    done = true;
    observer.disconnect();
    clearTimeout(timer);
    splash.classList.add("is-leaving");
    setTimeout(() => splash.remove(), FADE_MS);
  };

  // performance.now() counts from the start of navigation, so time spent
  // downloading the app already counts towards the minimum
  const check = () => {
    if (done) return;
    const elapsed = now();
    if (elapsed >= maxMs) return finish();

    if (isAppReady(root)) readySince ??= elapsed;
    else readySince = null;

    if (readySince !== null && elapsed - readySince >= SETTLE_MS && elapsed >= minMs) {
      return finish();
    }

    const waitFor =
      readySince === null
        ? maxMs - elapsed
        : Math.max(minMs - elapsed, readySince + SETTLE_MS - elapsed, 0);
    clearTimeout(timer);
    timer = setTimeout(check, Math.max(waitFor, 16));
  };

  const observer = new MutationObserver(check);
  observer.observe(root, { childList: true, subtree: true });
  check();

  return finish;
};
