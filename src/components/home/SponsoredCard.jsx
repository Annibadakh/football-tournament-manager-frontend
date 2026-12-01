import { useEffect, useRef } from "react";
import { ExternalLink } from "lucide-react";
import { recordImpressions, sponsoredClickUrl } from "@/services/home.service";

// Each sponsored card is reported as seen once per page view, when at least half of it is visible
const seen = new Set();

const SponsoredCard = ({ ad }) => {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || seen.has(ad.id) || typeof IntersectionObserver === "undefined")
      return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || seen.has(ad.id)) return;
        seen.add(ad.id);
        recordImpressions([ad.id]);
        observer.disconnect();
      },
      { threshold: 0.5 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ad.id]);

  return (
    <a
      ref={ref}
      href={sponsoredClickUrl(ad.id)}
      target="_blank"
      rel="sponsored noopener noreferrer"
      className="group flex items-center gap-4 overflow-hidden rounded-xl border border-line bg-surface p-3 shadow-sm hover:shadow-md sm:p-4"
    >
      {ad.imageUrl && (
        <img
          src={ad.imageUrl}
          alt=""
          className="size-20 shrink-0 rounded-lg object-cover sm:size-24"
          loading="lazy"
        />
      )}
      <span className="min-w-0 flex-1">
        <span className="text-[11px] font-semibold tracking-wide text-fg-muted uppercase">
          Sponsored{ad.advertiser ? ` · ${ad.advertiser}` : ""}
        </span>
        <span className="mt-0.5 block font-brand text-lg leading-tight font-bold text-fg group-hover:text-link">
          {ad.title}
        </span>
        {ad.body && (
          <span className="mt-0.5 line-clamp-2 block text-sm text-fg-muted">{ad.body}</span>
        )}
      </span>
      <span className="hidden shrink-0 items-center gap-1 rounded-lg border border-line px-3 py-1.5 text-sm font-semibold text-fg sm:inline-flex">
        {ad.ctaLabel || "Visit"} <ExternalLink className="size-4" aria-hidden="true" />
      </span>
    </a>
  );
};

export default SponsoredCard;
