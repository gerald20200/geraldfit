import { createClient } from '@supabase/supabase-js';

const { SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY } = process.env;

export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY && SUPABASE_SERVICE_ROLE_KEY);

function assertSupabaseConfigured() {
  if (!supabaseConfigured) {
    throw new Error('Server configuration is incomplete. Set SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY in Vercel Environment Variables.');
  }
}

const projectUrl = (SUPABASE_URL || 'https://invalid.supabase.co').replace(/\/rest\/v1\/?$/, '');
const anonKey = SUPABASE_ANON_KEY || 'missing-anon-key';
const serviceRoleKey = SUPABASE_SERVICE_ROLE_KEY || 'missing-service-role-key';

export const supabaseAuth = createClient(projectUrl, anonKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

export const supabaseAdmin = createClient(projectUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

export { assertSupabaseConfigured };