# CekFormasi CASN

Web app pencari instansi dan formasi CASN (CPNS & PPPK) berbasis jurusan pendidikan dengan fitur dropdown yang dapat diketik, auto-sync SSCASN 2026, filter cara seleksi & syarat, serta perbandingan formasi berdampingan.

## Fitur Utama
- **Dropdown Jurusan yang Bisa Diketik (Searchable Combobox)** dengan dukungan jenjang (`SMA/SMK`, `D-III`, `D-IV`, `S-1`, `Profesi`, `S-2`) dan alias singkatan populer (`TI`, `IT`, `PGSD`, `PAI`, `DKV`, dll.).
- **Auto-Sync SSCASN 2026 + Snapshot**:
  - Otomatis mengambil data dari `https://api-rekrutmen.bkn.go.id/portal/api/spf` lewat proxy Node.js (`GET /api/formasi`) dengan cache memori 15 menit + snapshot disk (`data/live-cache.json`) + snapshot browser (`IndexedDB`) + fallback dataset referensi siaga (122 formasi / 75 instansi).
  - Kompresi `gzip` otomatis untuk payload besar dan cooldown 1 menit pada `?refresh=1` untuk mencegah spam.
- **Filter Lengkap**: Jenis pengadaan (`CPNS`/`PPPK`), kategori instansi, jenis formasi, wilayah/provinsi, usia pelamar, cara seleksi (`Full CAT`, `Tanpa Wawancara`, `Ada Wawancara`, `Psikotes`, `Kesamaptaan`, dll.), dan persyaratan khusus (`Tanpa TOEFL/IELTS`, `Wajib TOEFL`, `Tanpa Pengalaman`, `Tanpa STR/Serdik`, `Syarat Minimal`).
- **Bandingkan Pilihan (Side-by-Side)**: Bandingkan hingga 4 formasi sekaligus lengkap dengan penanda kuota terbanyak, gaji tertinggi, dan status Full CAT.
- **URL Pencarian yang Bisa Dibagikan**: Parameter filter tersinkron otomatis ke query URL.

## Menjalankan Secara Lokal
```bash
npm start
```
Buka `http://127.0.0.1:4173/`.

## Pengujian
```bash
npm test
```

## Deploy Online (Railway / Render / Fly.io / VPS)
Aplikasi berjalan sebagai server Node.js (`node server.mjs`) agar dapat menjadi proxy bebas-CORS ke API BKN:
- **Start command**: `npm start`
- **Host / Port**: otomatis membaca `process.env.PORT || 4173` dan listen di `0.0.0.0` (dapat diubah via `HOST`).
- **Healthcheck**: `GET /health`
- **Opsional**: set `REFRESH_ADMIN_TOKEN` agar panggilan `/api/formasi?refresh=1&token=...` (atau header `x-refresh-token`) dapat melewati cooldown publik.
- **Volume persisten (opsional)**: mount disk persisten ke folder `data/` agar `data/live-cache.json` tetap tersimpan saat container restart.
