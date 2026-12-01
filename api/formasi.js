import { FORMASI_DATA } from '../data/formasi.js';
import { fetchSscasn2026Events } from '../src/sscasnSync.js';

export default async function handler(req, res) {
  try {
    const reqUrl = new URL(req.url || '/api/formasi', 'https://localhost');
    const forceRefresh = reqUrl.searchParams.get('refresh') === '1';

    let events = [];
    let liveError = '';
    try {
      events = await fetchSscasn2026Events({ timeoutMs: 6000 });
    } catch (err) {
      liveError = err?.message || 'Gagal menghubungi API event SSCASN 2026.';
    }

    if (events.length > 0) {
      res.setHeader(
        'Cache-Control',
        forceRefresh ? 'no-store' : 'public, s-maxage=900, stale-while-revalidate=3600'
      );
      res.status(200).json({
        source: 'cdn_snapshot',
        year: '2026',
        cdnUrl: '/data/live-2026.json',
        events,
        liveCheckedAt: new Date().toISOString()
      });
      return;
    }

    res.setHeader('Cache-Control', forceRefresh ? 'no-store' : 'public, s-maxage=60');
    res.status(200).json({
      source: 'fallback_sample',
      year: '2026',
      cdnUrl: '/data/live-2026.json',
      fetchedAt: null,
      count: FORMASI_DATA.length,
      items: FORMASI_DATA,
      liveError
    });
  } catch (err) {
    res.status(500).json({ error: err?.message || 'Internal Server Error' });
  }
}
