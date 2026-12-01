import test from 'node:test';
import assert from 'node:assert/strict';
import {
  fetchSscasnFormasi,
  fetchSscasnPendidikan,
  inferStagesByAgency,
  normalizeSscasnSpfItem
} from '../src/sscasnSync.js';

test('normalizeSscasnSpfItem maps official SSCASN SPF keys cleanly', () => {
  const item = normalizeSscasnSpfItem(
    {
      formasi_id: 'abc-999',
      ins_kd: '3005',
      ins_nm: 'Kementerian Keuangan',
      jabatan_nm: 'Pranata Komputer Ahli Pertama',
      lokasi_nm: 'Jakarta Pusat',
      formasi_nm: 'Umum',
      jumlah_formasi: 22,
      gaji_min: 9500000,
      gaji_max: 14000000,
      pendidikan_nm: 'S-1 Teknik Informatika;S-1 Sistem Informasi'
    },
    0,
    { pengadaanLabel: 'CPNS' }
  );

  assert.equal(item.id, 'abc-999');
  assert.equal(item.instansi, 'Kementerian Keuangan');
  assert.equal(item.kategoriInstansi, 'Kementerian');
  assert.equal(item.jumlahFormasi, 22);
  assert.equal(item.provinsi, 'DKI Jakarta');
  assert.deepEqual(item.pendidikan, ['S-1 Teknik Informatika', 'S-1 Sistem Informasi']);
  assert.deepEqual(item.tahapanSeleksi, ['SKD (CAT BKN)', 'SKB CAT BKN', 'Psikotes', 'Wawancara']);
  assert.deepEqual(inferStagesByAgency('Pemerintah Kota Surabaya', 'CPNS'), ['SKD (CAT BKN)', 'SKB CAT BKN']);
});

test('fetchSscasnPendidikan queries SSCASN reference endpoint and maps results', async () => {
  const mockFetch = async (url) => {
    assert.match(url, /\/2024\/referensi\/pendidikan\?/);
    return {
      ok: true,
      json: async () => ({
        data: [
          { cepat_kode: 5101087, nama: 'S-1 TEKNIK INFORMATIKA', tingkat_pendidikan_id: 40 },
          { cepat_kode: 5101090, nama: 'S-1 SISTEM INFORMASI', tingkat_pendidikan_id: 40 }
        ]
      })
    };
  };

  const res = await fetchSscasnPendidikan(
    { year: '2024', tingkat: '40', nama: 'informatika' },
    { fetchImpl: mockFetch }
  );
  assert.equal(res.items.length, 2);
  assert.equal(res.items[0].kode, '5101087');
  assert.equal(res.items[0].nama, 'S-1 TEKNIK INFORMATIKA');
});

test('fetchSscasnFormasi paginates /portal/spf and normalizes items', async () => {
  let calls = 0;
  const mockFetch = async (url) => {
    calls += 1;
    assert.match(url, /\/2024\/portal\/spf\?/);
    assert.match(url, /kode_ref_pend=5101087/);
    return {
      ok: true,
      json: async () => ({
        data: {
          data: [
            {
              formasi_id: 'F1',
              ins_nm: 'Badan Kepegawaian Negara',
              jabatan_nm: 'Pranata Komputer Ahli Pertama',
              lokasi_nm: 'Jakarta Timur',
              jml_formasi: 10,
              gaji_min: 7500000,
              gaji_max: 11000000
            }
          ]
        }
      })
    };
  };

  const res = await fetchSscasnFormasi(
    { year: '2024', kodeRefPend: '5101087', pengadaan: '2', majorLabel: 'S-1 Teknik Informatika' },
    { fetchImpl: mockFetch }
  );

  assert.equal(calls, 1);
  assert.equal(res.count, 1);
  assert.equal(res.items[0].instansi, 'Badan Kepegawaian Negara');
  assert.equal(res.items[0].kategoriInstansi, 'Lembaga Negara');
  assert.deepEqual(res.items[0].pendidikan, ['S-1 Teknik Informatika']);
});

test('fetchSscasnFormasi supports 2-step 2026 event + spf/{event_id} API', async () => {
  const mockFetch = async (url) => {
    if (url === 'https://api-rekrutmen.bkn.go.id/portal/api/event') {
      return {
        ok: true,
        json: async () => ({
          data: [{ event_id: 'EVT-2026', nama_event: 'Seleksi CASN Nasional 2026' }]
        })
      };
    }
    assert.equal(url, 'https://api-rekrutmen.bkn.go.id/portal/api/spf/EVT-2026');
    return {
      ok: true,
      json: async () => ({
        error: false,
        data: [
          {
            rekrutmen_id: 'REC-2026-1',
            instansi: 'Kementerian Keuangan',
            nama_jabatan: 'Pranata Komputer Ahli Pertama',
            lokasi_formasi: 'Jakarta Pusat',
            jenis_pengadaan: 'CPNS',
            jenis_formasi: 'UMUM',
            jumlah: 25,
            penghasilan_min: 9500000,
            penghasilan_max: 14000000,
            nama_pendidikan: 'S-1 TEKNIK INFORMATIKA / S-1 SISTEM INFORMASI (A/B)',
            jobdesc: 'Mengelola sistem informasi.',
            persyaratan: [{ nama: 'TOEFL min 450' }]
          },
          {
            rekrutmen_id: 'REC-2026-2',
            instansi: 'Pemprov DKI Jakarta',
            nama_jabatan: 'Guru SD',
            lokasi_formasi: 'DKI Jakarta',
            jenis_pengadaan: 'PPPK Guru',
            jenis_formasi: 'UMUM',
            jumlah: 100,
            nama_pendidikan: 'S-1 PGSD'
          }
        ]
      })
    };
  };

  const res = await fetchSscasnFormasi(
    { year: '2026', kodeRefPend: '', pengadaan: 'ALL', tingkat: 'ALL' },
    { fetchImpl: mockFetch }
  );

  assert.equal(res.year, '2026');
  assert.equal(res.sourceUrl, 'https://api-rekrutmen.bkn.go.id/portal/api/spf');
  assert.equal(res.count, 2);
  assert.deepEqual(res.items[0].pendidikan, [
    'S-1 TEKNIK INFORMATIKA',
    'S-1 SISTEM INFORMASI (A/B)'
  ]);
  assert.equal(res.items[0].gajiMin, 9500000);
  assert.equal(res.items[1].jenisPengadaan, 'PPPK Guru');
});
