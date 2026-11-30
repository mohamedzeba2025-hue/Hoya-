import assert from "node:assert/strict";
import {
  ACCOUNT_PROGRESS_TABLE,
  createAccountProgressApi,
  getCurrentSession,
  loadAccountProgress,
  onAuthStateChange,
  saveAccountProgress,
  supabaseConfigured,
} from "../src/lib/supabase.js";

assert.equal(ACCOUNT_PROGRESS_TABLE, "hoya_account_progress_snapshots");
await assert.rejects(() => loadAccountProgress(""), /authenticated user ID/);
await assert.rejects(() => saveAccountProgress("", {}), /authenticated user ID/);
await assert.rejects(() => saveAccountProgress("user-id", []), /plain object/);
await assert.rejects(() => saveAccountProgress("user-id", null), /plain object/);
await assert.rejects(() => saveAccountProgress("user-id", new Date()), /plain object/);

if (!supabaseConfigured) {
  const session = await getCurrentSession();
  assert.equal(session.data.session, null);
  const listener = onAuthStateChange(() => {});
  assert.equal(typeof listener.data.subscription.unsubscribe, "function");
  assert.doesNotThrow(() => listener.data.subscription.unsubscribe());
}

const calls = [];
const loadedSnapshot = { progress: { xp: 240 }, updated_at: "2026-11-30T12:00:00.000Z" };
const savedResult = { data: null, error: null };
const fakeClient = {
  from(table) {
    calls.push(["from", table]);
    return {
      select(columns) {
        calls.push(["select", columns]);
        return {
          eq(column, value) {
            calls.push(["eq", column, value]);
            return {
              async maybeSingle() {
                calls.push(["maybeSingle"]);
                return { data: loadedSnapshot, error: null };
              },
            };
          },
        };
      },
      async upsert(payload, options) {
        calls.push(["upsert", payload, options]);
        return savedResult;
      },
    };
  },
};

const accountApi = createAccountProgressApi(fakeClient);
const loaded = await accountApi.loadAccountProgress("user-123");
assert.deepEqual(loaded, { data: loadedSnapshot, error: null });
assert.deepEqual(calls.splice(0), [
  ["from", ACCOUNT_PROGRESS_TABLE],
  ["select", "progress, updated_at"],
  ["eq", "user_id", "user-123"],
  ["maybeSingle"],
]);

const progress = { xp: 240, completedLessons: { "en-1": true } };
const saved = await accountApi.saveAccountProgress("user-123", progress);
assert.equal(saved, savedResult);
const saveCall = calls.find(([method]) => method === "upsert");
assert.ok(saveCall, "save must call upsert");
assert.equal(saveCall[1].user_id, "user-123");
assert.deepEqual(saveCall[1].progress, progress);
assert.ok(Number.isFinite(Date.parse(saveCall[1].updated_at)));
assert.deepEqual(saveCall[2], { onConflict: "user_id" });

const unconfiguredApi = createAccountProgressApi(null);
await assert.rejects(
  () => unconfiguredApi.loadAccountProgress("user-123"),
  /Supabase is not configured/,
);
await assert.rejects(
  () => unconfiguredApi.saveAccountProgress("user-123", {}),
  /Supabase is not configured/,
);

console.log("Supabase client tests passed: validation, per-user reads, snapshot upserts and unconfigured-mode fallback.");
