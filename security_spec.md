# Frost Security Specification (Phase 0)

## Data Invariants
1. **Default-Deny Catch-All**: Any collection not explicitly declared is denied for all reads and writes.
2. **Strict Schema Blueprints**: Every `create` and `update` on `frostUsers`, `frostUserDirectory`, `frostInbox`, `subscriptionCodes`, and `hostedSites` passes through a standalone `isValid*()` helper checking exact keys (`hasAll` + `hasOnly`), types, numeric bounds, regex patterns, and `.size()` caps on every string.
3. **Path Variable Hardening**: Every single-document target (`get`, `create`, `update`, `delete`) validates document IDs via strict regex (`^[A-Z]{4}$`, `^[0-9]{4}$`, `^[a-z0-9\-]+$`, `^[a-zA-Z0-9_\-]+$`) with bounded length.
4. **Credential Isolation**: Recipient lookup for snowflake transfers uses `frostUserDirectory/{userId}` (which never stores `loginCode`).
5. **Immutable Identity & Timestamps**: `loginCode`, `userId`, `createdAt`, `code`, `tier`, `durationMs`, `recipientUserId`, `senderUserId`, `packAmount` cannot be mutated after creation.
6. **Terminal State Locking**: Once `frostInbox/{itemId}.claimed == true` or `subscriptionCodes/{code}.used == true`, no further updates are permitted.
7. **Temporal Integrity**: `createdAt` and `updatedAt` timestamps on Firestore-timestamped collections must equal `request.time`.

## Dirty Dozen Rejection Payloads
1. Shadow field injection (`isAdmin: true`) on `frostUsers/{loginCode}` create -> DENIED (`hasOnly`).
2. Oversized 10KB string injected into `frostUsers/{loginCode}.name` -> DENIED (`.size() <= 40`).
3. Invalid loginCode format (`abc1` or `TOOLONG`) -> DENIED (`^[A-Z]{4}$`).
4. Negative snowflake balance (`snowflakes: -500`) -> DENIED (`>= 0`).
5. Mutating immutable `loginCode` or `userId` on `frostUsers` update -> DENIED.
6. Sending an invalid pack denomination (`packAmount: 9999`) to `frostInbox` -> DENIED (`in [50, 100, 300, 500, 1000]`).
7. Re-claiming an already claimed inbox pack (`claimed: true -> false`) -> DENIED (terminal state lock).
8. Creating an inbox item with `claimed: true` initially -> DENIED.
9. Re-using an already redeemed `subscriptionCodes/{code}` (`used: true -> false`) -> DENIED (terminal state lock).
10. Modifying `subscriptionCodes/{code}.durationMs` or `tier` during redemption -> DENIED (`affectedKeys().hasOnly(['used', 'usedByUserId'])`).
11. Poisoned document ID (`../../../etc/passwd`) on `hostedSites/{siteName}` -> DENIED (`^[a-z0-9\-]+$`).
12. Overwriting an existing `hostedSites/{siteName}` document -> DENIED (`allow update: if false`).
