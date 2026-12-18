import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canDeleteVehicles,
  canManageAnyUser,
  canManageTargetUser,
  canViewActivityLogs,
  getInitialRegisteredUsers,
  getManagedUserIds,
  getUserPermissionLabel,
  INITIAL_USERS,
  sha256Hex,
  toUserDocId,
  validateManagedPasswordReset,
  validatePasswordChange,
  verifyUserCredentials,
} from './authLogic';

test('INITIAL_USERS match exact usernames and SHA-256 digests', () => {
  assert.deepEqual(
    INITIAL_USERS.map((u) => u.username),
    ['faris', 'salim', 'emre', 'yücel', 'ibrahim'],
  );
  assert.equal(sha256Hex('918100'), INITIAL_USERS[0].passwordHash);
  assert.equal(sha256Hex('1'), INITIAL_USERS[1].passwordHash);
  assert.equal(INITIAL_USERS[0].role, 'admin');
  assert.equal(INITIAL_USERS[1].role, 'user');
  assert.equal(INITIAL_USERS[4].role, 'admin');
});

test('toUserDocId normalizes Turkish characters and casing', () => {
  assert.equal(toUserDocId('Faris'), 'faris');
  assert.equal(toUserDocId('Yücel'), 'yucel');
  assert.equal(toUserDocId('yucel'), 'yucel');
  assert.equal(toUserDocId('İbrahim'), 'ibrahim');
  assert.equal(toUserDocId('IBRAHIM'), 'ibrahim');
});

test('hierarchical management authority gives faris control over salim/emre/yucel/ibrahim and ibrahim over salim/emre/yucel', () => {
  const farisRes = verifyUserCredentials('faris', '918100', { ...INITIAL_USERS[0] });
  assert.equal(farisRes.ok, true);
  if (farisRes.ok) {
    assert.deepEqual(getManagedUserIds(farisRes.session), [
      'salim',
      'emre',
      'yucel',
      'ibrahim',
    ]);
    assert.equal(canManageAnyUser(farisRes.session), true);
    assert.equal(canManageTargetUser(farisRes.session, 'ibrahim'), true);
    assert.equal(canManageTargetUser(farisRes.session, 'salim'), true);
    assert.equal(canManageTargetUser(farisRes.session, 'emre'), true);
    assert.equal(canManageTargetUser(farisRes.session, 'yucel'), true);
    assert.equal(canManageTargetUser(farisRes.session, 'faris'), false);
    assert.equal(canViewActivityLogs(farisRes.session), true);
    assert.equal(canDeleteVehicles(farisRes.session), true);
  }

  const ibrahimRes = verifyUserCredentials('ibrahim', '1', { ...INITIAL_USERS[4] });
  assert.equal(ibrahimRes.ok, true);
  if (ibrahimRes.ok) {
    assert.deepEqual(getManagedUserIds(ibrahimRes.session), [
      'salim',
      'emre',
      'yucel',
    ]);
    assert.equal(canManageAnyUser(ibrahimRes.session), true);
    assert.equal(canManageTargetUser(ibrahimRes.session, 'salim'), true);
    assert.equal(canManageTargetUser(ibrahimRes.session, 'emre'), true);
    assert.equal(canManageTargetUser(ibrahimRes.session, 'yucel'), true);
    assert.equal(canManageTargetUser(ibrahimRes.session, 'faris'), false);
    assert.equal(canManageTargetUser(ibrahimRes.session, 'ibrahim'), false);
    assert.equal(canViewActivityLogs(ibrahimRes.session), true);
    assert.equal(canDeleteVehicles(ibrahimRes.session), true);
  }

  // If faris demotes ibrahim to 'user', ibrahim loses admin management capabilities
  const demotedIbrahim = {
    userId: 'ibrahim',
    username: 'ibrahim',
    role: 'user' as const,
    isActive: true,
    authHash: INITIAL_USERS[4].passwordHash,
    loggedInAtIso: '2026-12-14T00:00:00.000Z',
  };
  assert.deepEqual(getManagedUserIds(demotedIbrahim), []);
  assert.equal(canManageAnyUser(demotedIbrahim), false);
  assert.equal(canDeleteVehicles(demotedIbrahim), false);

  // Even if salim has role 'admin', user-management authority remains strictly with faris & ibrahim
  const promotedSalim = {
    userId: 'salim',
    username: 'salim',
    role: 'admin' as const,
    isActive: true,
    authHash: INITIAL_USERS[1].passwordHash,
    loggedInAtIso: '2026-12-14T00:00:00.000Z',
  };
  assert.deepEqual(getManagedUserIds(promotedSalim), []);
  assert.equal(canManageTargetUser(promotedSalim, 'emre'), false);
  assert.equal(canViewActivityLogs(promotedSalim), true);
  assert.equal(canDeleteVehicles(promotedSalim), true);

  // Suspended user cannot log in
  const suspendedRes = verifyUserCredentials('salim', '1', {
    ...INITIAL_USERS[1],
    isActive: false,
  });
  assert.equal(suspendedRes.ok, false);
  assert.equal(verifyUserCredentials('faris', 'wrong', { ...INITIAL_USERS[0] }).ok, false);
  assert.equal(verifyUserCredentials('unknown', '1', null).ok, false);
  assert.equal(canViewActivityLogs(null), false);
  assert.equal(canDeleteVehicles(null), false);
});

test('getInitialRegisteredUsers exposes only usernames, roles, and active status without passwordHash', () => {
  const users = getInitialRegisteredUsers();
  assert.equal(users.length, 5);
  assert.deepEqual(
    users.map((u) => [u.username, getUserPermissionLabel(u.role, u.id, u.isActive)]),
    [
      ['faris', 'Ana Yönetici (salim, emre, yücel, ibrahim Üzerinde Tam Yetki)'],
      ['salim', 'Kullanıcı (Okuma/Düzenleme)'],
      ['emre', 'Kullanıcı (Okuma/Düzenleme)'],
      ['yücel', 'Kullanıcı (Okuma/Düzenleme)'],
      ['ibrahim', 'Yönetici (salim, emre, yücel Üzerinde Tam Yetki)'],
    ],
  );
  for (const u of users) {
    assert.equal('passwordHash' in u, false);
  }
});

test('validatePasswordChange and validateManagedPasswordReset enforce password rules', () => {
  const currentHash = sha256Hex('1');
  const valid = validatePasswordChange('1', 'yeniSifre42', 'yeniSifre42', currentHash);
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.newHash, sha256Hex('yeniSifre42'));
  }

  assert.equal(validatePasswordChange('wrong', '123', '123', currentHash).ok, false);
  assert.equal(validatePasswordChange('1', '123', '124', currentHash).ok, false);
  assert.equal(validatePasswordChange('1', '1', '1', currentHash).ok, false);

  const resetOk = validateManagedPasswordReset('yeni99', 'yeni99');
  assert.equal(resetOk.ok, true);
  if (resetOk.ok) {
    assert.equal(resetOk.newHash, sha256Hex('yeni99'));
  }
  assert.equal(validateManagedPasswordReset('', '').ok, false);
  assert.equal(validateManagedPasswordReset('abc', 'abd').ok, false);
});
