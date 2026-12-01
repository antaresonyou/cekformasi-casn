import { formatRupiah, isCatOnlySelection } from './search.js';

export const MAX_COMPARE_ITEMS = 4;

/**
 * Tambah atau hapus ID formasi ke daftar perbandingan (maksimal 4 item).
 */
export function toggleCompareId(compareIds, id, maxItems = MAX_COMPARE_ITEMS) {
  const next = Array.isArray(compareIds) ? [...compareIds] : [];
  const targetId = String(id || '').trim();
  if (!targetId) return { ids: next, limitReached: false };

  const existingIdx = next.indexOf(targetId);
  if (existingIdx !== -1) {
    next.splice(existingIdx, 1);
    return { ids: next, limitReached: false };
  }

  if (next.length >= maxItems) {
    return { ids: next, limitReached: true };
  }

  next.push(targetId);
  return { ids: next, limitReached: false };
}

/**
 * Susun ringkasan perbandingan antar formasi terpilih beserta penanda kuota terbanyak & gaji tertinggi.
 */
export function buildComparisonSummary(dataset, compareIds) {
  const byId = new Map((dataset || []).map((item) => [item.id, item]));
  const items = (compareIds || [])
    .map((id) => byId.get(id))
    .filter(Boolean)
    .slice(0, MAX_COMPARE_ITEMS);

  if (items.length === 0) {
    return {
      items: [],
      maxKuota: 0,
      maxGaji: 0
    };
  }

  const maxKuota = Math.max(...items.map((i) => Number(i.jumlahFormasi || 0)));
  const maxGaji = Math.max(...items.map((i) => Number(i.gajiMax || i.gajiMin || 0)));

  const enriched = items.map((item) => {
    const stages = Array.isArray(item.tahapanSeleksi) ? item.tahapanSeleksi : [];
    const kuota = Number(item.jumlahFormasi || 0);
    const gajiTop = Number(item.gajiMax || item.gajiMin || 0);

    return {
      ...item,
      isTopKuota: items.length > 1 && kuota > 0 && kuota === maxKuota,
      isTopGaji: items.length > 1 && gajiTop > 0 && gajiTop === maxGaji,
      isFullCat: isCatOnlySelection(stages),
      gajiFormatted:
        item.gajiMax > 0
          ? `${formatRupiah(item.gajiMin)} – ${formatRupiah(item.gajiMax)}`
          : item.gajiMin > 0
            ? formatRupiah(item.gajiMin)
            : 'Sesuai standar instansi'
    };
  });

  return {
    items: enriched,
    maxKuota,
    maxGaji
  };
}
