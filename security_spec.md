# Security Specification & Payload-First TDD (`security_spec.md`)

## 1. Data Invariants
1. **Owner-Only Administration**: Only the verified app owner (`request.auth.token.email == 'bachsuong2712@gmail.com' && request.auth.token.email_verified == true`) or a server-trusted document in `/admins/{uid}` may create, update, or delete documents in `/examSets`, `/questions`, or `/bankMeta`.
2. **Email Spoofing Immunity**: An unverified token (`email_verified == false`) matching the owner email MUST be denied on every admin read/write.
3. **Referential Integrity**: Every `/questions/{questionId}` created or updated must reference an existing parent `/examSets/{examId}` (verified via `exists()` or `existsAfter()` during atomic batch seeding).
4. **Public Student Read Without PII**: `/examSets`, `/questions`, and `/bankMeta` contain zero PII and require `resource.data.visibility == 'public'` on every public `get` and `list` operation. `/admins/{adminId}` is never publicly readable or client-writable.
5. **Strict Schema & Bounds**: Every write enforces `isValidId()`, strict `keys().hasAll()` + `keys().hasOnly()` (and `affectedKeys().hasOnly()` on update), exact field types, string `.size()` limits, bounded array lengths, `updatedBy == request.auth.uid`, and server timestamp `updatedAt == request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return `PERMISSION_DENIED`)
1. **Unauthenticated Exam Creation**: Anonymous client attempts `create` on `/examSets/de-9` -> DENIED (Auth gate).
2. **Non-Owner Authenticated Write**: Authenticated student (`student@gmail.com`, `email_verified: true`) attempts `update` on `/questions/d1-q1` -> DENIED (Owner gate).
3. **Email Spoofing Attack**: Attacker with `email: 'bachsuong2712@gmail.com'` and `email_verified: false` attempts `update` on `/examSets/de-1` -> DENIED (`email_verified == true` check).
4. **Shadow Field Injection**: Verified owner attempts `create` on `/examSets/de-9` with extra ghost field `isAdminBypass: true` -> DENIED (`keys().hasOnly()`).
5. **ID Poisoning Attack**: Verified owner attempts `create` on `/examSets/../../bad id with spaces` or 200-char ID -> DENIED (`isValidId()`).
6. **Value Poisoning (Oversized String)**: Verified owner attempts `update` on `/questions/d1-q1` with `prompt` of 5,000 characters -> DENIED (`prompt.size() <= 2000`).
7. **Array Overflow Attack**: Verified owner attempts `create` on `/questions/q-bad` with `options` array of 20 items -> DENIED (`options.size() <= 4`).
8. **Identity Spoofing (`updatedBy`)**: Verified owner sets `updatedBy: 'someone-else-uid'` instead of `request.auth.uid` -> DENIED (`data.updatedBy == request.auth.uid`).
9. **Client Timestamp Forgery**: Verified owner sets `updatedAt` to a client-chosen past timestamp instead of `serverTimestamp()` -> DENIED (`data.updatedAt == request.time`).
10. **Orphaned Question Creation**: Verified owner attempts `create` on `/questions/q-orphan` with `examId: 'non-existent-exam'` -> DENIED (`existsAfter(/databases/$(database)/documents/examSets/$(incoming().examId))`).
11. **Privilege Escalation via `/admins`**: Non-owner student attempts `create` on `/admins/{theirUid}` with `{ uid: theirUid, role: 'owner' }` -> DENIED (`allow write: if false`).
12. **Blanket Unfiltered List / Private Doc Read**: Anonymous student attempts `list` on `/questions` without `where('visibility', '==', 'public')` or attempts `get` on `/admins/any-uid` -> DENIED (`resource.data.visibility == 'public'` and `/admins` isolation).
