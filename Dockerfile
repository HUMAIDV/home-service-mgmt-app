# FROM node:22-alpine

# WORKDIR /app

# COPY ./server ./

# RUN npm install

# CMD [ "node", "index.js" ]

FROM node:22-alpine

WORKDIR /app

COPY ./server/package*.json ./

RUN npm install

COPY ./server .

EXPOSE 8000

CMD [ "node", "index.js" ]

# # Stage 1: Build the React/Vite client
# FROM node:22-alpine AS client-builder
# WORKDIR /client
# COPY ./client/package*.json ./
# RUN npm install
# COPY ./client .
# RUN npm run build

# # Stage 2: Set up the Express server + copy built client into /app/public
# FROM node:22-alpine
# WORKDIR /app
# COPY ./server/package*.json ./
# RUN npm install
# COPY ./server .
# COPY --from=client-builder /client/dist ./public

# EXPOSE 8000
# CMD ["node", "index.js"]
