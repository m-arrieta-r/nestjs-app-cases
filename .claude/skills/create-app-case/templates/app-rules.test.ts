import { expect, test } from 'vitest';
import { __appCase__, type __AppCase__Deps } from './app-rules.js';

function makeDeps(): __AppCase__Deps {
  return {
    // in-memory repositories, fixed clock, deterministic ids
  };
}

test('success path', async () => {
  const result = await __appCase__({ /* ... */ }, makeDeps());
  expect(result).toEqual({ ok: true, value: { id: 'x1' } });
});

// One test per error code:
test('fails with SOMETHING_NOT_FOUND when ...', async () => {
  const result = await __appCase__({ /* ... */ }, makeDeps());
  expect(result).toMatchObject({ ok: false, error: 'SOMETHING_NOT_FOUND' });
});
