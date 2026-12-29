---
name: create-app-case
description: Scaffold a new app case (vertical slice) in this NestJS repository. Use it when the user asks to add an endpoint, handler, command or use case, or "a new app case/slice".
---

# Create an app case

An **app case** is one entry point that fulfils one user intent. It lives in its own folder and never
imports another app case. Full rules: `AGENTS.md` at the repository root.

## 1. Gather the facts (ask the user if any are unknown; do not guess)

- **Module**: an existing folder under `src/modules/`, or a new one.
- **Name**: kebab-case `verb-noun`, for example `cancel-order`.
- **Trigger**: HTTP method + path, queue, CLI command, …
- **Input / Output** shapes.
- **Business rules** and the **error codes** they produce, plus the status code for each error.
- **Dependencies**: repositories, clock, ID generator, and capabilities from other modules.

## 2. Look at one sibling first

Open one existing `app-cases/*/` folder in the same module (or the closest one) and mirror its style.
Consistency matters more than the templates.

## 3. Create the files

Templates are in [`templates/`](templates/). Replace `__AppCase__` (PascalCase), `__appCase__` (camelCase),
`__app-case__` (kebab-case), `__APP_CASE__` (UPPER_SNAKE_CASE) and `__module__` (the module folder).

```
src/modules/<module>/app-cases/<verb-noun>/
  README.md            slice card; fill every row
  app-rules.ts         pure function, no NestJS
  app-rules.test.ts    success + one test per error code
  http-controller.ts   NestJS controller + deps token
```

- All collaborators come in through `deps`. Do not import other modules or other app cases.
- Put entity invariants in `domain/`. Put rules about this intent in `app-rules.ts`.
- The controller validates the transport shape and maps errors. It makes no business decisions.

## 4. Wire it in `src/modules/<module>/<module>.module.ts`

1. Add the controller to `controllers`.
2. Add a provider for its deps token. Its `useFactory` returns `<AppCase>Deps`.
3. If it needs something from another module, add a function to `<Module>ModuleNeeds` and provide it in
   `src/main/app.module.ts`. See `PostsModuleNeeds` and `authorExists`.

For a new module, also create `index.ts` and `<module>.module.ts`, and import the module in `src/main/app.module.ts`.

NestJS matches routes in the order of `controllers`: list `GET /posts/recent` before `GET /posts/:postId`.

## 5. Verify

Run `npm run check`. Fix any failure, then report which files you created and which commands passed.
