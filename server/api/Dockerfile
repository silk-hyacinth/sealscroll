# Runs the API. It's built from the main folder, because the API uses the extension's list of categories.
FROM node:24-slim
WORKDIR /sealscroll/server/api
COPY server/api/package.json server/api/package-lock.json ./
RUN npm ci --omit=dev
COPY extension/categories.js /sealscroll/extension/
COPY server/api/src ./src
USER node
CMD ["node", "src/index.ts"]
