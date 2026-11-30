import assert from "node:assert/strict";
import {
  ACCOUNT_PROGRESS_TABLE,
  getCurrentSession,
  loadAccountProgress,
  onAuthStateChange,
  saveAccountProgress,
  supabaseConfigured,
} from "../src/lib/supabase.js";

assert.equal(ACCOUNT_PROGRESS_TABLE, "hoya_account_progress_snapshots");
assert.throws(() => loadAccountProgress(""), /authenticated user ID/);
assert.throws(() => saveAccountProgress("", {}), /authenticated user ID/);
assert.throws(() => saveAccountProgress("user-id", []), /plain object/);
assert.throws(() => saveAccountProgress("user-id", null), /plain object/);

if (!supabaseConfigured) {
  const session = await getCurrentSession();
  assert.equal(session.data.session, null);
  const listener = onAuthStateChange(() => {});
  assert.equal(typeof listener.data.subscription.unsubscribe, "function");
  assert.doesNotThrow(() => listener.data.subscription.unsubscribe());
}

console.log("Supabase client tests passed: snapshot table mapping, input guards and unconfigured-mode fallback.");
