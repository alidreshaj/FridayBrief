"use client";

import { useActionState } from "react";
import { getCommitsAction } from "@/app/(app)/dashboard/actions";
import { secondaryButton } from "./styles";

/** Reads this week's commits from GitHub and says what was found. */
export function GetCommits() {
  const [update, send, pending] = useActionState(getCommitsAction, null);

  return (
    <form action={send}>
      <button disabled={pending} className={secondaryButton}>
        {pending ? "Reading GitHub…" : "Get this week’s commits"}
      </button>
      {update && !pending && (
        <>
          {(update.added > 0 || update.errors.length === 0) && (
            <p role="status" className="mt-3 text-emerald-ink">
              {describeAdded(update.added)}
            </p>
          )}
          {update.errors.length > 0 && (
            <ul role="alert" className="mt-3 space-y-1.5 break-words text-error">
              {update.errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          )}
        </>
      )}
    </form>
  );
}

function describeAdded(added: number): string {
  if (added === 0) return "No new commits.";
  return added === 1 ? "1 new commit." : `${added} new commits.`;
}
