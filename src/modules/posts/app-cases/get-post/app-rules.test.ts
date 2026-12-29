import { assert, expect, test } from 'vitest';
import { InMemoryPostRepository } from '../../repository/in-memory-post-repository.js';
import { getPost } from './app-rules.js';

async function postsWithDraft() {
  const posts = new InMemoryPostRepository();
  await posts.save({
    id: 'p1',
    authorId: 'u1',
    title: 'Hello',
    body: 'World',
    status: 'draft',
    createdAt: new Date('2026-01-01T00:00:00Z'),
  });
  return posts;
}

test('the author can read their draft', async () => {
  const result = await getPost({ postId: 'p1', requesterId: 'u1' }, { posts: await postsWithDraft() });
  assert.ok(result.ok);
  assert.strictEqual(result.value.status, 'draft');
});

test('a draft is hidden from other users', async () => {
  const result = await getPost({ postId: 'p1', requesterId: 'u2' }, { posts: await postsWithDraft() });
  expect(result).toMatchObject({ ok: false, error: 'POST_NOT_FOUND' });
});

test('a draft is hidden from anonymous requests', async () => {
  const result = await getPost({ postId: 'p1' }, { posts: await postsWithDraft() });
  expect(result).toMatchObject({ ok: false, error: 'POST_NOT_FOUND' });
});

test('anyone can read a published post', async () => {
  const posts = await postsWithDraft();
  const draft = await posts.findById('p1');
  assert.ok(draft);
  await posts.save({ ...draft, status: 'published', publishedAt: new Date('2026-01-02T00:00:00Z') });

  const result = await getPost({ postId: 'p1' }, { posts });
  expect(result).toMatchObject({ ok: true, value: { publishedAt: '2026-01-02T00:00:00.000Z' } });
});
