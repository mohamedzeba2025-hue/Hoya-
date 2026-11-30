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
await assert.rejects(() => loadAccountProgress(""), /authenticated user ID/);
await assert.rejects(() => saveAccountProgress("", {}), /authenticated user ID/);
await assert.rejects(() => saveAccountProgress("user-id", []), /plain object/);
await assert.rejects(() => saveAccountProgress("user-id", null), /plain object/);

if (!supabaseConfigured) {
  const session = await getCurrentSession();
  assert.equal(session.data.session, null);
  const listener = onAuthStateChange(() => {});
  assert.equal(typeof listener.data.subscription.unsubscribe, "function");
  assert.doesNotThrow(() => listener.data.subscription.unsubscribe());
}

console.log("Supabase client tests passed: snapshot table mapping, input guards and unconfigured-mode fallback.");
