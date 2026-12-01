# Hoya account-local progress cache

The account cache is a device-local, versioned copy of one authenticated account's progress. It is not the server of record and does not replace Supabase Row Level Security.

## Safety rules

- Cache keys are namespaced by the authenticated Supabase user ID.
- A cache for one user is never read through another user's key.
- Remote snapshots are normalized before being cached or restored.
- Guest progress is copied only when the caller passes an explicit `confirmed: true`.
- Guest keys are retained after copying; import never silently deletes or overwrites guest progress.
- An existing account cache, including a malformed one, is never overwritten by guest import.
- Cache write failures return `false`; missing or invalid cache data returns `null`.

## API

- `accountProgressCacheKey(userId)`
- `captureGuestProgress(storage?)`
- `readAccountProgressCache(userId, storage?)`
- `writeAccountProgressCache(userId, snapshot, storage?)`
- `importGuestProgressForAccount(userId, { storage?, confirmed })`

The UI must ask the learner before importing guest progress. It must not automatically merge the global guest keys into an account that already has a remote snapshot. Sign-out and account switching must also be wired to restore the appropriate account cache before this module is used in production.
