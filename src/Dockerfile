# Use Node image
FROM node:20-slim as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Use an Nginx server to serve the build
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html