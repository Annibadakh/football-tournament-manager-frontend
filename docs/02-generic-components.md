# Generic Components

Shared, reusable UI building blocks live in `src/components/ui/` (layout pieces in `src/components/layout/`).
**Status:** all P1 components are built (Phase 0). Phase 1 added `Avatar`, `Textarea` and `PhoneInput`, plus the `useForm` hook (plain React state; no form library). Phase 2 added `PlaceSearch` (Google Places via our API), `Switch`, `Tabs`, `ImageUploadField` (+ `useImageUpload`), and the domain components `TournamentCard` and `TournamentStatusBadge`. Try them at `/dev/components` (dev builds only), and the dashboard shell at `/dev/dashboard`.
Form controls share `FieldWrapper` (label + bordered box + error/helper text). The table pairs `DataTable` with the `useServerTable()` hook.
Every screen composes these instead of re-styling raw HTML elements.

**Rules for all components**
- Styling uses Tailwind only, with theme tokens (`bg-primary`, `text-secondary`, …). No inline style objects except for dynamic values.
- Icons come from lucide-react only.
- Every component accepts `className` (merged last) and forwards other native props (`...rest`).
- Form controls share one contract. They take `name`, `label`, `value`, `onChange(name, value)`, `error`, `required`, `disabled` and `helperText`, so they plug straight into the shared form `handleChange` and the zod error map.
- Accessibility: every control has a `label`/`htmlFor` pair, `aria-invalid` plus `aria-describedby` when there is an error, keyboard support for Modal/Select/Tabs, and focus rings.
- Each component lives in its own file and has a default export.

> Reference: the Dnyanganga Education frontend (`src/Dashboard/Generic/`): Button, TextField, SelectField, CustomSelect,
> CustomMultiSelect, DateField, DataTable, Pagination, ImagePreview, ImageViewerModal. We follow those patterns and clean them up.

**Priority:** P1 = build first, as the foundation for all forms and lists. P2 = build when the first feature needs it. P3 = build as development goes.

## Actions
| Component | Priority | Key props / behaviour |
|---|---|---|
| **Button** | P1 | `variant` (`primary, secondary, success, danger, warning, outline, ghost`), `size` (`sm, md, lg`), `type="button"` by default, `loading` (spinner overlay, keeps the button's width, disables it), `disabled`, `fullWidth`, `startIcon`, `endIcon` |
| **IconButton** | P2 | Icon-only button for table row actions. Required `aria-label`, plus `variant`, `size`, `loading` and a tooltip `title` |

## Form controls
| Component | Priority | Key props / behaviour |
|---|---|---|
| **FormInput** | P1 | Label and input combined into one design unit, with an error message below. Props: `type`, `placeholder`, `startIcon`, `endIcon`, plus a password show/hide toggle when `type="password"` |
| **Textarea** | P2 | Same contract as FormInput, plus `rows` and an optional `maxLength` counter |
| **Select** | P1 | Single select. Props: `options=[{ label, value }]`, `placeholder`, `searchable` (filters options client-side), `clearable`, `loading`. Custom dropdown, keyboard navigable |
| **MultiSelect** | P3 | Same as Select, but the value is an array and selected items show as chips |
| **SearchInput** | P1 | Search icon, clear (X) button and a **debounced** `onSearch(value)` (default 400 ms). It drives the server-side search in DataTable |
| **Checkbox / Switch** | P2 | Boolean control (`checked`, `onChange(name, bool)`). Switch is used for toggles such as team approval |
| **RadioGroup** | P3 | `options` plus single value, for example the tournament type |
| **DateInput / TimeInput** | P2 | Native date and time inputs. The value is an ISO string, and date-fns formats it for display. Props: `min`, `max` |
| **FileUpload / ImageUpload** | P2 | Pick or drag an image, preview it, validate type and size on the client, show upload progress. Returns a `File` (the backend processes it with sharp) |
| **FormSection / FormGrid** | P2 | Layout helpers: a titled section, and a responsive 1–3 column grid for forms |

## Data display
| Component | Priority | Key props / behaviour |
|---|---|---|
| **DataTable** | P1 | Wraps TanStack Table in **server-side** mode (`manualPagination`, `manualSorting`, `manualFiltering`). Props: `columns`, `data`, `total`, `state`, `onStateChange` (page, pageSize, sorting, search), `loading` (skeleton rows), `emptyState`, `toolbar` slot (SearchInput plus filters), and row actions. Sticky header, horizontal scroll on mobile |
| **Pagination** | P1 | Used by DataTable. Shows page numbers, prev/next, a page-size select and "Showing x–y of total" |
| **Card** | P1 | Container with optional `header`, `title`, `actions` and `footer`. Used for tournament, team, match and stats cards |
| **StatCard** | P3 | Dashboard KPI tile: icon, label, value (formatted with `Intl.NumberFormat`) and an optional trend |
| **Badge** | P1 | `variant` (`success, danger, warning, info, neutral, live`) and `size`. Used for match status (`live` variant pulses), approval status and stage. Includes a `statusToVariant` map helper |
| **Avatar** | P2 | Shows the image, or initials when there is none. Sizes: team logo, player photo |
| **Tabs** | P2 | Controlled tabs (`items`, `value`, `onChange`) for match details, team page and similar screens |
| **EmptyState** | P1 | Icon, title, description and an optional action button |
| **ScoreBoard** | P3 | Domain component: team logos and names, score, status badge and match clock. Shared by the live page and the scorer dashboard |

## Feedback & overlays
| Component | Priority | Key props / behaviour |
|---|---|---|
| **Loader** | P1 | Brand loaders built on the logo (`BrandLoader`, `variant` `lap` or `juggle`, `size`, `label`): **`PageLoader`** = "lap of honour" (the ball rolls round the centre circle, pauses at the top, repeats) for route and page loads; **`SectionLoader`** = "keepy-uppy" (the ball bounces on the M) for a card or tab loading its data (`className` sets the height, default `min-h-40`). The **first-open splash** ("kick-off": the M draws itself, then the ball drops in; logo only, no wordmark) is plain HTML/CSS in `#splash` in `index.html` (outside `#root`), so it shows before the JavaScript arrives. It covers the app until the first page is ready (no `PageLoader` or `SectionLoader` on screen; both carry `data-app-loader`) **and** it has shown for at least 3 s, so a first visit shows one loader only. If loading takes longer than 3 s it leaves as soon as the page is ready; after 12 s it leaves anyway. See `src/utils/splash.js`. `Spinner` (inline, `size`) stays for buttons and other small spots; `Skeleton` stays for text lines and table rows. With reduced motion the brand loaders stop moving and only fade |
| **Modal** | P1 | `open`, `onClose`, `title`, `size` (`sm, md, lg, full`), `footer`. Rendered through a portal, closes on Esc or overlay click (configurable), traps focus and locks body scroll |
| **FormModal** | P1 | Modal with a `<form>` body and Cancel/Submit footer: `title`, `submitText`, `submitVariant`, `isSubmitting`, `onSubmit`, `size`. Used by all create/edit dialogs |
| **DropdownPortal** | P1 | Renders a dropdown panel on `<body>` with fixed positioning measured from `anchorRef`, so Select and PlaceSearch panels are not clipped by modals or scroll containers. Click-outside checks must include its `panelRef` |
| **ConfirmDialog** | P1 | Built on Modal: `title`, `message`, `confirmText`, `variant="danger"`, `loading`, `onConfirm`. Replaces `window.confirm` |
| **Toaster** | P1 | sonner `<Toaster />` mounted once in `App`. The API wrapper triggers toasts (see 03) |
| **Tooltip** | P3 | Hover or focus hint for icon buttons |
| **ErrorBoundary** | P2 | Catches render errors and shows a fallback with a "Reload" button |

## Layout & navigation
| Component | Priority | Key props / behaviour |
|---|---|---|
| **PublicLayout** | P1 | Header, `<Outlet />` and Footer for the public pages |
| **DashboardLayout** | P1 | Header, collapsible Sidebar (links filtered by role) and `<Outlet />` |
| **PageHeader** | P1 | Page title, optional breadcrumb or subtitle, and an actions slot (for example an "Add Team" button) |
| **RoleRoute** | P1 | Route guard: `allowedRoles`. Redirects to `/login` when there is no session and to an unauthorized page when the role is wrong |

## Team domain components (`components/team`)
`TeamStatusBadge`, `PlayerPicker` (search verified players), `PersonField` (verified player or guest by email), `PositionSelect` (limited to the player's own positions), `SquadList`, and the modals `TeamRequestModal`, `AddTeamModal`, `InvitePlayerModal`, `EditPlayerModal`, `RejectRequestModal`, `StaffInviteModal`.

## Payment components (`components/payment`)
`PaymentCard` (fee breakdown, Pay via Razorpay Checkout, failure notice, receipts), `PaymentStatusBadge`, `ReceiptActions` (View opens the PDF in a new tab; Download saves `<receipt no>.pdf`; both fetch with the auth header) and `OfflinePaymentModal`. Checkout is loaded on demand by `utils/razorpay`.

## Match components (`components/match`)
`MatchRow` (teams or placeholders, score or "v", IST kick-off, ground, group; optional actions slot), `MatchList` (grouped by round or IST date), `BracketView` (rounds as columns, horizontal scroll, third place), `MatchStatusBadge`, `TeamMatchesCard`. Times are shown and entered in IST through `utils/match` (`formatKickoff`, `toIstInputValue`, `fromIstInputValue`). `Select` takes `ariaLabel` when it has no visible label.

## Live components
`LiveScoreboard` (teams, score, running clock via `useMatchClock`, status, "on penalties"), `EventTimeline` (home left / away right, period dividers, assists, second-yellow reds), `StandingsTable` (P W D L GF GA GD Pts + form, qualifiers highlighted), `LeadersList`. Hooks: `useMatchClock` (ticks every second, corrects device time with `serverTime`/`receivedAt`) and `useLiveMatch` (polls `/live?since=version` every 10 s while live; replace with Socket.IO later).

## Stream components (`components/stream`)
`StreamPlayer` (privacy-enhanced YouTube embed with a Watch on YouTube link; thumbnail + button when the channel blocks embedding) and `StreamThumb` (selectable tile with status, time or match).

## Profile components (`components/profile`) and sharing
`PlayerLink` (links verified players to their profile; guests stay plain text), `AwardsList` (winner or tournament line, optional actions), `AwardIcon`, `TeamStatsCard`. `ShareButton` (ui): native share sheet on phones, WhatsApp / Copy link menu on desktop.

## Notification components (`components/notification`)
`NotificationBridge` (mounted once inside the router: opens the Socket.IO connection for a verified user, puts pushes in the `notifications` store slice with a toast, and re-reads the unread count on (re)connect and when the tab becomes visible), `NotificationBell` (header bell with an unread badge (99+) and a dropdown of the newest 8, "Mark all as read", "See all"; full width under the header on phones), `NotificationItem` (icon per type, title, body, relative time, unread dot). Hooks: `useNotificationFeed` (API list + newer pushes + local read state) and `useOpenNotification` (marks read once, then follows the link). The `/dashboard/notifications` page has All / Unread tabs, "Load older" paging and the **Email me about** switches.

`services/realtime.js` holds the one shared Socket.IO connection (`getSocket`, opened on first use; visitors connect without a token). `useLiveMatch` watches scheduled and live matches over it (`match:watch` → instant `match:update`), applies only newer versions, and falls back to polling (10 s without the socket, 60 s with it). It returns `[match, replace, isInstant]`.

On phones the dashboard header hides the theme switch (like the public header); it's in the account menu instead.

## Home components (`components/home`)
`LocationChooser` ("Near Kopargaon ▾": cities that have tournaments, "Use my location", All India; remembered on the device by `useHomeLocation`, which starts from a signed-in player's profile city), `PosterCarousel` (scroll-snap swipe, arrows, dots, 6 s auto-advance that pauses on hover/focus/hidden tab/reduced motion; image above the text on phones, text over the image on larger screens), `AnnouncementStrip`, `FeedSection` (title, "Within 50 km of …" / "across India", horizontal row, See all), `FeedTournamentCard` (Live / Registration open badges, distance, champion), `FeedPlayerCard`, `SponsoredCard` (labelled Sponsored, opens the API click counter in a new tab with `rel="sponsored noopener"`, reports one impression when half visible), `CmsLink` (app pages in-app, other sites in a new tab). Admin: `pages/dashboard/cms` (Home content list, form with `TargetPicker`, ad report).

## App install & offline (PWA)
`vite-plugin-pwa` builds the manifest (name, Maidaan green, `public/icons/*`: 192/512, maskable 512, Apple touch icon) and a service worker that precaches the app shell (about 1 MB). Fonts, the error-monitoring SDK and the photo compressor are cached on first use. **API responses are never cached.** `src/pwa.js` registers it in production builds and shows "A new version of Maidaan is ready → Reload" instead of switching silently. `OfflineBanner` (fixed, bottom) shows while offline; `LoadFailedState` (Try again) replaces "nothing found" when a list fails to load. `InstallAppButton` (footer and account menu) appears when the browser offers installation (`useInstallPrompt`); on iPhone people use Share → Add to Home Screen.

## Error monitoring
`utils/monitoring.js`: loads `@sentry/react` only when `VITE_SENTRY_DSN` is set; `reportError()` (used by `ErrorBoundary`), user = public id only; query strings, invite tokens and console breadcrumbs are stripped.

More components will be added as features need them. Update this file when one is added or its API changes.
