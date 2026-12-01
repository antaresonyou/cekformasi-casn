import test from 'node:test';
import assert from 'node:assert/strict';
import { FORMASI_DATA } from '../data/formasi.js';
import {
  buildMajorOptions,
  buildProvinceOptions,
  extractAgeBounds,
  filterFormasi,
  groupByInstansi,
  inferProvinceFromLocation,
  parseImportedData,
  searchMajors,
  unpackCompactDataset
} from '../src/search.js';

test('buildMajorOptions aggregates formasi counts and quotas accurately', () => {
  const options = buildMajorOptions(FORMASI_DATA);
  assert.ok(options.length >= 25);

  const ti = options.find((m) => m.name === 'S-1 Teknik Informatika');
  assert.ok(ti, 'S-1 Teknik Informatika should exist');
  assert.equal(ti.jenjang, 'S-1');
  assert.ok(ti.formasiCount >= 5);
  assert.ok(ti.instansiCount >= 5);
  assert.ok(ti.totalKuota > 0);
});

test('searchMajors supports typing partial names, jenjang normalization, and aliases', () => {
  const options = buildMajorOptions(FORMASI_DATA);

  // Alias match: "TI" -> S-1 Teknik Informatika
  const byAlias = searchMajors(options, 'TI', 'Semua');
  assert.ok(byAlias.some((m) => m.name === 'S-1 Teknik Informatika'));

  // "informatika" should not match unrelated short aliases like "ma" in SMA/SMK
  const byInformatika = searchMajors(options, 'informatika', 'Semua');
  assert.ok(byInformatika.some((m) => m.name === 'S-1 Teknik Informatika'));
  assert.ok(!byInformatika.some((m) => m.name === 'SMA / SMK Sederajat'));

  // Normalized jenjang match: "s1 hukum" -> S-1 Ilmu Hukum
  const byNormalized = searchMajors(options, 's1 hukum', 'Semua');
  assert.equal(byNormalized[0]?.name, 'S-1 Ilmu Hukum');

  // Jenjang filter narrows options
  const d3Only = searchMajors(options, '', 'D-III');
  assert.ok(d3Only.length > 0);
  assert.ok(d3Only.every((m) => m.jenjang === 'D-III'));
});

test('filterFormasi filters by selectedMajor, free text majorQuery, and additional filters', () => {
  const bySelected = filterFormasi(FORMASI_DATA, {
    selectedMajor: 'S-1 Ilmu Hukum'
  });
  assert.ok(bySelected.length >= 5);
  assert.ok(bySelected.every((item) => item.pendidikan.includes('S-1 Ilmu Hukum')));

  const byFreeText = filterFormasi(FORMASI_DATA, {
    majorQuery: 'pgsd'
  });
  assert.ok(byFreeText.length >= 2);
  assert.ok(byFreeText.every((item) => item.pendidikan.some((p) => p.includes('PGSD'))));

  const cpnsOnly = filterFormasi(FORMASI_DATA, {
    selectedMajor: 'S-1 Teknik Informatika',
    jenisPengadaan: 'CPNS'
  });
  assert.ok(cpnsOnly.every((item) => item.jenisPengadaan === 'CPNS'));
});

test('filterFormasi filters by caraSeleksi (Wawancara, Full CAT, Tanpa Wawancara, Kesamaptaan)', () => {
  const withInterview = filterFormasi(FORMASI_DATA, {
    selectedMajor: 'S-1 Teknik Informatika',
    caraSeleksi: 'Wawancara'
  });
  assert.ok(withInterview.length > 0);
  assert.ok(withInterview.every((item) => item.tahapanSeleksi.includes('Wawancara')));

  const catOnly = filterFormasi(FORMASI_DATA, {
    selectedMajor: 'S-1 Teknik Informatika',
    caraSeleksi: 'cat_only'
  });
  assert.ok(catOnly.length > 0);
  assert.ok(catOnly.every((item) => !item.tahapanSeleksi.includes('Wawancara')));
  assert.ok(catOnly.every((item) => !item.tahapanSeleksi.includes('Psikotes')));

  const noInterview = filterFormasi(FORMASI_DATA, {
    caraSeleksi: 'no_interview'
  });
  assert.ok(noInterview.length > 0);
  assert.ok(noInterview.every((item) => !item.tahapanSeleksi.includes('Wawancara')));

  const kesamaptaan = filterFormasi(FORMASI_DATA, {
    caraSeleksi: 'Kesamaptaan / Fisik'
  });
  assert.ok(kesamaptaan.length >= 4);
  assert.ok(kesamaptaan.every((item) => item.tahapanSeleksi.includes('Kesamaptaan / Fisik')));
});

test('filterFormasi filters by syaratFilter (no_toefl, require_toefl, no_experience, no_physical, no_extra)', () => {
  const noToefl = filterFormasi(FORMASI_DATA, {
    selectedMajor: 'S-1 Teknik Informatika',
    syaratFilter: 'no_toefl'
  });
  assert.ok(noToefl.length > 0);
  assert.ok(noToefl.every((item) => !item.persyaratan.some((r) => /toefl|ielts/i.test(r))));

  const needToefl = filterFormasi(FORMASI_DATA, {
    selectedMajor: 'S-1 Teknik Informatika',
    syaratFilter: 'require_toefl'
  });
  assert.ok(needToefl.length > 0);
  assert.ok(needToefl.every((item) => item.persyaratan.some((r) => /toefl|ielts/i.test(r))));

  const noExtra = filterFormasi(FORMASI_DATA, {
    selectedMajor: 'S-1 Teknik Informatika',
    syaratFilter: 'no_extra'
  });
  assert.ok(noExtra.length > 0);
  assert.ok(
    noExtra.every(
      (item) =>
        !item.persyaratan.some((r) => /toefl|ielts|pengalaman|\bstr\b|serdik|tinggi badan/i.test(r)) &&
        !item.tahapanSeleksi.includes('Kesamaptaan / Fisik')
    )
  );
});

test('groupByInstansi groups eligible formations by agency and sums quota', () => {
  const hukum = filterFormasi(FORMASI_DATA, { selectedMajor: 'S-1 Ilmu Hukum' });
  const groups = groupByInstansi(hukum);
  assert.ok(groups.length >= 5);

  for (const g of groups) {
    const sum = g.items.reduce((acc, item) => acc + item.jumlahFormasi, 0);
    assert.equal(g.totalKuota, sum);
    assert.equal(g.jumlahJabatan, g.items.length);
  }
});

test('parseImportedData parses both SSCASN JSON format and CSV format', () => {
  const sscasnJson = JSON.stringify({
    data: [
      {
        formasi_id: 'TEST-1',
        instansi: { id: '3005', nama: 'Kementerian Keuangan' },
        jabatan: { id: 'J1', nama: 'Pranata Komputer Ahli Pertama' },
        pendidikan: [{ nama: 'S-1 Teknik Informatika' }, { nama: 'S-1 Sistem Informasi' }],
        lokasi: { nama: 'Jakarta Pusat' },
        jml_formasi: 15,
        jenis_pengadaan: 'CPNS',
        gaji_min: 9000000,
        gaji_max: 13000000
      }
    ]
  });

  const parsedJson = parseImportedData(sscasnJson);
  assert.equal(parsedJson.length, 1);
  assert.equal(parsedJson[0].instansi, 'Kementerian Keuangan');
  assert.deepEqual(parsedJson[0].pendidikan, ['S-1 Teknik Informatika', 'S-1 Sistem Informasi']);
  assert.equal(parsedJson[0].jumlahFormasi, 15);

  const csvText = [
    'instansi,jabatan,pendidikan,lokasi,jumlah_formasi,jenis_pengadaan',
    'Badan Pusat Statistik,Statistisi Ahli Pertama,S-1 Statistika;S-1 Matematika,Jakarta Pusat,20,CPNS'
  ].join('\n');

  const parsedCsv = parseImportedData(csvText);
  assert.equal(parsedCsv.length, 1);
  assert.equal(parsedCsv[0].instansi, 'Badan Pusat Statistik');
  assert.deepEqual(parsedCsv[0].pendidikan, ['S-1 Statistika', 'S-1 Matematika']);
  assert.equal(parsedCsv[0].jumlahFormasi, 20);
});

test('extractAgeBounds and filterFormasi filter by usiaPelamar and provinsi accurately', () => {
  const penjaga = FORMASI_DATA.find((d) => d.id === 'CASN-009'); // Usia 18-28 tahun
  assert.deepEqual(extractAgeBounds(penjaga), { min: 18, max: 28 });

  const eligibleAt32 = filterFormasi(FORMASI_DATA, {
    selectedMajor: 'SMA / SMK Sederajat',
    usiaPelamar: 32
  });
  // CASN-009 (max 28), CASN-010 (max 28) should be excluded for age 32, while CASN-014 (default max 35) remains
  assert.ok(!eligibleAt32.some((d) => d.id === 'CASN-009'));
  assert.ok(!eligibleAt32.some((d) => d.id === 'CASN-010'));
  assert.ok(eligibleAt32.some((d) => d.id === 'CASN-014'));

  assert.equal(inferProvinceFromLocation('Kota Bandung, Jawa Barat', ''), 'Jawa Barat');
  assert.equal(inferProvinceFromLocation('Seluruh Indonesia', ''), 'Nasional / Regional');

  const provinces = buildProvinceOptions(FORMASI_DATA);
  assert.ok(provinces.some((p) => p.name === 'DKI Jakarta' && p.count > 0));
});

test('unpackCompactDataset expands reqPool and supports case-insensitive major matching', () => {
  const compact = {
    reqPool: ['Wajib TOEFL min 450', 'IPK min 3.00'],
    items: [
      {
        id: 'REAL-1',
        i: 'Badan Gizi Nasional',
        ki: 'Lembaga Negara',
        j: 'PENELAAH TEKNIS KEBIJAKAN',
        uk: 'KPPG Penajam',
        l: 'Penajam Paser Utara',
        p: 'Kalimantan Timur',
        jp: 'CPNS',
        jf: 'UMUM',
        n: 3,
        um: 18,
        ux: 35,
        gm: 6360320,
        gx: 7700650,
        ed: ['S-1 TEKNIK INFORMATIKA', 'S-1 AKUNTANSI'],
        ts: ['SKD (CAT BKN)', 'SKB CAT BKN'],
        rq: [0, 1]
      }
    ]
  };

  const unpacked = unpackCompactDataset(compact);
  assert.equal(unpacked.length, 1);
  assert.equal(unpacked[0].instansi, 'Badan Gizi Nasional');
  assert.deepEqual(unpacked[0].persyaratan, ['Wajib TOEFL min 450', 'IPK min 3.00']);

  // Case-insensitive match from quick chip ("S-1 Teknik Informatika") to uppercase BKN major
  const matched = filterFormasi(unpacked, { selectedMajor: 'S-1 Teknik Informatika' });
  assert.equal(matched.length, 1);

  // Alias lookup works on uppercase majors
  const majorOpts = buildMajorOptions(unpacked);
  const byAlias = searchMajors(majorOpts, 'TI', 'Semua');
  assert.ok(byAlias.some((m) => m.name === 'S-1 TEKNIK INFORMATIKA'));
});
