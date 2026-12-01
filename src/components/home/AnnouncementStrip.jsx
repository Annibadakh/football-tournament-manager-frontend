import { ArrowRight, Megaphone } from "lucide-react";
import CmsLink from "@/components/home/CmsLink";

const AnnouncementStrip = ({ announcement }) => {
  if (!announcement) return null;
  return (
    <CmsLink
      link={announcement.link}
      className="flex items-center gap-3 rounded-xl border border-accent-200 bg-accent-50 px-4 py-3 text-sm text-accent-900 dark:border-accent-800 dark:bg-accent-950 dark:text-accent-100"
    >
      <Megaphone className="size-5 shrink-0 text-accent-600" aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="font-semibold">{announcement.title}</span>
        {announcement.body && (
          <span className="text-accent-800 dark:text-accent-200"> · {announcement.body}</span>
        )}
      </span>
      {announcement.link && <ArrowRight className="size-4 shrink-0" aria-hidden="true" />}
    </CmsLink>
  );
};

export default AnnouncementStrip;
