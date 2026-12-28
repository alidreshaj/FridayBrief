import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Runs before the developer's screens. It renews the session, sends visitors to the
 * sign-in screen, and sends signed-in users from there to the dashboard.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      // Called when the session was renewed: the page and the browser both need the new cookies.
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));
      },
    },
  });
  const { data } = await supabase.auth.getClaims();

  const isSignedIn = data !== null;
  const isSignInScreen = request.nextUrl.pathname === "/";
  if (isSignedIn && isSignInScreen) return redirectTo("/dashboard", request, response);
  if (!isSignedIn && !isSignInScreen) return redirectTo("/", request, response);
  return response;
}

/** Redirects without losing the cookies of a renewed session. */
function redirectTo(path: string, request: NextRequest, response: NextResponse) {
  const redirect = NextResponse.redirect(new URL(path, request.url), 303);
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  redirect.headers.set("Cache-Control", "private, no-store");
  return redirect;
}

// The client page (/r/...) is not listed: clients have no account.
export const config = {
  matcher: ["/", "/dashboard/:path*", "/clients/:path*", "/reports/:path*", "/schedule/:path*"],
};
