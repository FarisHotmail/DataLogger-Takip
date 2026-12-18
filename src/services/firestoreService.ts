import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { DEFAULT_WORKSPACE_ID } from '../data/seedData';
import { db } from '../firebase';
import type {
  AccessSession,
  ActivityAction,
  ActivityItem,
  ReaderStatus,
  ReadingRecordDoc,
  ReadingRow,
  RegisteredUserSummary,
  UserAccountDoc,
} from '../types/datalogger';
import {
  canDeleteVehicles,
  canManageTargetUser,
  getInitialRegisteredUsers,
  INITIAL_USERS,
  toUserDocId,
  verifyUserCredentials,
  type VerifyLoginResult,
} from '../utils/authLogic';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  return new Date().toISOString();
}

let seedPromise: Promise<void> | null = null;

export function ensureInitialUsersSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      const snaps = await Promise.all(
        INITIAL_USERS.map((u) => getDoc(doc(db, 'users', u.id))),
      );

      const batch = writeBatch(db);
      let hasWrites = false;

      INITIAL_USERS.forEach((user, idx) => {
        const snap = snaps[idx];
        const userRef = doc(db, 'users', user.id);
        if (!snap.exists()) {
          hasWrites = true;
          batch.set(userRef, {
            id: user.id,
            username: user.username,
            passwordHash: user.passwordHash,
            role: user.role,
            isActive: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      });

      if (hasWrites) {
        await batch.commit();
      }
    } catch (err) {
      seedPromise = null;
      throw err;
    }
  })();

  return seedPromise;
}

export async function fetchRegisteredUsersSummary(): Promise<RegisteredUserSummary[]> {
  try {
    await ensureInitialUsersSeeded().catch(() => {
      // Fall back to existing docs or seed metadata below
    });
    const snaps = await Promise.all(
      INITIAL_USERS.map((u) => getDoc(doc(db, 'users', u.id))),
    );
    return INITIAL_USERS.map((fallback, idx) => {
      const snap = snaps[idx];
      if (!snap.exists()) {
        return {
          id: fallback.id,
          username: fallback.username,
          role: fallback.role,
          isActive: true,
        };
      }
      const d = snap.data();
      return {
        id: typeof d.id === 'string' ? d.id : fallback.id,
        username: typeof d.username === 'string' ? d.username : fallback.username,
        role: d.role === 'admin' || d.role === 'user' ? d.role : fallback.role,
        isActive: d.isActive !== false,
      };
    });
  } catch {
    return getInitialRegisteredUsers();
  }
}

export function subscribeCurrentUserAccount(
  userId: string,
  onAccount: (account: UserAccountDoc | null) => void,
): () => void {
  const ref = doc(db, 'users', userId);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onAccount(null);
        return;
      }
      const d = snap.data();
      onAccount({
        id: d.id,
        username: d.username,
        passwordHash: d.passwordHash,
        role: d.role === 'admin' || d.role === 'user' ? d.role : 'user',
        isActive: d.isActive !== false,
      });
    },
    () => {
      // Non-fatal if offline; cached state remains intact
    },
  );
}

export async function authenticateUserWithFirestore(
  usernameRaw: string,
  passwordRaw: string,
): Promise<VerifyLoginResult> {
  const userId = toUserDocId(usernameRaw);
  if (userId.length < 2) {
    return { ok: false, error: 'Lütfen kullanıcı adınızı girin.' };
  }
  if (!passwordRaw) {
    return { ok: false, error: 'Lütfen şifrenizi girin.' };
  }

  const userRef = doc(db, 'users', userId);
  try {
    let snap = await getDoc(userRef);
    const expectedSeed = INITIAL_USERS.find((u) => u.id === userId);
    if (expectedSeed && !snap.exists()) {
      await ensureInitialUsersSeeded();
      snap = await getDoc(userRef);
    }

    if (!snap.exists()) {
      return { ok: false, error: 'Kullanıcı adı veya şifre hatalı.' };
    }

    const d = snap.data();
    const account: UserAccountDoc = {
      id: d.id,
      username: d.username,
      passwordHash: d.passwordHash,
      role: d.role,
      isActive: d.isActive !== false,
    };
    return verifyUserCredentials(usernameRaw, passwordRaw, account);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${userId}`);
  }
}

export async function changeUserPasswordWithLog(
  session: AccessSession,
  newHash: string,
): Promise<AccessSession> {
  const userPath = `users/${session.userId}`;
  const userRef = doc(db, 'users', session.userId);
  const logId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const logRef = doc(db, 'logs', logId);

  const batch = writeBatch(db);
  batch.update(userRef, {
    passwordHash: newHash,
    lastLogId: logId,
    updatedAt: serverTimestamp(),
  });
  batch.set(logRef, {
    id: logId,
    workspaceId: DEFAULT_WORKSPACE_ID,
    readingId: 'ACCOUNT',
    plate: 'HESAP',
    monthLabel: 'Genel',
    action: 'PASSWORD_CHANGED',
    previousValue: '***',
    newValue: 'Güncellendi',
    summary: `${session.username} kendi şifresini değiştirdi`,
    userId: session.userId,
    userName: session.username,
    authHash: session.authHash,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }

  return {
    ...session,
    authHash: newHash,
  };
}

export async function manageUserAccountWithLog(params: {
  session: AccessSession;
  target: RegisteredUserSummary;
  nextRole: 'admin' | 'user';
  nextIsActive: boolean;
  nextPasswordHash?: string;
}): Promise<RegisteredUserSummary> {
  const { session, target, nextRole, nextIsActive, nextPasswordHash } = params;
  if (!canManageTargetUser(session, target.id)) {
    throw new Error('Bu kullanıcı üzerinde değişiklik yapma yetkiniz yok.');
  }

  const userPath = `users/${target.id}`;
  const userRef = doc(db, 'users', target.id);
  const logId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const logRef = doc(db, 'logs', logId);

  const changes: string[] = [];
  const prevParts: string[] = [];
  const nextParts: string[] = [];

  if (nextRole !== target.role) {
    changes.push(`yetki ${nextRole === 'admin' ? 'Yönetici' : 'Kullanıcı'}`);
    prevParts.push(target.role === 'admin' ? 'Yönetici' : 'Kullanıcı');
    nextParts.push(nextRole === 'admin' ? 'Yönetici' : 'Kullanıcı');
  }
  if (nextIsActive !== target.isActive) {
    changes.push(`durum ${nextIsActive ? 'Aktif' : 'Askıda'}`);
    prevParts.push(target.isActive ? 'Aktif' : 'Askıda');
    nextParts.push(nextIsActive ? 'Aktif' : 'Askıda');
  }
  if (nextPasswordHash) {
    changes.push('şifre sıfırlandı');
    prevParts.push('Şifre: ***');
    nextParts.push('Şifre: Yeni');
  }

  const updatePayload: Record<string, unknown> = {
    role: nextRole,
    isActive: nextIsActive,
    lastLogId: logId,
    updatedAt: serverTimestamp(),
  };
  if (nextPasswordHash) {
    updatePayload.passwordHash = nextPasswordHash;
  }

  const batch = writeBatch(db);
  batch.update(userRef, updatePayload);
  batch.set(logRef, {
    id: logId,
    workspaceId: DEFAULT_WORKSPACE_ID,
    readingId: 'ACCOUNT',
    plate: target.id.toUpperCase(),
    monthLabel: 'Kullanıcı Yetkisi',
    action: 'USER_UPDATED',
    previousValue: prevParts.length > 0 ? prevParts.join(', ') : 'Aynı',
    newValue: nextParts.length > 0 ? nextParts.join(', ') : 'Güncellendi',
    summary: `${session.username}, ${target.username} kullanıcısını güncelledi (${changes.join(', ') || 'kayıt yenilendi'})`,
    userId: session.userId,
    userName: session.username,
    authHash: session.authHash,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }

  return {
    ...target,
    role: nextRole,
    isActive: nextIsActive,
  };
}

export function subscribeReadings(
  workspaceId: string,
  onData: (docs: ReadingRecordDoc[]) => void,
  onError: (err: Error) => void,
): () => void {
  const path = `workspaces/${workspaceId}/readings`;
  const q = query(
    collection(db, 'workspaces', workspaceId, 'readings'),
    where('workspaceId', '==', workspaceId),
    limit(500),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ReadingRecordDoc[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: d.id,
          workspaceId: d.workspaceId,
          monthKey: d.monthKey,
          monthLabel: d.monthLabel,
          plate: d.plate,
          reader1: d.reader1,
          reader2: d.reader2,
          note: d.note ?? '',
          isCustom: Boolean(d.isCustom),
          isDeleted: Boolean(d.isDeleted),
          userId: d.userId ?? '',
          updatedByName: d.updatedByName ?? '',
          hasLegacyAccessGroup: d.accessGroup !== undefined,
          createdAtRaw: d.createdAt,
          updatedAtIso: timestampToIso(d.updatedAt),
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    },
  );
}

export function subscribeLogs(
  workspaceId: string,
  onData: (items: ActivityItem[]) => void,
  onError: (err: Error) => void,
): () => void {
  const path = 'logs';
  const q = query(
    collection(db, 'logs'),
    where('workspaceId', '==', workspaceId),
    limit(250),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ActivityItem[] = snapshot.docs
        .map((docSnap) => {
          const d = docSnap.data();
          return {
            id: d.id,
            workspaceId: d.workspaceId,
            readingId: d.readingId,
            plate: d.plate,
            monthLabel: d.monthLabel,
            action: d.action,
            previousValue: d.previousValue ?? '-',
            newValue: d.newValue ?? '-',
            summary: d.summary,
            userId: d.userId ?? '',
            userName: d.userName ?? 'Kullanıcı',
            createdAtIso: timestampToIso(d.createdAt),
          };
        })
        .sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    },
  );
}

export async function logSessionUnlock(session: AccessSession): Promise<void> {
  const logId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `logs/${logId}`;
  const ref = doc(db, 'logs', logId);
  try {
    await setDoc(ref, {
      id: logId,
      workspaceId: DEFAULT_WORKSPACE_ID,
      readingId: 'SESSION',
      plate: 'OTURUM',
      monthLabel: 'Genel',
      action: 'SESSION_UNLOCKED',
      previousValue: 'Çıkış',
      newValue: 'Aktif Oturum',
      summary: `${session.username} sisteme giriş yaptı`,
      userId: session.userId,
      userName: session.username,
      authHash: session.authHash,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export interface SaveReadingParams {
  workspaceId: string;
  readingId: string;
  monthKey: string;
  monthLabel: string;
  plate: string;
  reader1: ReaderStatus;
  reader2: ReaderStatus;
  note: string;
  isCustom: boolean;
  isDeleted: boolean;
  existingDoc?: ReadingRecordDoc;
  changedFields: ('reader1' | 'reader2' | 'note' | 'isDeleted')[];
  action: ActivityAction;
  previousValue: string;
  newValue: string;
  summary: string;
  session: AccessSession;
}

export async function saveReadingWithLog(
  params: SaveReadingParams,
): Promise<void> {
  const readingPath = `workspaces/${params.workspaceId}/readings/${params.readingId}`;
  const readingRef = doc(
    db,
    'workspaces',
    params.workspaceId,
    'readings',
    params.readingId,
  );
  const logId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const logRef = doc(db, 'logs', logId);

  const batch = writeBatch(db);

  if (!params.existingDoc) {
    batch.set(readingRef, {
      id: params.readingId,
      workspaceId: params.workspaceId,
      monthKey: params.monthKey,
      monthLabel: params.monthLabel,
      plate: params.plate,
      reader1: params.reader1,
      reader2: params.reader2,
      note: params.note.slice(0, 200),
      isCustom: params.isCustom,
      isDeleted: params.isDeleted,
      userId: params.session.userId,
      updatedByName: params.session.username,
      authHash: params.session.authHash,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else if (params.existingDoc.hasLegacyAccessGroup && params.existingDoc.createdAtRaw) {
    batch.set(readingRef, {
      id: params.readingId,
      workspaceId: params.workspaceId,
      monthKey: params.monthKey,
      monthLabel: params.monthLabel,
      plate: params.plate,
      reader1: params.reader1,
      reader2: params.reader2,
      note: params.note.slice(0, 200),
      isCustom: params.isCustom,
      isDeleted: params.isDeleted,
      userId: params.session.userId,
      updatedByName: params.session.username,
      authHash: params.session.authHash,
      createdAt: params.existingDoc.createdAtRaw,
      updatedAt: serverTimestamp(),
    });
  } else {
    const updatePayload: Record<string, unknown> = {
      userId: params.session.userId,
      updatedByName: params.session.username,
      authHash: params.session.authHash,
      updatedAt: serverTimestamp(),
    };
    if (params.changedFields.includes('reader1')) {
      updatePayload.reader1 = params.reader1;
    }
    if (params.changedFields.includes('reader2')) {
      updatePayload.reader2 = params.reader2;
    }
    if (params.changedFields.includes('note')) {
      updatePayload.note = params.note.slice(0, 200);
    }
    if (params.changedFields.includes('isDeleted')) {
      updatePayload.isDeleted = params.isDeleted;
    }
    batch.update(readingRef, updatePayload);
  }

  batch.set(logRef, {
    id: logId,
    workspaceId: params.workspaceId,
    readingId: params.readingId,
    plate: params.plate,
    monthLabel: params.monthLabel,
    action: params.action,
    previousValue: params.previousValue.slice(0, 200),
    newValue: params.newValue.slice(0, 200),
    summary: params.summary.slice(0, 200),
    userId: params.session.userId,
    userName: params.session.username,
    authHash: params.session.authHash,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(
      error,
      params.existingDoc ? OperationType.UPDATE : OperationType.CREATE,
      readingPath,
    );
  }
}

export async function addPlateBatchWithLog(params: {
  workspaceId: string;
  entries: { readingId: string; monthKey: string; monthLabel: string; plate: string }[];
  existingDocsMap?: Map<string, ReadingRecordDoc>;
  session: AccessSession;
}): Promise<void> {
  const path = `workspaces/${params.workspaceId}/readings`;
  const batch = writeBatch(db);

  for (const item of params.entries) {
    const readingRef = doc(
      db,
      'workspaces',
      params.workspaceId,
      'readings',
      item.readingId,
    );
    const existingDoc = params.existingDocsMap?.get(item.readingId);

    if (existingDoc && !existingDoc.hasLegacyAccessGroup) {
      batch.update(readingRef, {
        isDeleted: false,
        userId: params.session.userId,
        updatedByName: params.session.username,
        authHash: params.session.authHash,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(readingRef, {
        id: item.readingId,
        workspaceId: params.workspaceId,
        monthKey: item.monthKey,
        monthLabel: item.monthLabel,
        plate: item.plate,
        reader1: existingDoc?.reader1 ?? 'BEKLİYOR',
        reader2: existingDoc?.reader2 ?? 'BEKLİYOR',
        note: existingDoc?.note ?? '',
        isCustom: existingDoc ? existingDoc.isCustom : true,
        isDeleted: false,
        userId: params.session.userId,
        updatedByName: params.session.username,
        authHash: params.session.authHash,
        createdAt: existingDoc?.createdAtRaw ?? serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  }

  const first = params.entries[0];
  if (first) {
    const logId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const logRef = doc(db, 'logs', logId);
    const summary =
      params.entries.length === 1
        ? `${first.plate} plakası ${first.monthLabel} dönemine eklendi`
        : `${first.plate} plakası ${params.entries.length} aya eklendi`;

    batch.set(logRef, {
      id: logId,
      workspaceId: params.workspaceId,
      readingId: first.readingId,
      plate: first.plate,
      monthLabel: params.entries.length === 1 ? first.monthLabel : 'Tüm Dönem',
      action: 'PLATE_ADDED',
      previousValue: 'Yok',
      newValue: `${params.entries.length} Aylık Kayıt`,
      summary: summary.slice(0, 200),
      userId: params.session.userId,
      userName: params.session.username,
      authHash: params.session.authHash,
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteVehicleBatchWithLog(params: {
  workspaceId: string;
  targets: ReadingRow[];
  existingDocsMap: Map<string, ReadingRecordDoc>;
  session: AccessSession;
}): Promise<void> {
  if (!canDeleteVehicles(params.session)) {
    throw new Error('Araç silme yetkisi yalnızca yöneticilere aittir.');
  }
  if (params.targets.length === 0) {
    return;
  }

  const path = `workspaces/${params.workspaceId}/readings`;
  const batch = writeBatch(db);

  for (const row of params.targets) {
    const readingRef = doc(
      db,
      'workspaces',
      params.workspaceId,
      'readings',
      row.id,
    );
    const existingDoc = params.existingDocsMap.get(row.id);

    if (!existingDoc) {
      batch.set(readingRef, {
        id: row.id,
        workspaceId: params.workspaceId,
        monthKey: row.monthKey,
        monthLabel: row.monthLabel,
        plate: row.plate,
        reader1: row.reader1,
        reader2: row.reader2,
        note: row.note.slice(0, 200),
        isCustom: row.isCustom,
        isDeleted: true,
        userId: params.session.userId,
        updatedByName: params.session.username,
        authHash: params.session.authHash,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else if (existingDoc.hasLegacyAccessGroup && existingDoc.createdAtRaw) {
      batch.set(readingRef, {
        id: row.id,
        workspaceId: params.workspaceId,
        monthKey: row.monthKey,
        monthLabel: row.monthLabel,
        plate: row.plate,
        reader1: row.reader1,
        reader2: row.reader2,
        note: row.note.slice(0, 200),
        isCustom: row.isCustom,
        isDeleted: true,
        userId: params.session.userId,
        updatedByName: params.session.username,
        authHash: params.session.authHash,
        createdAt: existingDoc.createdAtRaw,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.update(readingRef, {
        isDeleted: true,
        userId: params.session.userId,
        updatedByName: params.session.username,
        authHash: params.session.authHash,
        updatedAt: serverTimestamp(),
      });
    }
  }

  const first = params.targets[0];
  const logId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const logRef = doc(db, 'logs', logId);
  const summary =
    params.targets.length === 1
      ? `${first.plate} kaydı ${first.monthLabel} döneminden silindi`
      : `${first.plate} aracı tüm aktif dönemlerden (${params.targets.length} ay) silindi`;

  batch.set(logRef, {
    id: logId,
    workspaceId: params.workspaceId,
    readingId: first.id,
    plate: first.plate,
    monthLabel: params.targets.length === 1 ? first.monthLabel : 'Tüm Dönem',
    action: 'PLATE_REMOVED',
    previousValue:
      params.targets.length === 1
        ? 'Aktif Kayıt'
        : `${params.targets.length} Aylık Aktif Kayıt`,
    newValue: 'Silindi',
    summary: summary.slice(0, 200),
    userId: params.session.userId,
    userName: params.session.username,
    authHash: params.session.authHash,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function restoreDeletedTargetsWithLog(params: {
  workspaceId: string;
  targets: ReadingRow[];
  session: AccessSession;
}): Promise<void> {
  if (params.targets.length === 0) return;

  const path = `workspaces/${params.workspaceId}/readings`;
  const batch = writeBatch(db);

  for (const row of params.targets) {
    const readingRef = doc(
      db,
      'workspaces',
      params.workspaceId,
      'readings',
      row.id,
    );
    batch.update(readingRef, {
      isDeleted: false,
      userId: params.session.userId,
      updatedByName: params.session.username,
      authHash: params.session.authHash,
      updatedAt: serverTimestamp(),
    });
  }

  const first = params.targets[0];
  const logId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const logRef = doc(db, 'logs', logId);
  const summary =
    params.targets.length === 1
      ? `${first.plate} (${first.monthLabel}) silme işlemi geri alındı`
      : `${first.plate} aracının ${params.targets.length} aylık kaydı geri yüklendi`;

  batch.set(logRef, {
    id: logId,
    workspaceId: params.workspaceId,
    readingId: first.id,
    plate: first.plate,
    monthLabel: params.targets.length === 1 ? first.monthLabel : 'Tüm Dönem',
    action: 'PLATE_ADDED',
    previousValue: 'Silindi',
    newValue: 'Aktif Kayıt (Geri Al)',
    summary: summary.slice(0, 200),
    userId: params.session.userId,
    userName: params.session.username,
    authHash: params.session.authHash,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

