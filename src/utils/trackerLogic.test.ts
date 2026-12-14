import test from 'node:test';
import assert from 'node:assert/strict';
import { buildBaselineRows } from '../data/seedData';
import {
  buildReadingId,
  collectVehicleDeleteTargets,
  computeKpiCounts,
  computeMonthlyResult,
  computeMonthlySummaries,
  computeOverallStats,
  computeReaderColumnCounts,
  filterRows,
  generateCsvContent,
  getUniqueActivePlates,
  mergeRecordsWithOverrides,
  normalizePlate,
  toggleReaderStatus,
  validateNote,
  validatePlate,
} from './trackerLogic';

test('baseline seed data matches ENLOG spreadsheet totals (356 rows, 26 in Dec 2026)', () => {
  const rows = buildBaselineRows();
  assert.equal(rows.length, 356);

  const decRows = rows.filter((r) => r.monthKey === '2026-12');
  assert.equal(decRows.length, 26);

  const decMissing = decRows.filter((r) => r.result === '1 OKUMA EKSİK');
  assert.equal(decMissing.length, 7);
  assert.deepEqual(
    decMissing.map((r) => r.plate),
    ['35BHF355', '35HY255', '35BLD792', '35CJK024', '35AYE303', '35CJG912', '35DBH445'],
  );

  const janRows = rows.filter((r) => r.monthKey === '2027-01');
  assert.equal(janRows.length, 30);
});

test('computeMonthlyResult derives status accurately from both readers', () => {
  assert.equal(computeMonthlyResult('BEKLİYOR', 'BEKLİYOR'), 'OKUMA BEKLİYOR');
  assert.equal(computeMonthlyResult('OKUNDU', 'BEKLİYOR'), '1 OKUMA EKSİK');
  assert.equal(computeMonthlyResult('BEKLİYOR', 'OKUNDU'), '1 OKUMA EKSİK');
  assert.equal(computeMonthlyResult('OKUNDU', 'OKUNDU'), 'TAMAMLANDI');
  assert.equal(toggleReaderStatus('BEKLİYOR'), 'OKUNDU');
  assert.equal(toggleReaderStatus('OKUNDU'), 'BEKLİYOR');
});

test('normalizePlate and validatePlate enforce schema constraints', () => {
  assert.equal(normalizePlate(' 34 cus 782 '), '34CUS782');
  assert.equal(normalizePlate('35şıöç'), '35SIOC');
  assert.equal(validatePlate('34CUS782'), null);
  assert.notEqual(validatePlate(''), null);
  assert.notEqual(validatePlate('34A'), null);
  assert.notEqual(validatePlate('1234567890123'), null);
  assert.equal(validateNote('Kısa not'), null);
  assert.notEqual(validateNote('x'.repeat(201)), null);
});

test('mergeRecordsWithOverrides applies live updates, custom plates, and soft deletes', () => {
  const baseline = buildBaselineRows();
  const merged = mergeRecordsWithOverrides(baseline, [
    {
      id: buildReadingId('2026-12', '35BHF355'),
      workspaceId: 'enlog-2026-2027',
      monthKey: '2026-12',
      monthLabel: 'Aralık 2026',
      plate: '35BHF355',
      reader1: 'OKUNDU',
      reader2: 'OKUNDU',
      note: 'Tamamlandı',
      isCustom: false,
      isDeleted: false,
      userId: 'ahmet',
      updatedByName: 'Ahmet',
    },
    {
      id: buildReadingId('2026-12', '35NEW999'),
      workspaceId: 'enlog-2026-2027',
      monthKey: '2026-12',
      monthLabel: 'Aralık 2026',
      plate: '35NEW999',
      reader1: 'BEKLİYOR',
      reader2: 'BEKLİYOR',
      note: '',
      isCustom: true,
      isDeleted: false,
      userId: 'ahmet',
      updatedByName: 'Ahmet',
    },
    {
      id: buildReadingId('2026-12', '34CUS782'),
      workspaceId: 'enlog-2026-2027',
      monthKey: '2026-12',
      monthLabel: 'Aralık 2026',
      plate: '34CUS782',
      reader1: 'BEKLİYOR',
      reader2: 'BEKLİYOR',
      note: '',
      isCustom: false,
      isDeleted: true,
      userId: 'ahmet',
      updatedByName: 'Ahmet',
    },
  ]);

  assert.equal(merged.length, 356);
  const updatedRow = merged.find((r) => r.id === '2026-12__35BHF355');
  assert.equal(updatedRow?.result, 'TAMAMLANDI');
  assert.equal(updatedRow?.note, 'Tamamlandı');
  assert.equal(updatedRow?.synced, true);

  const customRow = merged.find((r) => r.id === '2026-12__35NEW999');
  assert.ok(customRow);
  assert.equal(customRow.isCustom, true);

  const deletedRow = merged.find((r) => r.id === '2026-12__34CUS782');
  assert.equal(deletedRow, undefined);
});

test('filterRows, computeOverallStats, and computeMonthlySummaries calculate accurately', () => {
  const baseline = buildBaselineRows();
  const stats = computeOverallStats(baseline);
  assert.equal(stats.totalRows, 356);
  assert.equal(stats.uniquePlates, 30);
  assert.equal(stats.oneMissingRows, 7);
  assert.equal(stats.pendingRows, 349);
  assert.equal(stats.completedRows, 0);
  assert.equal(stats.totalReadingsDone, 7);
  assert.equal(stats.totalReadingsTarget, 712);

  const filtered = filterRows(baseline, {
    search: '35bhf',
    monthKey: '2026-12',
    resultFilter: '1 OKUMA EKSİK',
    readerFilter: 'ALL',
  });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].plate, '35BHF355');

  const summaries = computeMonthlySummaries(baseline);
  assert.equal(summaries.length, 12);
  assert.equal(summaries[0].monthLabel, 'Aralık 2026');
  assert.equal(summaries[0].totalPlates, 26);
  assert.equal(summaries[0].reader1Done, 7);
  assert.equal(summaries[0].reader2Done, 0);
});

test('generateCsvContent outputs UTF-8 BOM and semicolon-separated rows', () => {
  const baseline = buildBaselineRows().slice(0, 2);
  const csv = generateCsvContent(baseline);
  assert.ok(csv.startsWith('\uFEFFAY;PLAKA;1. OKUYUCU;2. OKUYUCU;AYLIK SONUÇ'));
  assert.ok(csv.includes('Aralık 2026;34CUS782;BEKLİYOR;BEKLİYOR;OKUMA BEKLİYOR'));
});

test('getUniqueActivePlates and collectVehicleDeleteTargets gather scoped targets cleanly', () => {
  const baseline = buildBaselineRows();
  const plates = getUniqueActivePlates(baseline);
  assert.equal(plates.length, 30);
  assert.ok(plates.includes('35BHF355'));

  const allMonths = collectVehicleDeleteTargets(baseline, '35BHF355', 'ALL');
  assert.equal(allMonths.length, 12);

  const singleMonth = collectVehicleDeleteTargets(baseline, '35BHF355', '2026-12');
  assert.equal(singleMonth.length, 1);
  assert.equal(singleMonth[0].id, '2026-12__35BHF355');

  assert.deepEqual(collectVehicleDeleteTargets(baseline, '', 'ALL'), []);
});

test('computeReaderColumnCounts accurately computes read, unread, and total per reader', () => {
  const baseline = buildBaselineRows();
  const decRows = baseline.filter((r) => r.monthKey === '2026-12');
  assert.deepEqual(computeReaderColumnCounts(decRows), {
    total: 26,
    reader1Read: 7,
    reader1Unread: 19,
    reader2Read: 0,
    reader2Unread: 26,
  });
  assert.deepEqual(computeReaderColumnCounts([]), {
    total: 0,
    reader1Read: 0,
    reader1Unread: 0,
    reader2Read: 0,
    reader2Unread: 0,
  });
});

test('computeKpiCounts and onlyWithNotes filtering handle noted, reader, and pending rows', () => {
  const baseline = buildBaselineRows().slice(0, 4);
  baseline[0] = { ...baseline[0], reader1: 'OKUNDU', reader2: 'OKUNDU', result: 'TAMAMLANDI', note: 'Serviste kontrol edildi' };
  baseline[1] = { ...baseline[1], reader1: 'OKUNDU', reader2: 'BEKLİYOR', result: '1 OKUMA EKSİK', note: '  ' };
  baseline[2] = { ...baseline[2], reader1: 'BEKLİYOR', reader2: 'BEKLİYOR', result: 'OKUMA BEKLİYOR', note: 'Haftaya okunacak' };
  baseline[3] = { ...baseline[3], reader1: 'BEKLİYOR', reader2: 'BEKLİYOR', result: 'OKUMA BEKLİYOR', note: '' };

  assert.deepEqual(computeKpiCounts(baseline), {
    total: 4,
    reader1Done: 2,
    reader2Done: 1,
    pendingRows: 2,
    withNotes: 2,
  });

  const notedOnly = filterRows(baseline, {
    search: '',
    monthKey: 'ALL',
    resultFilter: 'ALL',
    readerFilter: 'ALL',
    onlyWithNotes: true,
  });
  assert.equal(notedOnly.length, 2);
  assert.deepEqual(
    notedOnly.map((r) => r.id),
    [baseline[0].id, baseline[2].id],
  );
});
