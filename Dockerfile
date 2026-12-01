# syntax=docker/dockerfile:1
# ByMyself in a single container (CLAUDE.md): Express serves the built app and the ByMyself API on $PORT.
# Render (Docker runtime) sets PORT and RENDER=true and terminates HTTPS at its proxy (NFR-18); on Render the
# per-client limit uses Cloudflare's client address header, elsewhere the app trusts one proxy (NFR-19).
# The Gemini key is never built into the image: set GEMINI_API_KEY and GEMINI_MODEL as environment
# variables at run time (NFR-08). .dockerignore keeps .env out of the build context.

# ---------- Build: the app (dist/) and the server bundle (dist-server/) ----------
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# ---------- Runtime: production dependencies, the build and the legal base only ----------
FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
COPY --from=build /app/dist-server ./dist-server
COPY data/base-legal.json ./data/base-legal.json

# Run as the unprivileged user that comes with the Node image.
USER node

# Documentation only: Render injects PORT (10000 by default); locally it defaults to 3000.
EXPOSE 3000

# Container health check; on Render, set the Health Check Path to /api/saude.
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT:-3000}/api/saude" > /dev/null || exit 1

CMD ["node", "dist-server/index.js"]
