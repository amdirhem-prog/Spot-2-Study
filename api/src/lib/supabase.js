
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRoleKey) {
  console.error("[config] Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in env");
  process.exit(1);
}

// Service-role client for trusted backend.
export const supabase = createClient(url, serviceRoleKey, {
  auth: { persistSession: false },
});

// Short-lived client for password sign-in. Signing in on the shared client would
// replace its service-role key with the student's token, so each sign-in gets its own.
export function createAuthClient() {
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
