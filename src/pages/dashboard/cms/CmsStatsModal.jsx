import { useEffect, useState } from "react";
import Modal from "@/components/ui/Modal";
import SectionLoader from "@/components/ui/SectionLoader";
import { getCmsItemStats } from "@/services/home.service";
import { formatDate } from "@/utils/date";

const Tile = ({ label, value }) => (
  <div className="rounded-lg border border-line p-3">
    <p className="text-xs text-fg-muted">{label}</p>
    <p className="font-brand text-2xl font-bold text-fg">{value}</p>
  </div>
);

// Last 30 days of a sponsored card: impressions (bars), clicks and click rate
const CmsStatsModal = ({ item, onClose }) => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let isActive = true;
    getCmsItemStats(item.id).then((res) => isActive && setStats(res.ok ? res.data : { days: [] }));
    return () => {
      isActive = false;
    };
  }, [item.id]);

  const max = Math.max(1, ...(stats?.days ?? []).map((day) => day.impressions));

  return (
    <Modal open onClose={onClose} title={`Report: ${item.title}`} size="lg">
      {!stats && <SectionLoader className="min-h-48" label="Loading report" />}
      {stats && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-3 gap-3">
            <Tile label="Seen (30 days)" value={stats.impressions?.toLocaleString("en-IN") ?? 0} />
            <Tile label="Clicks" value={stats.clicks?.toLocaleString("en-IN") ?? 0} />
            <Tile label="Click rate" value={`${stats.clickRate ?? 0}%`} />
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold text-fg-muted">
              Seen per day (clicks in orange)
            </p>
            <div
              className="flex h-36 items-end gap-0.5"
              role="img"
              aria-label={`Daily impressions over 30 days, total ${stats.impressions}`}
            >
              {stats.days.map((day) => (
                <div
                  key={day.day}
                  className="relative flex-1 rounded-t bg-brand-500/80"
                  style={{ height: `${Math.max(2, (day.impressions / max) * 100)}%` }}
                  title={`${formatDate(day.day)}: ${day.impressions} seen, ${day.clicks} clicks`}
                >
                  {day.clicks > 0 && (
                    <span
                      className="absolute inset-x-0 bottom-0 rounded-t bg-accent-500"
                      style={{
                        height: `${Math.min(100, (day.clicks / Math.max(day.impressions, 1)) * 100)}%`,
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
            {stats.days.length > 0 && (
              <div className="mt-1 flex justify-between text-[11px] text-fg-muted">
                <span>{formatDate(stats.days[0].day)}</span>
                <span>Today</span>
              </div>
            )}
          </div>
          <p className="text-xs text-fg-muted">
            Counts only, no personal data. A card counts as seen once per visit when at least half
            of it is on screen; numbers update every few minutes.
          </p>
        </div>
      )}
    </Modal>
  );
};

export default CmsStatsModal;
