# Base Node
FROM node:20-alpine

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm install --legacy-peer-deps

COPY . .

ARG NODE_ENV=development
ENV NODE_ENV=${NODE_ENV}

CMD ["/bin/sh", "-c", "if [ \"$NODE_ENV\" = \"production\" ]; then npm run build && node dist/main.js; else npm run dev; fi"]