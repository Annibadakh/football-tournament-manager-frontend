import { WifiOff } from "lucide-react";
import useOnlineStatus from "@/hooks/useOnlineStatus";

// Shown while the device is offline; the app shell still works, data waits for the connection
const OfflineBanner = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto flex max-w-md items-center gap-3 rounded-xl bg-ink-950 px-4 py-3 text-sm text-white shadow-lg dark:bg-ink-50 dark:text-ink-950"
    >
      <WifiOff className="size-5 shrink-0" aria-hidden="true" />
      <p>
        <span className="font-semibold">You’re offline.</span> Scores and pages will update when
        you’re back online.
      </p>
    </div>
  );
};

export default OfflineBanner;
