import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import { buildPath, ROUTES } from "@/constants/routes.constants";

const Stat = ({ value, label }) => (
  <span className="flex flex-col items-center">
    <span className="font-brand text-lg leading-none font-bold text-fg">{value}</span>
    <span className="text-[11px] text-fg-muted">{label}</span>
  </span>
);

// A player in the "Top players" row: recent goals, assists and Player of the Match awards
const FeedPlayerCard = ({ player }) => (
  <Link
    to={buildPath(ROUTES.PLAYER, { playerId: player.id })}
    className="group flex w-44 shrink-0 snap-start flex-col items-center gap-2 rounded-xl border border-line bg-surface p-4 text-center shadow-sm hover:shadow-md"
  >
    <Avatar src={player.photoUrl} name={player.fullName} size="lg" />
    <span className="line-clamp-2 text-sm leading-tight font-semibold text-fg group-hover:text-link">
      {player.fullName}
    </span>
    {player.city && (
      <span className="flex items-center gap-1 text-xs text-fg-muted">
        <MapPin className="size-3" aria-hidden="true" />
        {player.city}
      </span>
    )}
    <span className="mt-1 grid w-full grid-cols-3 border-t border-line pt-2">
      <Stat value={player.stats.goals} label="Goals" />
      <Stat value={player.stats.assists} label="Assists" />
      <Stat value={player.stats.potm} label="POTM" />
    </span>
  </Link>
);

export default FeedPlayerCard;
