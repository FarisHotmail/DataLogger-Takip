import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canDeleteVehicles,
  canViewActivityLogs,
  getInitialRegisteredUsers,
  getUserPermissionLabel,
  INITIAL_USERS,
  sha256Hex,
  toUserDocId,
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

test('verifyUserCredentials authenticates valid users and grants equal admin privileges to faris and ibrahim', () => {
  const farisAcc = { ...INITIAL_USERS[0] };
  const okRes = verifyUserCredentials('faris', '918100', farisAcc);
  assert.equal(okRes.ok, true);
  if (okRes.ok) {
    assert.equal(okRes.session.userId, 'faris');
    assert.equal(canViewActivityLogs(okRes.session), true);
    assert.equal(canDeleteVehicles(okRes.session), true);
  }

  const ibrahimAcc = { ...INITIAL_USERS[4] };
  const ibrahimRes = verifyUserCredentials('ibrahim', '1', ibrahimAcc);
  assert.equal(ibrahimRes.ok, true);
  if (ibrahimRes.ok) {
    assert.equal(ibrahimRes.session.userId, 'ibrahim');
    assert.equal(canViewActivityLogs(ibrahimRes.session), true);
    assert.equal(canDeleteVehicles(ibrahimRes.session), true);
  }

  const salimAcc = { ...INITIAL_USERS[1] };
  const salimRes = verifyUserCredentials('salim', '1', salimAcc);
  assert.equal(salimRes.ok, true);
  if (salimRes.ok) {
    assert.equal(canViewActivityLogs(salimRes.session), false);
    assert.equal(canDeleteVehicles(salimRes.session), false);
  }

  assert.equal(
    canDeleteVehicles({
      userId: 'salim',
      username: 'salim',
      role: 'admin',
      authHash: 'a'.repeat(64),
      loggedInAtIso: '2026-12-14T00:00:00.000Z',
    }),
    false,
  );
  assert.equal(verifyUserCredentials('faris', 'wrong', farisAcc).ok, false);
  assert.equal(verifyUserCredentials('unknown', '1', null).ok, false);
  assert.equal(canViewActivityLogs(null), false);
  assert.equal(canDeleteVehicles(null), false);
});

test('getInitialRegisteredUsers exposes only usernames and roles without passwordHash', () => {
  const users = getInitialRegisteredUsers();
  assert.equal(users.length, 5);
  assert.deepEqual(
    users.map((u) => [u.username, getUserPermissionLabel(u.role)]),
    [
      ['faris', 'Yönetici (Okuma/Düzenleme, Araç Silme, İşlem Logları)'],
      ['salim', 'Kullanıcı (Okuma/Düzenleme)'],
      ['emre', 'Kullanıcı (Okuma/Düzenleme)'],
      ['yücel', 'Kullanıcı (Okuma/Düzenleme)'],
      ['ibrahim', 'Yönetici (Okuma/Düzenleme, Araç Silme, İşlem Logları)'],
    ],
  );
  for (const u of users) {
    assert.equal('passwordHash' in u, false);
  }
});

test('validatePasswordChange enforces current password match and confirmation', () => {
  const currentHash = sha256Hex('1');
  const valid = validatePasswordChange('1', 'yeniSifre42', 'yeniSifre42', currentHash);
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.newHash, sha256Hex('yeniSifre42'));
  }

  assert.equal(validatePasswordChange('wrong', '123', '123', currentHash).ok, false);
  assert.equal(validatePasswordChange('1', '123', '124', currentHash).ok, false);
  assert.equal(validatePasswordChange('1', '1', '1', currentHash).ok, false);
});
