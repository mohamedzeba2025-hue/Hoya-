## 2026-11-25
- Added defensive parsing for locally persisted learner state in `src/storage.js`: validates course-completion keys, exercise progress, awarded-exercise flags, activity dates, profile name and XP before React state is initialized; storage access failures now fall back safely.
- Added `npm run test:storage` and wired it into Web CI, Android debug builds and signed Android release builds.
- GitHub Actions initially caught three defects in the new test/sanitizer implementation (a non-JSON fixture, over-escaped validation regexes, and clamping out-of-range exercise values). Each was corrected; the final run passed.
- Final verification on commit `fbb13d3`: Web CI #33 passed course/exercise validation, progress tests, storage tests and Vite build; Android APK #68 passed the same checks plus Capacitor sync, Gradle debug APK compilation and artifact upload (3.46 MB).
- No local build, signed release build, or physical-device test was performed.
- `npm install` reports 7 dependency vulnerabilities (4 moderate, 2 high, 1 critical); package-level audit and safe remediation remain outstanding.
- Supabase advisor still flags leaked-password protection as disabled. PR #2 remains open and non-mergeable; keep it isolated until its account-sync changes are reconciled with current main and verified end-to-end.

## 2026-11-24 (suite)
- Updated Web CI path filters so changes to `package-lock.json`, the Android debug workflow, or the signed Android release workflow also trigger validation and a web build.
- Confirmed after the workflow changes: Android debug build run #45379829395 succeeded, including course/exercise validation, Vite build, Capacitor sync, Gradle APK build, and artifact upload.
- Confirmed Web CI run #45380001100 succeeded, including course/exercise validation and Vite build.
- Debug APK workflow no longer publishes a version-tag release; signed APK/AAB publication remains owned by `release-android.yml`.
- No physical-device test or signed release build was performed in this run.

## 2026-11-24
- Removed the debug APK workflow's version-tag trigger and GitHub Release publishing step. The signed release workflow is now the sole workflow that publishes version-tag releases, preventing a race where a debug APK and signed APK/AAB both attempt to create the same GitHub Release.
- Reduced debug-build workflow permissions from `contents: write` to `contents: read`; artifact upload does not require repository write access.
- Verified before the change: latest main Web CI and Android debug APK runs both succeeded on commit `5bf0132`.
- Post-change validation: pending GitHub Actions runs. No physical-device test was performed.

## 2026-11-23
- Extracted the five-question exercise banks for English, Spanish and Italian into `src/exercises.js` to make them independently testable.
- Added `validate:exercises`: checks exact question count, nonempty prompts/choices, four choices per question, duplicate prompts/choices, and valid correct-answer indices.
- Added exercise validation to Web CI, Android debug builds and signed-release workflow. Android debug CI now also triggers on script changes.
- Local Node 22 validation passed for all three exercise banks (5 questions each, 4 unique options, correct-answer index in range). This is structural validation, not a linguistic or end-to-end test.

## 2026-11-22
- Fixed stale React state updates in lesson completion, lesson XP, exercise score, and exercise XP using functional setters.
- Reset the selected lesson and mini-quiz state when switching languages from either home or profile.
- Added a read-only GitHub Actions web CI workflow for PRs and main pushes: course-content validation + Vite build.
- Closed PR #3 as superseded; its progression fixes are now on main.
- Verified: Android debug APK workflow #57 succeeded; web CI #20 succeeded.
- Remaining: review/integrate the account-auth/progress-sync PR #2 carefully; configure leaked-password protection in Supabase Auth; perform real-device tests before release.

## 2026-11-21
- Course validator and Spanish lesson sequence improvements: web/Android build workflows #55 and #56 succeeded.
- Account/authentication and cloud-progress sync work remains in PR #2; its web CI #19 and Android build #2 succeeded on that branch, but it is not merged into main.

## 2026-11-26
- Fixed a streak-tracking bug: previously, a completed lesson or exercise only counted as an activity day when its one-time XP reward was awarded. Repeating already-completed learning now still records the day without granting duplicate XP.
- Added `recordActivityDay` in `src/progress.js`: validates the date-key shape, prevents same-day duplicates, and keeps at most 365 activity days.
- Added unit coverage in `scripts/test-progress.js` for first activity, same-day idempotency, invalid date input, and 365-day retention.
- Updated `src/main.jsx` to record activity on every successful lesson and completed exercise, independently of whether XP is awarded.
- Commits: `4ef2882` (activity helper), `1841ef3` (tests), `d763ff2` (app integration), `7ee0bc3` (date-regex correction).
- Two intermediate CI attempts failed because the initial date regex was over-escaped; corrected in `7ee0bc3`. Final Web CI run #45805546378 passed all content, exercise, progress, storage tests and Vite build. Final Android run #45805546475 passed the same checks, Capacitor sync, Gradle debug APK build and artifact upload (3,458,498 bytes).
- Supabase advisor check: no health findings; leaked-password protection remains disabled (security WARN); performance advisor reports 7 tables with multiple permissive RLS policies and 9 currently unused indexes. No database policy or index was changed in this run.
- PR #1 is 4 commits ahead / 28 behind main; PR #2 is 24 ahead / 28 behind. Both remain divergent and were not merged.
- No local build, signed release build, or physical-device test was performed.
- Next: audit dependency vulnerabilities, reconcile account-sync/auth branches with current main, and enable leaked-password protection after confirming the Auth configuration impact.


## 2026-11-26 (Actions runtime maintenance)
- Migrated GitHub Actions to current Node 24-compatible major releases: checkout v7, setup-node v7, setup-java v6, and upload-artifact v7.
- The previous successful CI logs showed Node.js 20 deprecation warnings for the old action majors; the updated action.yml files explicitly use Node 24.
- The Web CI and Android APK build will verify compatibility on this commit. No signed release was triggered.

## 2026-11-26 (Capacitor configuration cleanup)
- Removed the deprecated `bundledWebRuntime` option from `capacitor.config.json`; Capacitor 6 reports that the option is obsolete and safe to remove.
- Web CI and Android debug builds will verify the configuration change. The remaining Gradle flatDir and Android SDK XML warnings are upstream/toolchain warnings and were not altered here.


## 2026-11-27
- Inspected current `main` before changes: head `3b76dbb`; latest Web CI run #45822518139 and Android Debug run #45822518193 both completed successfully, including the full validation/build steps.
- Found a persistence UX gap in the real app: normal writes silently swallowed localStorage failures, and the profile reset called `removeItem` without a guard. A learner could believe progress was saved when the device denied storage.
- Added tested `writeStored` and `removeStored` helpers in `src/storage.js`; all progress/profile writes now use the safe helper, reset is guarded, and the app displays a clear warning if local persistence fails.
- Extended `scripts/test-storage.js` to cover successful JSON/XP writes, removals, unavailable storage, quota errors and malformed removal requests.
- Supabase read-only verification: the security migration from PR #1 is already reflected in the active database (private admin helper exists; public helper is absent; anon cannot execute admin/trigger helpers; authenticated users have only the `full_name` column UPDATE grant). Security advisor currently reports only leaked-password protection disabled. No database changes were made.
- Local clone/build was not possible in this run because the execution environment could not resolve `github.com`. Remote verification on commit `6fa35f1`: Web CI #45981983994 passed course/exercise validation, progress tests, storage tests and Vite build; Android Debug #45981983921 passed the same checks, Capacitor sync, Gradle `assembleDebug` (`BUILD SUCCESSFUL` in 1m 9s) and artifact upload (3,458,933 bytes).
- Next priorities: reconcile account-sync PR #2 without cross-account progress merging, establish a committed lockfile/reproducible dependency install, and enable leaked-password protection in Supabase Auth settings.


## 2026-11-28
- Inspected current `main` before changes: head `420020c7`; latest Web CI #46002830771 and Android Debug #46002830896 both passed. Confirmed the repository had no `package-lock.json`, so `npm install` could resolve different transitive versions on different builds.
- Added `.github/workflows/bootstrap-dependency-lock.yml` to generate and commit the npm lockfile from a GitHub runner, then verify a clean install and the app builds.
- Generated `package-lock.json` (lockfile v3, 178 package entries). GitHub runner verified `npm ci`, course/exercise validation, progress/storage tests, Vite build, Capacitor sync and Gradle `assembleDebug`. Bootstrap run #46136816566 succeeded and uploaded a 3,458,979-byte verification APK.
- Committed the lockfile in `25c28c1`. Updated Web CI, Android debug and signed-release workflows to use `npm ci --no-audit --no-fund`; added `package-lock.json` to the Web CI push path filter and updated local setup instructions in README. Commit: `1e23e7a`.
- Final verification on `1e23e7a`: Web CI #46136990507 passed all validators/tests and Vite build; Android Debug #46136990493 passed the same checks, Capacitor sync, Gradle APK build and artifact upload (3,458,977 bytes).
- Local npm lockfile generation timed out in this environment; the GitHub runner completed the generation and all verification successfully. No physical-device test or signed Android release build was performed.
- Next: run a dependency security audit against the committed lockfile, inspect the remaining npm advisories before upgrading packages, and continue reconciling Supabase account-sync work with current `main`.

## 2026-11-29 (dependency security and Capacitor 8)
- Inspected current `main` at `4a7366a`, recent Web/Android runs, and the failed dependency audit #46145964076. That audit reported 1 critical, 2 high and 4 moderate findings, including vulnerable `tar` under Capacitor CLI 6.2.4 and vulnerable Vite 6.0.5/esbuild.
- Upgraded `@capacitor/core`, `@capacitor/android` and `@capacitor/cli` together to 8.6.3; upgraded Vite to 6.4.6; declared Node.js >=22 and aligned Android build/release/bootstrap workflows to Java 21.
- Regenerated lockfile v3 on GitHub Actions (182 package entries). Verified `npm ci`, all course/exercise validators, progress and storage tests, Vite build, Capacitor Android add/sync, Gradle debug APK build and artifact upload on the migration branch.
- PR #4 passed Web CI #46251676608 and dependency audit #46251676576; the audit reported 0 critical, 0 high, 0 moderate and 0 low vulnerabilities. Merged to `main` as squash commit `0b3fcd4`.
- Post-merge verification: Web CI #46251751002 passed; dependency audit #46251750974 passed with 0 vulnerabilities; Android Debug #46251750992 passed all validators/tests, Vite build, Capacitor add/sync, Java 21 setup, Gradle APK compilation and artifact upload.
- Android artifact: [Hoya-APK from run #46251750992](https://github.com/mohamedzeba2025-hue/Hoya-/actions/runs/46251750992). Separate bootstrap verification run #46251751005 also completed successfully; it regenerated/checked the lockfile and passed the Android debug build.
- No signed release APK/AAB or physical-device test was performed. Capacitor 8 raises the Android minimum to API 24; validate the intended device range and run an actual device test before public distribution.
- PR #1 and PR #2 remain separate and were not merged as part of this dependency update. Account/cloud-sync integration remains a distinct task.

## 2026-11-29 (release security gate)
- Inspected `main` at `0b3fcd4`, verified post-migration Web CI #50, Android Debug #84 and dependency audit #3 all succeeded. The audit job log explicitly reported 0 critical, 0 high, 0 moderate and 0 low vulnerabilities; Android Debug completed Capacitor sync, Gradle `assembleDebug` and APK artifact upload (3,849,695 bytes).
- Added an explicit `npm audit --audit-level=low` gate to the signed Android release workflow, so even low-severity advisories block signed APK/AAB publication. Commit: `56477bf`.
- Tightened the recurring dependency audit to fail for any reported low-or-higher vulnerability, and made both the security audit and Web CI workflows run when the Android release workflow changes. Commits: `75b6695`, `1a78567`, `4e2d840`.
- Verification after workflow changes: Web CI #51 passed `npm ci`, all course/exercise/progress/storage checks and Vite 6.4.6 production build (1.11s); security audit #5 passed with zero vulnerabilities. GitHub accepted and executed the updated workflows.
- Android Debug #84 was successful on the same application/dependency commit immediately before the workflow-only changes; no application source or dependency files changed afterward.
- Signed release workflow was not dispatched because this connector cannot invoke workflow_dispatch. Keystore secret presence and signed APK/AAB output remain unverified. No physical-device test was performed.
- PR #1 and PR #2 remain open and non-mergeable; neither was modified or merged.
- Next: inspect and safely reconcile Supabase/auth PRs against the current main; separately validate signed APK/AAB when the owner-configured signing secrets are available.


## 2026-11-30 (Supabase progress table and migration alignment)
- Re-inspected `main` at `98576c1`, recent Web CI, dependency audit, Android Debug run, open PRs and the connected Supabase project before editing.
- Confirmed the live database has 13 public tables with RLS enabled. `public.hoya_user_progress` is a per-lesson table (no `progress` JSON column and no unique constraint on `user_id` alone); account snapshots belong in `public.hoya_account_progress_snapshots`, keyed by `user_id` with a `progress` JSONB column and own-user RLS policies.
- Fixed `src/lib/supabase.js` to use the actual account snapshot table, validate user IDs and progress payloads, and expose session, auth-state, password-reset and password-update helpers for the upcoming account UI. The frontend still uses local progress only; full account UI/synchronization is not yet integrated.
- Added a Node regression test for the snapshot table mapping, input validation and no-configuration fallback; wired it into Web CI, Android Debug and signed Android Release checks.
- Restored the four exact migration scripts recorded in `supabase_migrations.schema_migrations`: initial Hoya learning tables, auth hardening, account progress snapshots and foreign-key indexes. Removed the old unrecorded `001_hoya_user_progress.sql`, which described an incompatible table shape and was absent from the live migration history.
- Important remaining deployment gap: live `profiles`, `courses`, `lessons`, `enrollments` and `lesson_progress` tables exist outside those four recorded migration scripts. The auth-hardening migration references them. A complete clean-project baseline must be reconstructed before claiming a fresh Supabase project can be provisioned from repository migrations alone.
- Latest pre-change checks: Web CI #46263423847 and dependency audit #46263405279 succeeded; Android Debug #46251750992 succeeded on the application/dependency commit. Later commits were workflow/documentation-only. New Web/Android checks will run against this change.
- Supabase security advisor currently reports leaked-password protection disabled; performance advisor reports 7 tables with multiple permissive policies and 9 unused indexes. No live database DDL or policy changes were made in this run.
- PR #1 (4 commits ahead, 56 behind) and PR #2 (24 ahead, 56 behind) remain divergent and were not merged. No signed Android release or physical-device test was performed.


## 2026-11-30 (Supabase client verification results)
- Initial Web CI #46410519928 and Android Debug #46410519839 exposed a test-only mistake: the new test used synchronous `assert.throws` for async functions. The application code and earlier checks passed; the test was corrected to use `await assert.rejects`. Fix commit: [16169b9](https://github.com/mohamedzeba2025-hue/Hoya-/commit/16169b9e0ec169f2bec0c3ce9dbc8738859e9e18).
- Final Web CI #46410601532 passed dependency installation, course and exercise validation, progress/storage/Supabase client tests and Vite production build.
- Final Android Debug #46410601472 passed all validators/tests, Vite build, Capacitor add/sync, Java 21 setup, Gradle `assembleDebug` and APK artifact upload. Artifact size: 3,849,698 bytes.
- Dependency audit #46410520082 passed. The final source head is `16169b9e`; the preceding commit `8ddce27` contains the main migration/client changes, while `16169b9` fixes only the async regression test.
- No live Supabase DDL was run. The account snapshot client helpers are now schema-correct, but the login UI and safe multi-account progress hydration/merge are still not integrated into `src/main.jsx`. No Supabase end-to-end account sync, signed APK/AAB release or physical-device test was performed.

## 2026-12-01 (account snapshot isolation and validation)
- Re-inspected main at d58799a, the latest Web CI #55, Android Debug #88 and dependency audit #7 (all successful), plus open PRs #1 and #2. Both PRs remain open and non-mergeable; PR #2's old sync diff merges global local progress into the remote snapshot, so it was not merged because that can mix data between accounts.
- Hardened src/lib/supabase.js: account snapshot reads and writes now verify the active Supabase user with auth.getUser() and reject a user ID that does not match the signed-in account before issuing a table query.
- Added a strict, versioned snapshot normalizer. Remote progress is limited to known fields, valid lesson IDs for the three published course lengths, bounded XP and quiz state, valid calendar dates (maximum 365), and a valid selected language/day. Unknown or malformed fields are discarded.
- Expanded scripts/test-supabase.js to cover two distinct user IDs, mismatched-session rejection before any database query, unauthenticated access, auth verification errors, and malformed snapshot normalization.
- First Web CI #56 and Android Debug #89 failed in the new test because empty user IDs were checked after the unconfigured-client guard. Corrected validation order in commit 75b26bb.
- Web CI #58 on 75b26bb passed: course/exercise validators, progress/storage tests, Supabase account-client tests, and Vite production build.
- Android Debug #91 on 75b26bb completed successfully: all validators/tests, Vite build, Capacitor add/sync, Java 21 setup, Gradle assembleDebug and APK artifact upload passed. Artifact size: 3,849,702 bytes; SHA-256: b30c2f6bf00cb9ae343e74fad0bc42caf5fd0109399ee6f7e366f1f8c628449c.
- No Supabase database DDL was run. This is client-side defense in depth; RLS remains the authoritative data boundary. The account UI and full sync lifecycle are still not integrated in src/main.jsx.
- No local build or physical-device test was performed. No signed Android release APK/AAB was produced.
- Next: integrate authentication with user-scoped local caches and explicit guest-progress import. Never merge guest/global progress into an existing account automatically; preserve per-user isolation across sign-in/sign-out.
