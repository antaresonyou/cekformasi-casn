import { createAutoSyncService } from '../src/autoSyncService.js';

const autoSync = createAutoSyncService({
  snapshotPath: '/tmp/casn-live-cache.json'
});

const ADMIN_REFRESH_TOKEN = process.env.REFRESH_ADMIN_TOKEN || '';

export default async function handler(req, res) {
  try {
    const reqUrl = new URL(req.url || '/api/formasi', 'https://localhost');
    const forceRefresh = reqUrl.searchParams.get('refresh') === '1';
    const token =
      reqUrl.searchParams.get('token') || req.headers['x-refresh-token'] || '';
    const bypassCooldown = Boolean(
      ADMIN_REFRESH_TOKEN && token === ADMIN_REFRESH_TOKEN
    );

    const result = await autoSync.getFormasi({ forceRefresh, bypassCooldown });

    if (!forceRefresh && (result.source === 'sscasn_live' || result.source === 'sscasn_snapshot')) {
      res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=3600');
    } else if (!forceRefresh) {
      res.setHeader('Cache-Control', 'public, s-maxage=60');
    } else {
      res.setHeader('Cache-Control', 'no-store');
    }

    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({ error: err?.message || 'Internal Server Error' });
  }
}
