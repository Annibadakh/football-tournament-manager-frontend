import { Link } from "react-router-dom";
import { CalendarDays, MapPin, Navigation, Trophy } from "lucide-react";
import logoIcon from "@/assets/brand/maidaan-icon.svg";
import Badge from "@/components/ui/Badge";
import { buildPath, ROUTES } from "@/constants/routes.constants";
import { formatDateRange, formatEntryFee } from "@/utils/tournament";

// Compact tournament card for the home rows
const FeedTournamentCard = ({ tournament }) => (
  <Link
    to={buildPath(ROUTES.TOURNAMENT, { tournamentId: tournament.slug })}
    className="group flex w-64 shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-sm transition-shadow hover:shadow-md sm:w-72"
  >
    <div className="relative h-20 bg-brand-700">
      {tournament.bannerUrl && (
        <img src={tournament.bannerUrl} alt="" className="size-full object-cover" loading="lazy" />
      )}
      <div className="absolute top-2 right-2 flex gap-1.5">
        {tournament.liveMatchCount > 0 && (
          <Badge variant="live" size="sm">
            Live
          </Badge>
        )}
        {tournament.isRegistrationOpen && (
          <Badge variant="success" size="sm">
            Registration open
          </Badge>
        )}
      </div>
      <img
        src={tournament.logoUrl ?? logoIcon}
        alt=""
        className="absolute -bottom-5 left-3 size-11 rounded-lg border-[3px] border-surface bg-surface object-cover"
      />
    </div>
    <div className="flex flex-1 flex-col gap-1.5 p-3 pt-7">
      <h3 className="line-clamp-2 text-base leading-tight text-fg group-hover:text-link">
        {tournament.name}
      </h3>
      <p className="flex items-center gap-1.5 text-xs text-fg-muted">
        <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
        {formatDateRange(tournament.startDate, tournament.endDate)}
      </p>
      {(tournament.venue || tournament.city) && (
        <p className="flex items-center gap-1.5 text-xs text-fg-muted">
          <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {[tournament.venue, tournament.city].filter(Boolean).join(", ")}
          </span>
          {tournament.distanceKm != null && (
            <span className="ml-auto inline-flex shrink-0 items-center gap-0.5 font-semibold text-brand-700 dark:text-brand-300">
              <Navigation className="size-3" aria-hidden="true" />
              {tournament.distanceKm} km
            </span>
          )}
        </p>
      )}
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-2 text-xs">
        {tournament.champions?.length ? (
          <span className="flex min-w-0 items-center gap-1 font-semibold text-accent-700 dark:text-accent-300">
            <Trophy className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {tournament.champions.map((team) => team.name).join(" & ")}
            </span>
          </span>
        ) : tournament.liveMatchCount > 0 ? (
          <span className="font-semibold text-live">
            {tournament.liveMatchCount} {tournament.liveMatchCount === 1 ? "match" : "matches"} live
            now
          </span>
        ) : (
          <span className="font-semibold text-fg">{formatEntryFee(tournament.entryFee)}</span>
        )}
        {tournament.gameFormat && (
          <span className="shrink-0 text-fg-muted">{tournament.gameFormat}</span>
        )}
      </div>
    </div>
  </Link>
);

export default FeedTournamentCard;
