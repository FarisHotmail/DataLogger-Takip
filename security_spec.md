# Security Specification — FASDAT-ENLOG DataLogger Takip

## 1. Data Invariants
1. **Firestore User Table Authentication**: Authorized users (`faris`, `salim`, `emre`, `yücel`, `ibrahim`) are stored in `/users/{userId}` with SHA-256 `passwordHash` and `role` (`admin` exclusively for `faris`, `user` for others).
2. **Self-Service Password Updates**: Logged-in users can update only `passwordHash` and `updatedAt` on their own `/users/{userId}` record; `id`, `username`, `role`, and `createdAt` remain strictly immutable.
3. **Rule-Verified Mutations**: Every create/update on `/workspaces/enlog-2026-2027/readings/{readingId}` and create on `/logs/{logId}` verifies `exists()` and matching `passwordHash` + `username` against `/users/{userId}`.
4. **Immutable Audit Logs**: `/logs/{logId}` is strictly append-only (`allow update, delete: if false;`), and the UI exposes the audit logs view exclusively to `faris`.
5. **Atomicity & Bounds**: Reading mutations require an atomic batch log with `existsAfter(...)`, exact key allowlists (`hasOnly`), and strict regex/length validation.

## 2. Adversarial Payloads
1. **Unseeded Arbitrary User Creation**: Client attempts to create `/users/hacker` with `role: 'admin'` -> `PERMISSION_DENIED`.
2. **Privilege Escalation**: Client attempts to update `/users/salim` setting `role: 'admin'` -> `PERMISSION_DENIED`.
3. **Password Scraping via List**: Client attempts `list` query on `/users` -> `PERMISSION_DENIED`.
4. **Stale/Invalid Password Hash**: Client sends old or fake `authHash` on reading/log write -> `PERMISSION_DENIED`.
5. **Log Tampering**: Client attempts `update` or `delete` on `/logs/{logId}` -> `PERMISSION_DENIED`.
6. **Shadow Field Injection**: Client sends extra fields in `UserAccount`, `ReadingRecord`, or `AuditLog` -> `PERMISSION_DENIED`.
7. **Timestamp Forgery**: Client sends backdated `createdAt` or `updatedAt` != `request.time` -> `PERMISSION_DENIED`.
