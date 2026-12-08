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

test('firestore.rules enforces global safety net, passcode digests, and immutable /logs', () => {
  assert.ok(rulesContent.includes("rules_version = '2';"));
  assert.ok(rulesContent.includes('match /{document=**} {\n      allow read, write: if false;'));
  assert.ok(rulesContent.includes('isAuthorizedPasscode'));
  assert.ok(rulesContent.includes('f1e7a6de3b4e4b28834b1bf6472312fea59d0d8044248d93e237f7870ce77089'));
  assert.ok(rulesContent.includes('29a839ae0944b7784d3f99569d02bd9a3d98eeaa51f1cd718c086b726279ce82'));
  assert.ok(rulesContent.includes('match /logs/{logId}'));
  assert.ok(rulesContent.includes('allow update, delete: if false;'));
  assert.ok(rulesContent.includes('existsAfter(/databases/$(database)/documents/workspaces/$(incoming().workspaceId)/readings/$(incoming().readingId))'));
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
