// Only place that reads import.meta.env
const env = Object.freeze({
  apiBaseUrl: import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1",
  isDev: import.meta.env.DEV,
  // Error monitoring (empty = off); environment and release label the reports
  sentryDsn: import.meta.env.VITE_SENTRY_DSN || "",
  appEnv: import.meta.env.VITE_APP_ENV || import.meta.env.MODE,
  appVersion: import.meta.env.VITE_APP_VERSION || undefined,
});

export default env;
