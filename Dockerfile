FROM node:24-bookworm-slim AS build
WORKDIR /app
RUN apt-get update \
    && apt-get install -y --no-install-recommends python3-venv \
    && rm -rf /var/lib/apt/lists/*
ENV PATH="/opt/render/bin:${PATH}"
COPY scripts/requirements.txt ./scripts/requirements.txt
RUN python3 -m venv /opt/render \
    && python -m pip install --no-cache-dir -r scripts/requirements.txt
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund
COPY scripts/*.py scripts/build-static.cjs ./scripts/
COPY *.md ./
COPY study-worker.js ./
COPY assets ./assets
RUN npm run build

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
