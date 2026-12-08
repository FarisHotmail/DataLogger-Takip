# Security Specification — ENLOG Datalogger Takip

## 1. Data Invariants
1. **Passcode Authorization**: All Firestore mutations on `readings` and `logs` require a valid SHA-256 `authHash` matching either `enlog` or `fasdat` (case-insensitive normalized before hashing) and matching `accessGroup` (`ENLOG` or `FASDAT`).
2. **Public Real-Time Read Scope**: Visitors can read `/workspaces/enlog-2026-2027/readings` and `/logs` in real time, scoped explicitly to `workspaceId == 'enlog-2026-2027'`.
3. **Immutable Audit Logs**: `/logs/{logId}` documents are strictly append-only (`allow update, delete: if false;`) and record `userName`, `accessGroup`, `action`, `plate`, `monthLabel`, `previousValue`, `newValue`, `summary`, and server `createdAt == request.time`.
4. **Atomicity Guarantee**: Every reading mutation log entry (`action != 'SESSION_UNLOCKED'`) must verify via `existsAfter(...)` that the referenced `readingId` exists in `/workspaces/enlog-2026-2027/readings/{readingId}`.
5. **Strict Field & Length Bounds**: All string fields enforce exact regex patterns and `.size()` limits; shadow fields and immutable key mutations are rejected.

## 2. Adversarial Payloads
1. **Invalid Passcode Hash**: Client sends random `authHash` -> `PERMISSION_DENIED`.
2. **Mismatched Access Group**: Client sends `enlog` hash with `accessGroup: "FASDAT"` -> `PERMISSION_DENIED`.
3. **Log Tampering**: Client attempts `update` or `delete` on `/logs/{logId}` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection**: Client sends `{ ..., isAdmin: true }` in `ReadingRecord` or `AuditLog` -> `PERMISSION_DENIED`.
5. **ID Poisoning**: Client writes invalid reading ID (`../evil`) or oversized string -> `PERMISSION_DENIED`.
6. **Client Timestamp Forgery**: Client sends backdated `updatedAt` or `createdAt` not equal to `request.time` -> `PERMISSION_DENIED`.
7. **Orphaned Reading Log**: Client writes `READER1_UPDATED` log for non-existent `readingId` without atomic batch write -> `PERMISSION_DENIED`.
