import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityFeedView } from './components/ActivityFeedView';
import { AddPlateModal } from './components/AddPlateModal';
import { AppIcon } from './components/AppIcon';
import { ChangePasswordModal } from './components/ChangePasswordModal';
import { CompactKpiBar, type KpiFilterKey } from './components/CompactKpiBar';
import { DeleteVehicleModal } from './components/DeleteVehicleModal';
import { LoginModal } from './components/LoginModal';
import { ManageUserModal } from './components/ManageUserModal';
import { MonthlySummaryView } from './components/MonthlySummaryView';
import { NoteModal } from './components/NoteModal';
import { RegisteredUsersView } from './components/RegisteredUsersView';
import { ToastBanner, type ToastNotice } from './components/ToastBanner';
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
  deleteVehicleBatchWithLog,
  ensureInitialUsersSeeded,
  fetchRegisteredUsersSummary,
  logSessionUnlock,
  manageUserAccountWithLog,
  restoreDeletedTargetsWithLog,
  saveReadingWithLog,
  subscribeCurrentUserAccount,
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
  RegisteredUserSummary,
  UserRole,
} from './types/datalogger';
import {
  canDeleteVehicles,
  canManageTargetUser,
  canViewActivityLogs,
  getInitialRegisteredUsers,
} from './utils/authLogic';
import { buildExportPayload } from './utils/exportData';
import {
  DEFAULT_DARK_THEME,
  DEFAULT_LIGHT_THEME,
  isDarkDaisyTheme,
  isValidTheme,
  readStoredTheme,
  writeStoredTheme,
  type DaisyThemeId,
} from './utils/themeLogic';
import {
  buildReadingId,
  computeKpiCounts,
  computeMonthlyResult,
  computeMonthlySummaries,
  filterRows,
  mergeRecordsWithOverrides,
  toggleReaderStatus,
} from './utils/trackerLogic';

const SESSION_STORAGE_KEY = 'fasdat_enlog_session_v1';

const DEFAULT_FILTERS: FilterState = {
  search: '',
  monthKey: 'ALL',
  resultFilter: 'ALL',
  readerFilter: 'ALL',
  onlyWithNotes: false,
};

type PendingAction =
  | { type: 'toggle'; row: ReadingRow; readerIndex: 1 | 2 }
  | { type: 'note'; row: ReadingRow }
  | { type: 'addPlate' };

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

function getLocalStorageSafe(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export default function App() {
  const baselineRows = useMemo(() => buildBaselineRows(), []);

  const [activeTab, setActiveTab] = useState<AppViewTab>('table');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [theme, setTheme] = useState<DaisyThemeId>(() => {
    if (typeof document !== 'undefined') {
      const attr = document.documentElement.getAttribute('data-theme');
      if (isValidTheme(attr)) return attr;
    }
    const prefersDark =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    return readStoredTheme(
      getLocalStorageSafe(),
      prefersDark ? DEFAULT_DARK_THEME : DEFAULT_LIGHT_THEME,
    );
  });
  const isDark = isDarkDaisyTheme(theme);

  // Network offline status
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );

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

  // Toast + 4s Undo
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [undoBusy, setUndoBusy] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  // Registered users summary (only username & permission level)
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUserSummary[]>(() =>
    getInitialRegisteredUsers(),
  );
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Modals & Refs
  const [isAddPlateOpen, setIsAddPlateOpen] = useState(false);
  const [isDeleteVehicleOpen, setIsDeleteVehicleOpen] = useState(false);
  const [deleteTargetRow, setDeleteTargetRow] = useState<ReadingRow | null>(null);
  const [noteEditingRow, setNoteEditingRow] = useState<ReadingRow | null>(null);
  const [managingUser, setManagingUser] =
    useState<RegisteredUserSummary | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback(
    (notice: Omit<ToastNotice, 'id'>, durationMs = 4000) => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToast({ ...notice, id });
      toastTimerRef.current = window.setTimeout(() => {
        setToast((current) => (current?.id === id ? null : current));
        toastTimerRef.current = null;
      }, durationMs);
    },
    [],
  );

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Sync active DaisyUI theme to documentElement (data-theme + .dark) & localStorage
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.classList.toggle('dark', isDarkDaisyTheme(theme));
    writeStoredTheme(getLocalStorageSafe(), theme);
  }, [theme]);

  // Listen to browser online/offline transitions
  useEffect(() => {
    function handleOnline() {
      setIsOffline(false);
    }
    function handleOffline() {
      setIsOffline(true);
    }
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Global keyboard shortcuts: / or Ctrl/Cmd+K focuses search, Esc clears search
  const hasAnyModalOpen =
    isLoginOpen ||
    isChangePasswordOpen ||
    isAddPlateOpen ||
    isDeleteVehicleOpen ||
    noteEditingRow !== null ||
    managingUser !== null;

  useEffect(() => {
    function handleGlobalKeyDown(e: KeyboardEvent) {
      if (hasAnyModalOpen) return;

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName ?? '';
      const isTypingTarget =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        Boolean(target?.isContentEditable);

      const isCmdK = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k';
      const isSlash = e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey;

      if (isCmdK || (isSlash && !isTypingTarget)) {
        e.preventDefault();
        if (activeTab !== 'table') {
          setActiveTab('table');
          window.setTimeout(() => {
            searchInputRef.current?.focus();
            searchInputRef.current?.select();
          }, 0);
        } else {
          searchInputRef.current?.focus();
          searchInputRef.current?.select();
        }
        return;
      }

      if (e.key === 'Escape' && activeTab === 'table' && filters.search !== '') {
        e.preventDefault();
        setFilters((prev) => ({ ...prev, search: '' }));
        if (target === searchInputRef.current) {
          searchInputRef.current?.blur();
        }
      }
    }

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [hasAnyModalOpen, activeTab, filters.search]);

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

  // Restrict İşlem Logları and vehicle deletion strictly to admin users (faris, ibrahim)
  const isAdminFaris = canViewActivityLogs(session);
  const isFarisDeleteAllowed = canDeleteVehicles(session);
  useEffect(() => {
    if (activeTab === 'activity' && !isAdminFaris) {
      setActiveTab('table');
    }
  }, [activeTab, isAdminFaris]);

  useEffect(() => {
    if (!isFarisDeleteAllowed) {
      setIsDeleteVehicleOpen(false);
      setDeleteTargetRow(null);
    }
  }, [isFarisDeleteAllowed]);

  useEffect(() => {
    if (
      managingUser &&
      !canManageTargetUser(session, managingUser.id)
    ) {
      setManagingUser(null);
    }
  }, [session, managingUser]);

  // Real-time synchronization of current user's role, active status, and password hash
  const activeSessionUserId = session?.userId ?? null;
  useEffect(() => {
    if (!activeSessionUserId) return;
    const unsubAccount = subscribeCurrentUserAccount(
      activeSessionUserId,
      (account) => {
        if (!account || account.isActive === false) {
          setSession(null);
          setManagingUser(null);
          setBannerError(
            'Hesabınız yönetici tarafından askıya alındığı için oturumunuz kapatıldı.',
          );
          return;
        }
        setSession((prev) => {
          if (!prev || prev.userId !== account.id) return prev;
          if (account.passwordHash !== prev.authHash) {
            setBannerError(
              'Şifreniz yönetici tarafından sıfırlandığı için yeniden giriş yapmanız gerekiyor.',
            );
            return null;
          }
          if (
            prev.role !== account.role ||
            prev.isActive !== (account.isActive !== false)
          ) {
            return {
              ...prev,
              role: account.role,
              isActive: account.isActive !== false,
            };
          }
          return prev;
        });
      },
    );
    return () => {
      unsubAccount();
    };
  }, [activeSessionUserId]);

  useEffect(() => {
    if (activeTab !== 'users') return;
    let cancelled = false;
    setLoadingUsers(true);
    void fetchRegisteredUsersSummary()
      .then((list) => {
        if (!cancelled) setRegisteredUsers(list);
      })
      .finally(() => {
        if (!cancelled) setLoadingUsers(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  // Ensure initial 5 users exist in Firebase table & subscribe to real-time readings
  useEffect(() => {
    void ensureInitialUsersSeeded().catch(() => {
      // Non-fatal if offline; login will retry seeding
    });

    const fallbackTimer = window.setTimeout(() => {
      setCloudReady(true);
    }, 2500);

    const unsubReadings = subscribeReadings(
      DEFAULT_WORKSPACE_ID,
      (docs) => {
        window.clearTimeout(fallbackTimer);
        setCloudOverrides(docs);
        setCloudReady(true);
      },
      (err) => {
        window.clearTimeout(fallbackTimer);
        setCloudReady(true);
        setBannerError(`Veritabanı senkronizasyon hatası: ${err.message}`);
      },
    );

    return () => {
      window.clearTimeout(fallbackTimer);
      unsubReadings();
    };
  }, []);

  // Subscribe to audit logs only when an authorized admin (faris, ibrahim) is logged in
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
  const syncedDocMapRef = useRef(syncedDocMap);
  syncedDocMapRef.current = syncedDocMap;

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

  const monthScopedRows = useMemo(
    () =>
      filters.monthKey === 'ALL'
        ? allRows
        : allRows.filter((row) => row.monthKey === filters.monthKey),
    [allRows, filters.monthKey],
  );

  const kpiCounts = useMemo(
    () => computeKpiCounts(monthScopedRows),
    [monthScopedRows],
  );

  const monthlySummaries = useMemo(
    () => computeMonthlySummaries(allRows),
    [allRows],
  );

  const handleSelectKpi = useCallback((key: KpiFilterKey) => {
    setFilters((prev) => {
      if (key === 'all') {
        return {
          ...prev,
          resultFilter: 'ALL',
          readerFilter: 'ALL',
          onlyWithNotes: false,
        };
      }
      if (key === 'r1') {
        const nextReader = prev.readerFilter === 'ONLY_R1' ? 'ALL' : 'ONLY_R1';
        return {
          ...prev,
          readerFilter: nextReader,
          resultFilter: 'ALL',
          onlyWithNotes: false,
        };
      }
      if (key === 'r2') {
        const nextReader = prev.readerFilter === 'ONLY_R2' ? 'ALL' : 'ONLY_R2';
        return {
          ...prev,
          readerFilter: nextReader,
          resultFilter: 'ALL',
          onlyWithNotes: false,
        };
      }
      if (key === 'pending') {
        const nextResult =
          prev.resultFilter === 'OKUMA BEKLİYOR' ? 'ALL' : 'OKUMA BEKLİYOR';
        return {
          ...prev,
          resultFilter: nextResult,
          readerFilter: 'ALL',
          onlyWithNotes: false,
        };
      }
      return {
        ...prev,
        onlyWithNotes: !prev.onlyWithNotes,
        resultFilter: 'ALL',
        readerFilter: 'ALL',
      };
    });
  }, []);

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
      const prevReader1 = row.reader1;
      const prevReader2 = row.reader2;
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
          existingDoc: syncedDocMapRef.current.get(row.id),
          changedFields: [readerIndex === 1 ? 'reader1' : 'reader2'],
          action,
          previousValue: `${readerIndex}. Okuyucu: ${prevStatus}`,
          newValue: `${readerIndex}. Okuyucu: ${nextStatus}`,
          summary,
          session: activeSession,
        });

        showToast({
          message: `${row.plate} · ${readerIndex}. Okuyucu: ${nextStatus}`,
          undoLabel: 'Geri Al',
          onUndo: async () => {
            setUndoBusy(true);
            try {
              const latestDoc = syncedDocMapRef.current.get(row.id);
              await saveReadingWithLog({
                workspaceId: DEFAULT_WORKSPACE_ID,
                readingId: row.id,
                monthKey: row.monthKey,
                monthLabel: row.monthLabel,
                plate: row.plate,
                reader1: prevReader1,
                reader2: prevReader2,
                note: row.note,
                isCustom: row.isCustom,
                isDeleted: false,
                existingDoc: latestDoc ?? {
                  id: row.id,
                  workspaceId: DEFAULT_WORKSPACE_ID,
                  monthKey: row.monthKey,
                  monthLabel: row.monthLabel,
                  plate: row.plate,
                  reader1: nextReader1,
                  reader2: nextReader2,
                  note: row.note,
                  isCustom: row.isCustom,
                  isDeleted: false,
                  userId: activeSession.userId,
                  updatedByName: activeSession.username,
                },
                changedFields: [readerIndex === 1 ? 'reader1' : 'reader2'],
                action,
                previousValue: `${readerIndex}. Okuyucu: ${nextStatus}`,
                newValue: `${readerIndex}. Okuyucu: ${prevStatus} (Geri Al)`,
                summary: `${readerIndex}. Okuyucu değişikliği geri alındı (${prevStatus})`,
                session: activeSession,
              });
              dismissToast();
            } catch {
              setBannerError('İşlem geri alınamadı. Bağlantıyı kontrol edin.');
            } finally {
              setUndoBusy(false);
            }
          },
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
    [showToast, dismissToast],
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
      }
    },
    [pendingAction, executeToggleReader],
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

  const handleManageUserSave = useCallback(
    async ({
      target,
      nextRole,
      nextIsActive,
      nextPasswordHash,
    }: {
      target: RegisteredUserSummary;
      nextRole: UserRole;
      nextIsActive: boolean;
      nextPasswordHash?: string;
    }) => {
      if (!session || !canManageTargetUser(session, target.id)) {
        throw new Error('Bu kullanıcı üzerinde değişiklik yapma yetkiniz yok.');
      }
      setIsSaving(true);
      setBannerError(null);
      try {
        const updated = await manageUserAccountWithLog({
          session,
          target,
          nextRole,
          nextIsActive,
          nextPasswordHash,
        });
        setRegisteredUsers((prev) =>
          prev.map((u) => (u.id === updated.id ? updated : u)),
        );
        showToast({
          message: `${updated.username} kullanıcı yetkileri güncellendi`,
        });
      } finally {
        setIsSaving(false);
      }
    },
    [session, showToast],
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
          existingDoc: syncedDocMapRef.current.get(row.id),
          changedFields: ['note'],
          action: 'NOTE_UPDATED',
          previousValue: prevNote,
          newValue: nextNote,
          summary,
          session,
        });
        showToast({
          message: note
            ? `${row.plate} satır notu kaydedildi`
            : `${row.plate} satır notu temizlendi`,
        });
      } finally {
        setIsSaving(false);
      }
    },
    [session, showToast],
  );

  const handleOpenDeleteVehicle = useCallback(
    (row?: ReadingRow) => {
      if (!canDeleteVehicles(session)) return;
      setDeleteTargetRow(row ?? null);
      setIsDeleteVehicleOpen(true);
    },
    [session],
  );

  const handleDeleteVehicleTargets = useCallback(
    async (targets: ReadingRow[]) => {
      if (!canDeleteVehicles(session) || !session || targets.length === 0) {
        return;
      }
      setBusyRowId(targets[0].id);
      setIsSaving(true);
      setBannerError(null);
      try {
        await deleteVehicleBatchWithLog({
          workspaceId: DEFAULT_WORKSPACE_ID,
          targets,
          existingDocsMap: syncedDocMapRef.current,
          session,
        });

        const plate = targets[0].plate;
        showToast({
          message: `${plate} (${targets.length} kayıt) silindi`,
          undoLabel: 'Geri Al',
          onUndo: async () => {
            setUndoBusy(true);
            try {
              await restoreDeletedTargetsWithLog({
                workspaceId: DEFAULT_WORKSPACE_ID,
                targets,
                session,
              });
              dismissToast();
            } catch {
              setBannerError('Silinen kayıtlar geri yüklenemedi.');
            } finally {
              setUndoBusy(false);
            }
          },
        });
      } catch {
        setBannerError('Araç silinirken veritabanı hatası oluştu.');
        throw new Error('Araç silinirken veritabanı hatası oluştu.');
      } finally {
        setIsSaving(false);
        setBusyRowId(null);
      }
    },
    [session, showToast, dismissToast],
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
          existingDocsMap: syncedDocMapRef.current,
          session,
        });
        showToast({
          message: `${plate} (${monthsToAdd.length} dönem) eklendi`,
        });
      } finally {
        setIsSaving(false);
      }
    },
    [existingIds, session, showToast],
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
      showToast({ message: `${payload.filename} indirildi` });
    },
    [filteredRows, filters.monthKey, showToast],
  );

  const syncStatusText = bannerError
    ? 'Veritabanı senkronizasyonu başarısız'
    : isOffline
      ? 'Çevrimdışı önbellek aktif'
      : !cloudReady
        ? 'Veritabanına bağlanılıyor...'
        : isSaving
          ? 'Veritabanına kaydediliyor...'
          : 'Veritabanı senkronizasyonu yapıldı';

  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface-base)] text-[var(--ink-primary)] transition-colors">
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

      {isOffline && (
        <div
          role="status"
          aria-live="polite"
          data-testid="offline-banner"
          className="border-b border-amber-500/50 bg-amber-500/15 text-[var(--ink-primary)] px-4 sm:px-6 lg:px-8 py-1.5"
        >
          <div className="max-w-7xl mx-auto flex items-center gap-2 text-xs font-medium">
            <span className="inline-flex text-amber-700 dark:text-amber-400">
              <AppIcon name="wifiOff" />
            </span>
            <span>Çevrimdışı mod — değişiklikler senkronize edilecek</span>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-1.5 space-y-2.5">
        {bannerError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-4 px-3 py-2 text-xs sm:text-sm rounded-[2px] border border-rose-500/70 dark:border-rose-800 bg-rose-100 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200"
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
          isDark={isDark}
          onToggleTheme={() =>
            setTheme((prev) =>
              isDarkDaisyTheme(prev) ? DEFAULT_LIGHT_THEME : DEFAULT_DARK_THEME,
            )
          }
          theme={theme}
          onThemeChange={setTheme}
          onOpenAddPlate={handleOpenAddPlate}
          canDeleteVehicles={isFarisDeleteAllowed}
          onOpenDeleteVehicle={() => handleOpenDeleteVehicle()}
          onExport={handleExport}
          syncStatusText={syncStatusText}
          isSyncError={Boolean(bannerError)}
          isLiveSynced={cloudReady && !isOffline}
          showTableControls={activeTab === 'table'}
          searchInputRef={searchInputRef}
        />

        {activeTab === 'table' && (
          <div className="space-y-2">
            <CompactKpiBar
              counts={kpiCounts}
              filters={filters}
              onSelectKpi={handleSelectKpi}
            />
            <TrackerTable
              rows={filteredRows}
              isLoading={!cloudReady}
              onToggleReader={handleToggleReader}
              onOpenNote={handleOpenNote}
              canDeleteVehicles={isFarisDeleteAllowed}
              onOpenDeleteVehicle={(row) => handleOpenDeleteVehicle(row)}
              onResetFilters={() => setFilters(DEFAULT_FILTERS)}
              busyRowId={busyRowId}
            />
          </div>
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

        {activeTab === 'users' && (
          <RegisteredUsersView
            users={registeredUsers}
            loading={loadingUsers}
            session={session}
            onOpenManageUser={setManagingUser}
          />
        )}

        {activeTab === 'activity' && isAdminFaris && (
          <ActivityFeedView
            activities={cloudLogs}
            session={session}
          />
        )}
      </main>

      <footer
        style={{
          paddingBottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))',
        }}
        className="border-t border-[var(--border-hairline)] bg-[var(--surface-card)] pt-3 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
          <span>FASDAT-ENLOG DataLogger Takip · Aralık 2026 – Kasım 2027</span>
          <span>Aylık Hedef: Araç başına 2 okuma</span>
        </div>
      </footer>

      <ToastBanner
        toast={toast}
        onDismiss={dismissToast}
        undoBusy={undoBusy}
      />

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

      <DeleteVehicleModal
        isOpen={isDeleteVehicleOpen && isFarisDeleteAllowed}
        initialRow={deleteTargetRow}
        allRows={allRows}
        onClose={() => {
          setIsDeleteVehicleOpen(false);
          setDeleteTargetRow(null);
        }}
        onConfirmDelete={handleDeleteVehicleTargets}
      />

      <NoteModal
        row={noteEditingRow}
        onClose={() => setNoteEditingRow(null)}
        onSave={handleSaveNote}
      />

      <ManageUserModal
        target={managingUser}
        session={session}
        onClose={() => setManagingUser(null)}
        onSave={handleManageUserSave}
      />
    </div>
  );
}
