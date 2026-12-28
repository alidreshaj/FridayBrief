"use client";

import { useActionState } from "react";
import { writeDraftAction } from "@/app/(app)/dashboard/actions";
import { secondaryButton } from "./styles";

/** Starts this week's report for one client and opens it. */
export function WriteDraft({ clientId, clientName }: { clientId: string; clientName: string }) {
  const [error, send, pending] = useActionState(writeDraftAction.bind(null, clientId), null);

  return (
    <form action={send} className="mt-3">
      <button disabled={pending} className={secondaryButton}>
        {pending ? "Writing…" : "Write draft"}
        <span className="sr-only"> for {clientName}</span>
      </button>
      {error && !pending && (
        <p role="alert" className="mt-2 text-error">
          {error}
        </p>
      )}
    </form>
  );
}
