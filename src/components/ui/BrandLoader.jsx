import { useId } from "react";
import { cn } from "@/utils/cn";

const M_PATH = "M124 388 V140 L256 300 L388 140 V388";

const Ball = () => (
  <>
    <circle cx="256" cy="148" r="44" fill="#F28C28" />
    <path d="M256 124 l20 14 -8 24 h-24 l-8 -24 z" fill="#0B1F17" opacity="0.85" />
  </>
);

/**
 * Animated Maidaan logo (styles in index.css).
 * - "lap": the ball rolls round the centre circle, pauses at the top (page loads)
 * - "juggle": the ball juggles on the M (short loads inside cards)
 * Motion-sensitive users get a gently fading still logo instead.
 */
const BrandLoader = ({ variant = "lap", size = 72, label = "Loading", className = "" }) => {
  const clipId = `ml-tile-${useId()}`;
  return (
    <svg
      viewBox="0 0 512 512"
      width={size}
      height={size}
      role="status"
      aria-label={label}
      className={cn("ml-loader shrink-0 overflow-visible", `ml-${variant}`, className)}
    >
      <defs>
        <clipPath id={clipId}>
          <rect width="512" height="512" rx="116" />
        </clipPath>
      </defs>
      <rect width="512" height="512" rx="116" fill="#0F7B3F" />
      {variant === "juggle" && (
        <g clipPath={`url(#${clipId})`}>
          <circle
            className="ml-ripple"
            cx="256"
            cy="256"
            r="150"
            fill="none"
            stroke="#fff"
            strokeWidth="8"
          />
        </g>
      )}
      <line x1="256" y1="40" x2="256" y2="472" stroke="#fff" strokeOpacity="0.14" strokeWidth="8" />
      <circle
        cx="256"
        cy="256"
        r="150"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.14"
        strokeWidth="8"
      />
      {variant === "lap" && <circle className="ml-trail" cx="256" cy="256" r="150" />}
      <path
        d={M_PATH}
        fill="none"
        stroke="#fff"
        strokeWidth="60"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {variant === "lap" ? (
        <g className="ml-orbit">
          <g className="ml-on-circle">
            <g className="ml-roll">
              <Ball />
            </g>
          </g>
        </g>
      ) : (
        <g className="ml-ball">
          <g className="ml-spin">
            <Ball />
          </g>
        </g>
      )}
    </svg>
  );
};

export default BrandLoader;
