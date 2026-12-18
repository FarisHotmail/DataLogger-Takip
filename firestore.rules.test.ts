import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  MONTH_KEY_REGEX,
  NOTE_MAX_LENGTH,
  PLATE_REGEX,
  READING_ID_REGEX,
} from './src/utils/trackerLogic';

const rulesContent = fs.readFileSync(
  path.resolve(process.cwd(), 'firestore.rules'),
  'utf8',
);

test('firestore.rules enforces /users hierarchy, active checks, seed hashes, and immutable /logs', () => {
  assert.ok(rulesContent.includes("rules_version = '2';"));
  assert.ok(rulesContent.includes('match /{document=**} {\n      allow read, write: if false;'));
  assert.ok(rulesContent.includes('match /users/{userId}'));
  assert.ok(rulesContent.includes('allow list: if false;'));
  assert.ok(rulesContent.includes('isValidSeedUser'));
  assert.ok(rulesContent.includes('7144d45718cf1534c2b62e2f8d07a8b388dcda4d0a74b58850adcd5684ca62a6'));
  assert.ok(rulesContent.includes('6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b'));
  assert.ok(rulesContent.includes("affectedKeys().hasOnly(['passwordHash', 'lastLogId', 'updatedAt'])"));
  assert.ok(rulesContent.includes('canActorManageUser'));
  assert.ok(rulesContent.includes("targetUserId in ['salim', 'emre', 'yucel', 'ibrahim']"));
  assert.ok(rulesContent.includes("targetUserId in ['salim', 'emre', 'yucel']"));
  assert.ok(rulesContent.includes("userId != 'faris'"));
  assert.ok(rulesContent.includes("get('isActive', true) == true"));
  assert.ok(rulesContent.includes('isAuthorizedUser'));
  assert.ok(rulesContent.includes('isAdminUser'));
  assert.ok(rulesContent.includes('incoming().isDeleted == false || isAdminUser('));
  assert.ok(rulesContent.includes('match /logs/{logId}'));
  assert.ok(rulesContent.includes("incoming().action == 'USER_UPDATED'"));
  assert.ok(rulesContent.includes('allow update, delete: if false;'));
});

test('payload validation guards match firestore.rules regex & length bounds', () => {
  assert.equal(READING_ID_REGEX.test('2026-12__34CUS782'), true);
  assert.equal(PLATE_REGEX.test('34CUS782'), true);
  assert.equal(MONTH_KEY_REGEX.test('2026-12'), true);
  assert.equal(READING_ID_REGEX.test('../evil'), false);
  assert.equal(PLATE_REGEX.test('34cus782'), false);
  assert.equal('Valid note'.length <= NOTE_MAX_LENGTH, true);
  assert.equal('x'.repeat(201).length <= NOTE_MAX_LENGTH, false);
});
