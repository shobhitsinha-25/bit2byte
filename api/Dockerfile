
# ==========================================
# Stage 1: Build
# ==========================================
FROM node:24-bookworm-slim AS builder

WORKDIR /app

# Install dependencies, including development dependencies
COPY package*.json ./
RUN npm ci

# Copy application source
COPY . .

# Generate Prisma client and compile TypeScript.
# A temporary URL is sufficient for Prisma client generation.
RUN DATABASE_URL="postgresql://docker:docker@localhost:5432/bit2byte" npm run build


# ==========================================
# Stage 2: Production
# ==========================================
FROM node:24-bookworm-slim AS production

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

# Install production dependencies only
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy compiled application, including generated Prisma client
COPY --from=builder --chown=node:node /app/dist ./dist

# Run as non-root user
USER node

EXPOSE 5000

# Container health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:5000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "dist/server.js"]
