# ========================================
# STAGE 1: Development
# ========================================
FROM node:18-alpine AS development

WORKDIR /app

COPY package*.json ./
RUN npm ci

# COPIE PRISMA AVANT pour cache optimal
COPY prisma ./prisma/
RUN npx prisma generate

COPY . .
COPY .env* ./
COPY data data
COPY scripts scripts
EXPOSE 3001
CMD ["npm", "run", "start:dev"]

# ========================================
# STAGE 2: Production  
# ========================================
FROM node:18-alpine AS production

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY prisma ./prisma/
RUN npx prisma generate

COPY . .
RUN npm run build
COPY .env* ./

EXPOSE 3001
CMD ["node", "dist/main.js"]
