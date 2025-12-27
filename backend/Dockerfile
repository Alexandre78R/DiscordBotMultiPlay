# =====================
# Étape 1 : Builder
# =====================
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./

# Installer dépendances
RUN npm install --frozen-lockfile

# Installer Nest CLI globalement
RUN npm install -g @nestjs/cli

COPY . .

# Build prod pour dist
RUN npx nest build

# =====================
# Étape 2 : Runner
# =====================
FROM node:20-alpine AS runner

WORKDIR /app

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/src ./src 

ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}
ENV PORT=3001

EXPOSE 3001

# Installer ts-node-dev uniquement pour dev
RUN npm install --save-dev ts-node-dev

# CMD dev / prod
CMD if [ "$NODE_ENV" = "development" ]; then \
      npx ts-node-dev --respawn --transpile-only --ignore-watch node_modules ./src/main.ts; \
    else \
      node dist/main.js; \
    fi