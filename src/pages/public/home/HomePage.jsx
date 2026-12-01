import { Fragment, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Radio, Search, Trophy } from "lucide-react";
import AnnouncementStrip from "@/components/home/AnnouncementStrip";
import FeedPlayerCard from "@/components/home/FeedPlayerCard";
import FeedSection from "@/components/home/FeedSection";
import FeedTournamentCard from "@/components/home/FeedTournamentCard";
import LocationChooser from "@/components/home/LocationChooser";
import PosterCarousel from "@/components/home/PosterCarousel";
import SponsoredCard from "@/components/home/SponsoredCard";
import LoadFailedState from "@/components/ui/LoadFailedState";
import SectionLoader from "@/components/ui/SectionLoader";
import useHomeLocation, { toHomeParams } from "@/hooks/useHomeLocation";
import { APP_TAGLINE } from "@/constants/common.constants";
import { FEED_SECTION } from "@/constants/home.constants";
import { ROUTES } from "@/constants/routes.constants";
import { getHome } from "@/services/home.service";

const HIGHLIGHTS = [
  {
    Icon: Search,
    title: "Find tournaments",
    text: "Search local tournaments by name, place or near you.",
  },
  {
    Icon: Trophy,
    title: "Run your tournament",
    text: "Teams, fixtures, live scores and points tables in one place.",
  },
  {
    Icon: Radio,
    title: "Watch live",
    text: "Follow live scores and YouTube streams from the ground.",
  },
];

// Shown when there's nothing to feature yet (a new region, or before the first tournaments)
const Welcome = () => (
  <div className="flex flex-col items-center gap-6 py-10 text-center">
    <p className="font-brand text-2xl font-semibold text-brand-700 dark:text-brand-300">
      {APP_TAGLINE}
    </p>
    <p className="max-w-xl text-fg-muted">
      Maidaan brings local football online: tournaments, teams, live scores and live streams.
    </p>
    <Link
      to={ROUTES.TOURNAMENTS}
      className="inline-flex h-12 items-center rounded-lg bg-brand-600 px-6 font-semibold text-white hover:bg-brand-700"
    >
      Browse tournaments
    </Link>
    <div className="grid w-full gap-4 sm:grid-cols-3">
      {HIGHLIGHTS.map(({ Icon, title, text }) => (
        <div key={title} className="rounded-xl border border-line bg-surface p-5 text-left">
          <Icon className="size-6 text-brand-600 dark:text-brand-400" aria-hidden="true" />
          <h2 className="mt-3 text-lg text-fg">{title}</h2>
          <p className="mt-1 text-sm text-fg-muted">{text}</p>
        </div>
      ))}
    </div>
  </div>
);

const scopeNote = (section, data) => {
  if (section.scope === "near" && data.location)
    return `Within ${data.nearRadiusKm} km of ${data.location.label}`;
  return data.location ? `Nothing near ${data.location.label} yet · across India` : "Across India";
};

// Sponsored cards go after the 1st and 3rd sections
const AD_AFTER_SECTION = [0, 2];

const HomePage = () => {
  const [location, setLocation] = useHomeLocation();
  const paramsKey = JSON.stringify(toHomeParams(location));
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ key: null, data: null, failed: false });
  const requestKey = `${paramsKey}#${attempt}`;
  const isLoading = state.key !== requestKey;

  useEffect(() => {
    let isActive = true;
    getHome(JSON.parse(requestKey.split("#")[0])).then((res) => {
      if (!isActive) return;
      // A remembered city that no longer exists: fall back to all of India
      if (res.status === 400 && location.type !== "india") {
        setLocation({ type: "india" });
        return;
      }
      setState({ key: requestKey, data: res.ok ? res.data : null, failed: !res.ok });
    });
    return () => {
      isActive = false;
    };
  }, [requestKey, location.type, setLocation]);

  const { data } = state;
  const label = data?.location?.label ?? location.label ?? "you";
  const hasFeed = Boolean(
    data && (data.sections.length || Object.values(data.content).some((list) => list.length)),
  );

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl leading-tight text-fg sm:text-3xl">Football near you</h1>
        <LocationChooser location={location} label={label} onChange={setLocation} />
      </div>

      {isLoading && <SectionLoader className="min-h-80" label="Loading football near you" />}
      {!isLoading && state.failed && (
        <LoadFailedState what="the home page" onRetry={() => setAttempt((value) => value + 1)} />
      )}
      {!isLoading && data && !hasFeed && <Welcome />}

      {!isLoading && hasFeed && (
        <>
          {(data.content.posters.length > 0 || data.content.announcements.length > 0) && (
            <div className="flex flex-col gap-3">
              <PosterCarousel posters={data.content.posters} />
              <AnnouncementStrip announcement={data.content.announcements[0]} />
            </div>
          )}
          {data.sections.map((section, position) => {
            const ad = data.content.ads[AD_AFTER_SECTION.indexOf(position)];
            const isPlayers = section.key === "players";
            return (
              <Fragment key={section.key}>
                <FeedSection
                  title={FEED_SECTION[section.key].title}
                  scopeNote={scopeNote(section, data)}
                  seeAllTo={isPlayers ? ROUTES.PLAYERS : ROUTES.TOURNAMENTS}
                >
                  {section.items.map((item) =>
                    isPlayers ? (
                      <FeedPlayerCard key={item.id} player={item} />
                    ) : (
                      <FeedTournamentCard key={item.id} tournament={item} />
                    ),
                  )}
                </FeedSection>
                {AD_AFTER_SECTION.includes(position) && ad && <SponsoredCard ad={ad} />}
              </Fragment>
            );
          })}
          {/* Ads still show when there are fewer sections */}
          {data.content.ads
            .slice(data.sections.length > 2 ? 2 : data.sections.length > 0 ? 1 : 0)
            .map((ad) => (
              <SponsoredCard key={ad.id} ad={ad} />
            ))}
        </>
      )}
    </div>
  );
};

export default HomePage;
