import { inferProvinceFromLocation, parseImportedData } from './search.js';

export const SSCASN_DEFAULT_BASE = 'https://api-sscasn.bkn.go.id';
export const SSCASN_2026_BASE = 'https://api-rekrutmen.bkn.go.id';
export const SSCASN_2026_EVENT_ENDPOINT = `${SSCASN_2026_BASE}/portal/api/event`;
export const SSCASN_2026_ENDPOINT = `${SSCASN_2026_BASE}/portal/api/spf`;

export const SSCASN_TINGKAT_OPTIONS = [
  { code: '15', label: 'SLTA / SMA / SMK Sederajat' },
  { code: '20', label: 'D-I / D-II' },
  { code: '30', label: 'D-III (Diploma 3)' },
  { code: '35', label: 'D-IV (Sarjana Terapan)' },
  { code: '40', label: 'S-1 (Sarjana)' },
  { code: '45', label: 'Profesi' },
  { code: '50', label: 'S-2 (Magister)' }
];

export const SSCASN_PENGADAAN_MAP = {
  '2': 'CPNS',
  '3': 'PPPK Guru',
  '4': 'PPPK Nakes',
  '5': 'PPPK Teknis'
};

function buildHeaders() {
  return {
    'User-Agent': 'Mozilla/5.0 (compatible; CekFormasiCASN/1.0)',
    Accept: 'application/json, text/plain, */*',
    Origin: 'https://sscasn.bkn.go.id',
    Referer: 'https://sscasn.bkn.go.id/'
  };
}

function inferInstansiKategori(name) {
  if (/kementerian/i.test(name)) return 'Kementerian';
  if (/pemerintah|pemprov|pemkab|pemkot/i.test(name)) return 'Pemda';
  return 'Lembaga Negara';
}

const AGENCY_STAGE_RULES = [
  [/kementerian keuangan/i, ['SKD (CAT BKN)', 'SKB CAT BKN', 'Psikotes', 'Wawancara']],
  [/komunikasi dan digital|kominfo/i, ['SKD (CAT BKN)', 'SKB CAT BKN', 'Praktik Kerja / Uji Teknis', 'Wawancara']],
  [/bssn|badan siber/i, ['SKD (CAT BKN)', 'SKB CAT BKN', 'Psikotes', 'Kesamaptaan / Fisik', 'Wawancara']],
  [/imigrasi dan pemasyarakatan/i, ['SKD (CAT BKN)', 'SKB CAT BKN', 'Kesamaptaan / Fisik', 'Wawancara']],
  [/kementerian hukum/i, ['SKD (CAT BKN)', 'SKB CAT BKN', 'Wawancara']],
  [/kejaksaan/i, ['SKD (CAT BKN)', 'SKB CAT BKN', 'Psikotes', 'Kesamaptaan / Fisik', 'Wawancara']],
  [/kpk|komisi pemberantasan korupsi/i, ['SKD (CAT BKN)', 'SKB CAT BKN', 'Psikotes', 'Wawancara']],
  [/kementerian luar negeri/i, ['SKD (CAT BKN)', 'SKB CAT BKN', 'Tes Bahasa Asing', 'Psikotes', 'Wawancara']],
  [/otorita ibu kota nusantara|oikn/i, ['SKD (CAT BKN)', 'SKB CAT BKN', 'Psikotes', 'Wawancara']],
  [/bpkp|bpk\b|ppatk|ombudsman/i, ['SKD (CAT BKN)', 'SKB CAT BKN', 'Psikotes', 'Wawancara']],
  [/basarnas|pencarian dan pertolongan/i, ['SKD (CAT BKN)', 'SKB CAT BKN', 'Kesamaptaan / Fisik']],
  [/kementerian agama/i, ['SKD (CAT BKN)', 'SKB CAT BKN', 'Praktik Kerja / Uji Teknis', 'Wawancara']]
];

export function inferStagesByAgency(instansiName = '', jenisPengadaan = 'CPNS') {
  if (/^pppk/i.test(jenisPengadaan)) {
    return ['Seleksi Kompetensi PPPK (CAT)'];
  }
  for (const [pattern, stages] of AGENCY_STAGE_RULES) {
    if (pattern.test(instansiName)) return stages;
  }
  return ['SKD (CAT BKN)', 'SKB CAT BKN'];
}

/**
 * Pisahkan string kualifikasi pendidikan dari SSCASN (`|` / `/` / `;`)
 * tanpa memotong tanda `/` yang berada di dalam tanda kurung `(...)`.
 */
export function splitSscasnPendidikan(rawText) {
  const input = String(rawText || '').trim();
  if (!input) return [];

  const result = [];
  let depth = 0;
  let current = '';

  for (const ch of input) {
    if (ch === '(') depth += 1;
    else if (ch === ')') depth = Math.max(0, depth - 1);

    if ((ch === '|' || ch === '/' || ch === ';') && depth === 0) {
      result.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);

  return result.map((s) => s.trim()).filter(Boolean);
}

/**
 * Normalisasi 1 item respon SSCASN (mendukung skema baru 2026 `api-rekrutmen.bkn.go.id/portal/api/spf`
 * maupun skema lama `api-sscasn.bkn.go.id/{year}/portal/spf`).
 */
export function normalizeSscasnSpfItem(raw, idx, { pengadaanLabel = 'CPNS', majorLabel = '' } = {}) {
  const instansi =
    raw.ins_nm ||
    raw.instansi_nm ||
    raw.nama_instansi ||
    (typeof raw.instansi === 'object' && raw.instansi !== null ? raw.instansi.nama : raw.instansi) ||
    'Instansi SSCASN';

  const jabatan =
    raw.nama_jabatan ||
    raw.jabatan_nm ||
    (typeof raw.jabatan === 'object' && raw.jabatan !== null ? raw.jabatan.nama : raw.jabatan) ||
    'Jabatan CASN';

  const lokasi =
    raw.lokasi_formasi ||
    raw.lokasi_nm ||
    raw.nama_lokasi ||
    (typeof raw.lokasi === 'object' && raw.lokasi !== null ? raw.lokasi.nama : raw.lokasi) ||
    'Indonesia';

  const unitKerja = raw.unit_nm || raw.unit_kerja || raw.nama_event || lokasi;
  const jenisFormasi = raw.jenis_formasi || raw.formasi_nm || raw.jenis_formasi_nm || raw.formasi || 'Umum';
  const jumlahFormasi = Math.max(
    1,
    Number(raw.jumlah ?? raw.jumlah_formasi ?? raw.jml_formasi ?? raw.jumlah_kebutuhan ?? 1) || 1
  );
  const gajiMin = Number(raw.penghasilan_min ?? raw.gaji_min ?? 0) || 0;
  const gajiMax = Number(raw.penghasilan_max ?? raw.gaji_max ?? 0) || 0;

  let pendidikan = [];
  if (Array.isArray(raw.pendidikan)) {
    pendidikan = raw.pendidikan
      .map((p) => (typeof p === 'object' && p !== null ? p.nama : String(p)))
      .map((s) => s.trim())
      .filter(Boolean);
  } else if (typeof raw.nama_pendidikan === 'string' && raw.nama_pendidikan.trim()) {
    pendidikan = splitSscasnPendidikan(raw.nama_pendidikan);
  } else if (typeof raw.pendidikan_nm === 'string' && raw.pendidikan_nm.trim()) {
    pendidikan = splitSscasnPendidikan(raw.pendidikan_nm);
  } else if (majorLabel) {
    pendidikan = [majorLabel];
  }

  const jenisPengadaan = raw.jenis_pengadaan || raw.pengadaan_nm || pengadaanLabel;
  const tahapanSeleksi = inferStagesByAgency(String(instansi), String(jenisPengadaan));
  const usiaMin = Number(raw.usia_min || 0) || 0;
  const usiaMax = Number(raw.usia_max || 0) || 0;

  let requirements = [];
  if (Array.isArray(raw.persyaratan) && raw.persyaratan.length > 0) {
    requirements = raw.persyaratan
      .map((req) => (typeof req === 'object' && req !== null ? req.nama : String(req)))
      .map((s) => s.replace(/<[^>]+>/g, '').trim())
      .filter(Boolean);
  }
  if (raw.disable === '1' || raw.disabilitas === 1) {
    requirements.push('Tersedia untuk pelamar penyandang disabilitas');
  }
  if (String(raw.is_butuh_str) === '1') {
    requirements.push('Wajib melampirkan Surat Tanda Register (STR) aktif');
  }
  if (raw.usia_min || raw.usia_max) {
    requirements.push(`Rentang usia: ${raw.usia_min || '?'}–${raw.usia_max || '?'} tahun`);
  }
  if (requirements.length === 0) {
    requirements.push('Sesuai pengumuman resmi instansi di portal SSCASN BKN');
  }

  return {
    id: String(raw.formasi_id || raw.rekrutmen_id || raw.id || `SSCASN-${idx + 1}`),
    instansi: String(instansi).trim(),
    kategoriInstansi: inferInstansiKategori(String(instansi)),
    kodeInstansi: String(raw.ins_kd || raw.kode_instansi || '-'),
    jabatan: String(jabatan).trim(),
    unitKerja: String(unitKerja).trim(),
    lokasi: String(lokasi).trim(),
    provinsi: inferProvinceFromLocation(String(lokasi), String(instansi)),
    jenisPengadaan: String(jenisPengadaan).trim(),
    jenisFormasi: String(jenisFormasi).trim(),
    jumlahFormasi,
    usiaMin,
    usiaMax,
    gajiMin,
    gajiMax,
    pendidikan: pendidikan.length > 0 ? pendidikan : ['Lihat detail di SSCASN'],
    tahapanSeleksi,
    persyaratan: requirements,
    deskripsi: String(
      raw.jobdesc || `Formasi sinkronisasi SSCASN (${jenisPengadaan}) — ${jabatan} pada ${instansi}.`
    ).trim(),
    portalUrl: raw.portal_url || 'https://sscasn.bkn.go.id'
  };
}

function formatEndpointError(url, status, bodyMessage = '') {
  if (status === 502 || status === 503 || status === 504) {
    return `Server API SSCASN (${url}) merespons HTTP ${status}${bodyMessage ? ` (${bodyMessage})` : ''} — backend BKN sedang gangguan/maintenance sementara.`;
  }
  if (status === 404) {
    return `Endpoint SSCASN (${url}) merespons HTTP 404 — jalur API periode ini sudah dipindahkan atau belum dibuka BKN.`;
  }
  return `SSCASN (${url}) merespons HTTP ${status}${bodyMessage ? `: ${bodyMessage}` : ''}`;
}

async function fetchJsonWithError(url, { fetchImpl = globalThis.fetch, timeoutMs = 15000 } = {}) {
  const res = await fetchImpl(url, {
    headers: buildHeaders(),
    signal: AbortSignal.timeout(timeoutMs)
  });

  let payload = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  if (!res.ok) {
    throw new Error(formatEndpointError(url, res.status, payload?.message || ''));
  }

  return payload;
}

export async function fetchSscasn2026Events({
  fetchImpl = globalThis.fetch,
  eventEndpoint = SSCASN_2026_EVENT_ENDPOINT,
  timeoutMs = 10000
} = {}) {
  const payload = await fetchJsonWithError(eventEndpoint, { fetchImpl, timeoutMs });
  const events = Array.isArray(payload?.data) ? payload.data : [];
  return events
    .filter((ev) => ev && ev.event_id)
    .map((ev) => ({
      eventId: String(ev.event_id),
      namaEvent: String(ev.nama_event || 'Seleksi CASN 2026')
    }));
}

async function fetchNew2026SpfRaw({
  fetchImpl = globalThis.fetch,
  endpoint = SSCASN_2026_ENDPOINT,
  eventEndpoint = SSCASN_2026_EVENT_ENDPOINT,
  eventId = '',
  timeoutMs = 35000
} = {}) {
  let targetEventIds = eventId ? [String(eventId)] : [];

  if (targetEventIds.length === 0) {
    try {
      const events = await fetchSscasn2026Events({
        fetchImpl,
        eventEndpoint,
        timeoutMs: Math.min(10000, timeoutMs)
      });
      targetEventIds = events.map((e) => e.eventId);
    } catch (err) {
      // Fallback to direct endpoint only if event endpoint returned 404
      if (!/HTTP 404/.test(err?.message || '')) {
        throw err;
      }
    }
  }

  if (targetEventIds.length === 0) {
    const payload = await fetchJsonWithError(endpoint, { fetchImpl, timeoutMs });
    const list = Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload)
        ? payload
        : null;
    if (!list) {
      throw new Error(payload?.message || 'Format respons API SSCASN 2026 tidak berisi array data.');
    }
    return list;
  }

  const combined = [];
  let lastError = null;
  for (const id of targetEventIds) {
    const url = `${endpoint}/${encodeURIComponent(id)}`;
    try {
      const payload = await fetchJsonWithError(url, { fetchImpl, timeoutMs });
      const list = Array.isArray(payload?.data) ? payload.data : [];
      for (const item of list) {
        combined.push(item);
      }
    } catch (err) {
      lastError = err;
    }
  }

  if (combined.length === 0 && lastError) {
    throw lastError;
  }

  return combined;
}

async function fetchPendidikanSingleLevel(
  { year, tingkat, nama, limit },
  { fetchImpl, baseUrl }
) {
  const query = new URLSearchParams({
    tingkat: String(tingkat),
    nama: nama.trim() ? nama.trim() : 'null',
    limit: String(Math.min(500, Math.max(10, Number(limit) || 100)))
  });

  const candidates = [
    `${baseUrl}/${year}/referensi/pendidikan?${query.toString()}`,
    `${baseUrl}/${year}/portal/referensi/pendidikan?${query.toString()}`
  ];

  let lastError = null;
  for (const url of candidates) {
    try {
      const res = await fetchImpl(url, {
        headers: buildHeaders(),
        signal: AbortSignal.timeout(8000)
      });
      if (!res.ok) {
        lastError = new Error(formatEndpointError(url, res.status));
        continue;
      }
      const payload = await res.json();
      const rawList = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.data?.data)
            ? payload.data.data
            : [];

      return {
        sourceUrl: url,
        items: rawList
          .map((item) => ({
            kode: String(item.cepat_kode || item.id || item.kode || ''),
            nama: String(item.nama || '').trim(),
            tingkatId: String(item.tingkat_pendidikan_id || tingkat)
          }))
          .filter((x) => x.kode && x.nama)
      };
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('Gagal terhubung ke API SSCASN.');
}

/**
 * Ambil daftar referensi pendidikan dari API SSCASN.
 * Untuk tahun 2026, mencoba endpoint baru `api-rekrutmen.bkn.go.id/portal/api/spf` terlebih dahulu.
 */
export async function fetchSscasnPendidikan(
  { year = '2026', tingkat = '40', nama = '', limit = 100 } = {},
  {
    fetchImpl = globalThis.fetch,
    baseUrl = SSCASN_DEFAULT_BASE,
    endpoint2026 = SSCASN_2026_ENDPOINT,
    eventEndpoint2026 = SSCASN_2026_EVENT_ENDPOINT,
    timeoutMs = 35000
  } = {}
) {
  const safeYear = String(year || '2026').replace(/[^0-9]/g, '') || '2026';

  if (safeYear === '2026') {
    const rawList = await fetchNew2026SpfRaw({
      fetchImpl,
      endpoint: endpoint2026,
      eventEndpoint: eventEndpoint2026,
      timeoutMs
    });
    const majorsSet = new Set();
    for (const raw of rawList) {
      for (const m of splitSscasnPendidikan(raw.nama_pendidikan || raw.pendidikan_nm || '')) {
        majorsSet.add(m);
      }
    }
    const q = nama.trim().toLowerCase();
    const filtered = Array.from(majorsSet)
      .filter((m) => (!q ? true : m.toLowerCase().includes(q)))
      .slice(0, Number(limit) || 100)
      .map((m) => ({ kode: m, nama: m, tingkatId: String(tingkat) }));

    return { sourceUrl: endpoint2026, items: filtered };
  }

  const tingkatList =
    String(tingkat).toUpperCase() === 'ALL'
      ? ['40', '30', '15', '35', '45', '50']
      : [String(tingkat || '40')];

  const dedup = new Map();
  let sourceUrl = '';
  let lastError = null;

  for (const lvl of tingkatList) {
    try {
      const res = await fetchPendidikanSingleLevel(
        { year: safeYear, tingkat: lvl, nama, limit: tingkatList.length > 1 ? 50 : limit },
        { fetchImpl, baseUrl }
      );
      if (!sourceUrl) sourceUrl = res.sourceUrl;
      for (const item of res.items) {
        if (!dedup.has(item.kode)) dedup.set(item.kode, item);
      }
    } catch (err) {
      lastError = err;
    }
  }

  if (dedup.size === 0 && lastError) {
    throw new Error(
      `Gagal terhubung ke API SSCASN (${lastError.message || 'jaringan tidak tersedia atau periode tutup'}).`
    );
  }

  return {
    sourceUrl,
    items: Array.from(dedup.values()).slice(0, Number(limit) || 100)
  };
}

async function fetchSpfPages(
  { year, kodeRefPend = '', pengadaanCode = '2', maxRecords = 100, majorLabel = '' },
  { fetchImpl, baseUrl }
) {
  const pengadaanLabel = SSCASN_PENGADAAN_MAP[String(pengadaanCode)] || 'CPNS';
  const collected = [];
  let offset = 0;

  while (collected.length < maxRecords) {
    const query = new URLSearchParams({
      pengadaan_kd: String(pengadaanCode),
      pengadaan: String(pengadaanCode),
      offset: String(offset)
    });
    if (kodeRefPend) {
      query.set('kode_ref_pend', String(kodeRefPend));
    }

    const url = `${baseUrl}/${year}/portal/spf?${query.toString()}`;
    const res = await fetchImpl(url, {
      headers: buildHeaders(),
      signal: AbortSignal.timeout(10000)
    });

    if (!res.ok) {
      throw new Error(formatEndpointError(url, res.status));
    }

    const payload = await res.json();
    const pageItems = Array.isArray(payload?.data?.data)
      ? payload.data.data
      : Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload)
          ? payload
          : [];

    if (pageItems.length === 0) break;

    for (const raw of pageItems) {
      if (raw.ins_nm || raw.instansi || raw.jabatan_nm || raw.jabatan || raw.nama_jabatan) {
        collected.push(
          normalizeSscasnSpfItem(raw, collected.length, { pengadaanLabel, majorLabel })
        );
      } else {
        const [normalized] = parseImportedData(JSON.stringify([raw]));
        collected.push(normalized);
      }
      if (collected.length >= maxRecords) break;
    }

    if (pageItems.length < 10) break;
    offset += pageItems.length;
  }

  return collected;
}

/**
 * Tarik daftar formasi aktif SSCASN.
 * Untuk tahun 2026 memakai endpoint baru `https://api-rekrutmen.bkn.go.id/portal/api/spf`.
 * Untuk 2024/2025 memakai `https://api-sscasn.bkn.go.id/{year}/portal/spf`.
 */
export async function fetchSscasnFormasi(
  {
    year = '2026',
    kodeRefPend = '',
    pengadaan = 'ALL',
    tingkat = 'ALL',
    nama = '',
    eventId = '',
    maxRecords = 50000,
    majorLabel = ''
  } = {},
  {
    fetchImpl = globalThis.fetch,
    baseUrl = SSCASN_DEFAULT_BASE,
    endpoint2026 = SSCASN_2026_ENDPOINT,
    eventEndpoint2026 = SSCASN_2026_EVENT_ENDPOINT,
    timeoutMs = 35000
  } = {}
) {
  const safeYear = String(year || '2026').replace(/[^0-9]/g, '') || '2026';
  const safeKode = String(kodeRefPend || '').trim();
  const isAllKode = !safeKode || safeKode.toUpperCase() === 'ALL';
  const cap = Math.min(100000, Math.max(10, Number(maxRecords) || 50000));

  if (safeYear === '2026') {
    const rawList = await fetchNew2026SpfRaw({
      fetchImpl,
      endpoint: endpoint2026,
      eventEndpoint: eventEndpoint2026,
      eventId,
      timeoutMs
    });
    let normalized = rawList.map((raw, idx) =>
      normalizeSscasnSpfItem(raw, idx, { pengadaanLabel: 'CPNS', majorLabel })
    );

    if (String(pengadaan).toUpperCase() !== 'ALL') {
      const targetPengadaan = (SSCASN_PENGADAAN_MAP[String(pengadaan)] || '').toLowerCase();
      if (targetPengadaan) {
        normalized = normalized.filter((item) =>
          item.jenisPengadaan.toLowerCase().includes(targetPengadaan)
        );
      }
    }

    const filterMajor = (!isAllKode ? safeKode : nama).trim().toLowerCase();
    if (filterMajor) {
      normalized = normalized.filter((item) =>
        item.pendidikan.some((p) => p.toLowerCase().includes(filterMajor))
      );
    }

    const sliced = normalized.slice(0, cap);
    return {
      year: safeYear,
      sourceUrl: endpoint2026,
      kodeRefPend: safeKode || 'ALL',
      pengadaan:
        String(pengadaan).toUpperCase() === 'ALL'
          ? 'Semua Pengadaan'
          : (SSCASN_PENGADAAN_MAP[String(pengadaan)] || 'CPNS'),
      count: sliced.length,
      items: sliced
    };
  }

  const pengadaanCodes =
    String(pengadaan).toUpperCase() === 'ALL'
      ? ['2', '5', '3', '4']
      : [String(pengadaan || '2')];

  const dedup = new Map();
  let lastError = null;

  const addItems = (items) => {
    for (const item of items) {
      if (!dedup.has(item.id)) dedup.set(item.id, item);
      if (dedup.size >= cap) break;
    }
  };

  if (!isAllKode) {
    for (const code of pengadaanCodes) {
      try {
        const items = await fetchSpfPages(
          {
            year: safeYear,
            kodeRefPend: safeKode,
            pengadaanCode: code,
            maxRecords: cap - dedup.size,
            majorLabel
          },
          { fetchImpl, baseUrl }
        );
        addItems(items);
      } catch (err) {
        lastError = err;
      }
      if (dedup.size >= cap) break;
    }
  } else {
    for (const code of pengadaanCodes) {
      try {
        const items = await fetchSpfPages(
          {
            year: safeYear,
            kodeRefPend: '',
            pengadaanCode: code,
            maxRecords: Math.min(60, cap - dedup.size),
            majorLabel
          },
          { fetchImpl, baseUrl }
        );
        addItems(items);
      } catch (err) {
        lastError = err;
      }
      if (dedup.size >= cap) break;
    }

    if (dedup.size === 0) {
      const refResult = await fetchSscasnPendidikan(
        { year: safeYear, tingkat, nama, limit: 12 },
        { fetchImpl, baseUrl }
      );

      for (const major of refResult.items.slice(0, 8)) {
        for (const code of pengadaanCodes) {
          try {
            const items = await fetchSpfPages(
              {
                year: safeYear,
                kodeRefPend: major.kode,
                pengadaanCode: code,
                maxRecords: Math.min(25, cap - dedup.size),
                majorLabel: major.nama
              },
              { fetchImpl, baseUrl }
            );
            addItems(items);
          } catch (err) {
            lastError = err;
          }
          if (dedup.size >= cap) break;
        }
        if (dedup.size >= cap) break;
      }
    }
  }

  if (dedup.size === 0 && lastError) {
    throw lastError;
  }

  const finalItems = Array.from(dedup.values());
  return {
    year: safeYear,
    kodeRefPend: safeKode || 'ALL',
    pengadaan:
      String(pengadaan).toUpperCase() === 'ALL'
        ? 'Semua Pengadaan'
        : (SSCASN_PENGADAAN_MAP[String(pengadaan)] || 'CPNS'),
    count: finalItems.length,
    items: finalItems
  };
}
