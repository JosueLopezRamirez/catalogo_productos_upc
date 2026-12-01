FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ENV PORT=3001
EXPOSE 3001

CMD ["sh", "-c", "npm run migration:run && npm run seed && npm run start:dev"]
