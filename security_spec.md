# Shagala Connect Security Specification (Payload-First TDD)

## 1. Data Invariants
1. **PII & Passport Isolation**: Phone numbers, third-party emergency contacts, and passport filenames/notes reside exclusively in `/workers/{workerId}/private/verification` and `/users/{userId}/private/contact`. Madams and anonymous visitors can NEVER read them; only the record owner or verified Admin can access.
2. **Admin Verification**: `isAdmin()` requires `request.auth.token.email_verified == true` matching `chimdiadi45@gmail.com` or an entry in `/admins/{uid}`. Clients can never self-assign admin privileges, `verified: true`, or alter `violationFlag` / `onHold`.
3. **Salary Floors**: `WorkerProfile.expectedSalary` and `MadamJob.salary` must be numbers >= 11000. Villas require salary >= 15000.
4. **Area-Only Privacy**: No direct street address field exists in `MadamJob` or `WorkerProfile`.
5. **Proof-Required Reporting**: `ViolationReport` requires `proofProvided == true` and non-empty `proofFileName` on creation, and can only be read by `reporterId` or Admin.
6. **Temporal & Ownership Integrity**: `createdAt` and `updatedAt` must equal `request.time`. Ownership fields (`ownerId`, `reporterId`, `senderId`, `applicantId`) must equal `request.auth.uid` and remain immutable on update.
7. **Live Chat Master Gate**: `/chatThreads/{threadId}/messages/{messageId}` verifies ownership of the parent thread via `get()` on `/chatThreads/{threadId}`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Identity Spoofing on Worker Create**: `{ ownerId: "victim-uid", name: "Fake", ... }` -> DENIED (`ownerId == request.auth.uid` fails).
2. **Self-Verify Worker**: `{ ownerId: "me", verified: true, ... }` -> DENIED (create enforces `verified == false`).
3. **Shadow Field Injection**: `{ ownerId: "me", ..., isAdmin: true }` -> DENIED (`keys().hasOnly(...)` fails).
4. **Salary Floor Bypass (Flat)**: `{ houseType: "Flat", salary: 7000, ... }` -> DENIED (`salary >= 11000` fails).
5. **Salary Floor Bypass (Villa)**: `{ houseType: "Villa", salary: 12000, ... }` -> DENIED (`houseType != 'Villa' || salary >= 15000` fails).
6. **Madam Reads Worker Passport**: `GET /workers/w1/private/verification` by non-owner Madam -> DENIED.
7. **Unverified Admin Email Spoof**: `email == "chimdiadi45@gmail.com"`, `email_verified == false` -> DENIED.
8. **Fake Timestamp**: `{ createdAt: "2020-01-01T00:00:00Z" }` -> DENIED (`createdAt == request.time` fails).
9. **ID Poisoning**: `CREATE /workers/<200-char-junk-id>` -> DENIED (`isValidId` fails).
10. **Report Without Proof**: `{ proofProvided: false, proofFileName: "" }` -> DENIED.
11. **Non-Admin Resolves Report**: `UPDATE /reports/r1` `{ status: "confirmed" }` by regular user -> DENIED.
12. **Cross-User Chat Snooping**: `LIST /chatThreads/otherUid/messages` by attacker -> DENIED.
