# Maidaan web app: built once, served by Caddy (which also proxies the API in deploy/)
FROM public.ecr.aws/docker/library/node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Vite bakes these in at build time
ARG VITE_API_URL
ARG VITE_SENTRY_DSN=""
ARG VITE_APP_ENV=production
ARG VITE_APP_VERSION=dev
RUN test -n "$VITE_API_URL" || (echo "VITE_API_URL build arg is required" && exit 1)
RUN npm run build

FROM public.ecr.aws/docker/library/caddy:2-alpine
COPY --from=build /app/dist /srv
# Standalone default (single-page app); the deploy stack mounts its own Caddyfile
COPY Caddyfile.static /etc/caddy/Caddyfile
