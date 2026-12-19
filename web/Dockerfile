# Builds the website, then puts the finished files in the Caddy image that serves them.
# It's built from the main folder, because the website uses the extension's list of categories.
FROM node:24-slim AS build
WORKDIR /sealscroll/web
COPY web/package.json web/package-lock.json ./
RUN npm ci
COPY extension/categories.js ../extension/
COPY web .
RUN npm run build

FROM caddy:2
COPY --from=build /sealscroll/web/dist /srv/web
