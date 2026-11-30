# One image recipe for the whole stack: `docker compose up` builds the targets it needs.

FROM node:22-slim AS deps
ENV HUSKY=0 CI=true PNPM_HOME=/pnpm PATH=/pnpm:$PATH
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/contracts/package.json packages/contracts/
RUN pnpm install --frozen-lockfile
COPY . .

# ---- web: build the dashboard, then serve it with nginx on :3000 ----
FROM deps AS web-build
# Baked in at build time. The browser reaches the API through nginx on the same origin.
ARG VITE_API_MODE=auto
ARG VITE_API_BASE_URL=http://localhost:3000/api
ENV VITE_API_MODE=$VITE_API_MODE VITE_API_BASE_URL=$VITE_API_BASE_URL
RUN pnpm --filter @haalchaal/web exec vite build

FROM nginx:1.27-alpine AS web
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=web-build /app/apps/web/dist /usr/share/nginx/html
EXPOSE 3000

# ---- api: the Hono server on :8787 ----
FROM deps AS api
WORKDIR /app/apps/api
ENV NODE_ENV=production PORT=8787
EXPOSE 8787
CMD ["node_modules/.bin/tsx", "src/server.ts"]
