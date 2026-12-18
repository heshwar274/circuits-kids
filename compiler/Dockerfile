# The compiler as a small Linux computer on Cloudflare (a "container"): arduino-cli, the Uno files and the libraries.
# Build and try it here (Docker must run):  docker build -f compiler/Dockerfile -t ck-compiler compiler
FROM node:24-bookworm-slim AS tools
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl && rm -rf /var/lib/apt/lists/*
ENV COMPILER_HOME=/opt/ck/.compiler
WORKDIR /opt/ck
RUN mkdir -p $COMPILER_HOME && cd $COMPILER_HOME \
 && curl -fsSLO https://downloads.arduino.cc/arduino-cli/arduino-cli_1.6.0_Linux_64bit.tar.gz \
 && curl -fsSL https://downloads.arduino.cc/arduino-cli/1.6.0-checksums.txt | grep ' arduino-cli_1.6.0_Linux_64bit.tar.gz$' | sha256sum -c - \
 && tar xzf arduino-cli_1.6.0_Linux_64bit.tar.gz arduino-cli && rm arduino-cli_*.tar.gz
COPY arduino-cli.yaml tool.mjs install.mjs warm.mjs server.mjs ./compiler/
RUN node compiler/install.mjs && rm -rf $COMPILER_HOME/downloads/*
# build one sketch with every library now, so the first student does not wait for it
RUN node compiler/warm.mjs

FROM node:24-bookworm-slim
ENV COMPILER_HOME=/opt/ck/.compiler HOST=0.0.0.0 PORT=8790 AT_ONCE=2 NODE_ENV=production
COPY --from=tools --chown=node:node /opt/ck /opt/ck
WORKDIR /opt/ck
USER node
EXPOSE 8790
CMD ["node", "compiler/server.mjs"]
