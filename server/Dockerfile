FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY src ./src
COPY tests ./tests
COPY .env.example ./.env.example

RUN mkdir -p uploads/notes uploads/avatars && chown -R node:node /app

USER node

ENV NODE_ENV=production
EXPOSE 5000

CMD ["npm", "start"]
