FROM node:24-bookworm-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev && mkdir -p /data && chown node:node /data
COPY server.mjs course.json ./
COPY public/ public/
USER node
ENV DB_PATH=/data/mapper.sqlite
EXPOSE 3000
CMD ["node","server.mjs"]
