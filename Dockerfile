# The UI tests with their browser, to run against a shop on this machine. See "Run with Docker" in README.md.
FROM node:26-bookworm-slim
WORKDIR /tests
ENV CI=1
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npx playwright install --with-deps --only-shell chromium && rm -rf /var/lib/apt/lists/*
COPY tsconfig.json playwright.config.ts ./
COPY src src
COPY tests tests
ENTRYPOINT ["npx", "playwright", "test"]
