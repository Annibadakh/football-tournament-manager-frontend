import { Download } from "lucide-react";
import useInstallPrompt from "@/hooks/useInstallPrompt";
import { cn } from "@/utils/cn";

// "Install app" link, shown only when the browser offers installation
const InstallAppButton = ({ className = "", onDone }) => {
  const { canInstall, install } = useInstallPrompt();
  if (!canInstall) return null;

  return (
    <button
      type="button"
      onClick={async () => {
        await install();
        onDone?.();
      }}
      className={cn("inline-flex items-center gap-1.5", className)}
    >
      <Download className="size-4" aria-hidden="true" />
      Install app
    </button>
  );
};

export default InstallAppButton;
