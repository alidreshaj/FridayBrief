"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getGitHubSignInUrl, signOut } from "@/services/auth-service";
import { getOrigin } from "./origin";

export async function signInAction() {
  const url = await getGitHubSignInUrl(`${await getOrigin()}/auth/callback`);
  redirect(url ?? "/?error=sign-in");
}

export async function signOutAction() {
  await signOut();
  // Forget the pages the browser has kept, so nothing stays visible after signing out.
  revalidatePath("/", "layout");
  redirect("/");
}
