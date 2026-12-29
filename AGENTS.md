# AGENTS.md

NestJS backend organized by **app cases** (vertical slicing), after
[backend-skeleton](https://github.com/m-arrieta-r/backend-skeleton/blob/main/doc/conventions.md).
An app case is one entry point that fulfils one user intent. Everything specific to it lives in **one folder**.

## Layout

```
src/
  shared/                     framework-agnostic helpers (Result)
    nest/                     NestJS helpers for controllers and main/ only
  main/                       composition root: AppModule, cross-module wiring, error filter, bootstrap
  modules/<module>/
    index.ts                  public API of the module (the only file outsiders may import)
    <module>.module.ts        NestJS wiring: one controller + one deps provider per app case
    domain/                   optional: entities and invariants; pure, no I/O
    repository/               optional: ports (interface + token) and adapters
    app-cases/<verb-noun>/
      README.md               slice card: trigger, input, output, errors, deps, rules
      app-rules.ts            pure async function; returns Result<Output, ErrorCode>
      app-rules.test.ts       success path + every error code
      http-controller.ts      HTTP <-> app rules; maps every error code to a status
```

## Rules (enforced by `scripts/check-boundaries.mjs`)

- **R1** An app case never imports another app case. Duplicate a little, or move true business rules to `domain/`.
- **R2** `domain/` imports only its own `domain/` and `shared/`.
- **R3** Other modules and `main/` import a module only through `modules/<m>/index.ts`.
- **R4** `shared/` never imports `modules/` or `main/`.
- **R5** `modules/` never imports `main/`.
- **R6** `domain/`, `app-rules.ts` and `shared/` (except `shared/nest/`) never import NestJS, Express,
  validation decorators or `shared/nest/`.

Not enforced, but just as important:

- A need from another module is a function in the app case's `deps`, provided in `src/main/app.module.ts`.
- Do not create `services/`, `controllers/`, `dto/` or `utils/` folders, or a shared `PostsService`.
- Business failures are `Result` errors, not exceptions. Only controllers turn them into HTTP, with `valueOrThrow`.
- DTO decorators check the transport shape ("is it a string?"). Business rules ("is it a valid email?") live in `domain/`.
- Relative imports end in `.js` (this is an ESM project).

## Adding or changing an app case

Follow [`.claude/skills/create-app-case/SKILL.md`](.claude/skills/create-app-case/SKILL.md).
Keep the slice card and the tests up to date in the same change.

## Commands

```bash
npm run check       # typecheck + boundaries + all tests; the task is not done while it fails
npm run start:dev   # http://localhost:3000, Swagger at /docs
```
