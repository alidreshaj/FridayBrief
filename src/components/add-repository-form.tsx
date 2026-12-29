"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { addRepositoryAction, type RepositoryFormState } from "@/app/(app)/clients/actions";
import { field, secondaryButton } from "./styles";

export function AddRepositoryForm({ clientId, clientName }: { clientId: string; clientName: string }) {
  const [repo, setRepo] = useState("");
  const [state, send, pending] = useActionState(async (_: RepositoryFormState, formData: FormData) => {
    const result = await addRepositoryAction(clientId, formData);
    if (result.added) setRepo("");
    return result;
  }, {});

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => send(formData));
  }

  return (
    <details className="min-w-0 flex-1 basis-64">
      <summary className="flex min-h-11 w-fit cursor-pointer items-center underline underline-offset-4 hover:text-emerald">
        Add repository
      </summary>
      <form onSubmit={submit} noValidate className="mt-2 flex flex-wrap gap-3">
        <input
          name="repo"
          value={repo}
          onChange={(event) => setRepo(event.target.value)}
          aria-label={`Repository for ${clientName}`}
          aria-invalid={state.error ? true : undefined}
          placeholder="owner/repository"
          autoCapitalize="none"
          spellCheck={false}
          className={`${field} min-h-11 min-w-0 flex-1 basis-56 font-mono text-base`}
        />
        <button disabled={pending} className={secondaryButton}>
          {pending ? "Adding…" : "Add"}
        </button>
      </form>
      {state.error && (
        <p role="alert" className="mt-2 text-error">
          {state.error}
        </p>
      )}
      {state.added && (
        <p role="status" className="mt-2 text-emerald-ink">
          {state.added} is linked.
        </p>
      )}
    </details>
  );
}
