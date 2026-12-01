import { fetchSscasnPendidikan } from '../../src/sscasnSync.js';

export default async function handler(req, res) {
  try {
    const reqUrl = new URL(req.url || '/api/sscasn/pendidikan', 'https://localhost');
    const result = await fetchSscasnPendidikan({
      year: reqUrl.searchParams.get('year') || '2026',
      tingkat: reqUrl.searchParams.get('tingkat') || 'ALL',
      nama: reqUrl.searchParams.get('nama') || '',
      limit: Number(reqUrl.searchParams.get('limit') || 100)
    });
    res.status(200).json(result);
  } catch (err) {
    res.status(502).json({
      error: err?.message || 'Gagal mengambil referensi pendidikan dari SSCASN.'
    });
  }
}
