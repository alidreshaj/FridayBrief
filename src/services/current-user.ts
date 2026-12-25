import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { createSupabaseClient } from "@/repositories/supabase-client";

export type CurrentUser = { id: string; name: string };

/** The signed-in user, or null. cache() checks the session only once while a page renders. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  // A session depends on the current time, so wait for a real request.
  await connection();
  const supabase = await createSupabaseClient();
  // getClaims() verifies the session. getSession() would trust whatever the cookie says.
  const { data } = await supabase.auth.getClaims();
  if (!data) return null;

  const { sub, email, user_metadata: profile } = data.claims;
  return { id: sub, name: profile?.full_name || profile?.user_name || email || "Account" };
});

/**
 * The owner of the data to show. Without a signed-in user it goes to the sign-in screen,
 * so no service returns data to a visitor, even if src/proxy.ts lets a request through.
 */
export async function getCurrentUserId(): Promise<string> {
  if (!(await getCurrentUser())) redirect("/");
  // The sample data belongs to "user-1". This becomes the real id together with the real data.
  return "user-1";
}
