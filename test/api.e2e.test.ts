import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { AppModule } from '../src/main/app.module.js';
import { setupSwagger } from '../src/main/swagger.js';

let app: INestApplication<App>;

beforeAll(async () => {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = moduleRef.createNestApplication({ logger: false });
  setupSwagger(app);
  await app.init();
});

afterAll(() => app.close());

async function call(method: 'get' | 'post', path: string, options: { body?: object; userId?: string } = {}) {
  const pending = request(app.getHttpServer())[method](path);
  if (options.userId) pending.set('x-user-id', options.userId);
  const response = await (options.body ? pending.send(options.body) : pending);
  return { status: response.status, body: response.body as Record<string, unknown> };
}

test('full flow: sign up, draft, publish, read', async () => {
  const signUp = await call('post', '/users', { body: { email: 'ada@example.com', name: 'Ada' } });
  expect(signUp).toMatchObject({ status: 201, body: { email: 'ada@example.com', name: 'Ada' } });
  const userId = String(signUp.body.id);

  expect(await call('post', '/users', { body: { email: 'ada@example.com', name: 'Ada' } })).toMatchObject({
    status: 409,
    body: { error: 'EMAIL_ALREADY_TAKEN' },
  });
  expect((await call('get', `/users/${userId}`)).status).toBe(200);

  const draft = await call('post', '/posts', { userId, body: { title: 'Hello', body: 'World' } });
  expect(draft).toMatchObject({ status: 201, body: { authorId: userId, status: 'draft' } });
  const postId = String(draft.body.id);

  expect((await call('get', `/posts/${postId}`)).status, 'draft hidden from anonymous').toBe(404);
  expect((await call('get', `/posts/${postId}`, { userId })).status, 'draft visible to its author').toBe(200);
  expect((await call('post', `/posts/${postId}/publish`, { userId: 'someone-else' })).status).toBe(403);

  expect(await call('post', `/posts/${postId}/publish`, { userId })).toMatchObject({
    status: 200,
    body: { id: postId, status: 'published' },
  });
  expect((await call('post', `/posts/${postId}/publish`, { userId })).status).toBe(409);
  expect((await call('get', `/posts/${postId}`)).status).toBe(200);
});

test('every error has the shape { error, message }', async () => {
  const post = { title: 'a', body: 'b' };
  const cases: [Awaited<ReturnType<typeof call>>, number, string][] = [
    [await call('post', '/users', { body: { email: 'x' } }), 400, 'INVALID_INPUT'],
    [await call('post', '/users', { body: [] }), 400, 'INVALID_INPUT'],
    [await call('post', '/users'), 400, 'INVALID_INPUT'],
    [await call('post', '/users', { body: { email: 'x', name: 'Ada' } }), 400, 'INVALID_EMAIL'],
    [await call('post', '/posts', { body: post }), 401, 'UNAUTHENTICATED'],
    [await call('post', '/posts', { body: {} }), 401, 'UNAUTHENTICATED'],
    [await call('post', '/posts', { userId: 'ghost', body: post }), 404, 'AUTHOR_NOT_FOUND'],
    [await call('post', '/users', { body: { name: 'x'.repeat(200_000) } }), 413, 'PAYLOAD_TOO_LARGE'],
    [await call('get', '/nope'), 404, 'ROUTE_NOT_FOUND'],
  ];

  for (const [response, status, error] of cases) {
    expect(response).toEqual({ status, body: { error, message: expect.any(String) } });
  }
});

test('malformed JSON is INVALID_INPUT', async () => {
  const response = await request(app.getHttpServer())
    .post('/users')
    .set('content-type', 'application/json')
    .send('{"email":');
  expect(response.status).toBe(400);
  expect(response.body).toMatchObject({ error: 'INVALID_INPUT' });
});

test('OpenAPI documents every app case and its error codes', async () => {
  const { body } = await request(app.getHttpServer()).get('/docs-json').expect(200);
  expect(Object.keys(body.paths).sort()).toEqual(['/posts', '/posts/{postId}', '/posts/{postId}/publish', '/users', '/users/{userId}']);
  expect(Object.keys(body.paths['/posts/{postId}/publish'].post.responses).sort()).toEqual(['200', '401', '403', '404', '409']);
  expect(body.paths['/users'].post.responses['400'].description).toBe('INVALID_INPUT | INVALID_EMAIL | INVALID_NAME');
});
