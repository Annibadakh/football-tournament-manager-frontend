import { useState } from "react";
import { Globe2, Plus, X } from "lucide-react";
import Button from "@/components/ui/Button";
import PlaceSearch from "@/components/ui/PlaceSearch";
import Select from "@/components/ui/Select";
import { PLACE_SEARCH_TYPE } from "@/constants/place.constants";
import { CMS_TARGET_SCOPE, CMS_TARGET_SCOPE_LABEL } from "@/constants/home.constants";

const NAME_FOR_SCOPE = {
  [CMS_TARGET_SCOPE.CITY]: (place) => place.city ?? place.name,
  [CMS_TARGET_SCOPE.DISTRICT]: (place) => place.district,
  [CMS_TARGET_SCOPE.STATE]: (place) => place.state,
};

const SCOPE_OPTIONS = [
  CMS_TARGET_SCOPE.CITY,
  CMS_TARGET_SCOPE.DISTRICT,
  CMS_TARGET_SCOPE.STATE,
].map((scope) => ({ value: scope, label: CMS_TARGET_SCOPE_LABEL[scope] }));

/**
 * Where an item shows: search a city, then choose that city, its district or its state.
 * No targets = all of India.
 */
const TargetPicker = ({ targets, onChange, error }) => {
  const [place, setPlace] = useState(null);
  const [scope, setScope] = useState(CMS_TARGET_SCOPE.CITY);
  const name = place && NAME_FOR_SCOPE[scope](place);

  const add = () => {
    if (!name) return;
    const exists = targets.some(
      (t) => t.scope === scope && t.name.toLowerCase() === name.toLowerCase(),
    );
    if (!exists) onChange([...targets, { scope, name, placeId: place.id }]);
    setPlace(null);
  };

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-semibold text-fg-muted">Show to</p>
      <div className="flex flex-wrap gap-2">
        {targets.length === 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-800 dark:bg-brand-900 dark:text-brand-200">
            <Globe2 className="size-4" aria-hidden="true" /> All India
          </span>
        )}
        {targets.map((target) => (
          <span
            key={`${target.scope}:${target.name}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-muted px-3 py-1 text-sm"
          >
            <span className="text-fg-muted">{CMS_TARGET_SCOPE_LABEL[target.scope]}:</span>
            <span className="font-semibold text-fg">{target.name}</span>
            <button
              type="button"
              aria-label={`Remove ${target.name}`}
              onClick={() => onChange(targets.filter((t) => t !== target))}
              className="rounded-full p-0.5 text-fg-muted hover:text-fg"
            >
              <X className="size-3.5" />
            </button>
          </span>
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_9rem_auto] sm:items-start">
        <PlaceSearch
          name="targetPlace"
          ariaLabel="Search a city to target"
          value={place}
          onChange={(_, value) => setPlace(value)}
          type={PLACE_SEARCH_TYPE.CITY}
          placeholder="Search a city"
        />
        <Select
          name="targetScope"
          value={scope}
          onChange={(_, value) => setScope(value ?? CMS_TARGET_SCOPE.CITY)}
          options={SCOPE_OPTIONS}
          ariaLabel="Target level"
        />
        <Button
          variant="outline"
          onClick={add}
          disabled={!name}
          startIcon={<Plus className="size-4" />}
        >
          Add
        </Button>
      </div>
      {place && !name && (
        <p className="text-xs text-danger">
          {place.name} has no {CMS_TARGET_SCOPE_LABEL[scope].toLowerCase()} on record.
        </p>
      )}
      {place && name && (
        <p className="text-xs text-fg-muted">
          Adds {CMS_TARGET_SCOPE_LABEL[scope].toLowerCase()}: {name}
        </p>
      )}
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
};

export default TargetPicker;
