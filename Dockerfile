FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund
COPY scripts/build-static.cjs ./scripts/build-static.cjs
COPY *.html ./
COPY study-worker.js ./
COPY assets ./assets
ARG APP_BUILD_SHA
RUN APP_BUILD_SHA="$APP_BUILD_SHA" npm run build

FROM node:24-bookworm-slim AS runtime
ENV NODE_ENV=production PORT=8080
WORKDIR /app
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./public
COPY --from=build --chown=node:node /app/assets/study-library.js /app/assets/guide-learning.js /app/assets/study-annotations.js ./assets/
COPY --chown=node:node server ./server
USER node
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s CMD node -e "fetch('http://127.0.0.1:8080/healthz').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"
CMD ["node", "server/app.cjs"]
