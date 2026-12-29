FROM postgres:18.0-alpine

RUN apk add --no-cache nodejs npm

WORKDIR /usr/src/app

COPY package.json .
RUN npm install --omit=dev

COPY index.js .

CMD ["node", "index.js"]