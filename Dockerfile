# syntax=docker/dockerfile:1

FROM node:24-alpine AS base
WORKDIR /app
RUN corepack enable

FROM base AS deps
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --ignore-scripts

FROM deps AS build
COPY tsconfig.json ./
COPY prisma.config.ts ./
COPY prisma ./prisma
COPY src ./src
RUN pnpm run build:ts

FROM base AS production
ENV NODE_ENV=production
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod --ignore-scripts
COPY --from=build /app/dist ./dist
# Prisma Client is generated under pnpm's @prisma/client package; prod install has no prisma CLI, so copy output from build.
RUN --mount=type=bind,from=build,source=/app/node_modules/.pnpm,target=/mnt/build-pnpm \
    sh -c 'CLIENT=$(ls -d /app/node_modules/.pnpm/@prisma+client@* | head -n1) && \
           BUILD=$(ls -d /mnt/build-pnpm/@prisma+client@* | head -n1) && \
           test -n "$CLIENT" && test -n "$BUILD" && \
           cp -r "$BUILD/node_modules/.prisma" "$CLIENT/node_modules/"'
RUN chown -R node:node /app
USER node
EXPOSE 3006
CMD ["pnpm", "exec", "fastify", "start", "-p", "3006", "-l", "info", "dist/app.js"]
