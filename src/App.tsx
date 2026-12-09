import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityFeedView } from './components/ActivityFeedView';
import { AddPlateModal } from './components/AddPlateModal';
import { ChangePasswordModal } from './components/ChangePasswordModal';
import { LoginModal } from './components/LoginModal';
import { MonthlySummaryView } from './components/MonthlySummaryView';
import { NoteModal } from './components/NoteModal';
import { Toolbar } from './components/Toolbar';
import { TopBar } from './components/TopBar';
import { TrackerTable } from './components/TrackerTable';
import {
  buildBaselineRows,
  DEFAULT_WORKSPACE_ID,
  MONTHS,
} from './data/seedData';
import {
  addPlateBatchWithLog,
  changeUserPasswordWithLog,
  ensureInitialUsersSeeded,
  logSessionUnlock,
  saveReadingWithLog,
  subscribeLogs,
  subscribeReadings,
} from './services/firestoreService';
import type {
  AccessSession,
  ActivityAction,
  ActivityItem,
  AppViewTab,
  ExportFormat,
  FilterState,
  ReadingRecordDoc,
  ReadingRow,
} from './types/datalogger';
import { canViewActivityLogs } from './utils/authLogic';
import { buildExportPayload } from './utils/exportData';
import {
  buildReadingId,
  computeMonthlyResult,
  computeMonthlySummaries,
  filterRows,
  mergeRecordsWithOverrides,
  toggleReaderStatus,
} from './utils/trackerLogic';

const SESSION_STORAGE_KEY = 'fasdat_enlog_session_v1';
const THEME_STORAGE_KEY = 'enlog_theme';

const DEFAULT_FILTERS: FilterState = {
  search: '',
  monthKey: 'ALL',
  resultFilter: 'ALL',
  readerFilter: 'ALL',
};

type PendingAction =
  | { type: 'toggle'; row: ReadingRow; readerIndex: 1 | 2 }
  | { type: 'note'; row: ReadingRow }
  | { type: 'addPlate' }
  | { type: 'removeCustom'; row: ReadingRow };

function readStoredSession(): AccessSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AccessSession;
    if (
      parsed &&
      typeof parsed.userId === 'string' &&
      typeof parsed.username === 'string' &&
      (parsed.role === 'admin' || parsed.role === 'user') &&
      typeof parsed.authHash === 'string' &&
      parsed.authHash.length === 64
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  const baselineRows = useMemo(() => buildBaselineRows(), []);

  const [activeTab, setActiveTab] = useState<AppViewTab>('table');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });

  // User authentication session
  const [session, setSession] = useState<AccessSession | null>(() =>
    readStoredSession(),
  );
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [loginReason, setLoginReason] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);

  // Real-time Firestore state
  const [cloudOverrides, setCloudOverrides] = useState<ReadingRecordDoc[]>([]);
  const [cloudLogs, setCloudLogs] = useState<ActivityItem[]>([]);
  const [cloudReady, setCloudReady] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [busyRowId, setBusyRowId] = useState<string | null>(null);

  // Modals
  const [isAddPlateOpen, setIsAddPlateOpen] = useState(false);
  const [noteEditingRow, setNoteEditingRow] = useState<ReadingRow | null>(null);

  // Sync theme to documentElement
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  // Persist user session in sessionStorage
  useEffect(() => {
    try {
      if (session) {
        sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      } else {
        sessionStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [session]);

  // Restrict İşlem Logları strictly to faris
  const isAdminFaris = canViewActivityLogs(session);
  useEffect(() => {
    if (activeTab === 'activity' && !isAdminFaris) {
      setActiveTab('table');
    }
  }, [activeTab, isAdminFaris]);

  // Ensure initial 5 users exist in Firebase table & subscribe to real-time readings
  useEffect(() => {
    void ensureInitialUsersSeeded().catch(() => {
      // Non-fatal if offline; login will retry seeding
    });

    const unsubReadings = subscribeReadings(
      DEFAULT_WORKSPACE_ID,
      (docs) => {
        setCloudOverrides(docs);
        setCloudReady(true);
      },
      (err) => {
        setBannerError(`Veritabanı senkronizasyon hatası: ${err.message}`);
      },
    );

    return () => {
      unsubReadings();
    };
  }, []);

  // Subscribe to audit logs only when faris is logged in
  useEffect(() => {
    if (!isAdminFaris) {
      setCloudLogs([]);
      return;
    }

    const unsubLogs = subscribeLogs(
      DEFAULT_WORKSPACE_ID,
      (items) => {
        setCloudLogs(items);
      },
      (err) => {
        setBannerError(`İşlem logu akışı hatası: ${err.message}`);
      },
    );

    return () => {
      unsubLogs();
    };
  }, [isAdminFaris]);

  const syncedDocMap = useMemo(
    () => new Map(cloudOverrides.map((doc) => [doc.id, doc])),
    [cloudOverrides],
  );

  const allRows = useMemo(
    () => mergeRecordsWithOverrides(baselineRows, cloudOverrides),
    [baselineRows, cloudOverrides],
  );

  const existingIds = useMemo(
    () => new Set(allRows.map((row) => row.id)),
    [allRows],
  );

  const filteredRows = useMemo(
    () => filterRows(allRows, filters),
    [allRows, filters],
  );

  const monthlySummaries = useMemo(
    () => computeMonthlySummaries(allRows),
    [allRows],
  );

  const requestLoginFor = useCallback(
    (reason: string, action: PendingAction | null) => {
      setLoginReason(reason);
      setPendingAction(action);
      setIsLoginOpen(true);
    },
    [],
  );

  const executeToggleReader = useCallback(
    async (row: ReadingRow, readerIndex: 1 | 2, activeSession: AccessSession) => {
      const prevStatus = readerIndex === 1 ? row.reader1 : row.reader2;
      const nextReader1 =
        readerIndex === 1 ? toggleReaderStatus(row.reader1) : row.reader1;
      const nextReader2 =
        readerIndex === 2 ? toggleReaderStatus(row.reader2) : row.reader2;
      const nextStatus = readerIndex === 1 ? nextReader1 : nextReader2;
      const nextResult = computeMonthlyResult(nextReader1, nextReader2);
      const action: ActivityAction =
        readerIndex === 1 ? 'READER1_UPDATED' : 'READER2_UPDATED';
      const summary = `${readerIndex}. Okuyucu ${prevStatus} → ${nextStatus} (${nextResult})`;

      setBusyRowId(row.id);
      setIsSaving(true);
      setBannerError(null);
      try {
        await saveReadingWithLog({
          workspaceId: DEFAULT_WORKSPACE_ID,
          readingId: row.id,
          monthKey: row.monthKey,
          monthLabel: row.monthLabel,
          plate: row.plate,
          reader1: nextReader1,
          reader2: nextReader2,
          note: row.note,
          isCustom: row.isCustom,
          isDeleted: false,
          existingDoc: syncedDocMap.get(row.id),
          changedFields: [readerIndex === 1 ? 'reader1' : 'reader2'],
          action,
          previousValue: `${readerIndex}. Okuyucu: ${prevStatus}`,
          newValue: `${readerIndex}. Okuyucu: ${nextStatus}`,
          summary,
          session: activeSession,
        });
      } catch {
        setBannerError(
          'Güncelleme veritabanına kaydedilemedi. Oturumunuzu veya bağlantınızı kontrol edin.',
        );
      } finally {
        setIsSaving(false);
        setBusyRowId(null);
      }
    },
    [syncedDocMap],
  );

  const executeRemoveCustomRow = useCallback(
    async (row: ReadingRow, activeSession: AccessSession) => {
      setBusyRowId(row.id);
      setIsSaving(true);
      setBannerError(null);
      try {
        await saveReadingWithLog({
          workspaceId: DEFAULT_WORKSPACE_ID,
          readingId: row.id,
          monthKey: row.monthKey,
          monthLabel: row.monthLabel,
          plate: row.plate,
          reader1: row.reader1,
          reader2: row.reader2,
          note: row.note,
          isCustom: row.isCustom,
          isDeleted: true,
          existingDoc: syncedDocMap.get(row.id),
          changedFields: ['isDeleted'],
          action: 'PLATE_REMOVED',
          previousValue: 'Aktif Kayıt',
          newValue: 'Kaldırıldı',
          summary: `${row.plate} kaydı ${row.monthLabel} döneminden kaldırıldı`,
          session: activeSession,
        });
      } catch {
        setBannerError('Kayıt kaldırılırken veritabanı hatası oluştu.');
      } finally {
        setIsSaving(false);
        setBusyRowId(null);
      }
    },
    [syncedDocMap],
  );

  const handleLoginSuccess = useCallback(
    async (nextSession: AccessSession) => {
      setSession(nextSession);
      setBannerError(null);
      await logSessionUnlock(nextSession);

      const actionToRun = pendingAction;
      setPendingAction(null);
      setLoginReason(null);

      if (!actionToRun) return;
      if (actionToRun.type === 'toggle') {
        await executeToggleReader(
          actionToRun.row,
          actionToRun.readerIndex,
          nextSession,
        );
      } else if (actionToRun.type === 'note') {
        setNoteEditingRow(actionToRun.row);
      } else if (actionToRun.type === 'addPlate') {
        setIsAddPlateOpen(true);
      } else if (actionToRun.type === 'removeCustom') {
        await executeRemoveCustomRow(actionToRun.row, nextSession);
      }
    },
    [pendingAction, executeToggleReader, executeRemoveCustomRow],
  );

  const handlePasswordChange = useCallback(
    async (newHash: string) => {
      if (!session) return;
      setIsSaving(true);
      try {
        const updatedSession = await changeUserPasswordWithLog(session, newHash);
        setSession(updatedSession);
      } finally {
        setIsSaving(false);
      }
    },
    [session],
  );

  const handleToggleReader = useCallback(
    async (row: ReadingRow, readerIndex: 1 | 2) => {
      if (!session) {
        requestLoginFor(
          `${row.plate} (${row.monthLabel}) ${readerIndex}. Okuyucu durumunu güncellemek için giriş yapın.`,
          { type: 'toggle', row, readerIndex },
        );
        return;
      }
      await executeToggleReader(row, readerIndex, session);
    },
    [session, requestLoginFor, executeToggleReader],
  );

  const handleOpenNote = useCallback(
    (row: ReadingRow) => {
      if (!session) {
        requestLoginFor(
          `${row.plate} (${row.monthLabel}) kaydına not eklemek için giriş yapın.`,
          { type: 'note', row },
        );
        return;
      }
      setNoteEditingRow(row);
    },
    [session, requestLoginFor],
  );

  const handleSaveNote = useCallback(
    async (row: ReadingRow, note: string) => {
      if (!session) return;
      const prevNote = row.note ? `"${row.note}"` : 'Boş';
      const nextNote = note ? `"${note}"` : 'Boş';
      const summary = note
        ? `Satır notu güncellendi: "${note.slice(0, 80)}"`
        : 'Satır notu temizlendi';

      setIsSaving(true);
      try {
        await saveReadingWithLog({
          workspaceId: DEFAULT_WORKSPACE_ID,
          readingId: row.id,
          monthKey: row.monthKey,
          monthLabel: row.monthLabel,
          plate: row.plate,
          reader1: row.reader1,
          reader2: row.reader2,
          note,
          isCustom: row.isCustom,
          isDeleted: false,
          existingDoc: syncedDocMap.get(row.id),
          changedFields: ['note'],
          action: 'NOTE_UPDATED',
          previousValue: prevNote,
          newValue: nextNote,
          summary,
          session,
        });
      } finally {
        setIsSaving(false);
      }
    },
    [session, syncedDocMap],
  );

  const handleRemoveCustomRow = useCallback(
    async (row: ReadingRow) => {
      if (!session) {
        requestLoginFor(
          `${row.plate} (${row.monthLabel}) kaydını kaldırmak için giriş yapın.`,
          { type: 'removeCustom', row },
        );
        return;
      }
      await executeRemoveCustomRow(row, session);
    },
    [session, requestLoginFor, executeRemoveCustomRow],
  );

  const handleOpenAddPlate = useCallback(() => {
    if (!session) {
      requestLoginFor(
        'Yeni plaka eklemek için giriş yapın.',
        { type: 'addPlate' },
      );
      return;
    }
    setIsAddPlateOpen(true);
  }, [session, requestLoginFor]);

  const handleAddPlate = useCallback(
    async ({
      plate,
      targetMonthKey,
    }: {
      plate: string;
      targetMonthKey: 'ALL' | string;
    }) => {
      if (!session) return;
      const monthsToAdd = (
        targetMonthKey === 'ALL'
          ? MONTHS
          : MONTHS.filter((m) => m.key === targetMonthKey)
      ).filter((m) => !existingIds.has(buildReadingId(m.key, plate)));

      if (monthsToAdd.length === 0) return;

      setIsSaving(true);
      try {
        await addPlateBatchWithLog({
          workspaceId: DEFAULT_WORKSPACE_ID,
          entries: monthsToAdd.map((m) => ({
            readingId: buildReadingId(m.key, plate),
            monthKey: m.key,
            monthLabel: m.label,
            plate,
          })),
          session,
        });
      } finally {
        setIsSaving(false);
      }
    },
    [existingIds, session],
  );

  const handleExport = useCallback(
    (format: ExportFormat) => {
      const periodSuffix =
        filters.monthKey === 'ALL' ? 'tum-donem' : filters.monthKey;
      const payload = buildExportPayload(filteredRows, format, periodSuffix);
      const blobPart: BlobPart =
        payload.content instanceof Uint8Array
          ? new Uint8Array(payload.content)
          : payload.content;
      const blob = new Blob([blobPart], { type: payload.mimeType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = payload.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    },
    [filteredRows, filters.monthKey],
  );

  const syncStatusText = bannerError
    ? 'Veritabanı senkronizasyonu başarısız'
    : !cloudReady
      ? 'Veritabanına bağlanılıyor...'
      : isSaving
        ? 'Veritabanına kaydediliyor...'
        : 'Veritabanı senkronizasyonu yapıldı';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <TopBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        session={session}
        onOpenLogin={() => {
          setLoginReason(null);
          setPendingAction(null);
          setIsLoginOpen(true);
        }}
        onOpenChangePassword={() => setIsChangePasswordOpen(true)}
        onLogout={() => {
          setSession(null);
          setPendingAction(null);
        }}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-1.5 space-y-5">
        {bannerError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-4 px-4 py-3 text-xs sm:text-sm rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200"
          >
            <span>{bannerError}</span>
            <button
              type="button"
              onClick={() => setBannerError(null)}
              className="text-xs font-semibold underline shrink-0"
            >
              Kapat
            </button>
          </div>
        )}

        <Toolbar
          filters={filters}
          onFiltersChange={setFilters}
          onResetFilters={() => setFilters(DEFAULT_FILTERS)}
          filteredCount={filteredRows.length}
          totalCount={allRows.length}
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
          onOpenAddPlate={handleOpenAddPlate}
          onExport={handleExport}
          syncStatusText={syncStatusText}
          isSyncError={Boolean(bannerError)}
          isLiveSynced={cloudReady}
          showTableControls={activeTab === 'table'}
        />

        {activeTab === 'table' && (
          <TrackerTable
            rows={filteredRows}
            onToggleReader={handleToggleReader}
            onOpenNote={handleOpenNote}
            onRemoveCustomRow={handleRemoveCustomRow}
            onResetFilters={() => setFilters(DEFAULT_FILTERS)}
            busyRowId={busyRowId}
          />
        )}

        {activeTab === 'summary' && (
          <MonthlySummaryView
            summaries={monthlySummaries}
            onSelectMonth={(monthKey) => {
              setFilters((prev) => ({ ...prev, monthKey }));
              setActiveTab('table');
            }}
          />
        )}

        {activeTab === 'activity' && isAdminFaris && (
          <ActivityFeedView
            activities={cloudLogs}
            session={session}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>FASDAT-ENLOG DataLogger Takip · Aralık 2026 – Kasım 2027</span>
          <span>Aylık Hedef: Araç başına 2 okuma</span>
        </div>
      </footer>

      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => {
          setIsLoginOpen(false);
          setPendingAction(null);
          setLoginReason(null);
        }}
        onLoginSuccess={handleLoginSuccess}
        reasonText={loginReason}
      />

      <ChangePasswordModal
        isOpen={isChangePasswordOpen}
        session={session}
        onClose={() => setIsChangePasswordOpen(false)}
        onSubmitNewPassword={handlePasswordChange}
      />

      <AddPlateModal
        isOpen={isAddPlateOpen}
        onClose={() => setIsAddPlateOpen(false)}
        onSubmit={handleAddPlate}
        existingIds={existingIds}
      />

      <NoteModal
        row={noteEditingRow}
        onClose={() => setNoteEditingRow(null)}
        onSave={handleSaveNote}
      />
    </div>
  );
}
