# syntax=docker/dockerfile:1

# ---- 1) Derleme ----
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Form servisi adresi derleme sırasında siteye gömülür (Render'da ortam değişkeni olarak girilir).
ARG VITE_FORM_ENDPOINT=""
ENV VITE_FORM_ENDPOINT=$VITE_FORM_ENDPOINT
RUN npm run build

# ---- 2) Yayın (nginx, root olmayan kullanıcı) ----
FROM nginxinc/nginx-unprivileged:1.27-alpine
# Render, PORT değişkenini kendisi verir (varsayılan 10000). Yerelde de aynı değer kullanılır.
ENV PORT=10000
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 10000
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -q -O /dev/null "http://127.0.0.1:${PORT}/" || exit 1
