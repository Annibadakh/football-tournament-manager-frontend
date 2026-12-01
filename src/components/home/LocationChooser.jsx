import { useEffect, useState } from "react";
import { ChevronDown, Globe2, LocateFixed, MapPin } from "lucide-react";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import SearchInput from "@/components/ui/SearchInput";
import Spinner from "@/components/ui/Spinner";
import { listHomeCities } from "@/services/home.service";
import { toast } from "sonner";

const optionClass =
  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-surface-muted";

/**
 * "Near Kopargaon ▾": pick a city (cities that have tournaments), use the device's location,
 * or all of India. label is what the server resolved (e.g. the city nearest to GPS).
 */
const LocationChooser = ({ location, label, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [cities, setCities] = useState(null);
  const [isLocating, setIsLocating] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    let isActive = true;
    listHomeCities(search).then((res) => isActive && setCities(res.ok ? res.data : []));
    return () => {
      isActive = false;
    };
  }, [isOpen, search]);

  const choose = (next) => {
    onChange(next);
    setIsOpen(false);
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      toast.error("This browser can't share your location.");
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setIsLocating(false);
        choose({
          type: "gps",
          latitude: Number(coords.latitude.toFixed(4)),
          longitude: Number(coords.longitude.toFixed(4)),
          label: "your location",
        });
      },
      () => {
        setIsLocating(false);
        toast.error("Couldn't get your location. Allow location access and try again.");
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 10 * 60 * 1000 },
    );
  };

  const isIndia = location.type === "india";

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-semibold text-fg shadow-sm hover:border-brand-400"
        aria-haspopup="dialog"
      >
        {isIndia ? (
          <Globe2 className="size-4 text-brand-600" aria-hidden="true" />
        ) : (
          <MapPin className="size-4 text-brand-600" aria-hidden="true" />
        )}
        <span className="truncate">{isIndia ? "All India" : `Near ${label}`}</span>
        <ChevronDown className="size-4 shrink-0 text-fg-muted" aria-hidden="true" />
      </button>
      <Modal open={isOpen} onClose={() => setIsOpen(false)} title="Show football near…" size="sm">
        <div className="flex flex-col gap-3">
          <Button
            variant="outline"
            onClick={useMyLocation}
            loading={isLocating}
            startIcon={<LocateFixed className="size-4" />}
          >
            Use my location
          </Button>
          <SearchInput
            onSearch={setSearch}
            placeholder="Search a city"
            aria-label="Search a city"
          />
          <div className="flex max-h-72 flex-col overflow-y-auto">
            <button type="button" className={optionClass} onClick={() => choose({ type: "india" })}>
              <Globe2 className="size-4 text-fg-muted" aria-hidden="true" />
              <span className="flex-1 font-semibold">All India</span>
            </button>
            {cities === null && (
              <div className="flex justify-center p-4">
                <Spinner />
              </div>
            )}
            {cities?.map((city) => (
              <button
                key={city.id}
                type="button"
                className={optionClass}
                onClick={() => choose({ type: "place", placeId: city.id, label: city.name })}
              >
                <MapPin className="size-4 text-fg-muted" aria-hidden="true" />
                <span className="flex-1">
                  <span className="font-semibold text-fg">{city.name}</span>
                  {city.district && city.district !== city.name && (
                    <span className="text-fg-muted">, {city.district}</span>
                  )}
                </span>
                <span className="text-xs text-fg-muted">
                  {city.tournaments} {city.tournaments === 1 ? "tournament" : "tournaments"}
                </span>
              </button>
            ))}
            {cities?.length === 0 && (
              <p className="p-3 text-sm text-fg-muted">
                No tournaments in a city by that name yet.
              </p>
            )}
          </div>
        </div>
      </Modal>
    </>
  );
};

export default LocationChooser;
