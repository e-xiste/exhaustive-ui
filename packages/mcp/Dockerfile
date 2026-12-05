# The published ExhaustiveUI MCP server, over stdio:
#   docker build -t exhaustive-ui-mcp packages/mcp
#   docker run -i --rm exhaustive-ui-mcp
# Pinned by digest (OpenSSF Scorecard Pinned-Dependencies); Dependabot keeps it up to date.
FROM node:24-alpine@sha256:c20202e30389495313c0525dea9595a486ff2b09dda6bdf40bf95706e2498a54

ARG VERSION=latest
RUN npm install --global --ignore-scripts --no-audit --no-fund "@exhaustive-ui/mcp@${VERSION}" && npm cache clean --force

USER node
ENTRYPOINT ["exhaustive-ui-mcp"]
