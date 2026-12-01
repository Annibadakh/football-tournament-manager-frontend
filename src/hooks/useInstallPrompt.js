import { useEffect, useState } from "react";

// The browser's "Add to Home screen" offer (Chrome/Edge/Android). Not available on iPhone,
// where people use Share → Add to Home Screen.
let deferredPrompt = null;
const listeners = new Set();
const notify = () => listeners.forEach((listener) => listener(Boolean(deferredPrompt)));

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    notify();
  });
}

const useInstallPrompt = () => {
  const [canInstall, setCanInstall] = useState(Boolean(deferredPrompt));

  useEffect(() => {
    listeners.add(setCanInstall);
    return () => listeners.delete(setCanInstall);
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    deferredPrompt = null;
    notify();
    return outcome === "accepted";
  };

  return { canInstall, install };
};

export default useInstallPrompt;
