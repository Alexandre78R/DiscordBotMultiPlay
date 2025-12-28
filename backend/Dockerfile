# ========================================
# STAGE 1: Development
# ========================================
FROM node:18-alpine AS development

WORKDIR /app

# Copie uniquement package.json et package-lock.json d'abord (cache Docker)
COPY package*.json ./

# Installation de toutes les dépendances (y compris devDependencies)
RUN npm install

# ✅ Important : N'installez PAS @nestjs/cli globalement, 
# il doit être dans devDependencies du package.json

# Copie tout le reste du code
COPY . .

# Expose le port
EXPOSE 3001

# ✅ La commande par défaut (sera override par docker-compose)
CMD ["npm", "run", "start:dev"]

# ========================================
# STAGE 2: Production (optionnel)
# ========================================
FROM node:18-alpine AS production

WORKDIR /app

COPY package*.json ./

# En production, on installe seulement les dépendances de prod
RUN npm ci --only=production

COPY . .

# Build de l'application
RUN npm run build

EXPOSE 3001

# CMD ["node", "dist/main.js"]
CMD ["npm", "run", "start:dev"]