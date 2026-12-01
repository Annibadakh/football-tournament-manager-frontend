import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import CmsLink from "@/components/home/CmsLink";
import { POSTER_ROTATE_MS } from "@/constants/home.constants";
import { cn } from "@/utils/cn";

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * Home banner: swipe (scroll-snap) or use the arrows / dots; advances every 6 s unless the
 * pointer or keyboard focus is on it, the tab is hidden, or reduced motion is on.
 */
const PosterCarousel = ({ posters }) => {
  const trackRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const count = posters.length;

  const goTo = (next) => {
    const track = trackRef.current;
    if (!track) return;
    const target = (next + count) % count;
    track.scrollTo({
      left: target * track.clientWidth,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  useEffect(() => {
    if (count < 2 || isPaused || prefersReducedMotion()) return undefined;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") goTo(index + 1);
    }, POSTER_ROTATE_MS);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- goTo only reads the ref
  }, [count, index, isPaused]);

  const handleScroll = () => {
    const track = trackRef.current;
    if (track) setIndex(Math.round(track.scrollLeft / Math.max(track.clientWidth, 1)));
  };

  if (!count) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured"
      className="relative"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex snap-x snap-mandatory items-stretch overflow-x-auto rounded-2xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {posters.map((poster, position) => (
          <div
            key={poster.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${position + 1} of ${count}: ${poster.title}`}
            className="relative flex w-full shrink-0 snap-start"
          >
            {/* Phones: image, then the text underneath. Larger screens: text over the image */}
            <CmsLink
              link={poster.link}
              className="group flex h-full flex-col overflow-hidden rounded-2xl bg-ink-950 sm:block"
            >
              <div className="relative aspect-[16/6] overflow-hidden bg-brand-700">
                {poster.imageUrl && (
                  <img
                    src={poster.imageUrl}
                    alt=""
                    className="size-full object-cover"
                    loading={position === 0 ? "eager" : "lazy"}
                  />
                )}
                <div className="absolute inset-0 hidden bg-gradient-to-t from-ink-950/85 via-ink-950/30 to-transparent sm:block" />
              </div>
              <div className="flex flex-1 flex-col gap-1 p-4 text-white sm:absolute sm:inset-x-0 sm:bottom-0 sm:p-6">
                <h2 className="font-brand text-lg leading-tight font-bold sm:text-3xl">
                  {poster.title}
                </h2>
                {poster.body && (
                  <p className="line-clamp-2 max-w-2xl text-sm text-white/85">{poster.body}</p>
                )}
                {poster.link && (
                  <span className="mt-2 inline-flex w-fit items-center gap-1.5 rounded-lg bg-accent-500 px-3 py-1.5 text-sm font-semibold text-white group-hover:bg-accent-600">
                    {poster.ctaLabel || "Open"} <ArrowRight className="size-4" aria-hidden="true" />
                  </span>
                )}
              </div>
            </CmsLink>
          </div>
        ))}
      </div>
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            aria-label="Previous"
            className="absolute top-1/2 left-2 hidden -translate-y-1/2 rounded-full bg-surface/80 p-1.5 text-fg shadow hover:bg-surface sm:block"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            aria-label="Next"
            className="absolute top-1/2 right-2 hidden -translate-y-1/2 rounded-full bg-surface/80 p-1.5 text-fg shadow hover:bg-surface sm:block"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="mt-2 flex justify-center gap-1.5">
            {posters.map((poster, position) => (
              <button
                key={poster.id}
                type="button"
                onClick={() => goTo(position)}
                aria-label={`Show ${position + 1} of ${count}`}
                aria-current={position === index}
                className={cn(
                  "h-2 rounded-full transition-all",
                  position === index ? "w-6 bg-brand-600" : "w-2 bg-line hover:bg-fg-muted",
                )}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default PosterCarousel;
