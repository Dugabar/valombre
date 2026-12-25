FROM node:22-alpine
WORKDIR /app
COPY server/package*.json server/
RUN cd server && npm ci --omit=dev
COPY server/server.js server/
COPY www www
RUN mkdir /donnees && chown node /donnees
USER node
ENV PORT=8080 DONNEES=/donnees
VOLUME /donnees
EXPOSE 8080
CMD ["node", "server/server.js"]
