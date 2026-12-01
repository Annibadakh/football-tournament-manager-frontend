# Phase 9: Home feeds & CMS (frontend)

Backend plan, decisions and API: `football-tournament-manager-backend/docs/plans/phase-9-home-feeds-cms.md`.

- **Home page** (`/`): "Football near you" with the location chooser, poster carousel, announcement strip, the four rows (Live & ongoing, Upcoming, Recently completed, Top players) and Sponsored cards after the 1st and 3rd rows. A row with nothing nearby says it is showing all of India. With nothing to feature at all, the welcome page shows instead. "Couldn't load" + Try again on errors.
- **Location**: remembered on the device; first visit uses a signed-in player's profile city, otherwise All India. The city list comes from `/home/cities` (cities with public tournaments), so visitors can choose without the signed-in Places search.
- **Home content** (`/dashboard/home-content`, admins): status tabs and type filter, create/edit (type, title, text, image upload, link, button text, advertiser, targets by city/district/state, start/end, order, active), pause/resume, delete, and a 30-day report for sponsored cards.

Tests: home page (profile city default, all-India default, ad placement, welcome, error), sponsored card (link, rel, one impression), helpers (location params, date inputs, form → API). Browser: admin creates a poster (upload, link, city target) and a sponsored card through the UI; a visitor picks Kopargaon and sees them with the rows; the sponsored card counts the click and opens the advertiser; the poster opens the tournament; phone (dark) has no sideways scroll; the report shows views, clicks and click rate.
