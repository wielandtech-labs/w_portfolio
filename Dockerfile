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
# nginx-unprivileged's newest tag (1.31.7-alpine, built 2026-10-19) ships
# brotli-libs 1.2.0-r1 (CVE-2026-111497, fixed in 1.2.1-r0). Drop these three
# lines once a rebuilt tag carries the fix.
USER root
RUN apk upgrade --no-cache brotli-libs
USER 101
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
