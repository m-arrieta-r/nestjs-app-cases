# NestJS App Cases: Vertical Slice Architecture for NestJS

**App cases** is a concrete way to do vertical slicing: one folder per user intent, so your architecture
*screams* what the app does.

Each folder holds everything about that intent: its controller, rules, tests and a short slice card. This
template brings the approach of [backend-skeleton](https://github.com/m-arrieta-r/backend-skeleton) to NestJS 12.

| Term | How it relates to app cases |
|---|---|
| **Vertical slicing** | The principle: group code by what it does, not by technical layer. It does not say how big a slice is. |
| **App case** | The slice, with a fixed size: one entry point that fulfils one user intent, such as `publish-post`. |
| **Screaming Architecture** | The result: the folder names tell you what the application does. |

```bash
npm ci
npm run check       # typecheck + boundary rules + tests
npm run start:dev   # http://localhost:3000, Swagger at /docs
```

## Structure

```
src/
  shared/result.ts            Result type, no framework
  shared/nest/                error mapping, OpenAPI errors, requester id
  main/                       composition root: AppModule, error filter, Swagger, start
  modules/
    users/
      index.ts                public API of the module
      users.module.ts         NestJS wiring
      domain/                 valid email, name length
      repository/             port + in-memory adapter
      app-cases/
        sign-up-user/         POST /users
        get-user/             GET  /users/:userId
    posts/
      app-cases/
        create-post-draft/    POST /posts                  (x-user-id)
        publish-post/         POST /posts/:postId/publish  (x-user-id)
        get-post/             GET  /posts/:postId
test/api.e2e.test.ts          the whole API over HTTP
```

The rules are in [AGENTS.md](AGENTS.md), and `npm run check:boundaries` enforces them.

## How NestJS fits in

- **App rules are plain functions.** `app-rules.ts` never imports NestJS, so its tests need no `TestingModule`.
- **One controller class per app case.** It receives its slice's `deps` through an injection token.
- **Each module wires its own slices** in `<module>.module.ts`: one controller and one deps provider each.
- **Modules do not import each other.** `create-post-draft` needs to know whether an author exists, so
  `PostsModule` declares `PostsModuleNeeds` and [`src/main/app.module.ts`](src/main/app.module.ts) provides it.
- **Error codes are exhaustive.** `Record<ErrorCode, number>` breaks the build if a code has no status, and the
  same map generates the OpenAPI error responses.

## Before production

- **Authentication:** `x-user-id` is a placeholder that anyone can forge. Replace it in
  [`src/shared/nest/requester.ts`](src/shared/nest/requester.ts).
- **Persistence:** data lives in memory and is lost on restart. Write an adapter for the port in `repository/`
  and change its `useClass` in the module. Enforce unique emails with a database constraint too: the check in
  `sign-up-user` alone does not stop two simultaneous requests.

## Start your own project

Delete `src/modules/users` and `src/modules/posts`, remove them from `src/main/app.module.ts`, and rewrite
`test/api.e2e.test.ts`. With Claude Code, use the `create-app-case` skill to add slices.

## License

[MIT](LICENSE.md). Based on backend-skeleton © m-arrieta-r.
