// Mirrors the backend CMS constants (TINYINT kinds and target scopes)
export const CMS_KIND = Object.freeze({ POSTER: 1, ANNOUNCEMENT: 2, AD: 3 });

export const CMS_KIND_LABEL = Object.freeze({
  [CMS_KIND.POSTER]: "Poster",
  [CMS_KIND.ANNOUNCEMENT]: "Announcement",
  [CMS_KIND.AD]: "Sponsored",
});

export const CMS_KIND_HELP = Object.freeze({
  [CMS_KIND.POSTER]: "Big image in the banner at the top of the home page (up to 5 rotate)",
  [CMS_KIND.ANNOUNCEMENT]: "A short line in the strip under the banner (the newest one shows)",
  [CMS_KIND.AD]: "A 'Sponsored' card between sections, linking to the advertiser (up to 2)",
});

export const CMS_TARGET_SCOPE = Object.freeze({ STATE: 1, DISTRICT: 2, CITY: 3 });

export const CMS_TARGET_SCOPE_LABEL = Object.freeze({
  [CMS_TARGET_SCOPE.STATE]: "State",
  [CMS_TARGET_SCOPE.DISTRICT]: "District",
  [CMS_TARGET_SCOPE.CITY]: "City",
});

export const CMS_STATUS = Object.freeze({
  LIVE: "live",
  SCHEDULED: "scheduled",
  PAUSED: "paused",
  EXPIRED: "expired",
});

export const CMS_STATUS_LABEL = Object.freeze({
  [CMS_STATUS.LIVE]: "Live",
  [CMS_STATUS.SCHEDULED]: "Scheduled",
  [CMS_STATUS.PAUSED]: "Paused",
  [CMS_STATUS.EXPIRED]: "Expired",
});

export const CMS_STATUS_BADGE = Object.freeze({
  [CMS_STATUS.LIVE]: "success",
  [CMS_STATUS.SCHEDULED]: "info",
  [CMS_STATUS.PAUSED]: "warning",
  [CMS_STATUS.EXPIRED]: "neutral",
});

export const FEED_SECTION = Object.freeze({
  live: { title: "Live & ongoing", emptyNear: "Ongoing tournaments" },
  upcoming: { title: "Upcoming tournaments", emptyNear: "Upcoming tournaments" },
  completed: { title: "Recently completed", emptyNear: "Recently completed" },
  players: { title: "Top players", emptyNear: "Top players" },
});

export const POSTER_ROTATE_MS = 6000;
export const HOME_LOCATION_STORAGE_KEY = "maidaan.homeLocation";
