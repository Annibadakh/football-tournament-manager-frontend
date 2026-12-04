import { useId } from "react";
import { Check } from "lucide-react";
import { cn } from "@/utils/cn";

// Native checkbox (keyboard + screen readers for free) drawn as a brand-coloured box
const Checkbox = ({ name, label, checked, onChange, error, disabled = false, className = "" }) => {
  const id = `${useId()}-${name}`;
  const messageId = `${id}-message`;

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label
        htmlFor={id}
        className={cn(
          "flex cursor-pointer items-start gap-3 text-sm text-fg",
          disabled && "cursor-not-allowed opacity-60",
        )}
      >
        <span className="relative mt-0.5 flex size-5 shrink-0">
          <input
            id={id}
            name={name}
            type="checkbox"
            checked={checked}
            disabled={disabled}
            onChange={(event) => onChange(name, event.target.checked)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? messageId : undefined}
            className={cn(
              "peer size-5 cursor-pointer appearance-none rounded-md border bg-surface transition-colors",
              "checked:border-brand-600 checked:bg-brand-600 dark:checked:border-brand-400 dark:checked:bg-brand-500",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600",
              error ? "border-danger" : "border-line",
            )}
          />
          <Check
            className="pointer-events-none absolute inset-0 m-auto hidden size-3.5 text-white peer-checked:block"
            strokeWidth={3}
            aria-hidden="true"
          />
        </span>
        <span>{label}</span>
      </label>
      {error && (
        <p id={messageId} className="pl-8 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
};

export default Checkbox;
