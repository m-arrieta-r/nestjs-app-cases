import { assert, expect, test } from 'vitest';
import { InMemoryPostRepository } from '../../repository/in-memory-post-repository.js';
import { createPostDraft, type CreatePostDraftDeps } from './app-rules.js';

function makeDeps(existingAuthors: string[] = ['u1']): CreatePostDraftDeps {
  return {
    posts: new InMemoryPostRepository(),
    authorExists: async (id) => existingAuthors.includes(id),
    generateId: () => 'p1',
    now: () => new Date('2026-01-01T00:00:00Z'),
  };
}

test('creates a draft for an existing author', async () => {
  const deps = makeDeps();
  const result = await createPostDraft({ authorId: 'u1', title: 'Hello', body: 'World' }, deps);

  assert.deepStrictEqual(result, {
    ok: true,
    value: { id: 'p1', authorId: 'u1', title: 'Hello', body: 'World', status: 'draft' },
  });
  assert.ok(await deps.posts.findById('p1'));
});

test('fails when the author does not exist', async () => {
  const result = await createPostDraft({ authorId: 'ghost', title: 'Hello', body: 'World' }, makeDeps());
  expect(result).toMatchObject({ ok: false, error: 'AUTHOR_NOT_FOUND' });
});

test('propagates domain validation errors', async () => {
  const result = await createPostDraft({ authorId: 'u1', title: 'Hello', body: '   ' }, makeDeps());
  expect(result).toMatchObject({ ok: false, error: 'INVALID_BODY' });
});

test('propagates an invalid title', async () => {
  const result = await createPostDraft({ authorId: 'u1', title: '   ', body: 'World' }, makeDeps());
  expect(result).toMatchObject({ ok: false, error: 'INVALID_TITLE' });
});
