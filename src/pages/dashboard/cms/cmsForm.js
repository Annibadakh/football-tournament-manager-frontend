import { CMS_KIND } from "@/constants/home.constants";

// <input type="datetime-local"> works in the browser's local time; the API takes ISO strings
const pad = (value) => String(value).padStart(2, "0");

export const toLocalInput = (iso) => {
  if (!iso) return "";
  const date = new Date(iso);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export const fromLocalInput = (value) => (value ? new Date(value).toISOString() : null);

export const emptyCmsForm = (kind = CMS_KIND.POSTER) => ({
  kind,
  title: "",
  body: "",
  imageKey: null,
  imagePreview: null,
  ctaLabel: "",
  link: "",
  advertiser: "",
  startsAt: "",
  endsAt: "",
  sortOrder: "0",
  isActive: true,
  targets: [],
});

export const formFromItem = (item) => ({
  kind: item.kind,
  title: item.title,
  body: item.body ?? "",
  imageKey: item.imageKey,
  imagePreview: item.imageUrl,
  ctaLabel: item.ctaLabel ?? "",
  link: item.linkInput ?? "",
  advertiser: item.advertiser ?? "",
  startsAt: toLocalInput(item.startsAt),
  endsAt: toLocalInput(item.endsAt),
  sortOrder: String(item.sortOrder ?? 0),
  isActive: item.isActive,
  // place.id is the place uuid the API needs back
  targets: item.targets.map((target) => ({
    scope: target.scope,
    name: target.name,
    placeId: target.place?.id,
  })),
});

// Form state → API body (create sends kind; edit never changes it)
export const toCmsPayload = (form, { isNew }) => ({
  ...(isNew && { kind: form.kind }),
  title: form.title.trim(),
  body: form.body.trim() || null,
  imageKey: form.imageKey,
  ctaLabel: form.ctaLabel.trim() || null,
  link: form.link.trim(),
  advertiser: form.kind === CMS_KIND.AD ? form.advertiser.trim() || null : null,
  ...(form.startsAt && { startsAt: fromLocalInput(form.startsAt) }),
  endsAt: fromLocalInput(form.endsAt),
  sortOrder: Number.parseInt(form.sortOrder, 10) || 0,
  isActive: form.isActive,
  targets: form.targets
    .filter((target) => target.placeId)
    .map(({ scope, placeId }) => ({ scope, placeId })),
});
