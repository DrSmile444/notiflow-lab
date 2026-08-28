# Handoff: NestJS 10 → 12 upgrade

Date: 2026-08-28
Repo: `git@github.com:DrSmile444/notiflow-lab.git`, branch `main` (single commit `ab88bc9`, clean tree)

## Status: done

- PR1: https://github.com/DrSmile444/notiflow-lab/pull/1 (`nest-10-11` → `main`) — open, ready for review, not draft.
- PR2: https://github.com/DrSmile444/notiflow-lab/pull/2 (`nest-11-12` → `nest-10-11`) — open, **draft**, intentionally held — do not merge yet.
- Everything in "Decisions reached" and "Next steps" below happened as planned, with one significant deviation found during execution — see the new subsection under PR2 below.

## Goal

Upgrade the `notiflow-lab` NestJS app from v10 to v12, done incrementally through v11, as two stacked PRs. Jest→Vitest migration and adding Swagger are explicitly **out of scope** for this task — planned for later, separately.

## Decisions reached (via grilling session, all confirmed by user)

- **Path**: 10 → 11 → 12, incremental (not a direct jump).
- **Branch/PR structure**: two stacked branches/PRs — `main` ← `nest-10-11` ← `nest-11-12`.
- **PR1 (`nest-10-11`)**: will be merged. Scope:
  - Bump `@nestjs/core`, `@nestjs/common`, `@nestjs/platform-express`, `@nestjs/cli`, `@nestjs/schematics`, `@nestjs/testing` to `^11.x`.
  - Apply the official v10→v11 migration guide. Confirmed safe: no wildcard (`*`) routes and no custom middleware in this codebase (checked via grep), so the Express v5 route-matching breaking change does not apply. No dynamic modules (`forRoot`/`forFeature`) exist, so the `TestingModule` dedup-algorithm change is not a concern either.
  - Prep fixes folded into this same PR (not a separate PR):
    - Pin Node.js to v24 (matches local ambient `v24.14.0`): add `engines.node` to `package.json` and a `.nvmrc`.
    - Fix the `@types/express` vs. real `express` version mismatch — `@nestjs/platform-express` v11 pulls real `express` v5 transitively, which will now match the already-declared `@types/express: ^5.0.0`. Verify after bump that no manual override is needed.
    - Bump `typescript` to `^5.7.x` (the version NestJS itself tests against for v11; not a hard peer requirement, just alignment).
  - Definition of done: existing Jest unit + e2e tests green, app boots locally (`npm run start`), brief manual smoke test of the existing endpoints.
  - CI setup is explicitly out of scope for this task.
  - Opened as a normal (non-draft) PR on GitHub, meant to be merged.
- **PR2 (`nest-11-12`)**: prepared now, but **not merged yet**. Based on `nest-10-11`. Scope:
  - Bump `@nestjs/*` packages to `^12.x`.
  - Bump `typescript` to `^5.9.x`.
  - Same definition of done as PR1 (tests green + boots + smoke), but stays parked — do not merge.
  - Reason for holding: NestJS 12.0.1 was published 2026-08-27 — one day before this session. Verified via npm registry + GitHub releases. Treat it as bleeding-edge; e.g. `@nestjs/terminus` (not used here, but indicative of ecosystem lag) doesn't yet declare v12 support.
  - Opened as a **draft PR** on GitHub (visible, not ready for review) rather than left unopened.
  - **What was actually found while preparing this branch (bigger than the "ecosystem is fresh" hand-wave above):**
    1. `@nestjs/schematics@12` declares a peer dependency on `typescript >=6.0.0`. The latest `@typescript-eslint` (8.68.0) caps its own peer support at `typescript <6.0.0`. There is currently no TypeScript version that satisfies both — a genuine, unresolved conflict, not just staleness. Worked around with `typescript: ^5.9.3` (below the `@nestjs/schematics` want) plus `.npmrc` (`legacy-peer-deps=true`) to let `npm install` succeed anyway.
    2. **NestJS 12's core packages (`@nestjs/common`, `@nestjs/testing`, etc.) are ESM-only.** `npm run build` succeeds and the built app boots and serves requests correctly (`node dist/main.js` — verified `GET /` and `GET /notifications` both return correctly), because Node's own `require(esm)` interop handles it. But **Jest cannot import these packages at all** under this project's current CommonJS/ts-jest setup — both `npm test` and `npm run test:e2e` fail immediately with `SyntaxError: Cannot use import statement outside a module`. This is not a flaky/fixable-in-five-minutes issue; it requires either the Jest→Vitest migration (already planned, separately, for later) or a nontrivial Jest ESM-interop setup. **Tests will stay red on `nest-11-12` until that migration lands** — this is expected, documented in the PR body, and is the concrete reason this PR must not be merged yet.

## Key research findings to rely on (already verified, don't re-derive)

- Node requirements: v11 needs Node ≥20; v12 needs Node ≥20.19/22.12 for the app itself, and `@nestjs/schematics` (CLI) needs ≥22.22.3/24.15/26 — pinning to Node 24 satisfies both steps.
- RxJS (`^7.1.0`) and `reflect-metadata` (`^0.1.12 || ^0.2.0`) peer ranges are unchanged across v10/11/12 — no forced bump needed there.
- v10→v11 breaking changes relevant here: Express v5 default (route/query-parsing changes — N/A, no wildcards/middleware), dynamic-module dedup algorithm change (N/A, no dynamic modules), lifecycle hook order reversed on shutdown (N/A, no custom lifecycle hooks), middleware registration order change (N/A). Full list is in the conversation history if more detail is needed — not repeated here.
- v11→v12: core packages become ESM-only internally but CJS consumers keep working via `require(esm)`; `nest upgrade` CLI is the new recommended bump tool (optional to use — manual `npm install` bumps per package are equally valid and more reviewable for a change this small); Rspack/oxlint/Vitest defaults only affect newly generated projects, not this one.
- No CI exists in this repo at all (no `.github/workflows`, no other CI config) — confirmed, and deliberately not being added here.
- Codebase is intentionally minimal: single Nest app (not a monorepo), 3 spec files (2 unit + 1 e2e), Jest config inline in `package.json`, no guards/interceptors/filters/microservices/config/typeorm/graphql/swagger anywhere.

## Next steps for the agent picking this up

1. Create branch `nest-10-11` from `main`.
2. Apply PR1 scope above. Use the `commit` skill for commits (Conventional Commits — repo's only existing commit uses `feat:` style). Use small, logical commits (e.g. deps bump, Node pin, TS bump, any migration-guide code fixes) rather than one giant commit.
3. Run tests + manual boot/smoke check before considering PR1 done.
4. Push and open PR1 on GitHub via the `pr-description` skill (auto-generates title/description/labels from the diff).
5. Create branch `nest-11-12` from `nest-10-11` (stacked). Apply PR2 scope.
6. Push and open PR2 as a **draft PR** on GitHub, base branch = `nest-10-11`.
7. Verify both PRs exist and `nest-11-12`'s PR base is `nest-10-11` (not `main`) — e.g. `gh pr list` / `gh pr view`.

## Suggested skills for the next session

- `create-branch` — for creating `nest-10-11` and `nest-11-12` following repo branch conventions (though this repo has no prior branch history to match against, so plain descriptive names are fine).
- `commit` — for all commits in both PRs (Conventional Commits format).
- `pr-description` — for generating and creating both PRs from the diff (remember to mark PR2 as draft and set its base to `nest-10-11`, not `main`).
- `code-review` — worth running against each PR's diff before considering it done, given no CI exists to catch regressions automatically.
