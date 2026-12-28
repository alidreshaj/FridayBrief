import { createHash, timingSafeEqual } from "node:crypto";
import { writeScheduledDrafts } from "@/services/scheduled-drafts";

/**
 * Called every hour by a scheduler, never by a person. It writes the drafts of the users
 * who chose this hour. A second call in the same hour changes nothing.
 */
export async function GET(request: Request) {
  if (!isScheduler(request.headers.get("authorization"))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = readTime(request);
  if (Number.isNaN(now.getTime())) return Response.json({ error: "Invalid time" }, { status: 400 });

  const result = await writeScheduledDrafts(now);
  // An error status makes the scheduler show that something needs a look.
  return Response.json(result, { status: result.failed > 0 ? 500 : 200 });
}

/** The scheduler proves itself with a password that only it and the server know. */
function isScheduler(authorization: string | null): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret || !authorization) return false;
  // Comparing hashes takes equally long for every guess, so the time reveals nothing.
  return timingSafeEqual(hash(authorization), hash(`Bearer ${secret}`));
}

function hash(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

/** During development, "?at=2027-01-01T17:00" tries the job as if it were that time. */
function readTime(request: Request): Date {
  const at = new URL(request.url).searchParams.get("at");
  return at && process.env.NODE_ENV === "development" ? new Date(at) : new Date();
}
