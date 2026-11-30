import { createClient } from '@supabase/supabase-js';

const env = import.meta.env ?? {};
const supabaseUrl = env.VITE_SUPABASE_URL;
const supabasePublishableKey = env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const ACCOUNT_PROGRESS_TABLE = 'hoya_account_progress_snapshots';
export const supabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

export const supabase = supabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

function requireSupabase() {
  if (!supabase) throw new Error('Supabase is not configured.');
  return supabase;
}

function requireUserId(userId) {
  if (typeof userId !== 'string' || !userId.trim()) {
    throw new TypeError('A valid authenticated user ID is required.');
  }
}

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

// Keep the account-progress query contract independently testable without credentials
// or a live Supabase project.
export function createAccountProgressApi(client) {
  function requireClient() {
    if (!client || typeof client.from !== 'function') {
      throw new Error('Supabase is not configured.');
    }
    return client;
  }

  return {
    async loadAccountProgress(userId) {
      requireUserId(userId);
      return requireClient()
        .from(ACCOUNT_PROGRESS_TABLE)
        .select('progress, updated_at')
        .eq('user_id', userId)
        .maybeSingle();
    },

    async saveAccountProgress(userId, progress) {
      requireUserId(userId);
      if (!isPlainRecord(progress)) {
        throw new TypeError('Account progress must be a plain object.');
      }
      return requireClient()
        .from(ACCOUNT_PROGRESS_TABLE)
        .upsert(
          { user_id: userId, progress, updated_at: new Date().toISOString() },
          { onConflict: 'user_id' },
        );
    },
  };
}

const accountProgressApi = createAccountProgressApi(supabase);

export async function signUpWithEmail(email, password) {
  return requireSupabase().auth.signUp({ email: email.trim(), password });
}

export async function signInWithEmail(email, password) {
  return requireSupabase().auth.signInWithPassword({ email: email.trim(), password });
}

export async function signOut() {
  return requireSupabase().auth.signOut();
}

export async function sendPasswordReset(email) {
  const client = requireSupabase();
  const options = typeof window !== 'undefined'
    ? { redirectTo: window.location.origin }
    : undefined;
  return client.auth.resetPasswordForEmail(email.trim(), options);
}

export async function updatePassword(password) {
  return requireSupabase().auth.updateUser({ password });
}

export async function getCurrentSession() {
  if (!supabase) return { data: { session: null }, error: null };
  return supabase.auth.getSession();
}

export function onAuthStateChange(callback) {
  if (typeof callback !== 'function') {
    throw new TypeError('An authentication callback is required.');
  }
  if (!supabase) return { data: { subscription: { unsubscribe() {} } } };
  return supabase.auth.onAuthStateChange(callback);
}

export async function loadAccountProgress(userId) {
  return accountProgressApi.loadAccountProgress(userId);
}

export async function saveAccountProgress(userId, progress) {
  return accountProgressApi.saveAccountProgress(userId, progress);
}
