import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canViewActivityLogs,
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
});

test('toUserDocId normalizes Turkish characters and casing', () => {
  assert.equal(toUserDocId('Faris'), 'faris');
  assert.equal(toUserDocId('Yücel'), 'yucel');
  assert.equal(toUserDocId('yucel'), 'yucel');
  assert.equal(toUserDocId('İbrahim'), 'ibrahim');
  assert.equal(toUserDocId('IBRAHIM'), 'ibrahim');
});

test('verifyUserCredentials authenticates valid users and rejects invalid passwords', () => {
  const farisAcc = { ...INITIAL_USERS[0] };
  const okRes = verifyUserCredentials('faris', '918100', farisAcc);
  assert.equal(okRes.ok, true);
  if (okRes.ok) {
    assert.equal(okRes.session.userId, 'faris');
    assert.equal(canViewActivityLogs(okRes.session), true);
  }

  const salimAcc = { ...INITIAL_USERS[1] };
  const salimRes = verifyUserCredentials('salim', '1', salimAcc);
  assert.equal(salimRes.ok, true);
  if (salimRes.ok) {
    assert.equal(canViewActivityLogs(salimRes.session), false);
  }

  assert.equal(verifyUserCredentials('faris', 'wrong', farisAcc).ok, false);
  assert.equal(verifyUserCredentials('unknown', '1', null).ok, false);
  assert.equal(canViewActivityLogs(null), false);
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
