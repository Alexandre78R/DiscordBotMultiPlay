# ========================================
# STAGE 1: Development
# ========================================
FROM node:18-alpine AS development

WORKDIR /app

# Copie package.json et package-lock.json pour le cache Docker
COPY package*.json ./

# Installation complète avec devDependencies
RUN npm install

# Copie tout le code source
COPY . .

# Copier seulement le .env si présent
COPY .env* ./

# Générer Prisma client
RUN npx prisma generate

# Expose port NestJS
EXPOSE 3001

# Commande par défaut pour dev
CMD ["npm", "run", "start:dev"]

# ========================================
# STAGE 2: Production
# ========================================
FROM node:18-alpine AS production

WORKDIR /app

COPY package*.json ./

# Install only prod dependencies
RUN npm ci --only=production

COPY . .

# Copier .env prod si existant
COPY .env* ./

# Build de l'application
RUN npm run build

# Génération du client Prisma pour prod
RUN npx prisma generate

EXPOSE 3001

CMD ["node", "dist/main.js"]