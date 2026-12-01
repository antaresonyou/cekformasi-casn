import fs from 'node:fs/promises';
import path from 'node:path';
import { FORMASI_DATA } from '../data/formasi.js';
import { unpackCompactDataset } from './search.js';
import { fetchSscasnFormasi, SSCASN_2026_ENDPOINT } from './sscasnSync.js';

const DEFAULT_TTL_MS = 15 * 60 * 1000; // 15 menit (selaras dengan cache portal SSCASN)
const DEFAULT_FAILURE_BACKOFF_MS = 2 * 60 * 1000; // 2 menit jeda sebelum retry otomatis jika BKN bermasalah
const DEFAULT_MANUAL_COOLDOWN_MS = 60 * 1000; // 1 menit jeda antar ?refresh=1 publik

export function createAutoSyncService({
  cacheTtlMs = DEFAULT_TTL_MS,
  failureBackoffMs = DEFAULT_FAILURE_BACKOFF_MS,
  manualRefreshCooldownMs = DEFAULT_MANUAL_COOLDOWN_MS,
  snapshotPath = '',
  seedPath = '',
  fetchImpl = globalThis.fetch,
  endpoint2026 = SSCASN_2026_ENDPOINT,
  fallbackItems = FORMASI_DATA
} = {}) {
  let memoryCache = null;
  let inFlightPromise = null;
  let lastUpstreamAttemptAt = 0;

  function isRealLiveRecord(rec) {
    return Boolean(
      rec &&
      Array.isArray(rec.items) &&
      rec.items.length > 0 &&
      (rec.source === 'sscasn_live' || rec.source === 'sscasn_snapshot') &&
      rec.fetchedAt
    );
  }

  async function readJsonSnapshotFile(filePath) {
    if (!filePath) return null;
    try {
      const raw = await fs.readFile(filePath, 'utf8');
      const parsed = JSON.parse(raw);
      if (isRealLiveRecord(parsed)) {
        const unpacked = unpackCompactDataset(parsed);
        if (unpacked.length > 0) {
          return {
            ...parsed,
            count: unpacked.length,
            items: unpacked
          };
        }
      }
    } catch {
      // Snapshot belum ada atau rusak
    }
    return null;
  }

  async function readSnapshot() {
    return (await readJsonSnapshotFile(snapshotPath)) || (await readJsonSnapshotFile(seedPath));
  }

  async function writeSnapshot(payload) {
    if (!snapshotPath) return;
    try {
      await fs.mkdir(path.dirname(snapshotPath), { recursive: true });
      await fs.writeFile(snapshotPath, JSON.stringify(payload), 'utf8');
    } catch {
      // Abaikan error write pada filesystem read-only
    }
  }

  async function refreshFromLive() {
    lastUpstreamAttemptAt = Date.now();
    const res = await fetchSscasnFormasi(
      { year: '2026', pengadaan: 'ALL', maxRecords: 100000 },
      { fetchImpl, endpoint2026, timeoutMs: 45000 }
    );
    if (!res.items || res.items.length === 0) {
      throw new Error('API SSCASN 2026 mengembalikan 0 formasi.');
    }

    const fetchedAt = new Date().toISOString();
    const record = {
      source: 'sscasn_live',
      year: '2026',
      sourceUrl: res.sourceUrl || endpoint2026,
      fetchedAt,
      count: res.items.length,
      items: res.items
    };
    memoryCache = {
      expiresAt: Date.now() + cacheTtlMs,
      lastError: '',
      data: record
    };
    await writeSnapshot(record);
    return record;
  }

  async function getFormasi({ forceRefresh = false, bypassCooldown = false } = {}) {
    if (!forceRefresh && memoryCache && Date.now() < memoryCache.expiresAt) {
      return {
        ...memoryCache.data,
        cached: true,
        ...(memoryCache.lastError ? { liveError: memoryCache.lastError } : {})
      };
    }

    if (
      forceRefresh &&
      !bypassCooldown &&
      memoryCache &&
      Date.now() - lastUpstreamAttemptAt < manualRefreshCooldownMs
    ) {
      return {
        ...memoryCache.data,
        cached: true,
        rateLimited: true,
        ...(memoryCache.lastError ? { liveError: memoryCache.lastError } : {})
      };
    }

    if (!inFlightPromise) {
      inFlightPromise = refreshFromLive().finally(() => {
        inFlightPromise = null;
      });
    }

    try {
      const liveData = await inFlightPromise;
      return { ...liveData, cached: false };
    } catch (err) {
      const liveError = err?.message || 'Gagal mengambil data live SSCASN 2026.';

      if (isRealLiveRecord(memoryCache?.data)) {
        const snapshotData = {
          ...memoryCache.data,
          source: 'sscasn_snapshot'
        };
        memoryCache = {
          expiresAt: Date.now() + failureBackoffMs,
          lastError: liveError,
          data: snapshotData
        };
        return {
          ...snapshotData,
          cached: true,
          liveError
        };
      }

      const snapshot = await readSnapshot();
      if (snapshot) {
        const snapshotData = {
          ...snapshot,
          source: 'sscasn_snapshot'
        };
        memoryCache = {
          expiresAt: Date.now() + failureBackoffMs,
          lastError: liveError,
          data: snapshotData
        };
        return {
          ...snapshotData,
          cached: true,
          liveError
        };
      }

      const fallbackRecord = {
        source: 'fallback_sample',
        year: '2026',
        fetchedAt: null,
        count: fallbackItems.length,
        items: fallbackItems
      };
      memoryCache = {
        expiresAt: Date.now() + failureBackoffMs,
        lastError: liveError,
        data: fallbackRecord
      };
      return {
        ...fallbackRecord,
        liveError
      };
    }
  }

  return { getFormasi };
}
