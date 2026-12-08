export type ReaderStatus = 'BEKLİYOR' | 'OKUNDU';

export type MonthlyResult = 'OKUMA BEKLİYOR' | '1 OKUMA EKSİK' | 'TAMAMLANDI';

export type AccessGroup = 'ENLOG' | 'FASDAT';

export interface AccessSession {
  userName: string;
  accessGroup: AccessGroup;
  authHash: string;
  unlockedAtIso: string;
}

export type ActivityAction =
  | 'SESSION_UNLOCKED'
  | 'READER1_UPDATED'
  | 'READER2_UPDATED'
  | 'PLATE_ADDED'
  | 'PLATE_REMOVED'
  | 'NOTE_UPDATED';

export interface MonthDefinition {
  key: string; // YYYY-MM e.g. '2026-12'
  label: string; // e.g. 'Aralık 2026'
  order: number;
}

export interface ReadingRow {
  id: string; // `${monthKey}__${plate}`
  monthKey: string;
  monthLabel: string;
  monthOrder: number;
  plate: string;
  reader1: ReaderStatus;
  reader2: ReaderStatus;
  result: MonthlyResult;
  note: string;
  isCustom: boolean;
  isDeleted: boolean;
  updatedByName?: string;
  accessGroup?: AccessGroup;
  updatedAtIso?: string;
  synced: boolean;
}

export interface ReadingRecordDoc {
  id: string;
  workspaceId: string;
  monthKey: string;
  monthLabel: string;
  plate: string;
  reader1: ReaderStatus;
  reader2: ReaderStatus;
  note: string;
  isCustom: boolean;
  isDeleted: boolean;
  updatedByName: string;
  accessGroup: AccessGroup;
  authHash?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  updatedAtIso?: string;
}

export interface ActivityItem {
  id: string;
  workspaceId: string;
  readingId: string;
  plate: string;
  monthLabel: string;
  action: ActivityAction;
  previousValue: string;
  newValue: string;
  summary: string;
  userName: string;
  accessGroup: AccessGroup;
  createdAtIso: string;
}

export interface FilterState {
  search: string;
  monthKey: string; // 'ALL' or YYYY-MM
  resultFilter: 'ALL' | MonthlyResult;
  readerFilter: 'ALL' | 'ONLY_R1' | 'ONLY_R2' | 'NONE';
}

export interface OverallStats {
  totalRows: number;
  uniquePlates: number;
  completedRows: number;
  oneMissingRows: number;
  pendingRows: number;
  totalReadingsDone: number;
  totalReadingsTarget: number;
  completionRate: number;
}

export interface MonthSummary {
  monthKey: string;
  monthLabel: string;
  monthOrder: number;
  totalPlates: number;
  reader1Done: number;
  reader2Done: number;
  completedRows: number;
  oneMissingRows: number;
  pendingRows: number;
  completionRate: number;
}

export type AppViewTab = 'table' | 'summary' | 'activity' | 'github';
