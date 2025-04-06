FROM node:19

WORKDIR /usr/src/app

COPY package*.json ./
RUN npm install && npm rebuild bcrypt --build-from-source

COPY . .
CMD ["npx", "nodemon", "src/index.js"]
EXPOSE 3001