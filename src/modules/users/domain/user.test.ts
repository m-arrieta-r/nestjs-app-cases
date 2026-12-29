import { assert, expect, test } from 'vitest';
import { createUser } from './user.js';

const now = new Date('2026-01-01T00:00:00Z');

test('createUser normalizes email and name', () => {
  const result = createUser({ id: 'u1', email: '  Ada@Example.COM ', name: ' Ada ', now });
  assert.deepStrictEqual(result, {
    ok: true,
    value: { id: 'u1', email: 'ada@example.com', name: 'Ada', createdAt: now },
  });
});

test('createUser rejects an invalid email', () => {
  const result = createUser({ id: 'u1', email: 'not-an-email', name: 'Ada', now });
  assert.strictEqual(result.ok, false);
  expect(result).toMatchObject({ ok: false, error: 'INVALID_EMAIL' });
});

test('createUser rejects an empty name', () => {
  const result = createUser({ id: 'u1', email: 'ada@example.com', name: '   ', now });
  expect(result).toMatchObject({ ok: false, error: 'INVALID_NAME' });
});
