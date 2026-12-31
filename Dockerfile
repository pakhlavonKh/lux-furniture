# Frontend Dockerfile (Vite React + Nginx)
FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# Public address of the site: canonical links, sitemap.xml, link previews.
ARG VITE_SITE_URL=https://manaku.uz
# The API is proxied by nginx on the same domain (nginx.conf), so its address stays empty.
ENV VITE_SITE_URL=$VITE_SITE_URL VITE_API_URL=

# Build Vite React SPA
RUN npm run build

# Production Nginx stage
FROM nginx:alpine

# Remove default nginx html files
RUN rm -rf /usr/share/nginx/html/*

# Copy built frontend assets
COPY --from=build /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
