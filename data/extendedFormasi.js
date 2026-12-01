export const EXTENDED_MAJOR_ALIASES = {
  'S-1 Pendidikan Guru Sekolah Dasar': ['pgsd', 'guru sd', 'pendidikan dasar'],
  'SLTA Sederajat': ['sma', 'smk', 'slta', 'paket c', 'lulusan sma', 'man'],
  'S-1 Hukum': ['hukum', 'sh', 'fh', 'legal'],
  'S-1 Teknik Informatika': ['ti', 'it', 'informatika', 'cs', 'komputer'],
  'S-1 Pendidikan Agama Islam': ['pai', 'guru agama', 'pendidikan agama islam', 'agama islam'],
  'S-1 Pendidikan Jasmani Kesehatan dan Rekreasi (PJOK)': ['pjok', 'penjas', 'guru olahraga', 'olahraga'],
  'S-1 Bimbingan dan Konseling': ['bk', 'guru bk', 'bimbingan konseling'],
  'S-1 Teknik Mesin': ['mesin', 'teknik mesin', 'tm'],
  'S-1 Teknik Industri': ['teknik industri', 'industri'],
  'S-1 Teknik Kimia': ['teknik kimia', 'tek kimia'],
  'S-1 Teknik Geologi': ['geologi', 'tambang', 'esdm'],
  'S-1 Teknik Geodesi': ['geodesi', 'pemetaan', 'gis', 'survei'],
  'S-1 Teknik Perkapalan': ['perkapalan', 'kapal', 'maritim'],
  'S-1 Perencanaan Wilayah dan Kota (PWK)': ['pwk', 'planologi', 'tata ruang', 'tata kota'],
  'S-1 Biologi': ['biologi', 'hayati', 'laboratorium'],
  'S-1 Kimia': ['kimia', 'analis kimia', 'bpom'],
  'S-1 Fisika': ['fisika', 'instrumentasi', 'kalibrasi'],
  'S-1 Meteorologi / Klimatologi': ['meteorologi', 'klimatologi', 'bmkg', 'cuaca'],
  'S-1 Ilmu Kelautan': ['kelautan', 'oseanografi', 'maritim'],
  'S-1 Perikanan / Budidaya Perairan': ['perikanan', 'budidaya', 'kelautan'],
  'S-1 Kehutanan': ['kehutanan', 'polhut', 'konservasi'],
  'S-1 Kedokteran Hewan': ['dokter hewan', 'drh', 'medik veteriner'],
  'S-1 Kesejahteraan Sosial': ['kessos', 'peksos', 'pekerja sosial', 'sosial'],
  'S-1 Sosiologi': ['sosiologi', 'sosial', 'pemberdayaan'],
  'S-1 Ilmu Politik': ['politik', 'ilmu politik', 'kpu', 'bawaslu'],
  'S-1 Kearsipan': ['arsiparis', 'kearsipan', 'arsip'],
  'D-III Kearsipan': ['d3 kearsipan', 'arsiparis', 'arsip'],
  'S-1 Ilmu Perpustakaan': ['pustakawan', 'perpustakaan', 'ilmu perpustakaan'],
  'S-1 Desain Komunikasi Visual (DKV)': ['dkv', 'desain grafis', 'multimedia', 'desain'],
  'S-1 Gizi': ['gizi', 'ahli gizi', 'nutrisionis'],
  'D-III Gizi': ['d3 gizi', 'nutrisionis'],
  'D-III Analis Kesehatan / TLM': ['tlm', 'analis kesehatan', 'lab medis'],
  'D-III Rekam Medis': ['rekam medis', 'rmik', 'perekam medis'],
  'D-III Teknik Sipil': ['d3 sipil', 'konstruksi', 'teknik sipil'],
  'D-III Administrasi Perkantoran': ['adm perkantoran', 'sekretaris', 'arsip'],
  'D-IV Transportasi Darat': ['transportasi', 'dishub', 'lalu lintas'],
  'D-IV Akuntansi Sektor Publik': ['asp', 'akuntansi publik', 'auditor', 'bpkp'],
  'S-2 Hukum': ['s2 hukum', 'mh', 'magister hukum'],
  'S-2 Manajemen': ['s2 manajemen', 'mm', 'magister manajemen'],
  'S-2 Teknik Informatika': ['s2 it', 's2 informatika', 'magister informatika'],
  'S-2 Kesehatan Masyarakat': ['s2 kesmas', 'mkm', 'epidemiologi']
};

const AGENCY_PROFILES = {
  kemenag: {
    instansi: 'Kementerian Agama',
    kategoriInstansi: 'Kementerian',
    kodeInstansi: '3010',
    portalUrl: 'https://casn.kemenag.go.id',
    gaji: [6900000, 10200000]
  },
  kemenhub: {
    instansi: 'Kementerian Perhubungan',
    kategoriInstansi: 'Kementerian',
    kodeInstansi: '3015',
    portalUrl: 'https://cpns.dephub.go.id',
    gaji: [7200000, 10800000]
  },
  kemendagri: {
    instansi: 'Kementerian Dalam Negeri',
    kategoriInstansi: 'Kementerian',
    kodeInstansi: '3003',
    portalUrl: 'https://infocasn.kemendagri.go.id',
    gaji: [7400000, 10900000]
  },
  kemenaker: {
    instansi: 'Kementerian Ketenagakerjaan',
    kategoriInstansi: 'Kementerian',
    kodeInstansi: '3017',
    portalUrl: 'https://kemnaker.go.id',
    gaji: [7100000, 10400000]
  },
  kemenperin: {
    instansi: 'Kementerian Perindustrian',
    kategoriInstansi: 'Kementerian',
    kodeInstansi: '3018',
    portalUrl: 'https://rekrutmen.kemenperin.go.id',
    gaji: [7300000, 10900000]
  },
  kemendag: {
    instansi: 'Kementerian Perdagangan',
    kategoriInstansi: 'Kementerian',
    kodeInstansi: '3019',
    portalUrl: 'https://rekrutmen.kemendag.go.id',
    gaji: [7400000, 11100000]
  },
  esdm: {
    instansi: 'Kementerian Energi dan Sumber Daya Mineral (ESDM)',
    kategoriInstansi: 'Kementerian',
    kodeInstansi: '3021',
    portalUrl: 'https://casn.esdm.go.id',
    gaji: [8200000, 12600000]
  },
  kkp: {
    instansi: 'Kementerian Kelautan dan Perikanan (KKP)',
    kategoriInstansi: 'Kementerian',
    kodeInstansi: '3022',
    portalUrl: 'https://ropeg.kkp.go.id',
    gaji: [7100000, 10500000]
  },
  kehutanan: {
    instansi: 'Kementerian Kehutanan',
    kategoriInstansi: 'Kementerian',
    kodeInstansi: '3024',
    portalUrl: 'https://casn.menlhk.go.id',
    gaji: [7000000, 10200000]
  },
  kemensos: {
    instansi: 'Kementerian Sosial',
    kategoriInstansi: 'Kementerian',
    kodeInstansi: '3013',
    portalUrl: 'https://kemensos.go.id',
    gaji: [6900000, 9900000]
  },
  kemenpar: {
    instansi: 'Kementerian Pariwisata',
    kategoriInstansi: 'Kementerian',
    kodeInstansi: '3027',
    portalUrl: 'https://kemenpar.go.id',
    gaji: [7000000, 10300000]
  },
  kemendiktisaintek: {
    instansi: 'Kementerian Pendidikan Tinggi, Sains, dan Teknologi',
    kategoriInstansi: 'Kementerian',
    kodeInstansi: '3012B',
    portalUrl: 'https://casn.kemdikbud.go.id',
    gaji: [7400000, 11800000]
  },
  kemenkoPerekonomian: {
    instansi: 'Kementerian Koordinator Bidang Perekonomian',
    kategoriInstansi: 'Kementerian',
    kodeInstansi: '2002',
    portalUrl: 'https://rekrutmen.ekon.go.id',
    gaji: [8500000, 12900000]
  },
  bpk: {
    instansi: 'Badan Pemeriksa Keuangan (BPK RI)',
    kategoriInstansi: 'Lembaga Negara',
    kodeInstansi: '4003',
    portalUrl: 'https://rekrutmen-asn.bpk.go.id',
    gaji: [10500000, 16200000]
  },
  bpkp: {
    instansi: 'Badan Pengawasan Keuangan dan Pembangunan (BPKP)',
    kategoriInstansi: 'Lembaga Negara',
    kodeInstansi: '4016',
    portalUrl: 'https://bpkp.go.id',
    gaji: [9200000, 13900000]
  },
  brin: {
    instansi: 'Badan Riset dan Inovasi Nasional (BRIN)',
    kategoriInstansi: 'Lembaga Negara',
    kodeInstansi: '4060',
    portalUrl: 'https://casn.brin.go.id',
    gaji: [8000000, 12400000]
  },
  bmkg: {
    instansi: 'Badan Meteorologi, Klimatologi, dan Geofisika (BMKG)',
    kategoriInstansi: 'Lembaga Negara',
    kodeInstansi: '4017',
    portalUrl: 'https://bmkg.go.id',
    gaji: [7300000, 10800000]
  },
  bpom: {
    instansi: 'Badan Pengawas Obat dan Makanan (BPOM)',
    kategoriInstansi: 'Lembaga Negara',
    kodeInstansi: '4023',
    portalUrl: 'https://casn.pom.go.id',
    gaji: [7600000, 11400000]
  },
  bappenas: {
    instansi: 'Kementerian PPN / Bappenas',
    kategoriInstansi: 'Kementerian',
    kodeInstansi: '3026',
    portalUrl: 'https://rekrutmen.bappenas.go.id',
    gaji: [8900000, 13500000]
  },
  anri: {
    instansi: 'Arsip Nasional Republik Indonesia (ANRI)',
    kategoriInstansi: 'Lembaga Negara',
    kodeInstansi: '4012',
    portalUrl: 'https://anri.go.id',
    gaji: [6800000, 9600000]
  },
  lan: {
    instansi: 'Lembaga Administrasi Negara (LAN)',
    kategoriInstansi: 'Lembaga Negara',
    kodeInstansi: '4010',
    portalUrl: 'https://lan.go.id',
    gaji: [7200000, 10500000]
  },
  ppatk: {
    instansi: 'Pusat Pelaporan dan Analisis Transaksi Keuangan (PPATK)',
    kategoriInstansi: 'Lembaga Negara',
    kodeInstansi: '4031',
    portalUrl: 'https://ppatk.go.id',
    gaji: [9600000, 14800000]
  },
  lkpp: {
    instansi: 'Lembaga Kebijakan Pengadaan Barang/Jasa Pemerintah (LKPP)',
    kategoriInstansi: 'Lembaga Negara',
    kodeInstansi: '4045',
    portalUrl: 'https://lkpp.go.id',
    gaji: [7800000, 11500000]
  },
  bnpb: {
    instansi: 'Badan Nasional Penanggulangan Bencana (BNPB)',
    kategoriInstansi: 'Lembaga Negara',
    kodeInstansi: '4040',
    portalUrl: 'https://bnpb.go.id',
    gaji: [7200000, 10600000]
  },
  kpu: {
    instansi: 'Sekretariat Jenderal Komisi Pemilihan Umum (KPU)',
    kategoriInstansi: 'Lembaga Negara',
    kodeInstansi: '4033',
    portalUrl: 'https://kpu.go.id',
    gaji: [6900000, 9800000]
  },
  bawaslu: {
    instansi: 'Badan Pengawas Pemilihan Umum (Bawaslu)',
    kategoriInstansi: 'Lembaga Negara',
    kodeInstansi: '4048',
    portalUrl: 'https://bawaslu.go.id',
    gaji: [6900000, 9800000]
  },
  basarnas: {
    instansi: 'Badan Nasional Pencarian dan Pertolongan (Basarnas)',
    kategoriInstansi: 'Lembaga Negara',
    kodeInstansi: '4028',
    portalUrl: 'https://basarnas.go.id',
    gaji: [6500000, 9400000]
  },
  ombudsman: {
    instansi: 'Ombudsman Republik Indonesia',
    kategoriInstansi: 'Lembaga Negara',
    kodeInstansi: '4037',
    portalUrl: 'https://ombudsman.go.id',
    gaji: [7600000, 11200000]
  },
  diy: {
    instansi: 'Pemerintah Daerah Daerah Istimewa Yogyakarta',
    kategoriInstansi: 'Pemda',
    kodeInstansi: '6300',
    portalUrl: 'https://bkd.jogjaprov.go.id',
    gaji: [5400000, 8000000]
  },
  banten: {
    instansi: 'Pemerintah Provinsi Banten',
    kategoriInstansi: 'Pemda',
    kodeInstansi: '6200',
    portalUrl: 'https://bkd.bantenprov.go.id',
    gaji: [5800000, 8500000]
  },
  sumut: {
    instansi: 'Pemerintah Provinsi Sumatera Utara',
    kategoriInstansi: 'Pemda',
    kodeInstansi: '5200',
    portalUrl: 'https://bkd.sumutprov.go.id',
    gaji: [5400000, 7900000]
  },
  sumbar: {
    instansi: 'Pemerintah Provinsi Sumatera Barat',
    kategoriInstansi: 'Pemda',
    kodeInstansi: '5400',
    portalUrl: 'https://bkd.sumbarprov.go.id',
    gaji: [5200000, 7600000]
  },
  riau: {
    instansi: 'Pemerintah Provinsi Riau',
    kategoriInstansi: 'Pemda',
    kodeInstansi: '5300',
    portalUrl: 'https://bkd.riau.go.id',
    gaji: [5700000, 8400000]
  },
  sumsel: {
    instansi: 'Pemerintah Provinsi Sumatera Selatan',
    kategoriInstansi: 'Pemda',
    kodeInstansi: '5600',
    portalUrl: 'https://bkd.sumselprov.go.id',
    gaji: [5300000, 7800000]
  },
  lampung: {
    instansi: 'Pemerintah Provinsi Lampung',
    kategoriInstansi: 'Pemda',
    kodeInstansi: '5900',
    portalUrl: 'https://bkd.lampungprov.go.id',
    gaji: [5100000, 7400000]
  },
  kalsel: {
    instansi: 'Pemerintah Provinsi Kalimantan Selatan',
    kategoriInstansi: 'Pemda',
    kodeInstansi: '6800',
    portalUrl: 'https://bkd.kalselprov.go.id',
    gaji: [5600000, 8100000]
  },
  kalbar: {
    instansi: 'Pemerintah Provinsi Kalimantan Barat',
    kategoriInstansi: 'Pemda',
    kodeInstansi: '6600',
    portalUrl: 'https://bkd.kalbarprov.go.id',
    gaji: [5400000, 7900000]
  },
  sulsel: {
    instansi: 'Pemerintah Provinsi Sulawesi Selatan',
    kategoriInstansi: 'Pemda',
    kodeInstansi: '7300',
    portalUrl: 'https://bkd.sulselprov.go.id',
    gaji: [5500000, 8000000]
  },
  sulut: {
    instansi: 'Pemerintah Provinsi Sulawesi Utara',
    kategoriInstansi: 'Pemda',
    kodeInstansi: '7000',
    portalUrl: 'https://bkd.sulutprov.go.id',
    gaji: [5400000, 7800000]
  },
  bali: {
    instansi: 'Pemerintah Provinsi Bali',
    kategoriInstansi: 'Pemda',
    kodeInstansi: '7500',
    portalUrl: 'https://bkpsdm.baliprov.go.id',
    gaji: [5700000, 8300000]
  },
  ntb: {
    instansi: 'Pemerintah Provinsi Nusa Tenggara Barat',
    kategoriInstansi: 'Pemda',
    kodeInstansi: '7600',
    portalUrl: 'https://bkd.ntbprov.go.id',
    gaji: [5100000, 7400000]
  },
  ntt: {
    instansi: 'Pemerintah Provinsi Nusa Tenggara Timur',
    kategoriInstansi: 'Pemda',
    kodeInstansi: '7700',
    portalUrl: 'https://bkd.nttprov.go.id',
    gaji: [5000000, 7200000]
  },
  maluku: {
    instansi: 'Pemerintah Provinsi Maluku',
    kategoriInstansi: 'Pemda',
    kodeInstansi: '7800',
    portalUrl: 'https://bkd.malukuprov.go.id',
    gaji: [5200000, 7500000]
  },
  papua: {
    instansi: 'Pemerintah Provinsi Papua',
    kategoriInstansi: 'Pemda',
    kodeInstansi: '8000',
    portalUrl: 'https://bkd.papua.go.id',
    gaji: [6200000, 9200000]
  },
  medan: {
    instansi: 'Pemerintah Kota Medan',
    kategoriInstansi: 'Pemda',
    kodeInstansi: '5271',
    portalUrl: 'https://bkpsdm.medan.go.id',
    gaji: [5300000, 7700000]
  },
  semarang: {
    instansi: 'Pemerintah Kota Semarang',
    kategoriInstansi: 'Pemda',
    kodeInstansi: '6471',
    portalUrl: 'https://bkpp.semarangkota.go.id',
    gaji: [5500000, 8100000]
  },
  makassar: {
    instansi: 'Pemerintah Kota Makassar',
    kategoriInstansi: 'Pemda',
    kodeInstansi: '7371',
    portalUrl: 'https://bkpsdmd.makassarkota.go.id',
    gaji: [5400000, 7900000]
  },
  balikpapan: {
    instansi: 'Pemerintah Kota Balikpapan',
    kategoriInstansi: 'Pemda',
    kodeInstansi: '6971',
    portalUrl: 'https://bkpsdm.balikpapan.go.id',
    gaji: [6100000, 8900000]
  },
  denpasar: {
    instansi: 'Pemerintah Kota Denpasar',
    kategoriInstansi: 'Pemda',
    kodeInstansi: '7571',
    portalUrl: 'https://bkpsdm.denpasarkota.go.id',
    gaji: [5600000, 8200000]
  },
  sleman: {
    instansi: 'Pemerintah Kabupaten Sleman',
    kategoriInstansi: 'Pemda',
    kodeInstansi: '6304',
    portalUrl: 'https://bkpp.slemankab.go.id',
    gaji: [5100000, 7400000]
  },
  tangerang: {
    instansi: 'Pemerintah Kabupaten Tangerang',
    kategoriInstansi: 'Pemda',
    kodeInstansi: '6203',
    portalUrl: 'https://tangerangkab.go.id',
    gaji: [5700000, 8300000]
  }
};

/**
 * Tuple kompak: [agencyKey, jabatan, unitKerja, lokasi, provinsi, jenisPengadaan, jenisFormasi, kuota, pendidikan[], tahapanSeleksi[], syaratExtra]
 */
const COMPACT_SPECS = [
  ['kemenag', 'Penghulu Ahli Pertama & Penyuluh Agama Islam', 'Kanwil Kemenag & KUA Kabupaten/Kota', 'Seluruh Indonesia', 'Nasional / Regional', 'CPNS', 'Umum', 340, ['S-1 Pendidikan Agama Islam', 'S-1 Ilmu Hukum'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Praktik Kerja / Uji Teknis', 'Wawancara'], 'Mampu membaca Al-Qur\'an dengan baik dan menguasai fikih munakahat'],
  ['kemenag', 'Guru Ahli Pertama — PAI & Bahasa Inggris Madrasah', 'MAN / MTsN / MIN Negeri', 'Seluruh Indonesia', 'Nasional / Regional', 'PPPK Guru', 'Umum', 520, ['S-1 Pendidikan Agama Islam', 'S-1 Pendidikan Bahasa Inggris', 'S-1 Pendidikan Matematika'], ['Seleksi Kompetensi PPPK (CAT)'], 'Memenuhi ketentuan linearitas guru madrasah Kemenag'],
  ['kemenag', 'Pranata Komputer Ahli Pertama', 'Pusdatin & Kanwil Kemenag Provinsi', 'Jakarta Pusat & Kanwil Provinsi', 'DKI Jakarta', 'CPNS', 'Umum', 48, ['S-1 Teknik Informatika', 'S-1 Sistem Informasi', 'S-1 Ilmu Komputer'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Praktik Kerja / Uji Teknis'], 'Menguasai pengembangan aplikasi web/layanan SIMKAH & EMIS'],
  ['kemenag', 'Arsiparis Terampil & Ahli Pertama', 'Sekretariat Jenderal & PTKIN', 'Jakarta, Yogyakarta, Bandung, Surabaya', 'DKI Jakarta', 'CPNS', 'Umum', 36, ['S-1 Kearsipan', 'D-III Kearsipan', 'D-III Administrasi Perkantoran'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'Menguasai tata naskah dinas dan sistem kearsipan elektronik SRIKANDI'],

  ['kemenhub', 'Pengawas Keselamatan Pelayaran / Marine Inspector', 'Direktorat Jenderal Perhubungan Laut', 'Pelabuhan Utama Seluruh Indonesia', 'Nasional / Regional', 'CPNS', 'Umum', 65, ['S-1 Teknik Perkapalan', 'S-1 Teknik Mesin', 'S-1 Teknik Elektro'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Kesamaptaan / Fisik', 'Wawancara'], 'Sehat jasmani, tidak buta warna, bersedia bertugas di wilayah pelabuhan'],
  ['kemenhub', 'Penguji Kendaraan Bermotor & Analis Lalu Lintas', 'Direktorat Jenderal Perhubungan Darat', 'Jakarta, Bekasi, Surabaya, Medan', 'Nasional / Regional', 'CPNS', 'Umum', 75, ['D-IV Transportasi Darat', 'S-1 Teknik Sipil', 'S-1 Teknik Mesin'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Wawancara'], 'Memahami regulasi keselamatan transportasi darat & manajemen rekayasa lalu lintas'],
  ['kemenhub', 'Petugas Aviation Security (AVSEC) / PKP-PK', 'Bandara UPBU Direktorat Jenderal Perhubungan Udara', 'Bandara Regional Seluruh Indonesia', 'Nasional / Regional', 'CPNS', 'Umum', 180, ['SMA / SMK Sederajat', 'SMK Teknik Komputer dan Jaringan'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Kesamaptaan / Fisik'], 'Tinggi badan min. 165 cm (pria) / 160 cm (wanita), lulus tes kesamaptaan'],

  ['kemendagri', 'Analis Kebijakan Ahli Pertama (Otonomi Daerah)', 'Ditjen Otonomi Daerah & Ditjen Bina Keuangan Daerah', 'Jakarta Pusat, DKI Jakarta', 'DKI Jakarta', 'CPNS', 'Umum', 34, ['S-1 Ilmu Administrasi Negara', 'S-1 Administrasi Publik', 'S-1 Ilmu Politik', 'S-1 Ilmu Hukum'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Wawancara'], 'IPK minimal 3.00 dan memahami tata kelola pemerintahan daerah'],
  ['kemendagri', 'Pranata Komputer Ahli Pertama (Sistem Kependudukan Dukcapil)', 'Direktorat Jenderal Dukcapil', 'Jakarta Selatan, DKI Jakarta', 'DKI Jakarta', 'CPNS', 'Umum', 28, ['S-1 Teknik Informatika', 'S-1 Sistem Informasi', 'S-1 Statistika'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'Menguasai keamanan basis data kependudukan dan integrasi API SIAK'],

  ['kemenaker', 'Pengawas Ketenagakerjaan Ahli Pertama', 'Ditjen Binwasnaker dan K3', 'Jakarta Selatan & Balai K3 Regional', 'DKI Jakarta', 'CPNS', 'Umum', 58, ['S-1 Ilmu Hukum', 'S-1 Teknik Industri', 'S-1 Teknik Kimia', 'S-1 Kesehatan Masyarakat'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Wawancara'], 'Memahami standar K3 dan hukum ketenagakerjaan Indonesia'],
  ['kemenaker', 'Instruktur Ahli Pertama (Balai Latihan Kerja)', 'BBPVP Bekasi, Bandung, Semarang, Makassar', 'Bekasi, Bandung, Semarang, Makassar', 'Nasional / Regional', 'CPNS', 'Umum', 92, ['S-1 Teknik Mesin', 'S-1 Teknik Elektro', 'S-1 Teknik Informatika', 'S-1 Desain Komunikasi Visual (DKV)'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Praktik Kerja / Uji Teknis'], 'Memiliki kompetensi teknis instruksional kejuruan'],

  ['kemenperin', 'Pembina Industri Ahli Pertama', 'Direktorat Jenderal ILMATE & Agro', 'Jakarta Selatan, DKI Jakarta', 'DKI Jakarta', 'CPNS', 'Umum', 46, ['S-1 Teknik Industri', 'S-1 Teknik Kimia', 'S-1 Teknik Mesin', 'S-1 Ekonomi Pembangunan'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Psikotes', 'Wawancara'], 'IPK minimal 3.00 dan siap melakukan pembinaan kawasan industri'],
  ['kemenperin', 'Penguji Mutu Barang / Analis Laboratorium Industri', 'Balai Standardisasi dan Pelayanan Jasa Industri', 'Bandung, Surabaya, Medan, Padang', 'Nasional / Regional', 'CPNS', 'Umum', 40, ['S-1 Kimia', 'S-1 Teknik Kimia', 'S-1 Fisika'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'Tidak buta warna dan memahami ISO/IEC 17025'],

  ['kemendag', 'Analis Perdagangan Ahli Pertama', 'Ditjen Perdagangan Luar Negeri & Dalam Negeri', 'Jakarta Pusat, DKI Jakarta', 'DKI Jakarta', 'CPNS', 'Umum', 38, ['S-1 Ekonomi Pembangunan', 'S-1 Manajemen', 'S-1 Hubungan Internasional', 'S-1 Ilmu Hukum'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Tes Bahasa Asing', 'Wawancara'], 'TOEFL ITP min. 475 dan memahami regulasi ekspor-impor'],
  ['kemendag', 'Penera Ahli Pertama (Metrologi Legal)', 'Direktorat Metrologi', 'Bandung, Jawa Barat & Regional', 'Jawa Barat', 'CPNS', 'Umum', 26, ['S-1 Fisika', 'S-1 Teknik Mesin', 'S-1 Teknik Elektro', 'S-1 Matematika'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'Menguasai metrologi teknis dan kalibrasi alat ukur'],

  ['esdm', 'Inspektur Tambang & Analis Geologi Ahli Pertama', 'Ditjen Minerba & Badan Geologi', 'Jakarta Selatan, Bandung, & Lokasi Tambang', 'DKI Jakarta', 'CPNS', 'Umum', 64, ['S-1 Teknik Geologi', 'S-1 Teknik Lingkungan', 'S-1 Teknik Sipil'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Psikotes', 'Wawancara'], 'Siap tugas lapangan di wilayah pertambangan seluruh Indonesia'],
  ['esdm', 'Inspektur Ketenagalistrikan & EBTKE Ahli Pertama', 'Ditjen Ketenagalistrikan & Ditjen EBTKE', 'Jakarta Selatan, DKI Jakarta', 'DKI Jakarta', 'CPNS', 'Umum', 35, ['S-1 Teknik Elektro', 'S-1 Teknik Mesin', 'S-1 Teknik Kimia'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Psikotes', 'Wawancara'], 'IPK minimal 3.00 dan memahami transisi energi terbarukan'],

  ['kkp', 'Pengelola Ekosistem Laut dan Pesisir Ahli Pertama', 'Ditjen Pengelolaan Kelautan dan Ruang Laut', 'Jakarta, Bali, Makassar, Kupang, Ambon', 'Nasional / Regional', 'CPNS', 'Umum', 48, ['S-1 Ilmu Kelautan', 'S-1 Biologi', 'S-1 Perikanan / Budidaya Perairan'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Kesamaptaan / Fisik'], 'Mampu berenang dan siap tugas pesisir/pulau-pulau kecil'],
  ['kkp', 'Pengawas Perikanan Ahli Pertama', 'Ditjen PSDKP (Pengawasan Sumber Daya Kelautan)', 'Batam, Bitung, Tual, Jakarta', 'Nasional / Regional', 'CPNS', 'Umum', 52, ['S-1 Perikanan / Budidaya Perairan', 'S-1 Ilmu Kelautan', 'S-1 Ilmu Hukum'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Kesamaptaan / Fisik', 'Wawancara'], 'Siap patroli pengawasan laut dan pelabuhan perikanan'],

  ['kehutanan', 'Polisi Kehutanan Pemula & Ahli Pertama', 'Balai Taman Nasional & Ditjen PHL', 'Sumatera, Kalimantan, Sulawesi, Papua', 'Nasional / Regional', 'CPNS', 'Umum', 190, ['SMA / SMK Sederajat', 'S-1 Kehutanan', 'S-1 Biologi'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Kesamaptaan / Fisik', 'Wawancara'], 'Lulus tes kesamaptaan fisik dan siap ditempatkan di kawasan hutan/taman nasional'],
  ['kehutanan', 'Pengendali Ekosistem Hutan Ahli Pertama', 'Balai Konservasi Sumber Daya Alam (BKSDA)', 'Kalimantan, Sumatera, Nusa Tenggara', 'Nasional / Regional', 'CPNS', 'Umum', 70, ['S-1 Kehutanan', 'S-1 Biologi', 'S-1 Teknik Lingkungan'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'Menguasai pemetaan GIS dan konservasi keanekaragaman hayati'],

  ['kemensos', 'Pekerja Sosial Ahli Pertama', 'Sentra Layanan Sosial & Ditjen Rehabilitasi Sosial', 'Seluruh Indonesia', 'Nasional / Regional', 'CPNS', 'Umum', 88, ['S-1 Kesejahteraan Sosial', 'S-1 Sosiologi', 'S-1 Psikologi'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Wawancara'], 'Memiliki empati sosial tinggi dan siap pendampingan lapangan'],
  ['kemensos', 'Penyuluh Sosial Ahli Pertama', 'Ditjen Pemberdayaan Sosial', 'Jakarta Pusat & Regional', 'DKI Jakarta', 'PPPK Teknis', 'Umum', 45, ['S-1 Sosiologi', 'S-1 Ilmu Komunikasi', 'S-1 Kesejahteraan Sosial'], ['Seleksi Kompetensi PPPK (CAT)'], 'Pengalaman pendampingan program pemberdayaan masyarakat minimal 2 tahun'],

  ['kemenpar', 'Adyatama Kepariwisataan dan Ekonomi Kreatif Ahli Pertama', 'Deputi Bidang Pemasaran & Destinasi', 'Jakarta Pusat & Badan Otorita Pariwisata', 'DKI Jakarta', 'CPNS', 'Umum', 34, ['S-1 Manajemen', 'S-1 Ilmu Komunikasi', 'S-1 Desain Komunikasi Visual (DKV)', 'S-1 Sastra Inggris'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Praktik Kerja / Uji Teknis', 'Wawancara'], 'Mampu menyusun kampanye promosi destinasi wisata nasional'],

  ['kemendiktisaintek', 'Dosen Asisten Ahli (Rumpun Teknik, Kesehatan & Sosial)', 'PTN Negeri Seluruh Indonesia', 'Jawa, Sumatera, Kalimantan, Sulawesi, Papua', 'Nasional / Regional', 'CPNS', 'Umum', 450, ['S-2 Teknik Informatika', 'S-2 Ilmu Ekonomi', 'S-2 Hukum', 'S-2 Manajemen', 'S-2 Kesehatan Masyarakat'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Praktik Kerja / Uji Teknis', 'Wawancara'], 'Ijazah S-2 linear, mengikuti tes microteaching & wawancara substansi'],
  ['kemendiktisaintek', 'Pranata Laboratorium Pendidikan (PLP) Ahli Pertama', 'Laboratorium Terpadu PTN Negeri', 'Bandung, Surabaya, Yogyakarta, Makassar', 'Nasional / Regional', 'CPNS', 'Umum', 68, ['S-1 Kimia', 'S-1 Biologi', 'S-1 Fisika', 'S-1 Teknik Elektro'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Praktik Kerja / Uji Teknis'], 'Menguasai standar operasional dan keselamatan alat laboratorium'],

  ['kemenkoPerekonomian', 'Analis Kebijakan Ahli Pertama (Perdagangan & Investasi)', 'Kedeputian Koordinasi Ekonomi Makro & Investasi', 'Jakarta Pusat, DKI Jakarta', 'DKI Jakarta', 'CPNS', 'Lulusan Terbaik (Cumlaude)', 12, ['S-1 Ekonomi Pembangunan', 'S-1 Ilmu Hukum', 'S-1 Hubungan Internasional', 'S-2 Ilmu Ekonomi'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Tes Bahasa Asing', 'Psikotes', 'Wawancara'], 'Predikat Cumlaude & TOEFL ITP min. 525'],

  ['bpk', 'Pemeriksa Ahli Pertama (Auditor Keuangan Negara)', 'Kantor Pusat BPK & Perwakilan 34 Provinsi', 'Jakarta & Seluruh Ibu Kota Provinsi', 'Nasional / Regional', 'CPNS', 'Umum', 160, ['S-1 Akuntansi', 'D-IV Akuntansi Sektor Publik', 'S-1 Ilmu Hukum', 'S-1 Teknik Sipil', 'S-1 Teknik Informatika'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Psikotes', 'Wawancara'], 'IPK minimal 3.00, TOEFL ITP min. 450, siap tugas pemeriksaan ke daerah'],
  ['bpkp', 'Auditor Ahli Pertama & Terampil', 'Deputi Pengawasan Instansi Pemerintah & Perwakilan', 'Jakarta Timur & Perwakilan Provinsi', 'DKI Jakarta', 'CPNS', 'Umum', 120, ['S-1 Akuntansi', 'D-IV Akuntansi Sektor Publik', 'D-III Akuntansi', 'S-1 Manajemen'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Psikotes'], 'IPK minimal 3.00 dan siap melakukan audit proyek strategis nasional'],

  ['brin', 'Peneliti Ahli Pertama & Perekayasa Ahli Pertama', 'Organisasi Riset BRIN (Cibinong, Serpong, Bandung, Jakarta)', 'Bogor, Tangerang Selatan, Bandung, Jakarta', 'Jawa Barat', 'CPNS', 'Umum', 95, ['S-2 Teknik Informatika', 'S-1 Biologi', 'S-1 Kimia', 'S-1 Fisika', 'S-1 Agroteknologi'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Praktik Kerja / Uji Teknis', 'Wawancara'], 'Memiliki publikasi ilmiah / portofolio riset menjadi nilai tambah'],
  ['brin', 'Pustakawan Ahli Pertama & Analis Data Ilmiah', 'Direktorat Repositori, Multimedia dan Penerbitan Ilmiah', 'Jakarta Pusat & Cibinong', 'DKI Jakarta', 'CPNS', 'Umum', 24, ['S-1 Ilmu Perpustakaan', 'S-1 Statistika', 'S-1 Teknik Informatika'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'Menguasai manajemen repositori ilmiah terbuka'],

  ['bmkg', 'Pengamat Meteorologi dan Geofisika (PMG) Ahli Pertama', 'Stasiun Meteorologi, Klimatologi & Geofisika Regional', 'Seluruh Indonesia (Termasuk Pos Pantau Pesisir)', 'Nasional / Regional', 'CPNS', 'Umum', 85, ['S-1 Meteorologi / Klimatologi', 'S-1 Fisika', 'S-1 Matematika'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Wawancara'], 'Bersedia kerja sistem shift 24 jam pemantauan cuaca & gempa'],
  ['bmkg', 'Pranata Komputer Ahli Pertama (Sistem Peringatan Dini)', 'Pusat Jaringan Komunikasi BMKG', 'Jakarta Pusat, DKI Jakarta', 'DKI Jakarta', 'CPNS', 'Umum', 18, ['S-1 Teknik Informatika', 'S-1 Sistem Informasi', 'S-1 Teknik Elektro'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'Menguasai sistem pemantauan real-time dan infrastruktur data'],

  ['bpom', 'Pengawas Farmasi dan Makanan Ahli Pertama', 'Balai Besar POM & Direktorat Pengawasan', 'Seluruh Ibu Kota Provinsi', 'Nasional / Regional', 'CPNS', 'Umum', 110, ['Profesi Apoteker', 'S-1 Kimia', 'S-1 Biologi', 'S-1 Gizi', 'S-1 Kesehatan Masyarakat'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Wawancara'], 'Tidak buta warna, siap melakukan inspeksi sarana produksi obat/pangan'],
  ['bpom', 'Penguji Laboratorium Pangan dan Obat Terampil', 'Pusat Pengembangan Pengujian Obat dan Makanan Nasional', 'Jakarta Pusat, Surabaya, Medan, Makassar', 'DKI Jakarta', 'CPNS', 'Umum', 44, ['D-III Farmasi', 'D-III Analis Kesehatan / TLM'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'Menguasai teknik pengujian mikrobiologi & kimia dasar'],

  ['bappenas', 'Perencana Ahli Pertama', 'Kedeputian Bidang Ekonomi & Pembangunan Manusia', 'Jakarta Pusat, DKI Jakarta', 'DKI Jakarta', 'CPNS', 'Umum', 42, ['S-1 Ekonomi Pembangunan', 'S-1 Perencanaan Wilayah dan Kota (PWK)', 'S-1 Statistika', 'S-1 Ilmu Administrasi Negara', 'S-2 Ilmu Ekonomi'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Tes Bahasa Asing', 'Psikotes', 'Wawancara'], 'IPK minimal 3.15 dan TOEFL ITP min. 500'],

  ['anri', 'Arsiparis Ahli Pertama & Terampil', 'Deputi Bidang Pembinaan Kearsipan & Konservasi', 'Jakarta Selatan, DKI Jakarta', 'DKI Jakarta', 'CPNS', 'Umum', 35, ['S-1 Kearsipan', 'D-III Kearsipan', 'S-1 Ilmu Perpustakaan', 'S-1 Ilmu Administrasi Negara'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'Memahami preservasi arsip statis dan digitalisasi dokumen negara'],
  ['lan', 'Analis Pengembangan Kompetensi ASN Ahli Pertama', 'Pusat Pembinaan Jabatan Fungsional & Diklat', 'Jakarta Pusat, Bandung, Samarinda, Makassar', 'DKI Jakarta', 'CPNS', 'Umum', 26, ['S-1 Manajemen', 'S-1 Psikologi', 'S-1 Administrasi Publik', 'S-2 Manajemen'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Wawancara'], 'Menguasai desain kurikulum pelatihan aparatur dan asesmen kompetensi'],
  ['ppatk', 'Analis Transaksi Keuangan Ahli Pertama', 'Direktorat Analisis dan Pemeriksaan', 'Jakarta Pusat, DKI Jakarta', 'DKI Jakarta', 'CPNS', 'Umum', 32, ['S-1 Akuntansi', 'S-1 Ilmu Hukum', 'S-1 Teknik Informatika', 'S-1 Statistika'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Psikotes', 'Wawancara'], 'IPK minimal 3.10 dan lulus skrining rekam jejak'],
  ['lkpp', 'Pengelola Pengadaan Barang/Jasa Ahli Pertama', 'Direktorat Pengembangan Sistem Katalog & Advokasi', 'Jakarta Selatan, DKI Jakarta', 'DKI Jakarta', 'CPNS', 'Umum', 30, ['S-1 Ilmu Hukum', 'S-1 Teknik Sipil', 'S-1 Ekonomi Pembangunan', 'S-1 Teknik Informatika'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Wawancara'], 'Menguasai tata kelola pengadaan pemerintah dan e-Purchasing'],
  ['bnpb', 'Penata Penanggulangan Bencana Ahli Pertama', 'Deputi Bidang Pencegahan & Penanganan Darurat', 'Jakarta Timur & Regional Bencana', 'DKI Jakarta', 'CPNS', 'Umum', 46, ['S-1 Teknik Sipil', 'S-1 Teknik Geologi', 'S-1 Teknik Lingkungan', 'S-1 Kesehatan Masyarakat'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Kesamaptaan / Fisik'], 'Siap dimobilisasi ke lokasi tanggap darurat bencana di seluruh Indonesia'],
  ['kpu', 'Penata Kelola Pemilihan Umum Ahli Pertama', 'Sekretariat Jenderal KPU & KPU Provinsi/Kabupaten', 'Seluruh Indonesia', 'Nasional / Regional', 'CPNS', 'Umum', 150, ['S-1 Ilmu Politik', 'S-1 Ilmu Hukum', 'S-1 Ilmu Administrasi Negara', 'S-1 Ilmu Komunikasi'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'Netralitas tinggi dan siap mendukung tahapan pemilu/pilkada'],
  ['bawaslu', 'Analis Hukum & Pengawas Penyelenggaraan Pemilu', 'Sekretariat Bawaslu RI & Bawaslu Provinsi', 'Jakarta Pusat & Seluruh Provinsi', 'Nasional / Regional', 'CPNS', 'Umum', 110, ['S-1 Ilmu Hukum', 'S-1 Ilmu Politik', 'S-1 Ilmu Komunikasi'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'Memahami hukum tata negara dan penanganan pelanggaran pemilu'],
  ['basarnas', 'Rescuer Pemula (Tenaga Pencarian dan Pertolongan)', 'Kantor Pencarian dan Pertolongan (SAR) Regional', '34 Provinsi di Indonesia', 'Nasional / Regional', 'CPNS', 'Umum', 220, ['SMA / SMK Sederajat'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Kesamaptaan / Fisik'], 'Mampu berenang 50 meter, tidak takut ketinggian, lulus tes kesamaptaan'],
  ['ombudsman', 'Asisten Ombudsman Pratama (Pemeriksa Laporan Publik)', 'Kantor Pusat Ombudsman & Perwakilan Provinsi', 'Jakarta Selatan & 34 Perwakilan Provinsi', 'DKI Jakarta', 'CPNS', 'Umum', 44, ['S-1 Ilmu Hukum', 'S-1 Ilmu Administrasi Negara', 'S-1 Administrasi Publik', 'S-1 Sosiologi'], ['SKD (CAT BKN)', 'SKB CAT BKN', 'Psikotes', 'Wawancara'], 'Mampu melakukan investigasi maladministrasi pelayanan publik'],

  ['diy', 'Pustakawan & Arsiparis Ahli Pertama', 'Dinas Perpustakaan dan Arsip Daerah DIY', 'Kota Yogyakarta, DI Yogyakarta', 'DI Yogyakarta', 'CPNS', 'Umum', 18, ['S-1 Ilmu Perpustakaan', 'S-1 Kearsipan', 'D-III Kearsipan'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'IPK minimal 2.85'],
  ['diy', 'Penata Ruang & Teknik Pengairan Ahli Pertama', 'Dinas PUP-ESDM Daerah Istimewa Yogyakarta', 'Kota Yogyakarta & Sleman, DI Yogyakarta', 'DI Yogyakarta', 'CPNS', 'Umum', 22, ['S-1 Perencanaan Wilayah dan Kota (PWK)', 'S-1 Teknik Sipil', 'S-1 Arsitektur', 'S-1 Teknik Geodesi'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'Menguasai pemetaan spasial GIS dan tata ruang daerah'],

  ['banten', 'Auditor & Analis Keuangan Daerah Ahli Pertama', 'Inspektorat & BPKAD Provinsi Banten', 'Kota Serang, Banten', 'Banten', 'CPNS', 'Umum', 28, ['S-1 Akuntansi', 'D-IV Akuntansi Sektor Publik', 'S-1 Ilmu Hukum'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'IPK minimal 2.90'],
  ['banten', 'Tenaga Kesehatan RSUD Banten (Dokter, Perawat, Gizi, TLM)', 'RSUD Provinsi Banten', 'Kota Serang, Banten', 'Banten', 'PPPK Nakes', 'Umum', 95, ['Profesi Dokter', 'Profesi Ners', 'D-III Keperawatan', 'S-1 Gizi', 'D-III Analis Kesehatan / TLM'], ['Seleksi Kompetensi PPPK (CAT)'], 'Memiliki STR aktif dan pengalaman kerja fasilitas kesehatan'],

  ['sumut', 'Analis Kebijakan & Perencana Daerah Ahli Pertama', 'Bappelitbang & Biro Pemerintahan Prov. Sumut', 'Kota Medan, Sumatera Utara', 'Sumatera Utara', 'CPNS', 'Umum', 24, ['S-1 Ekonomi Pembangunan', 'S-1 Ilmu Administrasi Negara', 'S-1 Statistika'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'IPK minimal 2.85'],
  ['sumut', 'Guru Ahli Pertama — PJOK, BK & Matematika SMA/SMK', 'Dinas Pendidikan Provinsi Sumatera Utara', 'Medan, Deli Serdang, Pematangsiantar', 'Sumatera Utara', 'PPPK Guru', 'Umum', 280, ['S-1 Pendidikan Jasmani Kesehatan dan Rekreasi (PJOK)', 'S-1 Bimbingan dan Konseling', 'S-1 Pendidikan Matematika'], ['Seleksi Kompetensi PPPK (CAT)'], 'Linearitas ijazah guru SMA/SMK'],

  ['sumbar', 'Dokter, Apoteker & Perekam Medis RSUD', 'RSUD Dr. Achmad Mochtar & RSJ Prof. HB Saanin', 'Bukittinggi & Padang, Sumatera Barat', 'Sumatera Barat', 'CPNS', 'Umum', 38, ['Profesi Dokter', 'Profesi Apoteker', 'D-III Rekam Medis', 'D-III Kebidanan'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'STR aktif dan siap layanan RS rujukan provinsi'],
  ['riau', 'Pengawas Lingkungan & Kehutanan Daerah', 'Dinas LHK Provinsi Riau', 'Kota Pekanbaru, Riau', 'Riau', 'CPNS', 'Umum', 25, ['S-1 Teknik Lingkungan', 'S-1 Kehutanan', 'S-1 Kimia'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'Menguasai analisis AMDAL dan pengendalian karhutla'],
  ['sumsel', 'Pranata Komputer & Pengelola Data Statistik', 'Dinas Kominfo Provinsi Sumatera Selatan', 'Kota Palembang, Sumatera Selatan', 'Sumatera Selatan', 'CPNS', 'Umum', 20, ['S-1 Teknik Informatika', 'S-1 Sistem Informasi', 'D-III Manajemen Informatika', 'S-1 Statistika'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'Menguasai integrasi portal layanan publik Sumsel'],
  ['lampung', 'Medik Veteriner & Penyuluh Pertanian Ahli Pertama', 'Dinas Ketahanan Pangan, Tanaman Pangan & Peternakan', 'Bandar Lampung & Lampung Tengah', 'Lampung', 'CPNS', 'Umum', 32, ['S-1 Kedokteran Hewan', 'S-1 Agroteknologi'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'Siap tugas lapangan kesehatan hewan dan ketahanan pangan'],

  ['kalsel', 'Teknik Pengairan & Penata Bangunan Terampil', 'Dinas PUPR Provinsi Kalimantan Selatan', 'Banjarbaru & Banjarmasin, Kalimantan Selatan', 'Kalimantan Selatan', 'CPNS', 'Umum', 26, ['S-1 Teknik Sipil', 'D-III Teknik Sipil', 'S-1 Arsitektur'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'Menguasai perencanaan konstruksi jalan dan drainase rawa'],
  ['kalbar', 'Perawat, Bidan & Nutrisionis RSUD Dr. Soedarso', 'RSUD Dr. Soedarso Provinsi Kalimantan Barat', 'Kota Pontianak, Kalimantan Barat', 'Kalimantan Barat', 'PPPK Nakes', 'Umum', 115, ['Profesi Ners', 'D-III Keperawatan', 'D-III Kebidanan', 'S-1 Gizi', 'D-III Gizi'], ['Seleksi Kompetensi PPPK (CAT)'], 'Memiliki STR aktif'],

  ['sulsel', 'Pranata Humas & Desain Komunikasi Visual Pemprov', 'Dinas Kominfo-SP Provinsi Sulawesi Selatan', 'Kota Makassar, Sulawesi Selatan', 'Sulawesi Selatan', 'CPNS', 'Umum', 18, ['S-1 Ilmu Komunikasi', 'S-1 Desain Komunikasi Visual (DKV)', 'S-1 Teknik Informatika'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'Mampu memproduksi konten informasi publik digital'],
  ['sulsel', 'Penyuluh Perikanan & Kelautan Daerah', 'Dinas Kelautan dan Perikanan Provinsi Sulawesi Selatan', 'Makassar, Bone, Sinjai, Sulawesi Selatan', 'Sulawesi Selatan', 'PPPK Teknis', 'Umum', 42, ['S-1 Perikanan / Budidaya Perairan', 'S-1 Ilmu Kelautan'], ['Seleksi Kompetensi PPPK (CAT)'], 'Pengalaman pendampingan pembudidaya/nelayan minimal 2 tahun'],

  ['sulut', 'Analis Pariwisata & Ekonomi Kreatif Daerah', 'Dinas Pariwisata Provinsi Sulawesi Utara', 'Kota Manado & Likupang, Sulawesi Utara', 'Sulawesi Utara', 'CPNS', 'Umum', 16, ['S-1 Manajemen', 'S-1 Sastra Inggris', 'S-1 Ilmu Komunikasi'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'Aktif berbahasa Inggris untuk promosi destinasi Likupang'],
  ['bali', 'Dokter, Ners, Apoteker & Analis Lab RSUD Bali Mandara', 'RSUD Bali Mandara Provinsi Bali', 'Kota Denpasar, Bali', 'Bali', 'CPNS', 'Umum', 46, ['Profesi Dokter', 'Profesi Ners', 'Profesi Apoteker', 'D-III Analis Kesehatan / TLM'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'Memiliki STR aktif dan berkomitmen pada layanan wisata medis'],
  ['ntb', 'Guru Ahli Pertama — SD, PAI & Bahasa Inggris', 'Dinas Dikbud Provinsi NTB & Kabupaten', 'Mataram, Lombok, Sumbawa, NTB', 'Nusa Tenggara Barat', 'PPPK Guru', 'Umum', 240, ['S-1 Pendidikan Guru Sekolah Dasar (PGSD)', 'S-1 Pendidikan Agama Islam', 'S-1 Pendidikan Bahasa Inggris'], ['Seleksi Kompetensi PPPK (CAT)'], 'Terdata pada sistem PPPK Guru Kemendikdasmen'],
  ['ntt', 'Tenaga Medis & Kesehatan Puskesmas/RSUD NTT', 'Dinas Kesehatan Provinsi NTT', 'Kupang, Flores, Sumba, NTT', 'Nusa Tenggara Timur', 'PPPK Nakes', 'Umum', 165, ['Profesi Dokter', 'D-III Keperawatan', 'D-III Kebidanan', 'S-1 Kesehatan Masyarakat', 'D-III Gizi'], ['Seleksi Kompetensi PPPK (CAT)'], 'Memiliki STR aktif dan siap penempatan wilayah kepulauan'],
  ['maluku', 'Pengelola Kelautan, Perikanan & Teknik Sipil Kepulauan', 'Dinas Kelautan & Dinas PUPR Provinsi Maluku', 'Kota Ambon & Maluku Tengah', 'Maluku', 'CPNS', 'Umum', 34, ['S-1 Ilmu Kelautan', 'S-1 Perikanan / Budidaya Perairan', 'S-1 Teknik Sipil'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'Siap tugas di wilayah gugus pulau Maluku'],
  ['papua', 'Guru & Tenaga Kesehatan Formasi Putra/Putri Papua', 'Dinas Pendidikan & Dinas Kesehatan Provinsi Papua', 'Jayapura & Kabupaten Regional Papua', 'Papua', 'CPNS', 'Putra/Putri Papua', 130, ['S-1 Pendidikan Guru Sekolah Dasar (PGSD)', 'D-III Keperawatan', 'D-III Kebidanan', 'S-1 Kesehatan Masyarakat'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'Khusus Putra/Putri Papua dibuktikan dengan akta kelahiran/surat keterangan asli Papua'],

  ['medan', 'Auditor & Pranata Komputer Pemko Medan', 'Inspektorat & Diskominfo Kota Medan', 'Kota Medan, Sumatera Utara', 'Sumatera Utara', 'CPNS', 'Umum', 22, ['S-1 Akuntansi', 'S-1 Teknik Informatika', 'S-1 Sistem Informasi'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'IPK minimal 2.85'],
  ['semarang', 'Penata Kelola Layanan Publik & Tata Ruang', 'DPMPTSP & Dinas Tata Ruang Kota Semarang', 'Kota Semarang, Jawa Tengah', 'Jawa Tengah', 'CPNS', 'Umum', 24, ['S-1 Ilmu Administrasi Negara', 'S-1 Perencanaan Wilayah dan Kota (PWK)', 'S-1 Arsitektur', 'S-1 Ilmu Hukum'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'IPK minimal 3.00'],
  ['makassar', 'Guru SD & Teknis Layanan Digital Kota Makassar', 'Dinas Pendidikan & Diskominfo Kota Makassar', 'Kota Makassar, Sulawesi Selatan', 'Sulawesi Selatan', 'PPPK Guru', 'Umum', 195, ['S-1 Pendidikan Guru Sekolah Dasar (PGSD)', 'S-1 Pendidikan Bahasa Inggris', 'S-1 Pendidikan Jasmani Kesehatan dan Rekreasi (PJOK)'], ['Seleksi Kompetensi PPPK (CAT)'], 'Linearitas ijazah guru SD/SMP'],
  ['balikpapan', 'Teknik Lingkungan, Sipil & Analis Kebijakan Kota', 'DLH, DPU & Bappeda Kota Balikpapan', 'Kota Balikpapan, Kalimantan Timur', 'Kalimantan Timur', 'CPNS', 'Umum', 28, ['S-1 Teknik Lingkungan', 'S-1 Teknik Sipil', 'S-1 Ilmu Administrasi Negara', 'S-1 Akuntansi'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'Mendukung kota penyangga utama Ibu Kota Nusantara'],
  ['denpasar', 'Pranata Komputer, Arsiparis & Nakes Puskesmas', 'Diskominfo, Dinas Arsip & Puskesmas Kota Denpasar', 'Kota Denpasar, Bali', 'Bali', 'CPNS', 'Umum', 30, ['S-1 Teknik Informatika', 'D-III Kearsipan', 'D-III Rekam Medis', 'D-III Farmasi'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'IPK minimal 2.85'],
  ['sleman', 'Pustakawan, Guru BK & Perekam Medis RSUD Sleman', 'Dinas Perpustakaan, Disdik & RSUD Sleman', 'Kabupaten Sleman, DI Yogyakarta', 'DI Yogyakarta', 'CPNS', 'Umum', 27, ['S-1 Ilmu Perpustakaan', 'S-1 Bimbingan dan Konseling', 'D-III Rekam Medis', 'D-III Keperawatan'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'IPK minimal 2.85'],
  ['tangerang', 'Pengelola Pengadaan, Teknik Industri & Akuntansi Daerah', 'BPKAD, Disnaker & UKPBJ Kab. Tangerang', 'Tigaraksa, Kabupaten Tangerang, Banten', 'Banten', 'CPNS', 'Umum', 34, ['S-1 Akuntansi', 'S-1 Teknik Industri', 'S-1 Manajemen', 'S-1 Ilmu Hukum'], ['SKD (CAT BKN)', 'SKB CAT BKN'], 'IPK minimal 2.85']
];

export const EXTENDED_FORMASI_DATA = COMPACT_SPECS.map((spec, idx) => {
  const [
    agencyKey,
    jabatan,
    unitKerja,
    lokasi,
    provinsi,
    jenisPengadaan,
    jenisFormasi,
    jumlahFormasi,
    pendidikan,
    tahapanSeleksi,
    syaratExtra
  ] = spec;

  const agency = AGENCY_PROFILES[agencyKey];
  const num = String(51 + idx).padStart(3, '0');
  const salaryFactor = /PPPK/i.test(jenisPengadaan) ? 0.85 : 1;

  return {
    id: `CASN-${num}`,
    instansi: agency.instansi,
    kategoriInstansi: agency.kategoriInstansi,
    kodeInstansi: agency.kodeInstansi,
    jabatan,
    unitKerja,
    lokasi,
    provinsi,
    jenisPengadaan,
    jenisFormasi,
    jumlahFormasi,
    gajiMin: Math.round((agency.gaji[0] * salaryFactor) / 100000) * 100000,
    gajiMax: Math.round((agency.gaji[1] * salaryFactor) / 100000) * 100000,
    pendidikan,
    tahapanSeleksi,
    persyaratan: [
      syaratExtra,
      'Warga Negara Indonesia yang memenuhi syarat usia dan ketentuan SSCASN BKN'
    ],
    deskripsi: `Melaksanakan tugas ${jabatan.toLowerCase()} pada ${unitKerja} di lingkungan ${agency.instansi}.`,
    portalUrl: agency.portalUrl
  };
});
