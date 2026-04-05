# API Backend Template

This is a modern, strict, and production-ready template for building Fastify-based APIs. It is designed to serve as a clean starting point for future API backend projects.

## Core Tech Stack

- **Framework**: [Fastify v5](https://fastify.dev/)
- **Language**: TypeScript (Strict Mode, ESM, `NodeNext` module resolution)
- **Package Manager**: [pnpm](https://pnpm.io/)
- **Test Runner**: Node.js native test runner (`node:test`, `node:assert`, `tsx`, with coverage)
- **Linting & Formatting**: ESLint (Flat Config) + Prettier
- **Git Hooks**: Husky (pre-commit, pre-push) + Lint-Staged
- **Environment Validation**: `@fastify/env` / `env-schema`

## Project Structure

```text
├── src/
│   ├── app.ts            # Application setup and Fastify instantiation
│   ├── env.ts            # Environment variables schema and validation
│   ├── routes/           # Fastify route handlers (organized by domain/resource)
│   └── plugins/          # Fastify plugins (encapsulated logic and dependencies)
├── test/                 # Test suite mirroring the /src directory structure
│   ├── helper.ts         # Test utilities and setup routines
│   └── **/*.test.ts      # Unit and integration tests
├── .cursor/rules/        # Cursor AI rules to enforce project conventions
├── eslint.config.ts      # ESLint flat config
├── Dockerfile            # Dockerfile for production
└── compose.yaml          # Docker Compose configuration
```

## Specific Approaches

1. **ESM Imports**: The project strictly uses ECMAScript modules (`"type": "module"`). All local relative imports **must** include the `.js` extension (e.g., `import { myUtil } from "./myUtil.js";`).
2. **Environment Variables**: Managed and validated centrally via `env-schema`. Do not access `process.env` directly; rely on the validated output.
3. **Error Handling**: Utilizing `@fastify/sensible` for standardized HTTP error responses.
4. **Git Hooks**: Commits and pushes are protected by Husky. Code must pass linting, formatting, and tests before changes can be pushed.

## HTTP API (v1)

Versioned domain routes live under the **`/v1`** path prefix (via `@fastify/autoload` and `src/routes/v1/`). Unversioned routes stay at **`/`** and **`/health`**.

| Method | Path                        |
| ------ | --------------------------- |
| GET    | `/v1/customers`             |
| GET    | `/v1/customers/:customerId` |
| GET    | `/v1/events/unprocessed`    |

The customers list endpoint supports optional query parameters `take` (default 50, maximum 100) and `skip`.

## Getting Started

### Installation

Install dependencies using pnpm:

```bash
pnpm install
```

### Available Scripts

In the project directory, you can run the following commands:

- **`pnpm run dev`**: Starts the application in development mode with live reloading (runs on port 3006).
- **`pnpm start`**: Builds the TypeScript code and runs the production build.
- **`pnpm test`**: Runs the test suite with coverage using the native Node.js test runner. Tests that call `/v1` routes expect **`DATABASE_URL`** (see `.env`) and a database with migrations applied (`pnpm exec prisma migrate deploy`).
- **`pnpm run lint`**: Runs ESLint to check for code quality issues.
- **`pnpm run format`**: Formats the codebase using Prettier.
- **`pnpm run format:check`**: Checks if the code is properly formatted.

## Cursor AI Integration

This template includes built-in rules for the Cursor editor (`.cursor/rules/*.mdc`) to help the AI understand our architecture, testing standards, and TypeScript conventions. The AI will automatically follow TDD principles, ensure 90% test coverage, and adhere to Fastify's plugin-based modular architecture.
