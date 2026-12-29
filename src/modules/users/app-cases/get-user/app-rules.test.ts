import { assert, expect, test } from 'vitest';
import { InMemoryUserRepository } from '../../repository/in-memory-user-repository.js';
import { getUser } from './app-rules.js';

test('returns an existing user', async () => {
  const users = new InMemoryUserRepository();
  await users.save({ id: 'u1', email: 'ada@example.com', name: 'Ada', createdAt: new Date() });

  const result = await getUser({ userId: 'u1' }, { users });
  assert.deepStrictEqual(result, { ok: true, value: { id: 'u1', email: 'ada@example.com', name: 'Ada' } });
});

test('fails when the user does not exist', async () => {
  const result = await getUser({ userId: 'missing' }, { users: new InMemoryUserRepository() });
  expect(result).toMatchObject({ ok: false, error: 'USER_NOT_FOUND' });
});
