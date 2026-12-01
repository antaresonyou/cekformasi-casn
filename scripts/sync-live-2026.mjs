import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  fetchSscasn2026Events,
  fetchSscasnFormasi
} from '../src/sscasnSync.js';

const __filename = fileURLToPath(import.meta.url);
const __rootDir = path.resolve(path.dirname(__filename), '..');
const outPath = path.join(__rootDir, 'data', 'live-2026.json');

const events = await fetchSscasn2026Events({ timeoutMs: 15000 });
console.log(`Found ${events.length} active SSCASN 2026 events:`);
events.forEach((ev) => console.log(`- ${ev.namaEvent} (${ev.eventId})`));

const result = await fetchSscasnFormasi(
  { year: '2026', pengadaan: 'ALL', maxRecords: 100000 },
  { timeoutMs: 60000 }
);

// Deduplicate repetitive persyaratan strings into a shared dictionary to keep JSON small
const reqPool = [];
const reqIndexMap = new Map();

function internReq(text) {
  const clean = String(text || '').trim();
  if (!clean) return null;
  if (!reqIndexMap.has(clean)) {
    reqIndexMap.set(clean, reqPool.length);
    reqPool.push(clean);
  }
  return reqIndexMap.get(clean);
}

const compactItems = result.items.map((item) => {
  const reqIdx = (item.persyaratan || [])
    .map(internReq)
    .filter((idx) => idx !== null);

  return {
    id: item.id,
    i: item.instansi,
    ki: item.kategoriInstansi,
    j: item.jabatan,
    uk: item.unitKerja,
    l: item.lokasi,
    p: item.provinsi,
    jp: item.jenisPengadaan,
    jf: item.jenisFormasi,
    n: item.jumlahFormasi,
    um: item.usiaMin || 0,
    ux: item.usiaMax || 0,
    gm: item.gajiMin || 0,
    gx: item.gajiMax || 0,
    ed: item.pendidikan,
    ts: item.tahapanSeleksi,
    rq: reqIdx,
    d: item.deskripsi && item.deskripsi.length > 360
      ? `${item.deskripsi.slice(0, 357)}...`
      : item.deskripsi
  };
});

const payload = {
  source: 'sscasn_live',
  year: '2026',
  fetchedAt: new Date().toISOString(),
  events,
  count: compactItems.length,
  reqPool,
  items: compactItems
};

const jsonStr = JSON.stringify(payload);
await fs.writeFile(outPath, jsonStr, 'utf8');
console.log(
  `Saved ${compactItems.length} real SSCASN 2026 items (${reqPool.length} unique requirements) to data/live-2026.json (${(Buffer.byteLength(jsonStr) / 1e6).toFixed(2)} MB)`
);
