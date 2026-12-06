# The atlas is a static site: Node builds it, then a non-root nginx serves the files.
# BASE_PATH is the URL path it is served under (default: the root), e.g. /interactive-map/.

FROM node:22-alpine AS build
ARG BASE_PATH=/
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN BASE_PATH="$BASE_PATH" npm run build

FROM nginxinc/nginx-unprivileged:alpine
ARG BASE_PATH=/
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html${BASE_PATH}
EXPOSE 8080
