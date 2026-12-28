import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

/** Connects to Supabase as the signed-in user. Create a new one per request: it reads that request's cookies. */
export async function createSupabaseClient() {
  const cookieStore = await cookies();

  return createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Pages cannot set cookies, only Server Actions and Route Handlers can.
          // Nothing is lost: src/proxy.ts has already renewed the session.
        }
      },
    },
  });
}

/**
 * Connects as the scheduled job, which works for all users while nobody is signed in.
 * Row Level Security does not apply to the secret key, so only src/services/scheduled-drafts.ts may use it.
 */
export function createJobClient() {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Connects as a visitor who is not signed in, whoever opens the page. */
export function createVisitorClient() {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
