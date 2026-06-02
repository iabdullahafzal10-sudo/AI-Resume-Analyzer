# Build Stage
FROM node:20-alpine AS builder
WORKDIR /app

# Install dependencies first (better Docker caching)
COPY package*.json ./
RUN npm ci

# Copy the rest of the frontend files
COPY . .

# Build the Next.js production package
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# Production Runner Stage
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV NEXT_TELEMETRY_DISABLED=1

# Expose production Next.js port
EXPOSE 3000

# Copy necessary files from the builder stage
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/node_modules ./node_modules

# Start Next.js in production mode
CMD ["npm", "run", "start"]
