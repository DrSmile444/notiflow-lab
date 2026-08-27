# notiflow-lab

A small NestJS notification-dispatch service, deliberately left a couple of years
behind — this is the "legacy tooling catch-up" exercise for Workshop 2 of the
**AI for Developers** training series.

## What it does

Two endpoints, in-memory storage, no database:

- `POST /notifications` — send a notification (`channel`: `email` | `sms` | `push`,
  `recipient`, `message`)
- `GET /notifications` — list everything that's been sent

The message formatting itself lives in `src/notifications/legacy-formatter.js` —
plain JS, `var`, string concatenation, and a Node-style error-first callback,
required into an otherwise-modern TypeScript service. It works correctly. Nobody's
had a reason to touch it since it was written, which is exactly the point.

## Why this repo is "old" on purpose

This project intentionally stopped at an earlier point in the NestJS/tooling
timeline than `billpay-lab` (this training's other, brand-new project):

| | notiflow-lab (this repo) | billpay-lab (built live, session 2) |
|---|---|---|
| NestJS | v10 | latest |
| Tests | Jest | Vitest |
| Lint | ESLint, old `.eslintrc.js` (CommonJS) | ESLint, modern flat `eslint.config.mjs` |
| API docs | none | Swagger/OpenAPI |

## The exercise

Bring this repo up to the same standard we build live on `billpay-lab`, with an
agent doing the work:

1. **Add Swagger** — `@nestjs/swagger`, decorate the `NotificationsController`.
2. **Migrate the ESLint config** — `.eslintrc.js` → a modern flat `eslint.config.mjs`.
   `npm run lint` currently fails on one real line (the `require()` import in
   `notifications.service.ts`) — that's not a fixture, it's an honest, live lint
   error nobody's fixed yet.
3. **Migrate Jest → Vitest.**
4. **Update NestJS** to current.
5. **Code-review pass** — is `legacy-formatter.js` worth modernizing too, now that
   everything around it has moved on? (Optional — the point of this exercise is the
   tooling catch-up, not necessarily rewriting working business logic.)

## Local setup

```bash
npm install
npm run start:dev   # http://localhost:3000
npm test            # 6 passing tests
npm run lint        # 1 known failing line, see above
```
