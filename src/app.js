import { FORMASI_DATA, SAMPLE_META } from '../data/formasi.js';
import { loadBrowserLiveSnapshot, saveBrowserLiveSnapshot } from './cacheDb.js';
import { buildComparisonSummary, MAX_COMPARE_ITEMS, toggleCompareId } from './compare.js';
import {
  buildMajorOptions,
  buildProvinceOptions,
  extractRequirementFlags,
  filterFormasi,
  formatRupiah,
  groupByInstansi,
  normalizeText,
  parseImportedData,
  searchMajors,
  unpackCompactDataset
} from './search.js';

const STORAGE_SAVED_KEY = 'casn_finder_saved_ids_v1';
const STORAGE_COMPARE_KEY = 'casn_finder_compare_ids_v1';
const STORAGE_CUSTOM_DATA_KEY = 'casn_finder_custom_data_v1';
const PAGE_SIZE = 30;
const MAX_DROPDOWN_OPTIONS = 80;
const JOBS_PER_INSTANSI_PREVIEW = 8;

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function highlightMatch(text, query) {
  const raw = String(text || '');
  const q = String(query || '').trim();
  if (!q) return escapeHtml(raw);

  const idx = raw.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return escapeHtml(raw);

  const before = raw.slice(0, idx);
  const match = raw.slice(idx, idx + q.length);
  const after = raw.slice(idx + q.length);
  return `${escapeHtml(before)}<mark>${escapeHtml(match)}</mark>${escapeHtml(after)}`;
}

function loadSavedIds() {
  try {
    const raw = localStorage.getItem(STORAGE_SAVED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function saveSavedIds(savedSet) {
  try {
    localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(Array.from(savedSet)));
  } catch {
    // Ignore storage quota errors
  }
}

function loadCompareIds() {
  try {
    const raw = localStorage.getItem(STORAGE_COMPARE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, MAX_COMPARE_ITEMS) : [];
  } catch {
    return [];
  }
}

function saveCompareIds(compareList) {
  try {
    localStorage.setItem(STORAGE_COMPARE_KEY, JSON.stringify(compareList));
  } catch {
    // Ignore storage quota errors
  }
}

function loadCustomDataset() {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_DATA_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

const initialCustom = loadCustomDataset();

const state = {
  dataset: initialCustom || FORMASI_DATA,
  isCustomDataset: Boolean(initialCustom),
  syncMeta: {
    status: initialCustom ? 'custom' : 'syncing', // 'syncing' | 'live' | 'snapshot' | 'fallback' | 'custom'
    fetchedAt: null,
    liveError: ''
  },
  jenjang: 'Semua',
  selectedMajor: '',
  majorQuery: '',
  dropdownOpen: false,
  highlightedIndex: -1,
  view: 'instansi', // 'instansi' | 'formasi' | 'saved'
  jenisPengadaan: 'Semua',
  kategoriInstansi: 'Semua',
  jenisFormasi: 'Semua',
  caraSeleksi: 'Semua',
  syaratFilter: 'Semua',
  provinsi: 'Semua',
  usiaPelamar: '',
  keyword: '',
  sortBy: 'kuota_desc',
  visibleLimit: PAGE_SIZE,
  savedIds: loadSavedIds(),
  compareIds: loadCompareIds(),
  detailId: null
};

// DOM References
const el = {
  datasetBadge: document.getElementById('datasetBadge'),
  dataNoticeBanner: document.getElementById('dataNoticeBanner'),
  dataNoticeText: document.getElementById('dataNoticeText'),
  refreshLiveBtn: document.getElementById('refreshLiveBtn'),
  resetDatasetBtn: document.getElementById('resetDatasetBtn'),
  jenjangPills: document.getElementById('jenjangPills'),
  majorComboboxWrap: document.getElementById('majorComboboxWrap'),
  majorInput: document.getElementById('majorInput'),
  clearMajorBtn: document.getElementById('clearMajorBtn'),
  toggleDropdownBtn: document.getElementById('toggleDropdownBtn'),
  majorListbox: document.getElementById('majorListbox'),
  quickChips: document.getElementById('quickChips'),

  statInstansi: document.getElementById('statInstansi'),
  statJabatan: document.getElementById('statJabatan'),
  statKuota: document.getElementById('statKuota'),
  statGaji: document.getElementById('statGaji'),

  tabInstansi: document.getElementById('tabInstansi'),
  tabFormasi: document.getElementById('tabFormasi'),
  tabSaved: document.getElementById('tabSaved'),
  countInstansiTab: document.getElementById('countInstansiTab'),
  countFormasiTab: document.getElementById('countFormasiTab'),
  countSavedTab: document.getElementById('countSavedTab'),

  keywordInput: document.getElementById('keywordInput'),
  provinsiFilter: document.getElementById('provinsiFilter'),
  usiaInput: document.getElementById('usiaInput'),
  pengadaanFilter: document.getElementById('pengadaanFilter'),
  kategoriFilter: document.getElementById('kategoriFilter'),
  formasiFilter: document.getElementById('formasiFilter'),
  seleksiFilter: document.getElementById('seleksiFilter'),
  syaratFilter: document.getElementById('syaratFilter'),
  sortFilter: document.getElementById('sortFilter'),

  activeSelectionBar: document.getElementById('activeSelectionBar'),
  activeSelectionText: document.getElementById('activeSelectionText'),
  shareLinkBtn: document.getElementById('shareLinkBtn'),
  resetFiltersBtn: document.getElementById('resetFiltersBtn'),
  resultsContainer: document.getElementById('resultsContainer'),

  detailModal: document.getElementById('detailModal'),
  detailBadges: document.getElementById('detailBadges'),
  detailTitle: document.getElementById('detailTitle'),
  detailInstansi: document.getElementById('detailInstansi'),
  detailBody: document.getElementById('detailBody'),
  detailFooter: document.getElementById('detailFooter'),
  closeDetailBtn: document.getElementById('closeDetailBtn'),

  openImportBtn: document.getElementById('openImportBtn'),
  importModal: document.getElementById('importModal'),
  closeImportBtn: document.getElementById('closeImportBtn'),
  cancelImportBtn: document.getElementById('cancelImportBtn'),
  modeImportTab: document.getElementById('modeImportTab'),
  modeSyncTab: document.getElementById('modeSyncTab'),
  importFilePanel: document.getElementById('importFilePanel'),
  importSyncPanel: document.getElementById('importSyncPanel'),
  importFileInput: document.getElementById('importFileInput'),
  loadSampleCsvBtn: document.getElementById('loadSampleCsvBtn'),
  loadSampleJsonBtn: document.getElementById('loadSampleJsonBtn'),
  importTextarea: document.getElementById('importTextarea'),
  importFeedback: document.getElementById('importFeedback'),
  applyImportBtn: document.getElementById('applyImportBtn'),

  syncYearInput: document.getElementById('syncYearInput'),
  syncTingkatInput: document.getElementById('syncTingkatInput'),
  syncPengadaanInput: document.getElementById('syncPengadaanInput'),
  syncNamaJurusanInput: document.getElementById('syncNamaJurusanInput'),
  lookupSscasnPendidikanBtn: document.getElementById('lookupSscasnPendidikanBtn'),
  syncPendidikanResults: document.getElementById('syncPendidikanResults'),
  syncKodePendInput: document.getElementById('syncKodePendInput'),
  fetchSscasnFormasiBtn: document.getElementById('fetchSscasnFormasiBtn'),

  compareBar: document.getElementById('compareBar'),
  compareCount: document.getElementById('compareCount'),
  compareChips: document.getElementById('compareChips'),
  clearCompareBtn: document.getElementById('clearCompareBtn'),
  openCompareBtn: document.getElementById('openCompareBtn'),
  compareModal: document.getElementById('compareModal'),
  compareBody: document.getElementById('compareBody'),
  closeCompareBtn: document.getElementById('closeCompareBtn'),
  clearAndCloseCompareBtn: document.getElementById('clearAndCloseCompareBtn'),
  doneCompareBtn: document.getElementById('doneCompareBtn')
};

let cachedMajorDatasetRef = null;
let cachedMajorOptionsList = [];
const expandedInstansiSet = new Set();

function getMajorOptions() {
  if (cachedMajorDatasetRef !== state.dataset) {
    cachedMajorDatasetRef = state.dataset;
    cachedMajorOptionsList = buildMajorOptions(state.dataset);
  }
  return cachedMajorOptionsList;
}

function renderProvinceFilterOptions() {
  const options = buildProvinceOptions(state.dataset);
  const current = state.provinsi;
  el.provinsiFilter.innerHTML = [
    '<option value="Semua">Semua Wilayah / Provinsi</option>',
    ...options.map(
      (opt) =>
        `<option value="${escapeHtml(opt.name)}">${escapeHtml(opt.name)} (${opt.count})</option>`
    )
  ].join('');

  const stillExists = options.some((o) => o.name === current);
  state.provinsi = stillExists ? current : 'Semua';
  el.provinsiFilter.value = state.provinsi;
}

function syncUrlParams() {
  try {
    const url = new URL(window.location.href);
    const params = new URLSearchParams();
    if (state.selectedMajor) params.set('jurusan', state.selectedMajor);
    else if (state.majorQuery.trim()) params.set('jurusan_q', state.majorQuery.trim());
    if (state.jenjang !== 'Semua') params.set('jenjang', state.jenjang);
    if (state.provinsi !== 'Semua') params.set('provinsi', state.provinsi);
    if (String(state.usiaPelamar).trim()) params.set('usia', String(state.usiaPelamar).trim());
    if (state.jenisPengadaan !== 'Semua') params.set('pengadaan', state.jenisPengadaan);
    if (state.kategoriInstansi !== 'Semua') params.set('kategori', state.kategoriInstansi);
    if (state.jenisFormasi !== 'Semua') params.set('formasi', state.jenisFormasi);
    if (state.caraSeleksi !== 'Semua') params.set('seleksi', state.caraSeleksi);
    if (state.syaratFilter !== 'Semua') params.set('syarat', state.syaratFilter);
    if (state.keyword.trim()) params.set('q', state.keyword.trim());
    if (state.sortBy !== 'kuota_desc') params.set('sort', state.sortBy);
    if (state.view !== 'instansi') params.set('tab', state.view);

    const qs = params.toString();
    const nextUrl = qs ? `${url.pathname}?${qs}` : url.pathname;
    window.history.replaceState(null, '', nextUrl);
  } catch {
    // Ignore history API errors
  }
}

function applyUrlParamsOnBoot() {
  try {
    const params = new URLSearchParams(window.location.search);
    const jurusan = params.get('jurusan') || '';
    const jurusanQ = params.get('jurusan_q') || '';
    const jenjang = params.get('jenjang') || 'Semua';
    const provinsi = params.get('provinsi') || 'Semua';
    const usia = params.get('usia') || '';
    const pengadaan = params.get('pengadaan') || 'Semua';
    const kategori = params.get('kategori') || 'Semua';
    const formasi = params.get('formasi') || 'Semua';
    const seleksi = params.get('seleksi') || 'Semua';
    const syarat = params.get('syarat') || 'Semua';
    const q = params.get('q') || '';
    const sort = params.get('sort') || 'kuota_desc';
    const tab = params.get('tab') || 'instansi';

    state.jenjang = jenjang;
    el.jenjangPills.querySelectorAll('.pill').forEach((p) => {
      p.classList.toggle('active', p.dataset.jenjang === jenjang);
    });

    if (jurusan) {
      state.selectedMajor = jurusan;
      state.majorQuery = jurusan;
      el.majorInput.value = jurusan;
    } else if (jurusanQ) {
      state.majorQuery = jurusanQ;
      el.majorInput.value = jurusanQ;
    }

    state.provinsi = provinsi;
    state.usiaPelamar = usia;
    el.usiaInput.value = usia;
    state.jenisPengadaan = pengadaan;
    el.pengadaanFilter.value = pengadaan;
    state.kategoriInstansi = kategori;
    el.kategoriFilter.value = kategori;
    state.jenisFormasi = formasi;
    el.formasiFilter.value = formasi;
    state.caraSeleksi = seleksi;
    el.seleksiFilter.value = seleksi;
    state.syaratFilter = syarat;
    el.syaratFilter.value = syarat;
    state.keyword = q;
    el.keywordInput.value = q;
    state.sortBy = sort;
    el.sortFilter.value = sort;

    if (['instansi', 'formasi', 'saved'].includes(tab)) {
      state.view = tab;
      document.querySelectorAll('.tab-btn').forEach((btn) => {
        const active = btn.dataset.view === tab;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }
  } catch {
    // Ignore malformed query strings
  }
}

function formatSyncTime(isoString) {
  if (!isoString) return '';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short'
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

function renderDatasetBanner() {
  const instansiCount = new Set(state.dataset.map((d) => d.instansi)).size;

  if (state.isCustomDataset) {
    el.datasetBadge.textContent = `Dataset Kustom Aktif (${state.dataset.length} Formasi • ${instansiCount} Instansi)`;
    el.dataNoticeText.textContent = `Menampilkan ${state.dataset.length} formasi dari dataset JSON/CSV yang Anda impor secara lokal di browser.`;
    el.resetDatasetBtn.classList.remove('hidden');
    el.refreshLiveBtn.classList.add('hidden');
    return;
  }

  el.resetDatasetBtn.classList.add('hidden');
  el.refreshLiveBtn.classList.remove('hidden');

  const { status, fetchedAt, liveError } = state.syncMeta;
  if (status === 'syncing') {
    el.datasetBadge.textContent = `Menyinkronkan SSCASN 2026... (${state.dataset.length.toLocaleString('id-ID')} Formasi)`;
    el.dataNoticeText.textContent = 'Sedang mengecek pembaruan data live dari server resmi SSCASN 2026...';
  } else if (status === 'live') {
    const timeText = fetchedAt ? ` • Sinkron ${formatSyncTime(fetchedAt)}` : '';
    el.datasetBadge.textContent = `Live SSCASN 2026 (${state.dataset.length.toLocaleString('id-ID')} Formasi • ${instansiCount} Instansi)`;
    el.dataNoticeText.textContent = `Menampilkan data resmi SSCASN 2026 (${state.dataset.length.toLocaleString('id-ID')} formasi aktif${timeText}).`;
  } else if (status === 'snapshot') {
    const timeText = fetchedAt ? ` (${formatSyncTime(fetchedAt)})` : '';
    el.datasetBadge.textContent = `Data SSCASN 2026 (${state.dataset.length.toLocaleString('id-ID')} Formasi • ${instansiCount} Instansi)`;
    el.dataNoticeText.textContent = `Menampilkan snapshot resmi SSCASN 2026${timeText} — tetap tersimpan aman hingga pembaruan berikutnya.`;
  } else if (status === 'fallback') {
    el.datasetBadge.textContent = `Dataset Referensi Siaga (${state.dataset.length} Formasi • ${instansiCount} Instansi)`;
    el.dataNoticeText.textContent = `Sinkronisasi live SSCASN 2026 belum berhasil (${liveError || 'server BKN belum merespons'}). Menampilkan ${state.dataset.length} formasi referensi siaga.`;
  } else {
    el.datasetBadge.textContent = `Dataset Simulasi Referensi (${state.dataset.length} Formasi • ${instansiCount} Instansi)`;
    el.dataNoticeText.textContent = SAMPLE_META.note;
  }
}

let savedBrowserLiveSnapshot = null;

async function loadStaticLive2026Snapshot() {
  try {
    const res = await fetch('/data/live-2026.json');
    if (!res.ok) return null;
    const payload = await res.json();
    const items = unpackCompactDataset(payload);
    if (items.length === 0) return null;
    return {
      fetchedAt: payload.fetchedAt || new Date().toISOString(),
      items
    };
  } catch {
    return null;
  }
}

async function autoSyncLiveData({ forceRefresh = false } = {}) {
  if (state.isCustomDataset && !forceRefresh) return;

  const hasCurrentRealData =
    (state.syncMeta.status === 'live' || state.syncMeta.status === 'snapshot') &&
    savedBrowserLiveSnapshot?.items?.length > 0;

  if (!hasCurrentRealData) {
    state.syncMeta = { ...state.syncMeta, status: 'syncing' };
    renderDatasetBanner();
  }
  el.refreshLiveBtn.disabled = true;

  try {
    const url = forceRefresh ? '/api/formasi?refresh=1' : '/api/formasi';
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const payload = await res.json();
    const items = Array.isArray(payload?.items) ? payload.items : [];

    if (payload.source === 'cdn_snapshot') {
      if (!savedBrowserLiveSnapshot?.items?.length) {
        const cdnData = await loadStaticLive2026Snapshot();
        if (cdnData) {
          savedBrowserLiveSnapshot = cdnData;
          state.dataset = cdnData.items;
        }
      }
      if (savedBrowserLiveSnapshot?.items?.length > 0) {
        state.isCustomDataset = false;
        state.syncMeta = {
          status: 'live',
          fetchedAt: savedBrowserLiveSnapshot.fetchedAt,
          liveError: ''
        };
        renderProvinceFilterOptions();
        renderDatasetBanner();
        renderComboboxDropdown();
        renderAllResults();
        return;
      }
    }

    const isRealSync =
      (payload.source === 'sscasn_live' ||
        (payload.source === 'sscasn_snapshot' && Boolean(payload.fetchedAt))) &&
      items.length > 0;

    if (isRealSync) {
      state.dataset = items;
      state.isCustomDataset = false;
      savedBrowserLiveSnapshot = { fetchedAt: payload.fetchedAt, items };
      await saveBrowserLiveSnapshot(savedBrowserLiveSnapshot);
      state.syncMeta = {
        status: payload.source === 'sscasn_live' ? 'live' : 'snapshot',
        fetchedAt: payload.fetchedAt,
        liveError: payload.liveError || ''
      };
    } else if (savedBrowserLiveSnapshot?.items?.length > 0) {
      state.dataset = savedBrowserLiveSnapshot.items;
      state.isCustomDataset = false;
      state.syncMeta = {
        status: 'snapshot',
        fetchedAt: savedBrowserLiveSnapshot.fetchedAt,
        liveError: payload.liveError || ''
      };
    } else {
      state.dataset = items.length > 0 ? items : FORMASI_DATA;
      state.isCustomDataset = false;
      state.syncMeta = {
        status: 'fallback',
        fetchedAt: null,
        liveError: payload.liveError || ''
      };
    }

    renderProvinceFilterOptions();
    renderDatasetBanner();
    renderComboboxDropdown();
    renderAllResults();
  } catch (err) {
    if (savedBrowserLiveSnapshot?.items?.length > 0) {
      state.dataset = savedBrowserLiveSnapshot.items;
      state.syncMeta = {
        status: 'snapshot',
        fetchedAt: savedBrowserLiveSnapshot.fetchedAt,
        liveError: err?.message || ''
      };
    } else {
      state.syncMeta = {
        status: 'fallback',
        fetchedAt: null,
        liveError: err?.message || 'Gagal menghubungi server aplikasi'
      };
    }
    renderDatasetBanner();
  } finally {
    el.refreshLiveBtn.disabled = false;
  }
}

function renderComboboxDropdown() {
  if (!state.dropdownOpen) {
    el.majorListbox.classList.add('hidden');
    el.majorInput.setAttribute('aria-expanded', 'false');
    return;
  }

  const queryForList =
    state.selectedMajor && el.majorInput.value === state.selectedMajor ? '' : state.majorQuery;
  const matches = searchMajors(getMajorOptions(), queryForList, state.jenjang);

  el.majorListbox.classList.remove('hidden');
  el.majorInput.setAttribute('aria-expanded', 'true');

  if (matches.length === 0) {
    el.majorListbox.innerHTML = `
      <li class="combobox-empty">
        Tidak ditemukan jurusan yang cocok dengan "<strong>${escapeHtml(state.majorQuery)}</strong>".
        Coba kata kunci lain atau pilih jenjang <strong>Semua</strong>.
      </li>
    `;
    state.highlightedIndex = -1;
    return;
  }

  const visibleMatches = matches.slice(0, MAX_DROPDOWN_OPTIONS);

  if (state.highlightedIndex >= visibleMatches.length) {
    state.highlightedIndex = 0;
  }

  const extraCount = matches.length - visibleMatches.length;
  const overflowNote =
    extraCount > 0
      ? `<li class="combobox-empty" style="padding:8px 12px;border-top:1px solid var(--border)">Menampilkan ${visibleMatches.length} dari ${matches.length.toLocaleString('id-ID')} jurusan. Ketik nama jurusan untuk mempersempit.</li>`
      : '';

  el.majorListbox.innerHTML =
    visibleMatches
      .map((m, idx) => {
        const isSelected = normalizeText(state.selectedMajor) === normalizeText(m.name);
        const isActive = idx === state.highlightedIndex;
        const classes = ['combobox-option'];
        if (isSelected) classes.push('selected');
        if (isActive) classes.push('active');

        return `
          <li
            class="${classes.join(' ')}"
            role="option"
            aria-selected="${isSelected ? 'true' : 'false'}"
            data-major="${escapeHtml(m.name)}"
            data-index="${idx}"
          >
            <span class="option-main">
              <span class="option-jenjang">${escapeHtml(m.jenjang)}</span>
              <span class="option-name">${highlightMatch(m.name, queryForList)}</span>
            </span>
            <span class="option-meta">${m.instansiCount} instansi &middot; ${m.totalKuota.toLocaleString('id-ID')} kuota</span>
          </li>
        `;
      })
      .join('') + overflowNote;

  if (state.highlightedIndex >= 0) {
    const activeEl = el.majorListbox.querySelector(`[data-index="${state.highlightedIndex}"]`);
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }
}

function selectMajor(majorName) {
  const normInput = normalizeText(majorName);
  const options = getMajorOptions();
  const canonical =
    options.find((m) => normalizeText(m.name) === normInput) ||
    searchMajors(options, majorName, 'Semua')[0];
  const finalName = canonical ? canonical.name : majorName;

  state.selectedMajor = finalName;
  state.majorQuery = finalName;
  el.majorInput.value = finalName;
  state.dropdownOpen = false;
  state.highlightedIndex = -1;
  state.visibleLimit = PAGE_SIZE;
  updateClearButton();
  renderComboboxDropdown();
  renderAllResults();
}

function clearMajorSelection() {
  state.selectedMajor = '';
  state.majorQuery = '';
  el.majorInput.value = '';
  state.highlightedIndex = -1;
  state.visibleLimit = PAGE_SIZE;
  updateClearButton();
  renderComboboxDropdown();
  renderAllResults();
}

function updateClearButton() {
  if (el.majorInput.value.trim().length > 0) {
    el.clearMajorBtn.classList.remove('hidden');
  } else {
    el.clearMajorBtn.classList.add('hidden');
  }
}

function pengadaanBadgeClass(jenis) {
  return String(jenis || '').toUpperCase().startsWith('PPPK') ? 'badge-pppk' : 'badge-cpns';
}

function isMajorMatched(majorName) {
  if (state.selectedMajor) return normalizeText(majorName) === normalizeText(state.selectedMajor);
  const q = normalizeText(state.majorQuery);
  if (!q) return false;
  return normalizeText(majorName).includes(q);
}

const SELEKSI_LABELS = {
  cat_only: 'Full CAT (Tanpa Tes Tambahan)',
  no_interview: 'Tanpa Wawancara'
};

const SYARAT_LABELS = {
  no_toefl: 'Tanpa TOEFL / IELTS',
  require_toefl: 'Wajib TOEFL / IELTS',
  no_experience: 'Tanpa Syarat Pengalaman',
  no_str_serdik: 'Tanpa Syarat STR / Serdik',
  no_physical: 'Tanpa Tes Fisik / Tinggi Badan',
  no_extra: 'Syarat Minimal (Tanpa TOEFL/Pengalaman/STR/Fisik)'
};

function renderStagePills(stages = []) {
  return stages
    .map((stage) => {
      const isCat = /CAT/i.test(stage);
      const isSelected =
        state.caraSeleksi !== 'Semua' &&
        state.caraSeleksi !== 'cat_only' &&
        state.caraSeleksi !== 'no_interview' &&
        (stage === state.caraSeleksi || normalizeText(stage).includes(normalizeText(state.caraSeleksi)));
      const cls = isSelected ? 'stage-active' : isCat ? 'stage-cat' : 'stage-extra';
      return `<span class="stage-pill ${cls}">${escapeHtml(stage)}</span>`;
    })
    .join('');
}

function renderActiveSelectionBar(filteredCount) {
  const parts = [];
  if (state.selectedMajor) {
    parts.push(`Jurusan: <strong>${escapeHtml(state.selectedMajor)}</strong>`);
  } else if (state.majorQuery.trim()) {
    parts.push(`Kata kunci jurusan: <strong>"${escapeHtml(state.majorQuery.trim())}"</strong>`);
  }
  if (state.jenjang !== 'Semua') parts.push(`Jenjang: <strong>${escapeHtml(state.jenjang)}</strong>`);
  if (state.jenisPengadaan !== 'Semua') parts.push(`Pengadaan: <strong>${escapeHtml(state.jenisPengadaan)}</strong>`);
  if (state.kategoriInstansi !== 'Semua') parts.push(`Kategori: <strong>${escapeHtml(state.kategoriInstansi)}</strong>`);
  if (state.jenisFormasi !== 'Semua') parts.push(`Formasi: <strong>${escapeHtml(state.jenisFormasi)}</strong>`);
  if (state.caraSeleksi !== 'Semua') {
    const label = SELEKSI_LABELS[state.caraSeleksi] || state.caraSeleksi;
    parts.push(`Cara Seleksi: <strong>${escapeHtml(label)}</strong>`);
  }
  if (state.syaratFilter !== 'Semua') {
    const label = SYARAT_LABELS[state.syaratFilter] || state.syaratFilter;
    parts.push(`Syarat: <strong>${escapeHtml(label)}</strong>`);
  }
  if (state.provinsi !== 'Semua') parts.push(`Wilayah: <strong>${escapeHtml(state.provinsi)}</strong>`);
  if (String(state.usiaPelamar).trim()) parts.push(`Usia: <strong>${escapeHtml(state.usiaPelamar)} thn</strong>`);
  if (state.keyword.trim()) parts.push(`Filter teks: <strong>"${escapeHtml(state.keyword.trim())}"</strong>`);

  if (parts.length === 0) {
    el.activeSelectionBar.classList.add('hidden');
    return;
  }

  el.activeSelectionBar.classList.remove('hidden');
  el.activeSelectionText.innerHTML = `${parts.join(' &bull; ')} &rarr; Ditemukan <strong>${filteredCount}</strong> formasi.`;
}

function renderEmptyState() {
  const isSavedView = state.view === 'saved';
  el.resultsContainer.innerHTML = `
    <div class="empty-state">
      <h3>${isSavedView ? 'Belum ada formasi yang disimpan' : 'Tidak ada formasi yang cocok'}</h3>
      <p>${
        isSavedView
          ? 'Klik tombol "Simpan" pada kartu formasi mana pun untuk menandai daftar incaran Anda.'
          : 'Coba ubah jurusan, pilih jenjang "Semua", atau reset filter pengadaan/instansi.'
      }</p>
      ${
        isSavedView
          ? `<button type="button" class="btn btn-primary" data-action="go-instansi">Lihat Daftar Instansi</button>`
          : `<button type="button" class="btn btn-primary" data-action="reset-all">Reset Semua Filter</button>`
      }
    </div>
  `;
}

function renderPaginationBar(shownCount, totalCount, noun) {
  if (totalCount <= shownCount) return '';
  const remaining = totalCount - shownCount;
  const nextBatch = Math.min(PAGE_SIZE, remaining);
  return `
    <div class="pagination-bar">
      <span>Menampilkan <strong>${shownCount}</strong> dari <strong>${totalCount.toLocaleString('id-ID')}</strong> ${noun}.</span>
      <button type="button" class="btn btn-outline" data-action="load-more">
        Muat ${nextBatch} Berikutnya (sisa ${remaining.toLocaleString('id-ID')})
      </button>
    </div>
  `;
}

function renderInstansiView(filteredList) {
  const groups = groupByInstansi(filteredList);
  if (groups.length === 0) {
    renderEmptyState();
    return;
  }

  const visibleGroups = groups.slice(0, state.visibleLimit);

  el.resultsContainer.innerHTML =
    visibleGroups
      .map((group) => {
      const pengadaanBadges = group.jenisPengadaan
        .map((jp) => `<span class="badge ${pengadaanBadgeClass(jp)}">${escapeHtml(jp)}</span>`)
        .join('');

      const salaryRange =
        group.gajiMax > 0
          ? `${formatRupiah(group.gajiMin)} – ${formatRupiah(group.gajiMax)}`
          : 'Sesuai standar instansi';

      const isExpanded = expandedInstansiSet.has(group.instansi);
      const visibleJobs = isExpanded
        ? group.items.slice(0, 60)
        : group.items.slice(0, JOBS_PER_INSTANSI_PREVIEW);

      const jobsHtml = visibleJobs
        .map((item) => {
          const saved = state.savedIds.has(item.id);
          const compared = state.compareIds.includes(item.id);
          return `
            <div class="instansi-job-row">
              <div class="instansi-job-info">
                <div class="instansi-job-title">${escapeHtml(item.jabatan)}</div>
                <div class="instansi-job-meta">
                  ${escapeHtml(item.jenisPengadaan)} &bull; Formasi ${escapeHtml(item.jenisFormasi)} &bull; ${escapeHtml(item.lokasi)}
                </div>
                <div class="stages-row">
                  <span class="stages-label">Seleksi:</span>
                  ${renderStagePills(item.tahapanSeleksi || [])}
                </div>
              </div>
              <div class="instansi-job-right">
                <span class="badge badge-kat">${item.jumlahFormasi} kuota</span>
                <button
                  type="button"
                  class="compare-btn ${compared ? 'active' : ''}"
                  data-action="toggle-compare"
                  data-id="${escapeHtml(item.id)}"
                  title="${compared ? 'Hapus dari perbandingan' : 'Tambah ke perbandingan'}"
                >${compared ? '&#10003; Bandingkan' : '+ Bandingkan'}</button>
                <button
                  type="button"
                  class="bookmark-btn ${saved ? 'saved' : ''}"
                  data-action="toggle-save"
                  data-id="${escapeHtml(item.id)}"
                  title="${saved ? 'Hapus dari tersimpan' : 'Simpan formasi'}"
                >${saved ? '&#9733;' : '&#9734;'}</button>
                <button
                  type="button"
                  class="btn btn-outline"
                  data-action="open-detail"
                  data-id="${escapeHtml(item.id)}"
                >Detail</button>
              </div>
            </div>
          `;
        })
        .join('');

      return `
        <article class="instansi-card">
          <div class="card-top">
            <div>
              <div class="badge-row">
                <span class="badge badge-kat">${escapeHtml(group.kategoriInstansi)}</span>
                ${pengadaanBadges}
              </div>
              <h3 class="card-title">${escapeHtml(group.instansi)}</h3>
              <p class="card-subtitle">
                ${group.jumlahJabatan} jabatan tersedia &bull; Estimasi penghasilan ${escapeHtml(salaryRange)}
              </p>
            </div>
            <div class="kuota-box">
              <div class="kuota-num">${group.totalKuota}</div>
              <div class="kuota-label">Total Kuota</div>
            </div>
          </div>

          <div class="instansi-jobs">
            ${jobsHtml}
            ${
              group.items.length > visibleJobs.length
                ? `<button type="button" class="btn btn-outline" data-action="expand-instansi" data-instansi="${escapeHtml(group.instansi)}">Lihat lebih banyak jabatan (${visibleJobs.length} dari ${group.items.length.toLocaleString('id-ID')})</button>`
                : ''
            }
          </div>

          <div class="card-actions">
            <div class="card-actions-left">
              <span class="card-subtitle">Kode Instansi: <strong>${escapeHtml(group.kodeInstansi)}</strong></span>
            </div>
            <div class="card-actions-right">
              <a
                href="${escapeHtml(group.portalUrl)}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-primary-soft"
              >Web Resmi Instansi &#8599;</a>
              <a
                href="https://sscasn.bkn.go.id"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-outline"
              >Daftar via SSCASN &#8599;</a>
            </div>
          </div>
        </article>
      `;
      })
      .join('') + renderPaginationBar(visibleGroups.length, groups.length, 'instansi');
}

function renderFormasiView(filteredList) {
  if (filteredList.length === 0) {
    renderEmptyState();
    return;
  }

  const savedCompareBanner =
    state.view === 'saved' && filteredList.length >= 2
      ? `
        <div class="saved-compare-banner">
          <span>Punya ${filteredList.length} formasi tersimpan? Bandingkan langsung hingga ${MAX_COMPARE_ITEMS} pilihan teratas.</span>
          <button type="button" class="btn btn-primary" data-action="compare-saved">
            Bandingkan Tersimpan
          </button>
        </div>
      `
      : '';

  const visibleList = filteredList.slice(0, state.visibleLimit);

  el.resultsContainer.innerHTML =
    savedCompareBanner +
    visibleList
      .map((item) => {
        const saved = state.savedIds.has(item.id);
        const compared = state.compareIds.includes(item.id);
        const reqFlags = extractRequirementFlags(item);
        const gajiText =
          item.gajiMax > 0
            ? `${formatRupiah(item.gajiMin)} – ${formatRupiah(item.gajiMax)}`
            : 'Mengikuti standar instansi';

        const majorsTags = (item.pendidikan || [])
          .map((m) => {
            const matched = isMajorMatched(m);
            return `<span class="major-tag ${matched ? 'matched' : ''}">${escapeHtml(m)}</span>`;
          })
          .join('');

        return `
          <article class="formasi-card">
            <div class="card-top">
              <div>
                <div class="badge-row">
                  <span class="badge ${pengadaanBadgeClass(item.jenisPengadaan)}">${escapeHtml(item.jenisPengadaan)}</span>
                  <span class="badge badge-kat">${escapeHtml(item.kategoriInstansi)}</span>
                  <span class="badge badge-formasi">Formasi ${escapeHtml(item.jenisFormasi)}</span>
                  ${reqFlags.needsToefl ? '<span class="badge badge-kat">Wajib TOEFL/IELTS</span>' : ''}
                </div>
                <h3 class="card-title">${escapeHtml(item.jabatan)}</h3>
                <p class="card-subtitle"><strong>${escapeHtml(item.instansi)}</strong> &bull; ${escapeHtml(item.unitKerja)}</p>
              </div>
              <div class="kuota-box">
                <div class="kuota-num">${item.jumlahFormasi}</div>
                <div class="kuota-label">Kuota</div>
              </div>
            </div>

            <div class="card-meta-grid">
              <div>
                <div class="meta-item-label">Lokasi Penempatan</div>
                <div class="meta-item-val">${escapeHtml(item.lokasi)}</div>
              </div>
              <div>
                <div class="meta-item-label">Estimasi Penghasilan</div>
                <div class="meta-item-val">${escapeHtml(gajiText)}</div>
              </div>
              <div>
                <div class="meta-item-label">Syarat Utama</div>
                <div class="meta-item-val">${escapeHtml((item.persyaratan && item.persyaratan[0]) || 'Sesuai ketentuan SSCASN')}</div>
              </div>
            </div>

            <div class="majors-list" aria-label="Kualifikasi Pendidikan yang Diterima">
              ${majorsTags}
            </div>

            <div class="stages-row" aria-label="Tahapan Seleksi">
              <span class="stages-label">Tahapan Seleksi:</span>
              ${renderStagePills(item.tahapanSeleksi || [])}
            </div>

            <div class="card-actions">
              <div class="card-actions-left">
                <button
                  type="button"
                  class="btn btn-primary"
                  data-action="open-detail"
                  data-id="${escapeHtml(item.id)}"
                >Lihat Detail &amp; Syarat</button>
                <button
                  type="button"
                  class="compare-btn ${compared ? 'active' : ''}"
                  data-action="toggle-compare"
                  data-id="${escapeHtml(item.id)}"
                >${compared ? '&#10003; Dibandingkan' : '+ Bandingkan'}</button>
                <button
                  type="button"
                  class="bookmark-btn ${saved ? 'saved' : ''}"
                  data-action="toggle-save"
                  data-id="${escapeHtml(item.id)}"
                >${saved ? '&#9733; Tersimpan' : '&#9734; Simpan'}</button>
              </div>
              <div class="card-actions-right">
                <a
                  href="${escapeHtml(item.portalUrl || 'https://sscasn.bkn.go.id')}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-outline"
                >Portal Instansi &#8599;</a>
              </div>
            </div>
          </article>
        `;
      })
      .join('') + renderPaginationBar(visibleList.length, filteredList.length, 'formasi');
}

function renderAllResults() {
  const baseCriteria = {
    selectedMajor: state.selectedMajor,
    majorQuery: state.majorQuery,
    jenjang: state.jenjang,
    jenisPengadaan: state.jenisPengadaan,
    kategoriInstansi: state.kategoriInstansi,
    jenisFormasi: state.jenisFormasi,
    caraSeleksi: state.caraSeleksi,
    syaratFilter: state.syaratFilter,
    provinsi: state.provinsi,
    usiaPelamar: state.usiaPelamar,
    keyword: state.keyword,
    sortBy: state.sortBy
  };

  const filtered = filterFormasi(state.dataset, baseCriteria);
  const instansiGroups = groupByInstansi(filtered);
  const savedFiltered = filterFormasi(state.dataset, {
    ...baseCriteria,
    onlySaved: true,
    savedIds: state.savedIds
  });

  const activeList = state.view === 'saved' ? savedFiltered : filtered;
  const activeGroups = groupByInstansi(activeList);
  const totalKuota = activeList.reduce((acc, item) => acc + Number(item.jumlahFormasi || 0), 0);

  const minSalaries = activeList.map((i) => i.gajiMin).filter((n) => n > 0);
  const maxSalaries = activeList.map((i) => i.gajiMax).filter((n) => n > 0);
  const salarySummary =
    minSalaries.length > 0 && maxSalaries.length > 0
      ? `${formatRupiah(Math.min(...minSalaries))} – ${formatRupiah(Math.max(...maxSalaries))}`
      : '-';

  el.statInstansi.textContent = String(activeGroups.length);
  el.statJabatan.textContent = String(activeList.length);
  el.statKuota.textContent = totalKuota.toLocaleString('id-ID');
  el.statGaji.textContent = salarySummary;

  el.countInstansiTab.textContent = String(instansiGroups.length);
  el.countFormasiTab.textContent = String(filtered.length);
  el.countSavedTab.textContent = String(
    state.dataset.filter((item) => state.savedIds.has(item.id)).length
  );

  renderActiveSelectionBar(filtered.length);

  if (state.view === 'instansi') {
    renderInstansiView(filtered);
  } else if (state.view === 'saved') {
    renderFormasiView(savedFiltered);
  } else {
    renderFormasiView(filtered);
  }

  renderCompareBar();
  syncUrlParams();
}

function renderCompareBar() {
  const summary = buildComparisonSummary(state.dataset, state.compareIds);
  // Prune stale IDs if dataset changed
  const validIds = summary.items.map((i) => i.id);
  if (validIds.length !== state.compareIds.length) {
    state.compareIds = validIds;
    saveCompareIds(validIds);
  }

  if (summary.items.length === 0) {
    el.compareBar.classList.add('hidden');
    return;
  }

  el.compareBar.classList.remove('hidden');
  el.compareCount.textContent = String(summary.items.length);
  el.openCompareBtn.disabled = summary.items.length < 2;
  el.openCompareBtn.textContent =
    summary.items.length < 2
      ? 'Pilih min. 2 formasi'
      : `Bandingkan Sekarang (${summary.items.length})`;

  el.compareChips.innerHTML = summary.items
    .map(
      (item) => `
      <span class="compare-chip" title="${escapeHtml(item.instansi)} — ${escapeHtml(item.jabatan)}">
        <span class="compare-chip-text">${escapeHtml(item.instansi)}: ${escapeHtml(item.jabatan)}</span>
        <button
          type="button"
          class="compare-chip-remove"
          data-remove-compare="${escapeHtml(item.id)}"
          aria-label="Hapus ${escapeHtml(item.jabatan)} dari perbandingan"
        >&times;</button>
      </span>
    `
    )
    .join('');
}

function toggleCompare(id) {
  const { ids, limitReached } = toggleCompareId(state.compareIds, id);
  if (limitReached) {
    window.alert(`Maksimal ${MAX_COMPARE_ITEMS} formasi dapat dibandingkan sekaligus. Hapus salah satu pilihan di bilah bawah.`);
    return;
  }
  state.compareIds = ids;
  saveCompareIds(ids);
  renderAllResults();
  if (state.detailId === id) {
    openDetailModal(id);
  }
}

function clearCompare() {
  state.compareIds = [];
  saveCompareIds([]);
  renderAllResults();
  closeCompareModal();
}

function openCompareModal() {
  const summary = buildComparisonSummary(state.dataset, state.compareIds);
  if (summary.items.length === 0) return;

  const cols = summary.items;
  const headerCells = cols
    .map(
      (item) => `
      <th class="compare-col-head">
        <div class="badge-row">
          <span class="badge ${pengadaanBadgeClass(item.jenisPengadaan)}">${escapeHtml(item.jenisPengadaan)}</span>
          <span class="badge badge-kat">${escapeHtml(item.kategoriInstansi)}</span>
        </div>
        <div class="compare-col-title">${escapeHtml(item.jabatan)}</div>
        <div class="compare-col-sub">${escapeHtml(item.instansi)}</div>
        <button
          type="button"
          class="btn-link"
          style="padding:0;font-size:12px"
          data-compare-remove="${escapeHtml(item.id)}"
        >Hapus</button>
      </th>
    `
    )
    .join('');

  const buildRow = (label, renderCell) => `
    <tr>
      <th class="compare-row-label">${label}</th>
      ${cols.map((item) => `<td>${renderCell(item)}</td>`).join('')}
    </tr>
  `;

  el.compareBody.innerHTML = `
    <div class="compare-table-wrap">
      <table class="compare-table">
        <thead>
          <tr>
            <th class="compare-row-label">Aspek</th>
            ${headerCells}
          </tr>
        </thead>
        <tbody>
          ${buildRow('Jenis Formasi', (item) => `<span class="badge badge-formasi">${escapeHtml(item.jenisFormasi)}</span>`)}
          ${buildRow('Kuota Kebutuhan', (item) => `
            <strong>${item.jumlahFormasi} formasi</strong>
            ${item.isTopKuota ? '<br><span class="highlight-pill">Kuota Terbanyak</span>' : ''}
          `)}
          ${buildRow('Estimasi Gaji', (item) => `
            <strong>${escapeHtml(item.gajiFormatted)}</strong>
            ${item.isTopGaji ? '<br><span class="highlight-pill">Gaji Tertinggi</span>' : ''}
          `)}
          ${buildRow('Lokasi Penempatan', (item) => escapeHtml(item.lokasi))}
          ${buildRow('Cara Seleksi', (item) => `
            <div class="stages-row" style="margin-top:0">
              ${item.isFullCat ? '<span class="highlight-pill" style="margin-top:0;margin-bottom:4px">Full CAT (Tanpa Tes Tambahan)</span>' : ''}
              ${renderStagePills(item.tahapanSeleksi || [])}
            </div>
          `)}
          ${buildRow('Jurusan Diterima', (item) => `
            <div class="majors-list" style="margin-top:0">
              ${(item.pendidikan || []).map((m) => `<span class="major-tag ${isMajorMatched(m) ? 'matched' : ''}">${escapeHtml(m)}</span>`).join('')}
            </div>
          `)}
          ${buildRow('Persyaratan Utama', (item) => `
            <ul class="modal-list" style="padding-left:16px">
              ${(item.persyaratan || []).map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
            </ul>
          `)}
          ${buildRow('Tautan Resmi', (item) => `
            <div style="display:flex;flex-direction:column;gap:6px">
              <a href="${escapeHtml(item.portalUrl || 'https://sscasn.bkn.go.id')}" target="_blank" rel="noopener noreferrer" class="btn btn-outline">Portal Instansi &#8599;</a>
              <a href="https://sscasn.bkn.go.id" target="_blank" rel="noopener noreferrer" class="btn btn-primary-soft">SSCASN &#8599;</a>
            </div>
          `)}
        </tbody>
      </table>
    </div>
  `;

  el.compareModal.classList.remove('hidden');
}

function closeCompareModal() {
  el.compareModal.classList.add('hidden');
}

function openDetailModal(id) {
  const item = state.dataset.find((d) => d.id === id);
  if (!item) return;
  state.detailId = id;

  el.detailBadges.innerHTML = `
    <span class="badge ${pengadaanBadgeClass(item.jenisPengadaan)}">${escapeHtml(item.jenisPengadaan)}</span>
    <span class="badge badge-kat">${escapeHtml(item.kategoriInstansi)}</span>
    <span class="badge badge-formasi">Formasi ${escapeHtml(item.jenisFormasi)}</span>
  `;
  el.detailTitle.textContent = item.jabatan;
  el.detailInstansi.textContent = `${item.instansi} • ${item.unitKerja}`;

  const gajiText =
    item.gajiMax > 0
      ? `${formatRupiah(item.gajiMin)} – ${formatRupiah(item.gajiMax)}`
      : 'Mengikuti standar penghasilan instansi';

  const syaratItems = (item.persyaratan || [])
    .map((s) => `<li>${escapeHtml(s)}</li>`)
    .join('');

  const pendidikanTags = (item.pendidikan || [])
    .map((m) => `<span class="major-tag ${isMajorMatched(m) ? 'matched' : ''}">${escapeHtml(m)}</span>`)
    .join('');

  el.detailBody.innerHTML = `
    <div class="modal-section">
      <h4>Ringkasan Penempatan &amp; Kebutuhan</h4>
      <p>
        <strong>Lokasi:</strong> ${escapeHtml(item.lokasi)}<br />
        <strong>Kuota Kebutuhan:</strong> ${item.jumlahFormasi} formasi<br />
        <strong>Estimasi Gaji / Tunjangan:</strong> ${escapeHtml(gajiText)}
      </p>
    </div>
    <div class="modal-section">
      <h4>Deskripsi Tugas Jabatan</h4>
      <p>${escapeHtml(item.deskripsi)}</p>
    </div>
    <div class="modal-section">
      <h4>Kualifikasi Pendidikan yang Dapat Mendaftar</h4>
      <div class="majors-list">${pendidikanTags}</div>
    </div>
    <div class="modal-section">
      <h4>Cara &amp; Tahapan Seleksi</h4>
      <div class="stages-row">
        <span class="stage-pill">1. Seleksi Administrasi</span>
        ${(item.tahapanSeleksi || [])
          .map((s, idx) => `<span class="stage-pill ${/CAT/i.test(s) ? 'stage-cat' : 'stage-extra'}">${idx + 2}. ${escapeHtml(s)}</span>`)
          .join('')}
      </div>
    </div>
    <div class="modal-section">
      <h4>Persyaratan Umum &amp; Khusus</h4>
      <ul class="modal-list">${syaratItems}</ul>
    </div>
  `;

  const saved = state.savedIds.has(item.id);
  const compared = state.compareIds.includes(item.id);
  el.detailFooter.innerHTML = `
    <button
      type="button"
      class="compare-btn ${compared ? 'active' : ''}"
      data-action="toggle-compare"
      data-id="${escapeHtml(item.id)}"
    >${compared ? '&#10003; Dibandingkan' : '+ Bandingkan'}</button>
    <button
      type="button"
      class="bookmark-btn ${saved ? 'saved' : ''}"
      data-action="toggle-save"
      data-id="${escapeHtml(item.id)}"
    >${saved ? '&#9733; Tersimpan' : '&#9734; Simpan Formasi'}</button>
    <a href="${escapeHtml(item.portalUrl || 'https://sscasn.bkn.go.id')}" target="_blank" rel="noopener noreferrer" class="btn btn-outline">
      Portal Instansi &#8599;
    </a>
    <a href="https://sscasn.bkn.go.id" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
      Daftar di SSCASN &#8599;
    </a>
  `;

  el.detailModal.classList.remove('hidden');
}

function closeDetailModal() {
  state.detailId = null;
  el.detailModal.classList.add('hidden');
}

function openImportModal() {
  el.importFeedback.classList.add('hidden');
  el.importModal.classList.remove('hidden');
}

function closeImportModal() {
  el.importModal.classList.add('hidden');
}

function showImportFeedback(message, isError = false) {
  el.importFeedback.textContent = message;
  el.importFeedback.className = `import-feedback ${isError ? 'error' : 'success'}`;
  el.importFeedback.classList.remove('hidden');
}

function resetAllFilters() {
  state.jenjang = 'Semua';
  state.selectedMajor = '';
  state.majorQuery = '';
  state.jenisPengadaan = 'Semua';
  state.kategoriInstansi = 'Semua';
  state.jenisFormasi = 'Semua';
  state.caraSeleksi = 'Semua';
  state.syaratFilter = 'Semua';
  state.provinsi = 'Semua';
  state.usiaPelamar = '';
  state.keyword = '';
  state.sortBy = 'kuota_desc';
  state.visibleLimit = PAGE_SIZE;

  el.majorInput.value = '';
  el.keywordInput.value = '';
  el.provinsiFilter.value = 'Semua';
  el.usiaInput.value = '';
  el.pengadaanFilter.value = 'Semua';
  el.kategoriFilter.value = 'Semua';
  el.formasiFilter.value = 'Semua';
  el.seleksiFilter.value = 'Semua';
  el.syaratFilter.value = 'Semua';
  el.sortFilter.value = 'kuota_desc';

  el.jenjangPills.querySelectorAll('.pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.jenjang === 'Semua');
  });

  updateClearButton();
  renderComboboxDropdown();
  renderAllResults();
}

function toggleBookmark(id) {
  if (state.savedIds.has(id)) {
    state.savedIds.delete(id);
  } else {
    state.savedIds.add(id);
  }
  saveSavedIds(state.savedIds);
  renderAllResults();
  if (state.detailId === id) {
    openDetailModal(id);
  }
}

function setActiveView(viewName) {
  state.view = viewName;
  state.visibleLimit = PAGE_SIZE;
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    const active = btn.dataset.view === viewName;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  renderAllResults();
}

// Event Listeners
el.jenjangPills.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-jenjang]');
  if (!btn) return;
  state.jenjang = btn.dataset.jenjang;
  el.jenjangPills.querySelectorAll('.pill').forEach((p) => {
    p.classList.toggle('active', p === btn);
  });
  if (state.selectedMajor) {
    // Clear exact selection if it doesn't belong to newly chosen jenjang
    const options = getMajorOptions();
    const valid = searchMajors(options, '', state.jenjang).some((m) => m.name === state.selectedMajor);
    if (!valid) {
      state.selectedMajor = '';
      state.majorQuery = '';
      el.majorInput.value = '';
      updateClearButton();
    }
  }
  state.dropdownOpen = true;
  renderComboboxDropdown();
  renderAllResults();
});

el.majorInput.addEventListener('focus', () => {
  state.dropdownOpen = true;
  renderComboboxDropdown();
});

el.majorInput.addEventListener('click', () => {
  state.dropdownOpen = true;
  renderComboboxDropdown();
});

el.majorInput.addEventListener('input', (e) => {
  const val = e.target.value;
  state.majorQuery = val;
  state.selectedMajor = '';
  state.dropdownOpen = true;
  state.highlightedIndex = 0;
  updateClearButton();
  renderComboboxDropdown();
  renderAllResults();
});

el.majorInput.addEventListener('keydown', (e) => {
  const queryForList =
    state.selectedMajor && el.majorInput.value === state.selectedMajor ? '' : state.majorQuery;
  const matches = searchMajors(getMajorOptions(), queryForList, state.jenjang).slice(
    0,
    MAX_DROPDOWN_OPTIONS
  );

  if (e.key === 'ArrowDown') {
    e.preventDefault();
    state.dropdownOpen = true;
    if (matches.length > 0) {
      state.highlightedIndex = (state.highlightedIndex + 1) % matches.length;
    }
    renderComboboxDropdown();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    state.dropdownOpen = true;
    if (matches.length > 0) {
      state.highlightedIndex = state.highlightedIndex <= 0 ? matches.length - 1 : state.highlightedIndex - 1;
    }
    renderComboboxDropdown();
  } else if (e.key === 'Enter') {
    if (state.dropdownOpen && state.highlightedIndex >= 0 && matches[state.highlightedIndex]) {
      e.preventDefault();
      selectMajor(matches[state.highlightedIndex].name);
    } else {
      state.dropdownOpen = false;
      renderComboboxDropdown();
      renderAllResults();
    }
  } else if (e.key === 'Escape') {
    state.dropdownOpen = false;
    renderComboboxDropdown();
  }
});

el.toggleDropdownBtn.addEventListener('click', () => {
  state.dropdownOpen = !state.dropdownOpen;
  if (state.dropdownOpen) {
    el.majorInput.focus();
  }
  renderComboboxDropdown();
});

el.clearMajorBtn.addEventListener('click', () => {
  clearMajorSelection();
  el.majorInput.focus();
  state.dropdownOpen = true;
  renderComboboxDropdown();
});

el.majorListbox.addEventListener('mousedown', (e) => {
  const option = e.target.closest('[data-major]');
  if (!option) return;
  e.preventDefault();
  selectMajor(option.dataset.major);
});

document.addEventListener('click', (e) => {
  if (!el.majorComboboxWrap.contains(e.target)) {
    if (state.dropdownOpen) {
      state.dropdownOpen = false;
      renderComboboxDropdown();
    }
  }
});

el.quickChips.addEventListener('click', (e) => {
  const chip = e.target.closest('[data-major]');
  if (!chip) return;
  state.jenjang = 'Semua';
  el.jenjangPills.querySelectorAll('.pill').forEach((p) => {
    p.classList.toggle('active', p.dataset.jenjang === 'Semua');
  });
  selectMajor(chip.dataset.major);
});

[el.tabInstansi, el.tabFormasi, el.tabSaved].forEach((tab) => {
  tab.addEventListener('click', () => setActiveView(tab.dataset.view));
});

el.keywordInput.addEventListener('input', (e) => {
  state.keyword = e.target.value;
  state.visibleLimit = PAGE_SIZE;
  renderAllResults();
});

el.provinsiFilter.addEventListener('change', (e) => {
  state.provinsi = e.target.value;
  state.visibleLimit = PAGE_SIZE;
  renderAllResults();
});

el.usiaInput.addEventListener('input', (e) => {
  state.usiaPelamar = e.target.value;
  state.visibleLimit = PAGE_SIZE;
  renderAllResults();
});

el.pengadaanFilter.addEventListener('change', (e) => {
  state.jenisPengadaan = e.target.value;
  state.visibleLimit = PAGE_SIZE;
  renderAllResults();
});

el.kategoriFilter.addEventListener('change', (e) => {
  state.kategoriInstansi = e.target.value;
  state.visibleLimit = PAGE_SIZE;
  renderAllResults();
});

el.formasiFilter.addEventListener('change', (e) => {
  state.jenisFormasi = e.target.value;
  state.visibleLimit = PAGE_SIZE;
  renderAllResults();
});

el.seleksiFilter.addEventListener('change', (e) => {
  state.caraSeleksi = e.target.value;
  state.visibleLimit = PAGE_SIZE;
  renderAllResults();
});

el.syaratFilter.addEventListener('change', (e) => {
  state.syaratFilter = e.target.value;
  state.visibleLimit = PAGE_SIZE;
  renderAllResults();
});

el.sortFilter.addEventListener('change', (e) => {
  state.sortBy = e.target.value;
  state.visibleLimit = PAGE_SIZE;
  renderAllResults();
});

el.shareLinkBtn.addEventListener('click', async () => {
  syncUrlParams();
  const currentUrl = window.location.href;
  try {
    await navigator.clipboard.writeText(currentUrl);
    el.shareLinkBtn.textContent = 'Link Tersalin!';
    setTimeout(() => {
      el.shareLinkBtn.textContent = 'Salin Link Pencarian';
    }, 2000);
  } catch {
    window.prompt('Salin tautan pencarian ini:', currentUrl);
  }
});

el.resetFiltersBtn.addEventListener('click', resetAllFilters);

el.resultsContainer.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const { action, id } = btn.dataset;
  if (action === 'open-detail' && id) openDetailModal(id);
  if (action === 'toggle-save' && id) toggleBookmark(id);
  if (action === 'toggle-compare' && id) toggleCompare(id);
  if (action === 'load-more') {
    state.visibleLimit += PAGE_SIZE;
    renderAllResults();
  }
  if (action === 'expand-instansi' && btn.dataset.instansi) {
    expandedInstansiSet.add(btn.dataset.instansi);
    renderAllResults();
  }
  if (action === 'compare-saved') {
    const savedIdsList = Array.from(state.savedIds).slice(0, MAX_COMPARE_ITEMS);
    state.compareIds = savedIdsList;
    saveCompareIds(savedIdsList);
    renderAllResults();
    openCompareModal();
  }
  if (action === 'reset-all') resetAllFilters();
  if (action === 'go-instansi') setActiveView('instansi');
});

el.detailFooter.addEventListener('click', (e) => {
  const saveBtn = e.target.closest('[data-action="toggle-save"]');
  if (saveBtn && saveBtn.dataset.id) toggleBookmark(saveBtn.dataset.id);
  const compareBtn = e.target.closest('[data-action="toggle-compare"]');
  if (compareBtn && compareBtn.dataset.id) toggleCompare(compareBtn.dataset.id);
});

el.compareChips.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-remove-compare]');
  if (btn) toggleCompare(btn.dataset.removeCompare);
});

el.clearCompareBtn.addEventListener('click', clearCompare);
el.openCompareBtn.addEventListener('click', openCompareModal);
el.closeCompareBtn.addEventListener('click', closeCompareModal);
el.doneCompareBtn.addEventListener('click', closeCompareModal);
el.clearAndCloseCompareBtn.addEventListener('click', clearCompare);
el.compareModal.addEventListener('click', (e) => {
  if (e.target === el.compareModal) closeCompareModal();
});
el.compareBody.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-compare-remove]');
  if (!btn) return;
  toggleCompare(btn.dataset.compareRemove);
  if (state.compareIds.length === 0) {
    closeCompareModal();
  } else {
    openCompareModal();
  }
});

el.closeDetailBtn.addEventListener('click', closeDetailModal);
el.detailModal.addEventListener('click', (e) => {
  if (e.target === el.detailModal) closeDetailModal();
});

el.openImportBtn.addEventListener('click', openImportModal);
el.closeImportBtn.addEventListener('click', closeImportModal);
el.cancelImportBtn.addEventListener('click', closeImportModal);
el.importModal.addEventListener('click', (e) => {
  if (e.target === el.importModal) closeImportModal();
});

el.importFileInput.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const text = await file.text();
  el.importTextarea.value = text;
  showImportFeedback(`File "${file.name}" siap diterapkan. Klik "Terapkan Dataset".`);
});

function setImportModalMode(mode) {
  const isSync = mode === 'sync';
  el.modeImportTab.classList.toggle('active', !isSync);
  el.modeSyncTab.classList.toggle('active', isSync);
  el.importFilePanel.classList.toggle('hidden', isSync);
  el.importSyncPanel.classList.toggle('hidden', !isSync);
  el.applyImportBtn.classList.toggle('hidden', isSync);
  el.importFeedback.classList.add('hidden');
}

el.modeImportTab.addEventListener('click', () => setImportModalMode('file'));
el.modeSyncTab.addEventListener('click', () => setImportModalMode('sync'));

let selectedSyncMajorLabel = '';

el.lookupSscasnPendidikanBtn.addEventListener('click', async () => {
  const year = el.syncYearInput.value;
  const tingkat = el.syncTingkatInput.value;
  const nama = el.syncNamaJurusanInput.value.trim();

  el.lookupSscasnPendidikanBtn.disabled = true;
  el.lookupSscasnPendidikanBtn.textContent = 'Mencari...';
  el.syncPendidikanResults.classList.add('hidden');

  try {
    const params = new URLSearchParams({ year, tingkat, nama, limit: '50' });
    const res = await fetch(`/api/sscasn/pendidikan?${params.toString()}`);
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Gagal mengambil referensi pendidikan SSCASN.');
    }
    const items = Array.isArray(data.items) ? data.items : [];
    if (items.length === 0) {
      showImportFeedback('Tidak ada referensi jurusan yang cocok di SSCASN untuk kata kunci tersebut.', true);
      return;
    }
    el.syncPendidikanResults.innerHTML = items
      .map(
        (item) => `
          <button
            type="button"
            class="sync-result-item"
            data-sync-kode="${escapeHtml(item.kode)}"
            data-sync-nama="${escapeHtml(item.nama)}"
          >
            <span>${escapeHtml(item.nama)}</span>
            <strong>${escapeHtml(item.kode)}</strong>
          </button>
        `
      )
      .join('');
    el.syncPendidikanResults.classList.remove('hidden');
    showImportFeedback(`Ditemukan ${items.length} referensi jurusan dari SSCASN. Klik salah satu untuk mengisi kode.`);
  } catch (err) {
    showImportFeedback(
      `${err.message} — Jika server tidak terhubung ke internet atau portal SSCASN sedang tutup, Anda tetap dapat memakai tab "Impor JSON / CSV" atau dataset bawaan.`,
      true
    );
  } finally {
    el.lookupSscasnPendidikanBtn.disabled = false;
    el.lookupSscasnPendidikanBtn.textContent = 'Cari Kode Jurusan';
  }
});

el.syncPendidikanResults.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-sync-kode]');
  if (!btn) return;
  el.syncKodePendInput.value = btn.dataset.syncKode;
  selectedSyncMajorLabel = btn.dataset.syncNama || '';
  showImportFeedback(`Dipilih: ${selectedSyncMajorLabel} (kode ${btn.dataset.syncKode}). Klik "Tarik Formasi SSCASN".`);
});

el.fetchSscasnFormasiBtn.addEventListener('click', async () => {
  const year = el.syncYearInput.value;
  const kode = el.syncKodePendInput.value.trim();
  const pengadaan = el.syncPengadaanInput.value;
  const tingkat = el.syncTingkatInput.value;
  const nama = el.syncNamaJurusanInput.value.trim();

  el.fetchSscasnFormasiBtn.disabled = true;
  el.fetchSscasnFormasiBtn.textContent = 'Menarik data...';

  try {
    const params = new URLSearchParams({
      year,
      kode_ref_pend: kode,
      pengadaan,
      tingkat,
      nama,
      limit: '150',
      major_label: kode ? selectedSyncMajorLabel : ''
    });
    const res = await fetch(`/api/sscasn/formasi?${params.toString()}`);
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Gagal menarik data formasi dari SSCASN.');
    }
    const items = Array.isArray(data.items) ? data.items : [];
    if (items.length === 0) {
      showImportFeedback('Tidak ada formasi aktif di SSCASN untuk kode pendidikan tersebut.', true);
      return;
    }

    state.dataset = items;
    state.isCustomDataset = true;
    try {
      localStorage.setItem(STORAGE_CUSTOM_DATA_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage limits
    }
    renderProvinceFilterOptions();
    resetAllFilters();
    renderDatasetBanner();
    closeImportModal();
  } catch (err) {
    showImportFeedback(
      `${err.message} — Gunakan tab "Impor JSON / CSV" jika ingin memuat file ekspor SSCASN secara offline.`,
      true
    );
  } finally {
    el.fetchSscasnFormasiBtn.disabled = false;
    el.fetchSscasnFormasiBtn.textContent = 'Tarik Formasi SSCASN';
  }
});

el.loadSampleCsvBtn.addEventListener('click', () => {
  el.importTextarea.value = [
    'instansi,jabatan,pendidikan,lokasi,jumlah_formasi,jenis_pengadaan,jenis_formasi,tahapan_seleksi,gaji_min,gaji_max,portal_url',
    'Kementerian Keuangan,Pranata Komputer Ahli Pertama,S-1 Teknik Informatika;S-1 Sistem Informasi,Jakarta Pusat,25,CPNS,Umum,SKD (CAT BKN);SKB CAT BKN;Psikotes;Wawancara,9500000,14000000,https://rekrutmen.kemenkeu.go.id',
    'Kementerian Hukum,Analis Hukum Ahli Pertama,S-1 Ilmu Hukum,Jakarta Selatan,40,CPNS,Umum,SKD (CAT BKN);SKB CAT BKN;Wawancara,8000000,11500000,https://casn.kemenkum.go.id',
    'Pemprov DKI Jakarta,Guru Kelas SD Ahli Pertama,S-1 Pendidikan Guru Sekolah Dasar (PGSD),DKI Jakarta,180,PPPK Guru,Umum,Seleksi Kompetensi PPPK (CAT),7800000,11200000,https://bkddki.jakarta.go.id'
  ].join('\n');
  showImportFeedback('Contoh CSV dimuat. Klik "Terapkan Dataset" untuk menguji.');
});

el.loadSampleJsonBtn.addEventListener('click', () => {
  el.importTextarea.value = JSON.stringify(
    {
      data: [
        {
          formasi_id: 'SSCASN-DEMO-1',
          instansi: { id: '3020', nama: 'Kementerian Komunikasi dan Digital' },
          jabatan: { id: 'J101', nama: 'Penata Kelola Sistem dan Teknologi Informasi' },
          pendidikan: [
            { id: 'P1', nama: 'S-1 Teknik Informatika' },
            { id: 'P2', nama: 'S-1 Sistem Informasi' }
          ],
          lokasi: { id: 'L1', nama: 'Jakarta Pusat, DKI Jakarta' },
          jml_formasi: 30,
          jenis_pengadaan: 'CPNS',
          tahapan_seleksi: ['SKD (CAT BKN)', 'SKB CAT BKN', 'Praktik Kerja / Uji Teknis', 'Wawancara'],
          gaji_min: 8000000,
          gaji_max: 12000000
        },
        {
          formasi_id: 'SSCASN-DEMO-2',
          instansi: { id: '4011', nama: 'Badan Kepegawaian Negara (BKN)' },
          jabatan: { id: 'J102', nama: 'Pranata Komputer Ahli Pertama' },
          pendidikan: [
            { id: 'P1', nama: 'S-1 Teknik Informatika' },
            { id: 'P3', nama: 'S-1 Ilmu Komputer' }
          ],
          lokasi: { id: 'L2', nama: 'Jakarta Timur, DKI Jakarta' },
          jml_formasi: 18,
          jenis_pengadaan: 'CPNS',
          tahapan_seleksi: ['SKD (CAT BKN)', 'SKB CAT BKN'],
          gaji_min: 7800000,
          gaji_max: 11500000
        }
      ]
    },
    null,
    2
  );
  showImportFeedback('Contoh JSON format SSCASN dimuat. Klik "Terapkan Dataset" untuk menguji.');
});

el.applyImportBtn.addEventListener('click', () => {
  try {
    const parsed = parseImportedData(el.importTextarea.value);
    state.dataset = parsed;
    state.isCustomDataset = true;
    state.syncMeta = { status: 'custom', fetchedAt: null, liveError: '' };
    try {
      localStorage.setItem(STORAGE_CUSTOM_DATA_KEY, JSON.stringify(parsed));
    } catch {
      // Ignore storage limits
    }
    renderProvinceFilterOptions();
    resetAllFilters();
    renderDatasetBanner();
    closeImportModal();
  } catch (err) {
    showImportFeedback(err.message || 'Gagal membaca data JSON/CSV.', true);
  }
});

el.refreshLiveBtn.addEventListener('click', () => {
  state.isCustomDataset = false;
  autoSyncLiveData({ forceRefresh: true });
});

el.resetDatasetBtn.addEventListener('click', () => {
  state.dataset = FORMASI_DATA;
  state.isCustomDataset = false;
  try {
    localStorage.removeItem(STORAGE_CUSTOM_DATA_KEY);
  } catch {
    // Ignore
  }
  renderProvinceFilterOptions();
  resetAllFilters();
  renderDatasetBanner();
  autoSyncLiveData();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!el.detailModal.classList.contains('hidden')) closeDetailModal();
    if (!el.importModal.classList.contains('hidden')) closeImportModal();
    if (!el.compareModal.classList.contains('hidden')) closeCompareModal();
  }
});

// Initial render & automatic live sync
async function bootstrapApp() {
  applyUrlParamsOnBoot();
  renderProvinceFilterOptions();
  renderDatasetBanner();
  updateClearButton();
  renderAllResults();

  if (!state.isCustomDataset) {
    // 1) Muat data SSCASN 2026 dari CDN statis (/data/live-2026.json) atau IndexedDB secepat mungkin
    const staticSnapshot = await loadStaticLive2026Snapshot();
    const browserSnapshot = await loadBrowserLiveSnapshot();

    const chosenSnapshot =
      staticSnapshot && (!browserSnapshot || new Date(staticSnapshot.fetchedAt) >= new Date(browserSnapshot.fetchedAt))
        ? staticSnapshot
        : browserSnapshot;

    if (chosenSnapshot?.items?.length > 0) {
      savedBrowserLiveSnapshot = chosenSnapshot;
      state.dataset = chosenSnapshot.items;
      state.syncMeta = {
        status: 'snapshot',
        fetchedAt: chosenSnapshot.fetchedAt,
        liveError: ''
      };
      renderProvinceFilterOptions();
      renderDatasetBanner();
      renderComboboxDropdown();
      renderAllResults();
    }

    await autoSyncLiveData();
    renderProvinceFilterOptions();
  }
}

bootstrapApp();
