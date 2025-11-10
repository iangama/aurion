FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
# Instale TAMBÉM devDependencies (sem --omit=dev), pois rodamos "vite" em dev
RUN npm install
COPY . .
EXPOSE 5173
CMD ["npm","run","dev","--","--host"]
