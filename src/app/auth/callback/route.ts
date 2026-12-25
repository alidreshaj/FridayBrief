import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { completeSignIn } from "@/services/auth-service";

/** The user returns here from GitHub, with a one-time code if they agreed to sign in. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const signedIn = code !== null && (await completeSignIn(code));
  redirect(signedIn ? "/dashboard" : "/?error=sign-in");
}
