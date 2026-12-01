import assert from "node:assert/strict";
import {
  accountProgressCacheKey,
  captureGuestProgress,
  importGuestProgressForAccount,
  readAccountProgressCache,
  writeAccountProgressCache,
} from "../src/account-storage.js";

class MemoryStorage {
  constructor(entries = {}) { this.entries = new Map(Object.entries(entries)); }
  getItem(key) { return this.entries.has(key) ? this.entries.get(key) : null; }
  setItem(key, value) { this.entries.set(key, String(value)); }
  removeItem(key) { this.entries.delete(key); }
}

const USER_A = "11111111-1111-4111-8111-111111111111";
const USER_B = "22222222-2222-4222-8222-222222222222";
assert.notEqual(accountProgressCacheKey(USER_A), accountProgressCacheKey(USER_B));
assert.throws(() => accountProgressCacheKey(" "), /authenticated user ID/);

const storage = new MemoryStorage();
const progressA = {
  userName: "Amina", selected: "en", selectedDay: 12, xp: 360,
  done: { "en-1": true, "es-111": true, "fr-1": true },
};
const progressB = {
  userName: "Karim", selected: "it", selectedDay: 8, xp: 80,
  done: { "it-8": true },
};
assert.equal(writeAccountProgressCache(USER_A, progressA, storage), true);
assert.equal(writeAccountProgressCache(USER_B, progressB, storage), true);
assert.equal(readAccountProgressCache(USER_A, storage).userName, "Amina");
assert.equal(readAccountProgressCache(USER_A, storage).xp, 360);
assert.deepEqual(readAccountProgressCache(USER_A, storage).done, { "en-1": true });
assert.equal(readAccountProgressCache(USER_B, storage).userName, "Karim");
assert.equal(readAccountProgressCache(USER_B, storage).xp, 80);
assert.equal(writeAccountProgressCache(USER_A, [], storage), false);

const guestStorage = new MemoryStorage({
  hoya_user_name: JSON.stringify("  Guest Learner  "),
  hoya_selected_language: JSON.stringify("es"),
  hoya_selected_day: JSON.stringify(110),
  hoya_done: JSON.stringify({ "es-1": true, "es-111": true, "it-2": true }),
  hoya_xp: "245.9",
  hoya_exercise_progress: JSON.stringify({
    es: { questionIndex: 2, score: 4, answer: 1, validated: true, finished: false },
  }),
  hoya_exercise_xp_awarded: JSON.stringify({ es: true, fr: true }),
  hoya_activity_days: JSON.stringify(["2026-11-30", "2026-02-30", "2026-11-30"]),
});
const guestBefore = [...guestStorage.entries.entries()];
const captured = captureGuestProgress(guestStorage);
assert.equal(captured.userName, "Guest Learner");
assert.equal(captured.selected, "es");
assert.equal(captured.selectedDay, 110);
assert.equal(captured.xp, 245);
assert.deepEqual(captured.done, { "es-1": true, "it-2": true });
assert.deepEqual(captured.exerciseProgress, {
  es: { questionIndex: 2, score: 3, answer: 1, validated: true, finished: false },
});
assert.deepEqual(captured.exerciseXpAwarded, { es: true });
assert.deepEqual(captured.activityDays, ["2026-11-30"]);

assert.deepEqual(importGuestProgressForAccount(USER_A, { storage: guestStorage }), {
  imported: false,
  reason: "confirmation-required",
});
assert.equal(readAccountProgressCache(USER_A, guestStorage), null);
const imported = importGuestProgressForAccount(USER_A, { storage: guestStorage, confirmed: true });
assert.equal(imported.imported, true);
assert.deepEqual(readAccountProgressCache(USER_A, guestStorage), captured);
for (const [key, value] of guestBefore) {
  assert.equal(guestStorage.getItem(key), value, "guest key " + key + " must remain unchanged after copying");
}
assert.deepEqual(importGuestProgressForAccount(USER_A, { storage: guestStorage, confirmed: true }), {
  imported: false,
  reason: "account-cache-exists",
});

const malformed = new MemoryStorage({
  [accountProgressCacheKey(USER_A)]: "{invalid",
  [accountProgressCacheKey(USER_B)]: JSON.stringify({ version: 2, xp: 999 }),
});
assert.equal(readAccountProgressCache(USER_A, malformed), null);
assert.equal(readAccountProgressCache(USER_B, malformed), null);
assert.deepEqual(importGuestProgressForAccount(USER_A, { storage: malformed, confirmed: true }), {
  imported: false,
  reason: "account-cache-exists",
}, "a corrupt existing cache must not be overwritten automatically");

const unavailable = {
  getItem() { throw new Error("storage blocked"); },
  setItem() { throw new Error("storage blocked"); },
};
assert.equal(writeAccountProgressCache(USER_A, progressA, unavailable), false);
assert.deepEqual(importGuestProgressForAccount(USER_A, { storage: unavailable, confirmed: true }), {
  imported: false,
  reason: "storage-unavailable",
});
assert.throws(() => captureGuestProgress(null), /Local storage is unavailable/);

console.log("Account storage tests passed: per-user cache isolation, strict snapshot normalization, explicit guest import, no overwrite and storage-failure handling.");
