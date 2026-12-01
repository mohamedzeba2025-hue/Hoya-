import { createClient } from '@supabase/supabase-js';
import { COURSE_DAY_LIMITS, isValidLessonKey } from '../course-rules.js';
import { isValidDateKey } from '../date.js';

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

function boundedInteger(value, minimum, maximum, fallback) {
  return Number.isInteger(value) && value >= minimum && value <= maximum ? value : fallback;
}

function normalizeExerciseProgress(value) {
  if (!isPlainRecord(value)) return {};
  const result = {};

  for (const language of Object.keys(COURSE_DAY_LIMITS)) {
    const exercise = value[language];
    if (!isPlainRecord(exercise)) continue;

    const questionIndex = boundedInteger(exercise.questionIndex, 0, 4, 0);
    const answer = boundedInteger(exercise.answer, 0, 3, null);
    const validated = exercise.validated === true && answer !== null;
    const answeredQuestions = Math.min(5, questionIndex + (validated ? 1 : 0));

    result[language] = {
      questionIndex,
      score: Math.min(answeredQuestions, boundedInteger(exercise.score, 0, 5, 0)),
      answer: validated ? answer : null,
      validated,
      finished: exercise.finished === true && questionIndex === 4 && validated,
    };
  }

  return result;
}

// Treat the database snapshot as untrusted input. Only fields and values understood
// by this app version are allowed back into the learning state.
export function normalizeAccountProgressSnapshot(value) {
  const source = isPlainRecord(value) ? value : {};
  const selected = Object.hasOwn(COURSE_DAY_LIMITS, source.selected) ? source.selected : 'es';
  const done = isPlainRecord(source.done)
    ? Object.fromEntries(
        Object.entries(source.done).filter(([lessonKey, completed]) =>
          isValidLessonKey(lessonKey) && completed === true
        )
      )
    : {};
  const exerciseXpAwarded = isPlainRecord(source.exerciseXpAwarded)
    ? Object.fromEntries(
        Object.entries(source.exerciseXpAwarded).filter(([language, awarded]) =>
          Object.hasOwn(COURSE_DAY_LIMITS, language) && awarded === true
        )
      )
    : {};
  const activityDays = Array.isArray(source.activityDays)
    ? [...new Set(source.activityDays.filter(isValidDateKey))].sort().slice(-365)
    : [];
  const rawXp = typeof source.xp === 'number' && Number.isFinite(source.xp) && source.xp >= 0
    ? Math.min(Number.MAX_SAFE_INTEGER, Math.trunc(source.xp))
    : 120;

  return {
    version: 1,
    userName: typeof source.userName === 'string'
      ? source.userName.trim().slice(0, 40) || 'Apprenant Hoya'
      : 'Apprenant Hoya',
    selected,
    selectedDay: boundedInteger(source.selectedDay, 1, COURSE_DAY_LIMITS[selected], 1),
    done,
    xp: rawXp,
    exerciseProgress: normalizeExerciseProgress(source.exerciseProgress),
    exerciseXpAwarded,
    activityDays,
  };
}

async function requireActiveUser(client, userId) {
  requireUserId(userId);
  if (typeof client.auth?.getUser !== 'function') {
    throw new Error('An authenticated Supabase session is required.');
  }

  const { data, error } = await client.auth.getUser();
  if (error) throw error;
  if (!data?.user?.id || data.user.id !== userId) {
    throw new Error('Account progress is only available to the signed-in user.');
  }
  return client;
}

// Keep the account-progress query contract independently testable without
// credentials or a live Supabase project.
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
      const activeClient = await requireActiveUser(requireClient(), userId);
      const result = await activeClient
        .from(ACCOUNT_PROGRESS_TABLE)
        .select('progress, updated_at')
        .eq('user_id', userId)
        .maybeSingle();

      if (result.error || !result.data) return result;
      return {
        ...result,
        data: {
          ...result.data,
          progress: normalizeAccountProgressSnapshot(result.data.progress),
        },
      };
    },

    async saveAccountProgress(userId, progress) {
      requireUserId(userId);
      if (!isPlainRecord(progress)) {
        throw new TypeError('Account progress must be a plain object.');
      }

      const safeProgress = normalizeAccountProgressSnapshot(progress);
      const activeClient = await requireActiveUser(requireClient(), userId);
      return activeClient
        .from(ACCOUNT_PROGRESS_TABLE)
        .upsert(
          { user_id: userId, progress: safeProgress, updated_at: new Date().toISOString() },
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
