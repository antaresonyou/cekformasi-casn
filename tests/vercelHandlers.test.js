import test from 'node:test';
import assert from 'node:assert/strict';
import healthHandler from '../api/health.js';
import formasiHandler from '../api/formasi.js';

function createMockRes() {
  const headers = {};
  let statusCode = 200;
  let body = null;
  return {
    setHeader(k, v) {
      headers[k.toLowerCase()] = v;
    },
    status(code) {
      statusCode = code;
      return this;
    },
    json(payload) {
      body = payload;
      return this;
    },
    get result() {
      return { statusCode, headers, body };
    }
  };
}

test('Vercel /api/health handler returns ok:true', () => {
  const res = createMockRes();
  healthHandler({ url: '/api/health', headers: {} }, res);
  assert.equal(res.result.statusCode, 200);
  assert.equal(res.result.body.ok, true);
  assert.equal(res.result.body.runtime, 'vercel');
});

test('Vercel /api/formasi handler falls back cleanly when offline and sets cache header', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    throw new Error('offline test');
  };

  try {
    const res = createMockRes();
    await formasiHandler({ url: '/api/formasi', headers: {} }, res);
    assert.equal(res.result.statusCode, 200);
    assert.equal(res.result.body.source, 'fallback_sample');
    assert.ok(res.result.body.count >= 122);
    assert.equal(res.result.headers['cache-control'], 'public, s-maxage=60');
  } finally {
    globalThis.fetch = originalFetch;
  }
});
