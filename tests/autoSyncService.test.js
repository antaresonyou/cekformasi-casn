import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createAutoSyncService } from '../src/autoSyncService.js';

test('autoSyncService caches live SSCASN 2026 response and serves snapshot if BKN later fails', async () => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'casn-autosync-'));
  const snapshotPath = path.join(tmpDir, 'live-cache.json');
  let shouldFail = false;
  let fetchCalls = 0;

  const mockFetch = async (url) => {
    if (String(url).includes('/portal/api/event')) {
      return {
        ok: true,
        json: async () => ({
          data: [{ event_id: 'EVT-1', nama_event: 'Seleksi CASN Nasional 2026' }]
        })
      };
    }
    fetchCalls += 1;
    if (shouldFail) {
      return {
        ok: false,
        status: 502,
        json: async () => ({ message: 'An invalid response was received from the upstream server' })
      };
    }
    return {
      ok: true,
      json: async () => ({
        error: false,
        data: [
          {
            rekrutmen_id: 'LIVE-1',
            instansi: 'Kementerian Keuangan',
            nama_jabatan: 'Analis Anggaran',
            lokasi_formasi: 'Jakarta Pusat',
            jenis_pengadaan: 'CPNS',
            jenis_formasi: 'UMUM',
            jumlah: 12,
            nama_pendidikan: 'S-1 AKUNTANSI / S-1 MANAJEMEN'
          }
        ]
      })
    };
  };

  try {
    const service = createAutoSyncService({
      cacheTtlMs: 60_000,
      snapshotPath,
      fetchImpl: mockFetch,
      fallbackItems: [{ id: 'FALLBACK-1', instansi: 'Sample', pendidikan: ['S-1 Hukum'], jumlahFormasi: 1 }]
    });

    const first = await service.getFormasi();
    assert.equal(first.source, 'sscasn_live');
    assert.equal(first.cached, false);
    assert.equal(first.count, 1);
    assert.equal(fetchCalls, 1);

    // Within TTL -> returns memory cache without hitting upstream again
    const second = await service.getFormasi();
    assert.equal(second.source, 'sscasn_live');
    assert.equal(second.cached, true);
    assert.equal(fetchCalls, 1);

    // Manual forceRefresh within cooldown is rate-limited unless bypassCooldown=true
    const throttled = await service.getFormasi({ forceRefresh: true });
    assert.equal(throttled.rateLimited, true);
    assert.equal(fetchCalls, 1);

    // Force refresh with bypassCooldown when BKN returns 502 -> falls back to snapshot rather than crashing
    shouldFail = true;
    const third = await service.getFormasi({ forceRefresh: true, bypassCooldown: true });
    assert.equal(third.source, 'sscasn_snapshot');
    assert.equal(third.count, 1);
    assert.match(third.liveError, /HTTP 502/);

    // Subsequent call within backoff window serves snapshot immediately without re-hitting BKN
    const thirdCached = await service.getFormasi();
    assert.equal(thirdCached.source, 'sscasn_snapshot');
    assert.equal(thirdCached.cached, true);
    assert.equal(fetchCalls, 2);

    // Fresh service instance with down upstream reads persisted disk snapshot
    const restartedService = createAutoSyncService({
      cacheTtlMs: 60_000,
      snapshotPath,
      fetchImpl: mockFetch,
      fallbackItems: [{ id: 'FALLBACK-1', instansi: 'Sample', pendidikan: ['S-1 Hukum'], jumlahFormasi: 1 }]
    });
    const fourth = await restartedService.getFormasi();
    assert.equal(fourth.source, 'sscasn_snapshot');
    assert.equal(fourth.count, 1);
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});

test('autoSyncService falls back to built-in reference dataset if BKN is unreachable and no snapshot exists', async () => {
  const service = createAutoSyncService({
    cacheTtlMs: 60_000,
    failureBackoffMs: 0,
    fetchImpl: async () => {
      throw new Error('fetch failed');
    },
    fallbackItems: [{ id: 'REF-1', instansi: 'Kementerian Contoh', pendidikan: ['S-1 Ilmu Hukum'], jumlahFormasi: 5 }]
  });

  const first = await service.getFormasi();
  assert.equal(first.source, 'fallback_sample');
  assert.equal(first.fetchedAt, null);
  assert.equal(first.count, 1);
  assert.equal(first.items[0].id, 'REF-1');
  assert.match(first.liveError, /fetch failed/);

  // Repeated failure must NEVER promote fallback_sample into sscasn_snapshot
  const second = await service.getFormasi({ forceRefresh: true, bypassCooldown: true });
  assert.equal(second.source, 'fallback_sample');
  assert.equal(second.fetchedAt, null);
});
