import { assert, expect, test } from 'vitest';
import { createDraft, isVisibleTo, publish } from './post.js';

const now = new Date('2026-01-01T00:00:00Z');
const later = new Date('2026-01-02T00:00:00Z');

function draft() {
  const result = createDraft({ id: 'p1', authorId: 'u1', title: ' Hello ', body: 'World', now });
  assert.ok(result.ok);
  return result.value;
}

test('createDraft trims the title and starts as draft', () => {
  const post = draft();
  assert.strictEqual(post.title, 'Hello');
  assert.strictEqual(post.status, 'draft');
});

test('createDraft rejects an empty title', () => {
  const result = createDraft({ id: 'p1', authorId: 'u1', title: '  ', body: 'x', now });
  expect(result).toMatchObject({ ok: false, error: 'INVALID_TITLE' });
});

test('publish sets status and publishedAt, and only works once', () => {
  const first = publish(draft(), later);
  assert.ok(first.ok);
  assert.strictEqual(first.value.status, 'published');
  assert.deepStrictEqual(first.value.publishedAt, later);

  const second = publish(first.value, later);
  expect(second).toMatchObject({ ok: false, error: 'ALREADY_PUBLISHED' });
});

test('drafts are only visible to their author', () => {
  const post = draft();
  assert.strictEqual(isVisibleTo(post, 'u1'), true);
  assert.strictEqual(isVisibleTo(post, 'u2'), false);
  assert.strictEqual(isVisibleTo(post, undefined), false);
});
