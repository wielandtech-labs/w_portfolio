# syntax=docker/dockerfile:1

FROM node:24-alpine AS build
# Fonts for rasterising the SVG covers into Open Graph PNGs (sharp/librsvg).
RUN apk add --no-cache fontconfig font-inter font-jetbrains-mono
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run check && npm run build

FROM nginxinc/nginx-unprivileged:1.31.7-alpine
# nginx-unprivileged tags lag Alpine security fixes (1.31.7-alpine, built
# 2026-10-19, ships vulnerable brotli-libs, libexpat and libxml2), so upgrade
# every Alpine package. CI's registry build cache reuses this layer until the
# base tag or this line changes: to pick up newer Alpine fixes in between,
# edit the line (e.g. the date below) to force a rebuild. Upgraded: 2026-12-01.
USER root
RUN apk upgrade --no-cache
USER 101
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
