import { AuthClient } from '@supabase/auth-js';
import { PostgrestClient } from '@supabase/postgrest-js';

// Set these in .env.local (dev) and in Vercel → Settings → Environment Variables.
// The anon key is public by design: Row Level Security keeps each user's data private.
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/**
 * A slim Supabase client: only auth and table queries (no realtime/storage),
 * which keeps about 60 KB out of the app bundle. Same shape as supabase-js:
 * `supabase.auth.*` and `supabase.from(table)`.
 */
function createSlimClient(baseUrl, key) {
  const base = baseUrl.replace(/\/+$/, '');
  let projectRef = 'local';
  try {
    projectRef = new URL(base).hostname.split('.')[0];
  } catch {
    // Keep the default storage key
  }

  // New publishable keys (sb_publishable_…) are not JWTs and must not be sent as a
  // Bearer token; legacy anon keys (eyJ…) are, and older setups expect them there.
  const isLegacyJwtKey = key.startsWith('eyJ');
  const anonAuthHeader = isLegacyJwtKey ? { Authorization: `Bearer ${key}` } : {};

  const auth = new AuthClient({
    url: `${base}/auth/v1`,
    headers: { apikey: key, ...anonAuthHeader },
    storageKey: `sb-${projectRef}-auth-token`,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    flowType: 'implicit',
  });

  // Table requests carry the logged-in user's token so Row Level Security applies.
  const authedFetch = async (input, init = {}) => {
    const { data } = await auth.getSession();
    const headers = new Headers(init.headers);
    headers.set('apikey', key);
    const token = data.session?.access_token || (isLegacyJwtKey ? key : '');
    if (token) headers.set('Authorization', `Bearer ${token}`);
    else headers.delete('Authorization');
    return fetch(input, { ...init, headers });
  };
  const db = new PostgrestClient(`${base}/rest/v1`, {
    headers: { apikey: key },
    fetch: authedFetch,
  });

  return { auth, from: (table) => db.from(table) };
}

// Guard against the two values being swapped or the URL missing https://.
const validUrl = typeof url === 'string' && /^https?:\/\/[^/]+/.test(url.trim());
if (url && !validUrl) {
  console.error('VITE_SUPABASE_URL must be the project web address, e.g. https://abc.supabase.co');
}

export const supabase =
  validUrl && anonKey ? createSlimClient(url.trim(), anonKey.trim()) : null;

export const isAuthConfigured = Boolean(supabase);

/** Table holding one JSON blob of saved data per user (see supabase/schema.sql). */
export const USER_DATA_TABLE = 'user_data';
