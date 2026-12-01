import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/noto-sans/400.css";
import "@fontsource/noto-sans/500.css";
import "@fontsource/noto-sans/600.css";
import "@fontsource/noto-sans/700.css";
import "@fontsource/baloo-2/600.css";
import "@fontsource/baloo-2/700.css";
import "@fontsource/baloo-2/800.css";
import "@/index.css";
import App from "@/App";
import { hideSplashWhenReady } from "@/utils/splash";
import { initMonitoring, setMonitoringUser } from "@/utils/monitoring";
import { registerServiceWorker } from "@/pwa";
import store from "@/store";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

hideSplashWhenReady();

// Installable app + offline shell (production builds only)
if (import.meta.env.PROD) registerServiceWorker();

// Error monitoring: loads after the first render; reports carry only the signed-in user's id
initMonitoring();
let monitoredUserId;
store.subscribe(() => {
  const userId = store.getState().auth.user?.id ?? null;
  if (userId !== monitoredUserId) setMonitoringUser((monitoredUserId = userId));
});
