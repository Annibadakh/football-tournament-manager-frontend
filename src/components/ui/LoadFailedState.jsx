import { RotateCw, WifiOff } from "lucide-react";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import useOnlineStatus from "@/hooks/useOnlineStatus";

// A list that couldn't load (offline, server down) says so instead of looking empty
const LoadFailedState = ({ what, onRetry }) => {
  const isOnline = useOnlineStatus();
  return (
    <EmptyState
      icon={WifiOff}
      title={`Couldn’t load ${what}`}
      description={
        isOnline
          ? "Check your connection and try again."
          : "You’re offline. Try again when you’re back online."
      }
      action={
        <Button variant="outline" onClick={onRetry} startIcon={<RotateCw className="size-4" />}>
          Try again
        </Button>
      }
    />
  );
};

export default LoadFailedState;
