import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import { promisify } from 'node:util';
import { createAutoSyncService } from '../src/autoSyncService.js';
import { fetchSscasnFormasi, fetchSscasnPendidikan } from '../src/sscasnSync.js';

const gzipAsync = promisify(zlib.gzip);

const __filename = fileURLToPath(import.meta.url);
const __rootDir = path.resolve(path.dirname(__filename), '..');
const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '0.0.0.0';
const ADMIN_REFRESH_TOKEN = process.env.REFRESH_ADMIN_TOKEN || '';

const autoSync = createAutoSyncService({
  snapshotPath: path.join(__rootDir, 'data', 'live-cache.json'),
  seedPath: path.join(__rootDir, 'data', 'live-2026.json')
});

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

const COMPRESSIBLE_RE = /^(text\/|application\/json|image\/svg\+xml)/;

async function sendCompressed(req, res, statusCode, contentType, bodyBuffer) {
  const acceptEncoding = String(req.headers['accept-encoding'] || '');
  const shouldCompress =
    bodyBuffer.length > 1024 &&
    COMPRESSIBLE_RE.test(contentType) &&
    /\bgzip\b/i.test(acceptEncoding);

  const headers = {
    'Content-Type': contentType,
    Vary: 'Accept-Encoding'
  };

  if (shouldCompress) {
    const gz = await gzipAsync(bodyBuffer);
    headers['Content-Encoding'] = 'gzip';
    res.writeHead(statusCode, headers);
    res.end(gz);
    return;
  }

  res.writeHead(statusCode, headers);
  res.end(bodyBuffer);
}

async function sendJson(req, res, statusCode, payload) {
  const buf = Buffer.from(JSON.stringify(payload), 'utf8');
  await sendCompressed(req, res, statusCode, 'application/json; charset=utf-8', buf);
}

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
    let relPath = decodeURIComponent(reqUrl.pathname);

    if (relPath === '/health') {
      await sendJson(req, res, 200, { ok: true, time: new Date().toISOString() });
      return;
    }

    if (relPath === '/api/formasi') {
      const forceRefresh = reqUrl.searchParams.get('refresh') === '1';
      const token = reqUrl.searchParams.get('token') || req.headers['x-refresh-token'] || '';
      const bypassCooldown = Boolean(ADMIN_REFRESH_TOKEN && token === ADMIN_REFRESH_TOKEN);
      const result = await autoSync.getFormasi({ forceRefresh, bypassCooldown });
      await sendJson(req, res, 200, result);
      return;
    }

    if (relPath === '/api/sscasn/pendidikan') {
      try {
        const result = await fetchSscasnPendidikan({
          year: reqUrl.searchParams.get('year') || '2026',
          tingkat: reqUrl.searchParams.get('tingkat') || 'ALL',
          nama: reqUrl.searchParams.get('nama') || '',
          limit: Number(reqUrl.searchParams.get('limit') || 100)
        });
        await sendJson(req, res, 200, result);
      } catch (err) {
        await sendJson(req, res, 502, {
          error: err.message || 'Gagal mengambil referensi pendidikan dari SSCASN.'
        });
      }
      return;
    }

    if (relPath === '/api/sscasn/formasi') {
      try {
        const result = await fetchSscasnFormasi({
          year: reqUrl.searchParams.get('year') || '2026',
          kodeRefPend: reqUrl.searchParams.get('kode_ref_pend') || '',
          pengadaan: reqUrl.searchParams.get('pengadaan') || 'ALL',
          tingkat: reqUrl.searchParams.get('tingkat') || 'ALL',
          nama: reqUrl.searchParams.get('nama') || '',
          maxRecords: Number(reqUrl.searchParams.get('limit') || 500),
          majorLabel: reqUrl.searchParams.get('major_label') || ''
        });
        await sendJson(req, res, 200, result);
      } catch (err) {
        await sendJson(req, res, 502, {
          error: err.message || 'Gagal mengambil formasi dari SSCASN.'
        });
      }
      return;
    }

    if (relPath === '/') relPath = '/index.html';

    const safePath = path.normalize(relPath).replace(/^(\.\.[/\\])+/, '');
    const fullPath = path.join(__rootDir, safePath);

    if (!fullPath.startsWith(__rootDir)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    const stat = await fs.stat(fullPath).catch(() => null);
    if (!stat || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const ext = path.extname(fullPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const content = await fs.readFile(fullPath);
    await sendCompressed(req, res, 200, contentType, content);
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`Server Error: ${err.message}`);
  }
});

server.listen(PORT, HOST, () => {
  console.log(`CASN Finder running at http://127.0.0.1:${PORT} (listening on ${HOST})`);
});
