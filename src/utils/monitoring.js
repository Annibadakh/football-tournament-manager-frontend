import env from "@/config/env";

/**
 * Error monitoring (Sentry), only when VITE_SENTRY_DSN is set. The SDK is loaded on demand so it
 * never weighs on the first page load. Privacy: only the user's public id is attached; query
 * strings, invite tokens and console output are removed before anything is sent.
 */
let sentry = null;
let currentUserId = null;
const pending = [];

const scrubUrl = (url = "") => url.replace(/\/invites\/[^/?#]+/g, "/invites/[token]").split("?")[0];

export const scrubEvent = (event) => {
  if (event.request?.url) event.request.url = scrubUrl(event.request.url);
  if (event.request) {
    delete event.request.cookies;
    delete event.request.query_string;
  }
  if (event.user) event.user = event.user.id ? { id: event.user.id } : undefined;
  return event;
};

export const scrubBreadcrumb = (breadcrumb) => {
  if (breadcrumb.category === "console") return null;
  if (breadcrumb.data?.url) breadcrumb.data.url = scrubUrl(breadcrumb.data.url);
  if (breadcrumb.data?.to) breadcrumb.data.to = scrubUrl(breadcrumb.data.to);
  if (breadcrumb.data?.from) breadcrumb.data.from = scrubUrl(breadcrumb.data.from);
  return breadcrumb;
};

export const initMonitoring = async () => {
  if (!env.sentryDsn || sentry) return;
  const Sentry = await import("@sentry/react");
  Sentry.init({
    dsn: env.sentryDsn,
    environment: env.appEnv,
    release: env.appVersion,
    sendDefaultPii: false,
    tracesSampleRate: 0,
    beforeSend: scrubEvent,
    beforeBreadcrumb: scrubBreadcrumb,
    // Noise from browsers and extensions, not from the app
    ignoreErrors: ["ResizeObserver loop limit exceeded", "ResizeObserver loop completed"],
  });
  sentry = Sentry;
  sentry.setUser(currentUserId ? { id: currentUserId } : null);
  pending.splice(0).forEach(([error, context]) => sentry.captureException(error, context));
};

export const reportError = (error, extra) => {
  if (!env.sentryDsn) return;
  const context = extra ? { extra } : undefined;
  if (sentry) sentry.captureException(error, context);
  else if (pending.length < 10) pending.push([error, context]);
};

export const setMonitoringUser = (userId) => {
  currentUserId = userId ?? null;
  sentry?.setUser(currentUserId ? { id: currentUserId } : null);
};
