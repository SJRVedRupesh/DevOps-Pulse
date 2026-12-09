
FROM node:22-alpine AS dependencies

WORKDIR /app

COPY package.json package-lock.json ./
COPY backend/package.json ./backend/package.json
COPY frontend/package.json ./frontend/package.json

RUN npm ci

FROM dependencies AS build

COPY backend ./backend

RUN npm run build --workspace=backend

FROM node:22-alpine AS production

ENV NODE_ENV=production
WORKDIR /app

COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=build /app/backend/package.json ./backend/package.json
COPY --from=build /app/backend/dist ./backend/dist

WORKDIR /app/backend

RUN mkdir -p .data

EXPOSE 5000

CMD ["node", "dist/server.js"]
