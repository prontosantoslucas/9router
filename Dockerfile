# syntax=docker/dockerfile:1.7
ARG NODE_IMAGE=node:22-alpine
FROM ${NODE_IMAGE} AS base
WORKDIR /app

FROM base AS builder

RUN apk --no-cache upgrade && apk --no-cache add python3 make g++ linux-headers

COPY package.json ./
# npm 10 (node:22-alpine) crasha com "Cannot read properties of null (reading 'edgesOut')"
# ao resolver vitest 4.x sem lockfile (package-lock.json esta no .gitignore).
# O build do Next nao usa devDependencies (eslint/vitest), entao removemos antes de instalar.
RUN npm pkg delete devDependencies && npm install

COPY . ./

# Instala deps do agente (workspace independente).
# Sem --ignore-scripts: permite que better-sqlite3 compile o addon nativo
# (python3/make/g++ disponíveis neste estágio). O postinstall do agent
# (git submodule update) falha graciosamente com "|| echo" no package.json.
# O COPY acima restaurou o package.json original (com vitest 4.x). Como apps/agent e workspace
# da raiz, o npm resolve a arvore da raiz inteira e cai no mesmo bug do arborist (edgesOut).
# Remove as devDependencies de novo antes de instalar o agente.
RUN npm pkg delete devDependencies && cd apps/agent && npm install --omit=dev --no-audit --no-fund

ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM ${NODE_IMAGE} AS runner
WORKDIR /app

LABEL org.opencontainers.image.title="9router"

ENV NODE_ENV=production
ENV PORT=7860
ENV HOSTNAME=0.0.0.0
ENV NEXT_TELEMETRY_DISABLED=1
ENV DATA_DIR=/app/data

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/custom-server.js ./custom-server.js
COPY --from=builder /app/open-sse ./open-sse
# Next file tracing can omit sibling files; MITM runs server.js as a separate process.
COPY --from=builder /app/src/mitm ./src/mitm
# Ensure all production node_modules (including agent workspace dependencies) are available at runtime
COPY --from=builder /app/node_modules ./node_modules
# Inclui apps/agent/node_modules (googleapis, google-auth-library, @modelcontextprotocol/sdk, telegram, better-sqlite3, ...)
COPY --from=builder /app/apps/agent ./apps/agent
COPY --from=builder /app/runner-start.sh ./runner-start.sh
RUN chmod +x ./runner-start.sh

RUN mkdir -p /app/data /app/data/agent && chown -R node:node /app && \
  mkdir -p /app/data-home && chown node:node /app/data-home && \
  ln -sf /app/data-home /root/.9router 2>/dev/null || true

# Headroom token saver bundled by default (Python proxy, started by the app at boot).
RUN apk --no-cache add python3 py3-pip && \
  (pip3 install --no-cache-dir --break-system-packages "headroom-ai[proxy]" || echo "headroom install skipped")

# ffmpeg — usado pelo agente para processar vídeo (extrair áudio p/ STT e frames p/ visão).
RUN apk --no-cache add ffmpeg || echo "ffmpeg install skipped"

# Fix permissions at runtime (handles mounted volumes)
RUN apk --no-cache upgrade && apk --no-cache add su-exec && \
  printf '#!/bin/sh\nchown -R node:node /app/data /app/data-home 2>/dev/null\nexec su-exec node "$@"\n' > /entrypoint.sh && \
  chmod +x /entrypoint.sh

EXPOSE 7860

ENTRYPOINT ["/entrypoint.sh"]
CMD ["/bin/sh", "/app/runner-start.sh"]
