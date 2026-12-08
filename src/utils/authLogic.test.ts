import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PASSCODE_HASHES,
  sha256Hex,
  verifyAccessPasscode,
} from './authLogic';

test('sha256Hex computes exact digests for enlog and fasdat', () => {
  assert.equal(sha256Hex('enlog'), PASSCODE_HASHES.ENLOG);
  assert.equal(sha256Hex('fasdat'), PASSCODE_HASHES.FASDAT);
});

test('verifyAccessPasscode accepts case-insensitive enlog and fasdat passcodes', () => {
  const enlogLower = verifyAccessPasscode('Ahmet Yılmaz', 'enlog');
  assert.equal(enlogLower.ok, true);
  if (enlogLower.ok) {
    assert.equal(enlogLower.session.accessGroup, 'ENLOG');
    assert.equal(enlogLower.session.userName, 'Ahmet Yılmaz');
  }

  const enlogUpper = verifyAccessPasscode('Ayşe Demir', 'ENLOG');
  assert.equal(enlogUpper.ok, true);
  if (enlogUpper.ok) {
    assert.equal(enlogUpper.session.accessGroup, 'ENLOG');
  }

  const fasdatMixed = verifyAccessPasscode('Mehmet Kaya', ' FaSdAt ');
  assert.equal(fasdatMixed.ok, true);
  if (fasdatMixed.ok) {
    assert.equal(fasdatMixed.session.accessGroup, 'FASDAT');
  }
});

test('verifyAccessPasscode rejects invalid passcodes and short/empty usernames', () => {
  const badPass = verifyAccessPasscode('Ahmet', 'wrong123');
  assert.equal(badPass.ok, false);

  const emptyName = verifyAccessPasscode('A', 'enlog');
  assert.equal(emptyName.ok, false);
});
