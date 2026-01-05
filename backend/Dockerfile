# ========================================
# STAGE 1: Development
# ========================================
FROM node:18-alpine AS development

# 📂 Set working directory
WORKDIR /app

# Copie package.json et package-lock.json pour le cache Docker
COPY package*.json ./

# Installation complète avec devDependencies
RUN npm install

# Copie le reste du code
COPY . .

# ⚡ Générer Prisma client après copie
RUN npx prisma generate

# Expose port NestJS
EXPOSE 3001

# Commande par défaut pour dev (override possible via docker-compose)
CMD ["npm", "run", "dev:full"]

# ========================================
# STAGE 2: Production
# ========================================
FROM node:18-alpine AS production

WORKDIR /app

# Copie package.json et package-lock.json
COPY package*.json ./

# Install only prod dependencies
RUN npm ci --only=production

# Copie tout le reste du code
COPY . .

# Build de l'application
RUN npm run build

# Génération du client Prisma pour prod
RUN npx prisma generate

# Expose port NestJS
EXPOSE 3001

# Commande par défaut prod
CMD ["node", "dist/main.js"]