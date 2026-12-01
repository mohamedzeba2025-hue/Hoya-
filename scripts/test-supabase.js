import assert from "node:assert/strict";
import {
  ACCOUNT_PROGRESS_TABLE,
  createAccountProgressApi,
  getCurrentSession,
  loadAccountProgress,
  normalizeAccountProgressSnapshot,
  onAuthStateChange,
  saveAccountProgress,
  supabaseConfigured,
} from "../src/lib/supabase.js";

const USER_A = "11111111-1111-4111-8111-111111111111";
const USER_B = "22222222-2222-4222-8222-222222222222";

assert.equal(ACCOUNT_PROGRESS_TABLE, "hoya_account_progress_snapshots");
await assert.rejects(() => loadAccountProgress(""), /authenticated user ID/);
await assert.rejects(() => saveAccountProgress("", {}), /authenticated user ID/);
await assert.rejects(() => saveAccountProgress(USER_A, []), /plain object/);
await assert.rejects(() => saveAccountProgress(USER_A, null), /plain object/);
await assert.rejects(() => saveAccountProgress(USER_A, new Date()), /plain object/);

const normalized = normalizeAccountProgressSnapshot({
  userName: "  Ada  ",
  selected: "en",
  selectedDay: 110,
  done: {
    "en-1": true,
    "en-91": true,
    "es-110": true,
    "fr-1": true,
    "it-2": false,
  },
  xp: 245.9,
  exerciseProgress: {
    en: { questionIndex: 3, score: 5, answer: 2, validated: true, finished: false },
    es: { questionIndex: 1, score: 5, answer: 3, validated: false, finished: true },
    fr: { questionIndex: 1, score: 1, answer: 0, validated: true },
  },
  exerciseXpAwarded: { en: true, es: false, fr: true },
  activityDays: ["2026-11-29", "2026-02-30", "2026-11-29", "invalid"],
  unexpectedAdminFlag: true,
});
assert.deepEqual(normalized, {
  version: 1,
  userName: "Ada",
  selected: "en",
  selectedDay: 1,
  done: { "en-1": true, "es-110": true },
  xp: 245,
  exerciseProgress: {
    en: { questionIndex: 3, score: 4, answer: 2, validated: true, finished: false },
    es: { questionIndex: 1, score: 1, answer: null, validated: false, finished: false },
  },
  exerciseXpAwarded: { en: true },
  activityDays: ["2026-11-29"],
});

if (!supabaseConfigured) {
  const session = await getCurrentSession();
  assert.equal(session.data.session, null);
  const listener = onAuthStateChange(() => {});
  assert.equal(typeof listener.data.subscription.unsubscribe, "function");
  assert.doesNotThrow(() => listener.data.subscription.unsubscribe());
}

const calls = [];
let activeUserId = USER_A;
let authError = null;
const loadedSnapshot = {
  progress: {
    userName: "Amina",
    selected: "es",
    selectedDay: 110,
    xp: 240,
    done: { "es-1": true, "es-111": true },
  },
  updated_at: "2026-11-30T12:00:00.000Z",
};
const savedResult = { data: null, error: null };
const fakeClient = {
  auth: {
    async getUser() {
      return { data: { user: activeUserId ? { id: activeUserId } : null }, error: authError };
    },
  },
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
const loaded = await accountApi.loadAccountProgress(USER_A);
assert.deepEqual(loaded.data.progress, {
  version: 1,
  userName: "Amina",
  selected: "es",
  selectedDay: 110,
  done: { "es-1": true },
  xp: 240,
  exerciseProgress: {},
  exerciseXpAwarded: {},
  activityDays: [],
});
assert.equal(loaded.data.updated_at, loadedSnapshot.updated_at);
assert.deepEqual(calls.splice(0), [
  ["from", ACCOUNT_PROGRESS_TABLE],
  ["select", "progress, updated_at"],
  ["eq", "user_id", USER_A],
  ["maybeSingle"],
]);

const progress = {
  userName: "Amina",
  selected: "es",
  selectedDay: 110,
  xp: 240,
  done: { "es-1": true, "es-111": true },
};
const saved = await accountApi.saveAccountProgress(USER_A, progress);
assert.equal(saved, savedResult);
const saveCall = calls.find(([method]) => method === "upsert");
assert.ok(saveCall, "save must call upsert");
assert.equal(saveCall[1].user_id, USER_A);
assert.deepEqual(saveCall[1].progress, {
  version: 1,
  userName: "Amina",
  selected: "es",
  selectedDay: 110,
  done: { "es-1": true },
  xp: 240,
  exerciseProgress: {},
  exerciseXpAwarded: {},
  activityDays: [],
});
assert.ok(Number.isFinite(Date.parse(saveCall[1].updated_at)));
assert.deepEqual(saveCall[2], { onConflict: "user_id" });

calls.length = 0;
activeUserId = USER_B;
await assert.rejects(
  () => accountApi.loadAccountProgress(USER_A),
  /only available to the signed-in user/,
);
await assert.rejects(
  () => accountApi.saveAccountProgress(USER_A, progress),
  /only available to the signed-in user/,
);
assert.deepEqual(calls, [], "a different signed-in account must not issue snapshot queries");

const secondUserLoad = await accountApi.loadAccountProgress(USER_B);
assert.equal(secondUserLoad.data.progress.userName, "Amina");
assert.deepEqual(calls.filter(([method]) => method === "eq"), [
  ["eq", "user_id", USER_B],
]);

activeUserId = null;
await assert.rejects(
  () => accountApi.loadAccountProgress(USER_B),
  /only available to the signed-in user/,
);
activeUserId = USER_B;
authError = new Error("session verification failed");
await assert.rejects(
  () => accountApi.saveAccountProgress(USER_B, progress),
  /session verification failed/,
);

const unconfiguredApi = createAccountProgressApi(null);
await assert.rejects(
  () => unconfiguredApi.loadAccountProgress(USER_A),
  /Supabase is not configured/,
);
await assert.rejects(
  () => unconfiguredApi.saveAccountProgress(USER_A, {}),
  /Supabase is not configured/,
);

console.log("Supabase client tests passed: authenticated-user isolation, bounded snapshot validation, per-user reads/writes and unconfigured-mode fallback.");
