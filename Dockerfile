# Imagen de la aplicacion: se construye UNA vez por commit en GitHub Actions
# y el mismo archivo image.tar se promueve a staging (3001) y produccion (3002).
FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY api ./api
COPY ui ./ui

# Revision exacta que informa /health (el workflow pasa el SHA del commit).
ARG APP_REVISION=sin-revision
ENV APP_REVISION=${APP_REVISION} \
    NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000

USER node
EXPOSE 3000

HEALTHCHECK --interval=10s --timeout=3s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/health || exit 1

CMD ["node", "api/server.js"]
