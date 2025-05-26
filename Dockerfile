FROM 038571482621.dkr.ecr.eu-west-1.amazonaws.com/as24/al23/node18 AS builder

WORKDIR /app

COPY package.json yarn.lock .npmrc ./

ARG FAST_HTTPAUTH
ARG FAST_EMAIL
RUN yarn install --frozen-lockfile

COPY tsconfig.prod.json ./
COPY src ./src/

RUN yarn build

# Add prod dependencies into dist bundle
RUN yarn install --frozen-lockfile --production --modules-folder ./dist/node_modules

FROM 038571482621.dkr.ecr.eu-west-1.amazonaws.com/as24/al23/node18

ENV TINI_VERSION=v0.19.0

ADD https://github.com/krallin/tini/releases/download/${TINI_VERSION}/tini-arm64 /tini
RUN chmod +x /tini

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY --from=builder /app/dist ./
CMD ["node", "--max-http-header-size=16000", "index.js"]

# Node binary was not designed to run as PID=1, tini is a very small init system that is default for Docker
# It ensures that zombie processes are cleaned up and handles SIGTERM, SIGINT and SIGHUP signals.
ENTRYPOINT ["/tini", "--"]
