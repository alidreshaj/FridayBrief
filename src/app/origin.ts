import { headers } from "next/headers";

/** The address the app is open at, for example "http://localhost:3000". */
export async function getOrigin(): Promise<string> {
  const requestHeaders = await headers();
  return `${requestHeaders.get("x-forwarded-proto") ?? "http"}://${requestHeaders.get("host")}`;
}
