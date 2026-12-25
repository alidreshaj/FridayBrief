import { createSupabaseClient } from "@/repositories/supabase-client";

/** The GitHub page where the user agrees to sign in, or null if it could not be prepared. */
export async function getGitHubSignInUrl(returnTo: string): Promise<string | null> {
  const supabase = await createSupabaseClient();
  const { data } = await supabase.auth.signInWithOAuth({
    provider: "github",
    options: { redirectTo: returnTo },
  });
  return data.url;
}

/** Exchanges the one-time code from the sign-in for a session. Returns false if it was refused. */
export async function completeSignIn(code: string): Promise<boolean> {
  const supabase = await createSupabaseClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  return !error;
}

/** Signs out on this device only. */
export async function signOut(): Promise<void> {
  const supabase = await createSupabaseClient();
  await supabase.auth.signOut({ scope: "local" });
}
