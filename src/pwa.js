import { registerSW } from "virtual:pwa-register";
import { toast } from "sonner";

// Registers the service worker (production builds). When a new version has been downloaded,
// ask before switching, so nobody loses a half-filled form or a scorer mid-action.
export const registerServiceWorker = () => {
  if (!("serviceWorker" in navigator)) return;
  const updateServiceWorker = registerSW({
    onNeedRefresh: () =>
      toast("A new version of Maidaan is ready", {
        duration: Infinity,
        action: { label: "Reload", onClick: () => updateServiceWorker(true) },
      }),
  });
};
