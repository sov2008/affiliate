import test from 'node:test';
import assert from 'node:assert/strict';

test('single-flight deduplication shares one promise across concurrent callers', async () => {
  let calls = 0;
  const inFlight = new Map();
  async function getCached(key, fn) {
    if (!inFlight.has(key)) {
      inFlight.set(key, fn().finally(() => inFlight.delete(key)));
    }
    return inFlight.get(key);
  }
  const fetcher = async () => {
    calls++;
    await new Promise((r) => setTimeout(r, 20));
    return { ok: true };
  };
  const [a, b, c] = await Promise.all([getCached('k', fetcher), getCached('k', fetcher), getCached('k', fetcher)]);
  assert.equal(calls, 1);
  assert.deepEqual(a, { ok: true });
  assert.deepEqual(b, { ok: true });
  assert.deepEqual(c, { ok: true });
});

