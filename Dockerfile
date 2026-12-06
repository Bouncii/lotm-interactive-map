# The atlas is a static site: Node builds it, then a non-root nginx serves the files.
# BASE_PATH is the URL path it is served under (default: the root), e.g. /interactive-map/.
# UMAMI_URL and UMAMI_WEBSITE_ID, both optional, turn on audience measurement.

FROM node:22-alpine AS build
ARG BASE_PATH=/
ARG UMAMI_URL=
ARG UMAMI_WEBSITE_ID=
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN BASE_PATH="$BASE_PATH" UMAMI_URL="$UMAMI_URL" UMAMI_WEBSITE_ID="$UMAMI_WEBSITE_ID" npm run build

FROM nginxinc/nginx-unprivileged:alpine
ARG BASE_PATH=/
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html${BASE_PATH}
EXPOSE 8080
