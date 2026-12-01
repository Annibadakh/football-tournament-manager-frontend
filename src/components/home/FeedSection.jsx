import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

/**
 * One home row: title, where it's from ("Near Kopargaon" / "Across India"), a horizontal
 * scroller of cards and a "See all" link.
 */
const FeedSection = ({ title, scopeNote, seeAllTo, children }) => (
  <section className="flex flex-col gap-3">
    <div className="flex items-end justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-xl leading-tight text-fg sm:text-2xl">{title}</h2>
        {scopeNote && <p className="text-sm text-fg-muted">{scopeNote}</p>}
      </div>
      {seeAllTo && (
        <Link
          to={seeAllTo}
          className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-link hover:underline"
        >
          See all <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      )}
    </div>
    <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:thin]">
      {children}
    </div>
  </section>
);

export default FeedSection;
