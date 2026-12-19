# Builds the website, then puts the finished files in the Caddy image that serves them.
FROM node:24-slim AS build
WORKDIR /web
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM caddy:2
COPY --from=build /web/dist /srv/web
