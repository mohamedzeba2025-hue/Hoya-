import { normalizeAccountProgressSnapshot } from "./lib/supabase.js";
import { readStored, readStoredXP } from "./storage.js";

const ACCOUNT_CACHE_PREFIX = "hoya_account_progress_v1:";

function requireUserId(userId) {
  if (typeof userId !== "string" || !userId.trim()) {
    throw new TypeError("A valid authenticated user ID is required.");
  }
  return userId.trim();
}

function resolveStorage(storage) {
  return storage === undefined ? globalThis.localStorage : storage;
}

function isPlainRecord(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

export function accountProgressCacheKey(userId) {
  return ACCOUNT_CACHE_PREFIX + encodeURIComponent(requireUserId(userId));
}

export function captureGuestProgress(storage) {
  const target = resolveStorage(storage);
  if (!target || typeof target.getItem !== "function") {
    throw new Error("Local storage is unavailable.");
  }

  return normalizeAccountProgressSnapshot({
    userName: readStored("hoya_user_name", "Apprenant Hoya", target),
    selected: readStored("hoya_selected_language", "es", target),
    selectedDay: readStored("hoya_selected_day", 1, target),
    done: readStored("hoya_done", {}, target),
    xp: readStoredXP(120, target),
    exerciseProgress: readStored("hoya_exercise_progress", {}, target),
    exerciseXpAwarded: readStored("hoya_exercise_xp_awarded", {}, target),
    activityDays: readStored("hoya_activity_days", [], target),
  });
}

export function readAccountProgressCache(userId, storage) {
  const key = accountProgressCacheKey(userId);
  try {
    const target = resolveStorage(storage);
    if (!target || typeof target.getItem !== "function") return null;
    const raw = target.getItem(key);
    if (raw === null || raw === undefined) return null;
    const parsed = JSON.parse(raw);
    if (!isPlainRecord(parsed) || parsed.version !== 1) return null;
    return normalizeAccountProgressSnapshot(parsed);
  } catch {
    return null;
  }
}

export function writeAccountProgressCache(userId, snapshot, storage) {
  const key = accountProgressCacheKey(userId);
  if (!isPlainRecord(snapshot)) return false;
  try {
    const target = resolveStorage(storage);
    if (!target || typeof target.setItem !== "function") return false;
    const normalized = normalizeAccountProgressSnapshot(snapshot);
    target.setItem(key, JSON.stringify(normalized));
    return true;
  } catch {
    return false;
  }
}

// Guest data is copied only after explicit confirmation and never overwrites
// an existing per-account cache. The original guest keys are deliberately retained.
export function importGuestProgressForAccount(userId, { storage, confirmed = false } = {}) {
  const key = accountProgressCacheKey(userId);
  if (confirmed !== true) {
    return { imported: false, reason: "confirmation-required" };
  }

  try {
    const target = resolveStorage(storage);
    if (!target || typeof target.getItem !== "function" || typeof target.setItem !== "function") {
      return { imported: false, reason: "storage-unavailable" };
    }
    if (target.getItem(key) !== null) {
      return { imported: false, reason: "account-cache-exists" };
    }

    const snapshot = captureGuestProgress(target);
    if (!writeAccountProgressCache(userId, snapshot, target)) {
      return { imported: false, reason: "storage-unavailable" };
    }
    return { imported: true, snapshot };
  } catch {
    return { imported: false, reason: "storage-unavailable" };
  }
}
