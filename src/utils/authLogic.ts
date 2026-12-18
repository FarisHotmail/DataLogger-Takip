import type {
  AccessSession,
  RegisteredUserSummary,
  UserAccountDoc,
  UserRole,
} from '../types/datalogger';

// Pure synchronous SHA-256 implementation for browser & Node environments
const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
  0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
  0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
  0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
  0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
  0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

export function sha256Hex(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;

  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c,
    0x1f83d9ab, 0x5be0cd19,
  ]);
  const w = new Uint32Array(64);

  const rotr = (n: number, x: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(7, w[i - 15]) ^ rotr(18, w[i - 15]) ^ (w[i - 15] >>> 3);
      const s1 = rotr(17, w[i - 2]) ^ rotr(19, w[i - 2]) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }

  return Array.from(H)
    .map((val) => val.toString(16).padStart(8, '0'))
    .join('');
}

export interface InitialSeedUser {
  id: string;
  username: string;
  passwordHash: string;
  role: UserRole;
}

export const INITIAL_USERS: InitialSeedUser[] = [
  {
    id: 'faris',
    username: 'faris',
    passwordHash: '7144d45718cf1534c2b62e2f8d07a8b388dcda4d0a74b58850adcd5684ca62a6', // 918100
    role: 'admin',
  },
  {
    id: 'salim',
    username: 'salim',
    passwordHash: '6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b', // 1
    role: 'user',
  },
  {
    id: 'emre',
    username: 'emre',
    passwordHash: '6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b', // 1
    role: 'user',
  },
  {
    id: 'yucel',
    username: 'yücel',
    passwordHash: '6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b', // 1
    role: 'user',
  },
  {
    id: 'ibrahim',
    username: 'ibrahim',
    passwordHash: '6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b', // 1
    role: 'admin',
  },
];

export function toUserDocId(usernameRaw: string): string {
  return usernameRaw
    .trim()
    .replaceAll('İ', 'i')
    .replaceAll('I', 'i')
    .replaceAll('ı', 'i')
    .replaceAll('Ü', 'u')
    .replaceAll('ü', 'u')
    .replaceAll('Ö', 'o')
    .replaceAll('ö', 'o')
    .replaceAll('Ş', 's')
    .replaceAll('ş', 's')
    .replaceAll('Ç', 'c')
    .replaceAll('ç', 'c')
    .replaceAll('Ğ', 'g')
    .replaceAll('ğ', 'g')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '');
}

export type VerifyLoginResult =
  | { ok: true; session: AccessSession }
  | { ok: false; error: string };

export function verifyUserCredentials(
  usernameRaw: string,
  passwordRaw: string,
  account: UserAccountDoc | null,
): VerifyLoginResult {
  const trimmedUsername = usernameRaw.trim();
  if (trimmedUsername.length < 2) {
    return {
      ok: false,
      error: 'Lütfen kullanıcı adınızı girin.',
    };
  }
  if (!passwordRaw) {
    return {
      ok: false,
      error: 'Lütfen şifrenizi girin.',
    };
  }
  if (!account) {
    return {
      ok: false,
      error: 'Kullanıcı adı veya şifre hatalı.',
    };
  }

  if (account.isActive === false) {
    return {
      ok: false,
      error: 'Bu kullanıcı hesabı yönetici tarafından askıya alınmıştır.',
    };
  }

  const digest = sha256Hex(passwordRaw);
  if (digest !== account.passwordHash) {
    return {
      ok: false,
      error: 'Kullanıcı adı veya şifre hatalı.',
    };
  }

  return {
    ok: true,
    session: {
      userId: account.id,
      username: account.username,
      role: account.role,
      isActive: true,
      authHash: digest,
      loggedInAtIso: new Date().toISOString(),
    },
  };
}

export type ValidatePasswordChangeResult =
  | { ok: true; newHash: string }
  | { ok: false; error: string };

export function validatePasswordChange(
  currentPassword: string,
  newPassword: string,
  confirmPassword: string,
  expectedCurrentHash: string,
): ValidatePasswordChangeResult {
  if (!currentPassword) {
    return { ok: false, error: 'Lütfen mevcut şifrenizi girin.' };
  }
  if (sha256Hex(currentPassword) !== expectedCurrentHash) {
    return { ok: false, error: 'Mevcut şifreniz hatalı.' };
  }
  if (!newPassword || newPassword.trim().length === 0) {
    return { ok: false, error: 'Yeni şifre boş bırakılamaz.' };
  }
  if (newPassword.length > 80) {
    return { ok: false, error: 'Yeni şifre en fazla 80 karakter olabilir.' };
  }
  if (newPassword !== confirmPassword) {
    return { ok: false, error: 'Yeni şifre tekrarı uyuşmuyor.' };
  }
  if (newPassword === currentPassword) {
    return { ok: false, error: 'Yeni şifre mevcut şifreden farklı olmalıdır.' };
  }
  return { ok: true, newHash: sha256Hex(newPassword) };
}

export function validateManagedPasswordReset(
  newPassword: string,
  confirmPassword: string,
): ValidatePasswordChangeResult {
  if (!newPassword || newPassword.trim().length === 0) {
    return { ok: false, error: 'Yeni şifre boş bırakılamaz.' };
  }
  if (newPassword.length > 80) {
    return { ok: false, error: 'Yeni şifre en fazla 80 karakter olabilir.' };
  }
  if (newPassword !== confirmPassword) {
    return { ok: false, error: 'Yeni şifre tekrarı uyuşmuyor.' };
  }
  return { ok: true, newHash: sha256Hex(newPassword) };
}

const FARIS_MANAGED_IDS = ['salim', 'emre', 'yucel', 'ibrahim'] as const;
const IBRAHIM_MANAGED_IDS = ['salim', 'emre', 'yucel'] as const;

export function getManagedUserIds(session: AccessSession | null): string[] {
  if (!session || session.isActive === false || session.role !== 'admin') {
    return [];
  }
  if (session.userId === 'faris') {
    return [...FARIS_MANAGED_IDS];
  }
  if (session.userId === 'ibrahim') {
    return [...IBRAHIM_MANAGED_IDS];
  }
  return [];
}

export function canManageTargetUser(
  session: AccessSession | null,
  targetUserId: string,
): boolean {
  return getManagedUserIds(session).includes(targetUserId);
}

export function canManageAnyUser(session: AccessSession | null): boolean {
  return getManagedUserIds(session).length > 0;
}

export function canViewActivityLogs(session: AccessSession | null): boolean {
  return Boolean(
    session && session.isActive !== false && session.role === 'admin',
  );
}

export function canDeleteVehicles(session: AccessSession | null): boolean {
  return Boolean(
    session && session.isActive !== false && session.role === 'admin',
  );
}

export function getUserPermissionLabel(
  role: UserRole,
  userId?: string,
  isActive = true,
): string {
  if (!isActive) {
    return 'Askıya Alındı (Erişim Kapalı)';
  }
  if (userId === 'faris') {
    return 'Ana Yönetici (salim, emre, yücel, ibrahim Üzerinde Tam Yetki)';
  }
  if (userId === 'ibrahim' && role === 'admin') {
    return 'Yönetici (salim, emre, yücel Üzerinde Tam Yetki)';
  }
  return role === 'admin'
    ? 'Yönetici (Okuma/Düzenleme, Araç Silme, İşlem Logları)'
    : 'Kullanıcı (Okuma/Düzenleme)';
}

export function getInitialRegisteredUsers(): RegisteredUserSummary[] {
  return INITIAL_USERS.map(({ id, username, role }) => ({
    id,
    username,
    role,
    isActive: true,
  }));
}

