import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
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
} from '../types/datalogger';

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
          updatedByName: d.updatedByName ?? '',
          accessGroup: d.accessGroup ?? 'ENLOG',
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
            userName: d.userName ?? 'Operatör',
            accessGroup: d.accessGroup ?? 'ENLOG',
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
      previousValue: 'Salt Okunur',
      newValue: `${session.accessGroup} Yetkili`,
      summary: `${session.userName} (${session.accessGroup}) düzenleme oturumunu açtı`,
      userName: session.userName.slice(0, 80),
      accessGroup: session.accessGroup,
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
  existsInFirestore: boolean;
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
  const userName = params.session.userName.slice(0, 80);

  const batch = writeBatch(db);

  if (!params.existsInFirestore) {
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
      updatedByName: userName,
      accessGroup: params.session.accessGroup,
      authHash: params.session.authHash,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    const updatePayload: Record<string, unknown> = {
      updatedByName: userName,
      accessGroup: params.session.accessGroup,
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
    userName,
    accessGroup: params.session.accessGroup,
    authHash: params.session.authHash,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(
      error,
      params.existsInFirestore ? OperationType.UPDATE : OperationType.CREATE,
      readingPath,
    );
  }
}

export async function addPlateBatchWithLog(params: {
  workspaceId: string;
  entries: { readingId: string; monthKey: string; monthLabel: string; plate: string }[];
  session: AccessSession;
}): Promise<void> {
  const userName = params.session.userName.slice(0, 80);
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
    batch.set(readingRef, {
      id: item.readingId,
      workspaceId: params.workspaceId,
      monthKey: item.monthKey,
      monthLabel: item.monthLabel,
      plate: item.plate,
      reader1: 'BEKLİYOR',
      reader2: 'BEKLİYOR',
      note: '',
      isCustom: true,
      isDeleted: false,
      updatedByName: userName,
      accessGroup: params.session.accessGroup,
      authHash: params.session.authHash,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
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
      userName,
      accessGroup: params.session.accessGroup,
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
