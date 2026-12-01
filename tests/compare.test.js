import test from 'node:test';
import assert from 'node:assert/strict';
import { FORMASI_DATA } from '../data/formasi.js';
import { buildComparisonSummary, MAX_COMPARE_ITEMS, toggleCompareId } from '../src/compare.js';

test('toggleCompareId adds, removes, and enforces max compare limit', () => {
  let res = toggleCompareId([], 'CASN-001');
  assert.deepEqual(res, { ids: ['CASN-001'], limitReached: false });

  res = toggleCompareId(res.ids, 'CASN-002');
  res = toggleCompareId(res.ids, 'CASN-003');
  res = toggleCompareId(res.ids, 'CASN-004');
  assert.equal(res.ids.length, MAX_COMPARE_ITEMS);

  // Adding a 5th item hits the limit cleanly
  const fifth = toggleCompareId(res.ids, 'CASN-005');
  assert.equal(fifth.limitReached, true);
  assert.equal(fifth.ids.length, MAX_COMPARE_ITEMS);

  // Removing an existing item works
  const removed = toggleCompareId(res.ids, 'CASN-002');
  assert.equal(removed.limitReached, false);
  assert.deepEqual(removed.ids, ['CASN-001', 'CASN-003', 'CASN-004']);
});

test('buildComparisonSummary identifies top quota, top salary, and Full CAT status', () => {
  // CASN-001 (Kemenkeu Pranata Komputer: kuota 45, gajiMax 14.2M, has Wawancara)
  // CASN-020 (BKN Pranata Komputer: kuota 22, gajiMax 11.5M, Full CAT)
  const summary = buildComparisonSummary(FORMASI_DATA, ['CASN-001', 'CASN-020']);

  assert.equal(summary.items.length, 2);
  assert.equal(summary.maxKuota, 45);
  assert.equal(summary.maxGaji, 14200000);

  const kemenkeu = summary.items[0];
  const bkn = summary.items[1];

  assert.equal(kemenkeu.isTopKuota, true);
  assert.equal(kemenkeu.isTopGaji, true);
  assert.equal(kemenkeu.isFullCat, false);

  assert.equal(bkn.isTopKuota, false);
  assert.equal(bkn.isTopGaji, false);
  assert.equal(bkn.isFullCat, true);
});
