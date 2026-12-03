FROM node:23-slim

ARG AppVersion="latest"

ENV APP_VERSION=${AppVersion}
ENV PORT=2000
ENV LOG_LEVEL="debug"
ENV TEST_MODE=true

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE ${PORT}
CMD ["node", "bin/index.js"]
