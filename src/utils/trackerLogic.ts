import { MONTHS } from '../data/seedData';
import type {
  FilterState,
  KpiCounts,
  MonthlyResult,
  MonthSummary,
  OverallStats,
  ReaderStatus,
  ReadingRecordDoc,
  ReadingRow,
} from '../types/datalogger';

// Validation constants synchronized verbatim with firebase-blueprint.json & firestore.rules
export const PLATE_REGEX = /^[A-Z0-9]{4,12}$/;
export const MONTH_KEY_REGEX = /^[0-9]{4}-[0-9]{2}$/;
export const READING_ID_REGEX = /^[0-9]{4}-[0-9]{2}__[A-Z0-9]{4,12}$/;
export const NOTE_MAX_LENGTH = 200;
export const DISPLAY_NAME_MAX_LENGTH = 80;

const MONTH_ORDER_MAP = new Map<string, number>(
  MONTHS.map((m) => [m.key, m.order]),
);

export function computeMonthlyResult(
  reader1: ReaderStatus,
  reader2: ReaderStatus,
): MonthlyResult {
  const count = (reader1 === 'OKUNDU' ? 1 : 0) + (reader2 === 'OKUNDU' ? 1 : 0);
  if (count === 2) return 'TAMAMLANDI';
  if (count === 1) return '1 OKUMA EKSİK';
  return 'OKUMA BEKLİYOR';
}

export function toggleReaderStatus(current: ReaderStatus): ReaderStatus {
  return current === 'OKUNDU' ? 'BEKLİYOR' : 'OKUNDU';
}

export function normalizePlate(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replaceAll('İ', 'I')
    .replaceAll('Ş', 'S')
    .replaceAll('Ğ', 'G')
    .replaceAll('Ü', 'U')
    .replaceAll('Ö', 'O')
    .replaceAll('Ç', 'C')
    .replace(/[^A-Z0-9]/g, '');
}

export function validatePlate(plate: string): string | null {
  if (!plate) {
    return 'Plaka alanı boş bırakılamaz.';
  }
  if (!PLATE_REGEX.test(plate)) {
    return 'Plaka 4 ile 12 karakter arasında yalnızca büyük harf ve rakam içermelidir (örn: 34CUS782).';
  }
  return null;
}

export function validateNote(note: string): string | null {
  if (note.length > NOTE_MAX_LENGTH) {
    return `Not en fazla ${NOTE_MAX_LENGTH} karakter olabilir.`;
  }
  return null;
}

export function buildReadingId(monthKey: string, plate: string): string {
  return `${monthKey}__${plate}`;
}

export function mergeRecordsWithOverrides(
  baseline: ReadingRow[],
  overrides: ReadingRecordDoc[],
): ReadingRow[] {
  const rowMap = new Map<string, ReadingRow>();

  for (const row of baseline) {
    rowMap.set(row.id, { ...row });
  }

  for (const doc of overrides) {
    const monthOrder = MONTH_ORDER_MAP.get(doc.monthKey) ?? 99;
    const existing = rowMap.get(doc.id);

    if (doc.isDeleted) {
      if (existing) {
        rowMap.set(doc.id, {
          ...existing,
          reader1: doc.reader1,
          reader2: doc.reader2,
          result: computeMonthlyResult(doc.reader1, doc.reader2),
          note: doc.note ?? '',
          isDeleted: true,
          updatedByName: doc.updatedByName,
          updatedAtIso: doc.updatedAtIso,
          synced: true,
        });
      }
      continue;
    }

    rowMap.set(doc.id, {
      id: doc.id,
      monthKey: doc.monthKey,
      monthLabel: doc.monthLabel,
      monthOrder,
      plate: doc.plate,
      reader1: doc.reader1,
      reader2: doc.reader2,
      result: computeMonthlyResult(doc.reader1, doc.reader2),
      note: doc.note ?? '',
      isCustom: existing ? existing.isCustom : doc.isCustom,
      isDeleted: false,
      updatedByName: doc.updatedByName,
      updatedAtIso: doc.updatedAtIso,
      synced: true,
    });
  }

  return Array.from(rowMap.values())
    .filter((row) => !row.isDeleted)
    .sort((a, b) => {
      if (a.monthOrder !== b.monthOrder) {
        return a.monthOrder - b.monthOrder;
      }
      if (a.isCustom !== b.isCustom) {
        return a.isCustom ? 1 : -1;
      }
      return 0;
    });
}

export function filterRows(
  rows: ReadingRow[],
  filters: FilterState,
): ReadingRow[] {
  const normalizedQuery = normalizePlate(filters.search);
  const rawQueryLower = filters.search.trim().toLowerCase();

  return rows.filter((row) => {
    if (filters.monthKey !== 'ALL' && row.monthKey !== filters.monthKey) {
      return false;
    }

    if (filters.resultFilter !== 'ALL' && row.result !== filters.resultFilter) {
      return false;
    }

    if (filters.readerFilter === 'ONLY_R1' && row.reader1 !== 'OKUNDU') {
      return false;
    }
    if (filters.readerFilter === 'ONLY_R2' && row.reader2 !== 'OKUNDU') {
      return false;
    }
    if (
      filters.readerFilter === 'NONE' &&
      (row.reader1 !== 'BEKLİYOR' || row.reader2 !== 'BEKLİYOR')
    ) {
      return false;
    }

    if (filters.onlyWithNotes && row.note.trim().length === 0) {
      return false;
    }

    if (rawQueryLower) {
      const matchesPlate =
        normalizedQuery.length > 0 && row.plate.includes(normalizedQuery);
      const matchesNote = row.note.toLowerCase().includes(rawQueryLower);
      const matchesMonth = row.monthLabel.toLowerCase().includes(rawQueryLower);
      if (!matchesPlate && !matchesNote && !matchesMonth) {
        return false;
      }
    }

    return true;
  });
}

export function computeOverallStats(rows: ReadingRow[]): OverallStats {
  const uniquePlates = new Set<string>();
  let completedRows = 0;
  let oneMissingRows = 0;
  let pendingRows = 0;
  let totalReadingsDone = 0;

  for (const row of rows) {
    uniquePlates.add(row.plate);
    if (row.reader1 === 'OKUNDU') totalReadingsDone += 1;
    if (row.reader2 === 'OKUNDU') totalReadingsDone += 1;

    if (row.result === 'TAMAMLANDI') completedRows += 1;
    else if (row.result === '1 OKUMA EKSİK') oneMissingRows += 1;
    else pendingRows += 1;
  }

  const totalReadingsTarget = rows.length * 2;
  const completionRate =
    totalReadingsTarget === 0
      ? 0
      : Math.round((totalReadingsDone / totalReadingsTarget) * 100);

  return {
    totalRows: rows.length,
    uniquePlates: uniquePlates.size,
    completedRows,
    oneMissingRows,
    pendingRows,
    totalReadingsDone,
    totalReadingsTarget,
    completionRate,
  };
}

export function computeMonthlySummaries(rows: ReadingRow[]): MonthSummary[] {
  const map = new Map<string, MonthSummary>();

  for (const month of MONTHS) {
    map.set(month.key, {
      monthKey: month.key,
      monthLabel: month.label,
      monthOrder: month.order,
      totalPlates: 0,
      reader1Done: 0,
      reader2Done: 0,
      completedRows: 0,
      oneMissingRows: 0,
      pendingRows: 0,
      completionRate: 0,
    });
  }

  for (const row of rows) {
    let entry = map.get(row.monthKey);
    if (!entry) {
      entry = {
        monthKey: row.monthKey,
        monthLabel: row.monthLabel,
        monthOrder: row.monthOrder,
        totalPlates: 0,
        reader1Done: 0,
        reader2Done: 0,
        completedRows: 0,
        oneMissingRows: 0,
        pendingRows: 0,
        completionRate: 0,
      };
      map.set(row.monthKey, entry);
    }

    entry.totalPlates += 1;
    if (row.reader1 === 'OKUNDU') entry.reader1Done += 1;
    if (row.reader2 === 'OKUNDU') entry.reader2Done += 1;

    if (row.result === 'TAMAMLANDI') entry.completedRows += 1;
    else if (row.result === '1 OKUMA EKSİK') entry.oneMissingRows += 1;
    else entry.pendingRows += 1;
  }

  return Array.from(map.values())
    .sort((a, b) => a.monthOrder - b.monthOrder)
    .map((entry) => {
      const target = entry.totalPlates * 2;
      const done = entry.reader1Done + entry.reader2Done;
      return {
        ...entry,
        completionRate: target === 0 ? 0 : Math.round((done / target) * 100),
      };
    });
}

function escapeCsvCell(value: string): string {
  const needsQuotes =
    value.includes(',') ||
    value.includes(';') ||
    value.includes('"') ||
    value.includes('\n');
  if (!needsQuotes) return value;
  return `"${value.replaceAll('"', '""')}"`;
}

export function generateCsvContent(rows: ReadingRow[]): string {
  const header = [
    'AY',
    'PLAKA',
    '1. OKUYUCU',
    '2. OKUYUCU',
    'AYLIK SONUÇ',
    'NOT',
    'SON GÜNCELLEYEN',
  ].join(';');

  const lines = rows.map((row) =>
    [
      escapeCsvCell(row.monthLabel),
      escapeCsvCell(row.plate),
      escapeCsvCell(row.reader1),
      escapeCsvCell(row.reader2),
      escapeCsvCell(row.result),
      escapeCsvCell(row.note),
      escapeCsvCell(row.updatedByName ?? ''),
    ].join(';'),
  );

  // UTF-8 BOM for clean Excel Turkish character support
  return `\uFEFF${[header, ...lines].join('\n')}`;
}

export function getUniqueActivePlates(rows: ReadingRow[]): string[] {
  const seen = new Set<string>();
  const plates: string[] = [];
  for (const row of rows) {
    if (!seen.has(row.plate)) {
      seen.add(row.plate);
      plates.push(row.plate);
    }
  }
  return plates.sort((a, b) => a.localeCompare(b, 'tr'));
}

export function collectVehicleDeleteTargets(
  rows: ReadingRow[],
  plate: string,
  monthKey: 'ALL' | string,
): ReadingRow[] {
  const normalized = normalizePlate(plate);
  if (!normalized) return [];
  return rows.filter(
    (row) =>
      row.plate === normalized &&
      (monthKey === 'ALL' || row.monthKey === monthKey),
  );
}

export interface ReaderColumnCounts {
  total: number;
  reader1Read: number;
  reader1Unread: number;
  reader2Read: number;
  reader2Unread: number;
}

export function computeReaderColumnCounts(
  rows: ReadingRow[],
): ReaderColumnCounts {
  let reader1Read = 0;
  let reader2Read = 0;
  for (const row of rows) {
    if (row.reader1 === 'OKUNDU') reader1Read += 1;
    if (row.reader2 === 'OKUNDU') reader2Read += 1;
  }
  const total = rows.length;
  return {
    total,
    reader1Read,
    reader1Unread: total - reader1Read,
    reader2Read,
    reader2Unread: total - reader2Read,
  };
}

export function computeKpiCounts(rows: ReadingRow[]): KpiCounts {
  let reader1Done = 0;
  let reader2Done = 0;
  let pendingRows = 0;
  let withNotes = 0;

  for (const row of rows) {
    if (row.reader1 === 'OKUNDU') reader1Done += 1;
    if (row.reader2 === 'OKUNDU') reader2Done += 1;
    if (row.result === 'OKUMA BEKLİYOR') pendingRows += 1;
    if (row.note.trim().length > 0) withNotes += 1;
  }

  return {
    total: rows.length,
    reader1Done,
    reader2Done,
    pendingRows,
    withNotes,
  };
}


