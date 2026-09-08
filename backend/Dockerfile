# backend/Dockerfile
FROM node:20-alpine AS base

# Install OpenSSL for Prisma
RUN apk add --no-cache openssl libc6-compat

WORKDIR /app

# Install dependencies based on lockfile
COPY package*.json ./
COPY prisma ./prisma/

RUN npm ci --omit=dev && npm install prisma@5.22.0

# Generate Prisma Client
RUN npx prisma generate

# Copy application source code
COPY . .

# Expose backend port
EXPOSE 5001

# Create startup entrypoint script
RUN printf '#!/bin/sh\necho "Applying database schema..."\nnpx prisma db push --skip-generate\necho "Starting backend server..."\nexec node src/server.js\n' > /app/docker-entrypoint.sh && \
    chmod +x /app/docker-entrypoint.sh

CMD ["/app/docker-entrypoint.sh"]
