# AGENT.md

## Project Context

Node.js 22 / TypeScript API monorepo for an for an app that scans receipts and shows the cheapest prices for products in the local area.
Uses Nuxt.js, TypeScript, Zodios, PostgreSQL, Zod validation.

---

## How to Think

- **ALWAYS** follow the Caveman workflow
- **ALWAYS** reason step-by-step before coding
- **ALWAYS** search for existing patterns in the codebase before creating new ones
- **NEVER** introduce new abstractions if similar ones already exist
- **PREFER** consistency over cleverness

## When Modifying Code

- **ALWAYS** preserve existing behavior unless explicitly asked to change it
- **ALWAYS** check for side effects in other modules
- **ALWAYS** update types, tests, and validations together

## TypeScript & Type Safety

- **NEVER** cast variables as `any` — treat this as a hard rule
- **ALWAYS** use strict TypeScript types; the project has `noImplicitAny` and `strict` enabled
- **ALWAYS** define proper interfaces for function parameters and return types

## Error Handling

- **ONLY** import and throw HTTP errors (`BadRequest`, `NotFound`, `Unauthorized` from `@beconfident/errors`) inside `/routes` or `/middlewares` directories — this is enforced by ESLint
- **NEVER** throw HTTP errors from `/helpers`, `/models`, or other directories

## Async Code

- **ALWAYS** await promises or handle them explicitly — no floating promises allowed
- **ALWAYS** use named functions (not anonymous) when passing to `retryPromise({ promise: ... })` — enforced by ESLint

## Code Style

- **ALWAYS** use curly braces for all control statements (`if`, `for`, `while`, etc.)
- **ALWAYS** run `yarn nx run server:lint --fix` or `yarn nx run api-lib:lint --fix` after modifying `.ts` files
- **ALWAYS** use `dayjs` for date manipulation
- **ALWAYS** use Zod schemas for API input/output validation
- **ALWAYS** use the i18n system for user-facing strings: `const t = i18n.getTByLanguage(user.nativeLanguage)`

## Models

- **ALWAYS** follow the model pattern: separate files for `interface.ts`, `index.ts`, `methods/`, `statics/`
- **ALWAYS** define instance methods in `methods/` folder (one file per method)
- **ALWAYS** define static methods in `statics/` folder

## Routes

- **ALWAYS** wrap route handlers with `wrapRouteZodios`
- **ALWAYS** use appropriate auth middleware (`authZodios`, `appVersionZodios`, etc.)

## Testing

- **ALWAYS** use `@faker-js/faker` for generating test data

## LLM API Usage

- **ALWAYS** search documentation for latest model names and parameters before making LLM API calls
- **ALWAYS** check [lmarena.ai/leaderboard/text](https://lmarena.ai/leaderboard/text) for exact model IDs if uncertain
- **ALWAYS** use Responses API (not Chat Completions API) for reasoning models like GPT-5.1
- **NEVER** use `temperature` parameter with GPT-5.1 models — use `reasoning: { effort: "high" }` instead

## Data Integrity

- **NEVER** make up fake data or use multiplier constants to approximate expected values
- **NEVER** use simulated data when generating graphs or charts
- **ALWAYS** query real data sources

## Database Rules

- IF the task involves database, SQL, or data access:
  - MUST read /docs/db.md before writing queries
  - MUST prefer readability over complexity
  - MUST NOT write complex queries when a simpler approach is possible

## Mobile Development

- IF the task involves mobile (Capacitor, iOS, Android, UI, performance):
  → ALWAYS read /docs/MOBILE.md before coding

## Commands

- Dev server: `yarn nx run server:dev`
- Lint fix: `yarn nx run server:lint --fix`
- Tests: `yarn nx run server:test`
- Build: `yarn nx run server:build`
