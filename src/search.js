import { MAJOR_ALIASES } from '../data/formasi.js';

/**
 * Normalisasi teks untuk pencarian longgar (abaikan tanda hubung, titik, dan spasi ganda).
 * Contoh: "S-1 Teknik Informatika" -> "s1 teknik informatika"
 */
export function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/d-iii|d3/g, 'd3')
    .replace(/d-iv|d4/g, 'd4')
    .replace(/[-./_,()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractJenjang(majorName) {
  const text = String(majorName || '').trim();
  if (/^S-?2\b/i.test(text)) return 'S-2';
  if (/^S-?1\b/i.test(text)) return 'S-1';
  if (/^D-?IV\b|^D4\b/i.test(text)) return 'D-IV';
  if (/^D-?III\b|^D3\b/i.test(text)) return 'D-III';
  if (/^Profesi\b/i.test(text)) return 'Profesi';
  if (/^(SMA|SMK|SLTA)/i.test(text)) return 'SMA/SMK';
  return 'Lainnya';
}

export function stripJenjangPrefix(majorName) {
  return String(majorName || '')
    .replace(/^(S-?2|S-?1|D-?IV|D-?III|D4|D3|Profesi)\s+/i, '')
    .trim();
}

export function formatRupiah(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) return '-';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(num);
}

function buildNormalizedAliasLookup(aliasesMap = MAJOR_ALIASES) {
  const lookup = new Map();
  for (const [k, list] of Object.entries(aliasesMap || {})) {
    lookup.set(normalizeText(k), list);
  }
  return lookup;
}

const NORMALIZED_MAJOR_ALIASES = buildNormalizedAliasLookup(MAJOR_ALIASES);

/**
 * Bangun daftar jurusan unik lengkap dengan jumlah formasi, kuota, dan instansi.
 */
export function buildMajorOptions(formasiList, aliasesMap = MAJOR_ALIASES) {
  const map = new Map();
  const aliasLookup = aliasesMap === MAJOR_ALIASES
    ? NORMALIZED_MAJOR_ALIASES
    : buildNormalizedAliasLookup(aliasesMap);

  for (const item of formasiList) {
    const majors = Array.isArray(item.pendidikan) ? item.pendidikan : [];
    for (const rawMajor of majors) {
      const name = String(rawMajor || '').trim();
      if (!name) continue;
      const normKey = normalizeText(name);
      if (!map.has(name)) {
        map.set(name, {
          name,
          jenjang: extractJenjang(name),
          shortName: stripJenjangPrefix(name),
          formasiCount: 0,
          totalKuota: 0,
          instansiSet: new Set(),
          aliases: aliasesMap[name] || aliasLookup.get(normKey) || []
        });
      }
      const entry = map.get(name);
      entry.formasiCount += 1;
      entry.totalKuota += Number(item.jumlahFormasi || 0);
      if (item.instansi) entry.instansiSet.add(item.instansi);
    }
  }

  const jenjangOrder = { 'SMA/SMK': 1, 'D-III': 2, 'D-IV': 3, 'S-1': 4, Profesi: 5, 'S-2': 6, Lainnya: 7 };

  return Array.from(map.values())
    .map((entry) => ({
      name: entry.name,
      jenjang: entry.jenjang,
      shortName: entry.shortName,
      formasiCount: entry.formasiCount,
      totalKuota: entry.totalKuota,
      instansiCount: entry.instansiSet.size,
      aliases: entry.aliases
    }))
    .sort((a, b) => {
      if (b.totalKuota !== a.totalKuota) return b.totalKuota - a.totalKuota;
      const orderDiff = (jenjangOrder[a.jenjang] || 99) - (jenjangOrder[b.jenjang] || 99);
      if (orderDiff !== 0) return orderDiff;
      return a.name.localeCompare(b.name, 'id');
    });
}

/**
 * Cari jurusan untuk komponen combobox (dropdown yang dapat ditulis).
 */
export function searchMajors(majorOptions, query, jenjangFilter = 'Semua') {
  const normQuery = normalizeText(query);
  const compactQuery = normQuery.replace(/\s+/g, '');

  const byJenjang = jenjangFilter && jenjangFilter !== 'Semua'
    ? majorOptions.filter((m) => m.jenjang === jenjangFilter)
    : majorOptions;

  if (!normQuery) {
    return byJenjang;
  }

  const scored = [];
  for (const major of byJenjang) {
    const normName = normalizeText(major.name);
    const compactName = normName.replace(/\s+/g, '');
    const normShort = normalizeText(major.shortName);
    const normAliases = major.aliases.map((a) => normalizeText(a));

    let score = 0;
    if (normName === normQuery || normShort === normQuery) {
      score = 100;
    } else if (normShort.startsWith(normQuery) || normName.startsWith(normQuery)) {
      score = 85;
    } else if (normAliases.some((a) => a === normQuery)) {
      score = 80;
    } else if (normName.includes(normQuery) || compactName.includes(compactQuery)) {
      score = 65;
    } else if (
      normAliases.some(
        (a) => a.startsWith(normQuery) || (a.length >= 3 && (a.includes(normQuery) || normQuery.includes(a)))
      )
    ) {
      score = 50;
    } else {
      // Token-based partial match, e.g. "s1 hukum" or "guru sd"
      const tokens = normQuery.split(' ').filter(Boolean);
      if (tokens.length > 1 && tokens.every((t) => normName.includes(t) || normAliases.some((a) => a.includes(t)))) {
        score = 55;
      }
    }

    if (score > 0) {
      scored.push({ major, score });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.major.totalKuota - a.major.totalKuota;
  });

  return scored.map((s) => s.major);
}

export const NON_CAT_STAGES = [
  'Wawancara',
  'Psikotes',
  'Kesamaptaan / Fisik',
  'Praktik Kerja / Uji Teknis',
  'Tes Bahasa Asing'
];

export function isCatOnlySelection(stages = []) {
  if (!Array.isArray(stages) || stages.length === 0) return false;
  return stages.every((stage) => !NON_CAT_STAGES.includes(stage));
}

export function extractRequirementFlags(item = {}) {
  const reqText = (Array.isArray(item.persyaratan) ? item.persyaratan : []).join(' ');
  const stageText = (Array.isArray(item.tahapanSeleksi) ? item.tahapanSeleksi : []).join(' ');
  const allText = `${reqText} ${stageText}`;

  return {
    needsToefl: /toefl|ielts|toeic|skor bahasa inggris/i.test(reqText),
    needsStrOrSerdik: /\bstr\b|\bstra\b|\bstrttk\b|surat tanda register|\bserdik\b|sertifikat pendidik/i.test(reqText),
    needsExperience: /pengalaman kerja|pengalaman praktik|pengalaman penyuluhan|pengalaman pendampingan|pengalaman mengajar|berpengalaman/i.test(reqText),
    needsPhysical: /tinggi badan|berenang|kesamaptaan|tidak takut ketinggian/i.test(allText)
  };
}

export function extractAgeBounds(item = {}) {
  const defaultMax = /^pppk/i.test(String(item.jenisPengadaan || '')) ? 59 : 35;
  let min = Number(item.usiaMin || 0) || 0;
  let max = Number(item.usiaMax || 0) || 0;

  if (!min || !max) {
    const reqText = (Array.isArray(item.persyaratan) ? item.persyaratan : []).join(' ');
    const rangeMatch = reqText.match(/usia\s*:?\s*(\d{2})\s*[–-]\s*(\d{2})/i);
    if (rangeMatch) {
      if (!min) min = Number(rangeMatch[1]);
      if (!max) max = Number(rangeMatch[2]);
    } else {
      const maxMatch = reqText.match(/usia\s*(?:maksimal|maks\.?)\s*(\d{2})/i);
      if (maxMatch && !max) {
        max = Number(maxMatch[1]);
      }
    }
  }

  return {
    min: min || 18,
    max: max || defaultMax
  };
}

const PROVINCE_PATTERNS = [
  ['DKI Jakarta', /\b(dki jakarta|jakarta pusat|jakarta selatan|jakarta timur|jakarta barat|jakarta utara|jakarta)\b/i],
  ['Jawa Barat', /\b(jawa barat|bandung|bekasi|bogor|depok|cirebon|cibinong)\b/i],
  ['Banten', /\b(banten|serang|tangerang)\b/i],
  ['Jawa Tengah', /\b(jawa tengah|semarang|surakarta|solo|banyumas)\b/i],
  ['DI Yogyakarta', /\b(yogyakarta|diy|sleman)\b/i],
  ['Jawa Timur', /\b(jawa timur|surabaya|malang|kediri|jember|banyuwangi)\b/i],
  ['Sumatera Utara', /\b(sumatera utara|medan|deli serdang)\b/i],
  ['Sumatera Barat', /\b(sumatera barat|padang|bukittinggi)\b/i],
  ['Riau', /\b(riau|pekanbaru|batam)\b/i],
  ['Sumatera Selatan', /\b(sumatera selatan|palembang)\b/i],
  ['Lampung', /\b(lampung|bandar lampung)\b/i],
  ['Kalimantan Timur', /\b(kalimantan timur|ikn|penajam|balikpapan|samarinda)\b/i],
  ['Kalimantan Selatan', /\b(kalimantan selatan|banjarbaru|banjarmasin)\b/i],
  ['Kalimantan Barat', /\b(kalimantan barat|pontianak)\b/i],
  ['Sulawesi Selatan', /\b(sulawesi selatan|makassar)\b/i],
  ['Sulawesi Utara', /\b(sulawesi utara|manado|bitung)\b/i],
  ['Bali', /\b(bali|denpasar)\b/i],
  ['Nusa Tenggara Barat', /\b(nusa tenggara barat|ntb|mataram|lombok)\b/i],
  ['Nusa Tenggara Timur', /\b(nusa tenggara timur|ntt|kupang)\b/i],
  ['Maluku', /\b(maluku|ambon|tual)\b/i],
  ['Papua', /\b(papua|jayapura)\b/i]
];

export function inferProvinceFromLocation(lokasi = '', instansi = '') {
  const combined = `${lokasi} ${instansi}`;
  if (/seluruh indonesia|34 provinsi|regional/i.test(lokasi)) {
    return 'Nasional / Regional';
  }
  for (const [province, regex] of PROVINCE_PATTERNS) {
    if (regex.test(combined)) return province;
  }
  return 'Nasional / Regional';
}

export function buildProvinceOptions(formasiList = []) {
  const counts = new Map();
  for (const item of formasiList) {
    const prov = String(item.provinsi || '').trim() || 'Nasional / Regional';
    counts.set(prov, (counts.get(prov) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => {
      if (a.name === 'Nasional / Regional') return -1;
      if (b.name === 'Nasional / Regional') return 1;
      return b.count - a.count || a.name.localeCompare(b.name, 'id');
    });
}

/**
 * Filter formasi berdasarkan jurusan yang dipilih/ditulis dan filter tambahan.
 */
export function filterFormasi(formasiList, criteria = {}) {
  const {
    selectedMajor = '',
    majorQuery = '',
    jenjang = 'Semua',
    jenisPengadaan = 'Semua',
    kategoriInstansi = 'Semua',
    jenisFormasi = 'Semua',
    caraSeleksi = 'Semua',
    syaratFilter = 'Semua',
    provinsi = 'Semua',
    usiaPelamar = '',
    keyword = '',
    onlySaved = false,
    savedIds = new Set(),
    sortBy = 'kuota_desc'
  } = criteria;

  const targetMajor = String(selectedMajor || '').trim();
  const normTargetMajor = targetMajor ? normalizeText(targetMajor) : '';
  const freeMajorQuery = !targetMajor ? normalizeText(majorQuery) : '';
  const normKeyword = normalizeText(keyword);

  const filtered = formasiList.filter((item) => {
    const majors = Array.isArray(item.pendidikan) ? item.pendidikan : [];

    if (normTargetMajor) {
      if (!majors.some((m) => normalizeText(m) === normTargetMajor)) return false;
    } else if (freeMajorQuery) {
      const matchesAnyMajor = majors.some((m) => {
        const normM = normalizeText(m);
        const aliases = (MAJOR_ALIASES[m] || NORMALIZED_MAJOR_ALIASES.get(normM) || []).map((a) =>
          normalizeText(a)
        );
        return (
          normM.includes(freeMajorQuery) ||
          aliases.some((a) => a === freeMajorQuery || (freeMajorQuery.length >= 3 && a.includes(freeMajorQuery)))
        );
      });
      if (!matchesAnyMajor) return false;
    }

    if (jenjang && jenjang !== 'Semua') {
      const hasJenjang = majors.some((m) => extractJenjang(m) === jenjang);
      if (!hasJenjang) return false;
    }

    if (jenisPengadaan && jenisPengadaan !== 'Semua' && item.jenisPengadaan !== jenisPengadaan) {
      return false;
    }

    if (kategoriInstansi && kategoriInstansi !== 'Semua' && item.kategoriInstansi !== kategoriInstansi) {
      return false;
    }

    if (jenisFormasi && jenisFormasi !== 'Semua' && item.jenisFormasi !== jenisFormasi) {
      return false;
    }

    if (caraSeleksi && caraSeleksi !== 'Semua') {
      const stages = Array.isArray(item.tahapanSeleksi) ? item.tahapanSeleksi : [];
      if (caraSeleksi === 'cat_only') {
        if (!isCatOnlySelection(stages)) return false;
      } else if (caraSeleksi === 'no_interview') {
        if (stages.some((s) => normalizeText(s).includes('wawancara'))) return false;
      } else {
        const targetStage = normalizeText(caraSeleksi);
        if (!stages.some((s) => s === caraSeleksi || normalizeText(s).includes(targetStage))) {
          return false;
        }
      }
    }

    if (syaratFilter && syaratFilter !== 'Semua') {
      const flags = extractRequirementFlags(item);
      if (syaratFilter === 'no_toefl' && flags.needsToefl) return false;
      if (syaratFilter === 'require_toefl' && !flags.needsToefl) return false;
      if (syaratFilter === 'no_experience' && flags.needsExperience) return false;
      if (syaratFilter === 'no_str_serdik' && flags.needsStrOrSerdik) return false;
      if (syaratFilter === 'no_physical' && flags.needsPhysical) return false;
      if (
        syaratFilter === 'no_extra' &&
        (flags.needsToefl || flags.needsExperience || flags.needsStrOrSerdik || flags.needsPhysical)
      ) {
        return false;
      }
    }

    if (provinsi && provinsi !== 'Semua' && item.provinsi !== provinsi) {
      return false;
    }

    const ageNum = Number(usiaPelamar);
    if (Number.isFinite(ageNum) && ageNum >= 15 && ageNum <= 70) {
      const bounds = extractAgeBounds(item);
      if (ageNum < bounds.min || ageNum > bounds.max) return false;
    }

    if (onlySaved && !savedIds.has(item.id)) {
      return false;
    }

    if (normKeyword) {
      const haystack = normalizeText([
        item.instansi,
        item.jabatan,
        item.unitKerja,
        item.lokasi,
        item.deskripsi,
        ...(Array.isArray(item.persyaratan) ? item.persyaratan : []),
        ...(Array.isArray(item.tahapanSeleksi) ? item.tahapanSeleksi : []),
        ...majors
      ].join(' '));
      if (!haystack.includes(normKeyword)) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  if (sortBy === 'gaji_desc') {
    sorted.sort((a, b) => (b.gajiMax || b.gajiMin || 0) - (a.gajiMax || a.gajiMin || 0));
  } else if (sortBy === 'instansi_asc') {
    sorted.sort((a, b) => a.instansi.localeCompare(b.instansi, 'id') || b.jumlahFormasi - a.jumlahFormasi);
  } else {
    sorted.sort((a, b) => (b.jumlahFormasi || 0) - (a.jumlahFormasi || 0) || a.instansi.localeCompare(b.instansi, 'id'));
  }

  return sorted;
}

/**
 * Kelompokkan hasil formasi berdasarkan instansi agar pelamar langsung melihat
 * instansi mana saja yang bisa mereka lamar.
 */
export function groupByInstansi(formasiList) {
  const groups = new Map();

  for (const item of formasiList) {
    const key = item.instansi || 'Instansi Lainnya';
    if (!groups.has(key)) {
      groups.set(key, {
        instansi: key,
        kategoriInstansi: item.kategoriInstansi || 'Instansi',
        kodeInstansi: item.kodeInstansi || '-',
        portalUrl: item.portalUrl || 'https://sscasn.bkn.go.id',
        totalKuota: 0,
        jenisPengadaanSet: new Set(),
        lokasiSet: new Set(),
        gajiMin: Infinity,
        gajiMax: 0,
        items: []
      });
    }

    const group = groups.get(key);
    group.items.push(item);
    group.totalKuota += Number(item.jumlahFormasi || 0);
    if (item.jenisPengadaan) group.jenisPengadaanSet.add(item.jenisPengadaan);
    if (item.lokasi) group.lokasiSet.add(item.lokasi);
    if (item.gajiMin && item.gajiMin < group.gajiMin) group.gajiMin = item.gajiMin;
    if (item.gajiMax && item.gajiMax > group.gajiMax) group.gajiMax = item.gajiMax;
  }

  return Array.from(groups.values())
    .map((g) => ({
      instansi: g.instansi,
      kategoriInstansi: g.kategoriInstansi,
      kodeInstansi: g.kodeInstansi,
      portalUrl: g.portalUrl,
      totalKuota: g.totalKuota,
      jumlahJabatan: g.items.length,
      jenisPengadaan: Array.from(g.jenisPengadaanSet),
      lokasi: Array.from(g.lokasiSet),
      gajiMin: g.gajiMin === Infinity ? 0 : g.gajiMin,
      gajiMax: g.gajiMax,
      items: g.items
    }))
    .sort((a, b) => b.totalKuota - a.totalKuota || a.instansi.localeCompare(b.instansi, 'id'));
}

function splitCsvLine(line, delimiter = ',') {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function normalizeImportedRecord(raw, idx) {
  const instansiName =
    typeof raw.instansi === 'object' && raw.instansi !== null
      ? raw.instansi.nama
      : raw.instansi || raw.ins_nm || raw.nama_instansi || 'Instansi Tidak Diketahui';

  const jabatanName =
    typeof raw.jabatan === 'object' && raw.jabatan !== null
      ? raw.jabatan.nama
      : raw.nama_jabatan || raw.jabatan || raw.jabatan_nm || 'Jabatan Tidak Diketahui';

  const lokasiName =
    typeof raw.lokasi === 'object' && raw.lokasi !== null
      ? raw.lokasi.nama
      : raw.lokasi_formasi || raw.lokasi || raw.lokasi_nm || raw.lokasi_penempatan || 'Indonesia';

  let pendidikanList = [];
  if (Array.isArray(raw.pendidikan)) {
    pendidikanList = raw.pendidikan
      .map((p) => (typeof p === 'object' && p !== null ? p.nama : String(p)))
      .map((s) => s.trim())
      .filter(Boolean);
  } else if (typeof raw.nama_pendidikan === 'string') {
    pendidikanList = raw.nama_pendidikan
      .split(/[;|/]/)
      .map((s) => s.trim())
      .filter(Boolean);
  } else if (typeof raw.pendidikan === 'string') {
    pendidikanList = raw.pendidikan
      .split(/[;|]/)
      .map((s) => s.trim())
      .filter(Boolean);
  } else if (typeof raw.jurusan === 'string') {
    pendidikanList = raw.jurusan
      .split(/[;|]/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  const kategoriGuess =
    raw.kategoriInstansi ||
    raw.kategori_instansi ||
    (/kementerian/i.test(instansiName)
      ? 'Kementerian'
      : /pemerintah|pemprov|pemkab|pemkot/i.test(instansiName)
        ? 'Pemda'
        : 'Lembaga Negara');

  const rawStages = raw.tahapanSeleksi ?? raw.tahapan_seleksi ?? raw.cara_seleksi;
  let tahapanSeleksi = [];
  if (Array.isArray(rawStages)) {
    tahapanSeleksi = rawStages.map((s) => String(s).trim()).filter(Boolean);
  } else if (typeof rawStages === 'string' && rawStages.trim()) {
    tahapanSeleksi = rawStages.split(/[;|]/).map((s) => s.trim()).filter(Boolean);
  }

  const jenisPengadaanStr = String(raw.jenisPengadaan || raw.jenis_pengadaan || 'CPNS').trim();
  if (tahapanSeleksi.length === 0) {
    tahapanSeleksi = /^pppk/i.test(jenisPengadaanStr)
      ? ['Seleksi Kompetensi PPPK (CAT)']
      : ['SKD (CAT BKN)', 'SKB CAT BKN'];
  }

  return {
    id: String(raw.id || raw.formasi_id || raw.rekrutmen_id || `IMPORT-${idx + 1}`),
    instansi: String(instansiName).trim(),
    kategoriInstansi: kategoriGuess,
    kodeInstansi: String(raw.kodeInstansi || raw.kode_instansi || '-'),
    jabatan: String(jabatanName).trim(),
    unitKerja: String(raw.unitKerja || raw.unit_kerja || raw.nama_event || lokasiName).trim(),
    lokasi: String(lokasiName).trim(),
    provinsi: String(raw.provinsi || inferProvinceFromLocation(String(lokasiName), String(instansiName))).trim(),
    jenisPengadaan: jenisPengadaanStr,
    jenisFormasi: String(raw.jenisFormasi || raw.jenis_formasi || raw.formasi || 'Umum').trim(),
    jumlahFormasi: Math.max(
      1,
      Number(raw.jumlah ?? raw.jumlahFormasi ?? raw.jumlah_formasi ?? raw.jml_formasi ?? raw.kuota ?? 1) || 1
    ),
    usiaMin: Number(raw.usiaMin ?? raw.usia_min ?? 0) || 0,
    usiaMax: Number(raw.usiaMax ?? raw.usia_max ?? 0) || 0,
    gajiMin: Number(raw.penghasilan_min ?? raw.gajiMin ?? raw.gaji_min ?? 0) || 0,
    gajiMax: Number(raw.penghasilan_max ?? raw.gajiMax ?? raw.gaji_max ?? 0) || 0,
    pendidikan: pendidikanList.length > 0 ? pendidikanList : ['Semua Jurusan'],
    tahapanSeleksi,
    persyaratan: Array.isArray(raw.persyaratan)
      ? raw.persyaratan.map((p) => (typeof p === 'object' && p !== null ? p.nama : String(p))).filter(Boolean)
      : typeof raw.persyaratan === 'string' && raw.persyaratan.trim()
        ? raw.persyaratan.split(/[;|]/).map((s) => s.trim()).filter(Boolean)
        : ['Lihat pengumuman resmi instansi pada portal SSCASN BKN'],
    deskripsi: String(raw.jobdesc || raw.deskripsi || raw.uraian || 'Informasi formasi hasil impor pengguna.').trim(),
    portalUrl: String(raw.portalUrl || raw.portal_url || 'https://sscasn.bkn.go.id').trim()
  };
}

/**
 * Parse data JSON (array atau { data: [...] }) maupun CSV menjadi format internal CASN Finder.
 */
export function parseImportedData(rawText) {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) {
    throw new Error('Isi data JSON atau CSV tidak boleh kosong.');
  }

  // Try JSON first
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    const parsed = JSON.parse(trimmed);
    const list = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.data)
        ? parsed.data
        : Array.isArray(parsed?.data?.data)
          ? parsed.data.data
          : null;

    if (!list || list.length === 0) {
      throw new Error('JSON valid, namun tidak ditemukan array data formasi yang berisi item.');
    }
    return list.map((item, idx) => normalizeImportedRecord(item, idx));
  }

  // Fallback to CSV
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    throw new Error('CSV minimal harus berisi baris header dan minimal 1 baris data.');
  }

  const delimiter = lines[0].includes(';') && !lines[0].includes(',') ? ';' : ',';
  const headers = splitCsvLine(lines[0], delimiter).map((h) =>
    h.toLowerCase().replace(/[^a-z0-9_]/g, '')
  );

  const records = [];
  for (let i = 1; i < lines.length; i += 1) {
    const cols = splitCsvLine(lines[i], delimiter);
    const obj = {};
    headers.forEach((h, colIdx) => {
      obj[h] = cols[colIdx] ?? '';
    });
    records.push(normalizeImportedRecord(obj, i - 1));
  }

  return records;
}

/**
 * Ekspansi format snapshot kompak (`data/live-2026.json` dengan `reqPool`) ke objek formasi standar.
 */
export function unpackCompactDataset(payload) {
  if (!payload || !Array.isArray(payload.items)) return [];
  const pool = Array.isArray(payload.reqPool) ? payload.reqPool : null;

  return payload.items.map((raw) => {
    if (raw.instansi && raw.jabatan) {
      return raw;
    }
    const persyaratan = pool && Array.isArray(raw.rq)
      ? raw.rq.map((idx) => pool[idx]).filter(Boolean)
      : Array.isArray(raw.persyaratan)
        ? raw.persyaratan
        : [];

    return {
      id: raw.id,
      instansi: raw.i || 'Instansi SSCASN',
      kategoriInstansi: raw.ki || 'Lembaga Negara',
      kodeInstansi: raw.kd || '-',
      jabatan: raw.j || 'Jabatan CASN',
      unitKerja: raw.uk || raw.l || 'Indonesia',
      lokasi: raw.l || 'Indonesia',
      provinsi: raw.p || 'Nasional / Regional',
      jenisPengadaan: raw.jp || 'CPNS',
      jenisFormasi: raw.jf || 'UMUM',
      jumlahFormasi: Number(raw.n || 1) || 1,
      usiaMin: Number(raw.um || 0) || 0,
      usiaMax: Number(raw.ux || 0) || 0,
      gajiMin: Number(raw.gm || 0) || 0,
      gajiMax: Number(raw.gx || 0) || 0,
      pendidikan: Array.isArray(raw.ed) && raw.ed.length > 0 ? raw.ed : ['Lihat detail di SSCASN'],
      tahapanSeleksi: Array.isArray(raw.ts) && raw.ts.length > 0 ? raw.ts : ['SKD (CAT BKN)', 'SKB CAT BKN'],
      persyaratan,
      deskripsi: raw.d || `Formasi SSCASN 2026 — ${raw.j || ''} pada ${raw.i || ''}.`,
      portalUrl: raw.u || 'https://sscasn.bkn.go.id'
    };
  });
}
