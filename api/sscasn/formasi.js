import { fetchSscasnFormasi } from '../../src/sscasnSync.js';

export default async function handler(req, res) {
  try {
    const reqUrl = new URL(req.url || '/api/sscasn/formasi', 'https://localhost');
    const result = await fetchSscasnFormasi({
      year: reqUrl.searchParams.get('year') || '2026',
      kodeRefPend: reqUrl.searchParams.get('kode_ref_pend') || '',
      pengadaan: reqUrl.searchParams.get('pengadaan') || 'ALL',
      tingkat: reqUrl.searchParams.get('tingkat') || 'ALL',
      nama: reqUrl.searchParams.get('nama') || '',
      maxRecords: Number(reqUrl.searchParams.get('limit') || 500),
      majorLabel: reqUrl.searchParams.get('major_label') || ''
    });
    res.status(200).json(result);
  } catch (err) {
    res.status(502).json({
      error: err?.message || 'Gagal mengambil formasi dari SSCASN.'
    });
  }
}
