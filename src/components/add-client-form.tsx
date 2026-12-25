"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { addClientAction, type ClientFormState } from "@/app/(app)/clients/actions";
import { findLanguage, LANGUAGES } from "@/types/languages";
import { field, primaryButton } from "./styles";

export function AddClientForm() {
  const [name, setName] = useState("");
  const [language, setLanguage] = useState("");
  const [state, send, pending] = useActionState(async (_: ClientFormState, formData: FormData) => {
    const result = await addClientAction(formData);
    if (result.added) {
      setName("");
      setLanguage("");
    }
    return result;
  }, {});

  // Submitting this way stops React from resetting the fields after the action.
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => send(formData));
  }

  const selected = findLanguage(language);

  return (
    <form
      onSubmit={submit}
      noValidate
      className="flex flex-col gap-6 rounded-[3px] bg-sheet px-6 py-7 shadow-sheet md:p-10"
    >
      <h2 className="font-serif text-3xl tracking-tight">Add client</h2>

      <label className="block font-medium">
        Name
        <input
          name="name"
          autoComplete="organization"
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-invalid={state.errors?.name ? true : undefined}
          className={`${field} mt-2 min-h-13 text-[17px]`}
        />
        {state.errors?.name && (
          <span role="alert" className="mt-2 block font-normal text-error">
            {state.errors.name}
          </span>
        )}
      </label>

      <fieldset>
        <legend className="mb-1 font-medium">Report language</legend>
        {LANGUAGES.map((option) => (
          <label key={option.code} className="flex min-h-12 cursor-pointer items-center gap-3.5 border-b border-hover text-base">
            <input
              type="radio"
              name="language"
              value={option.code}
              checked={language === option.code}
              onChange={() => setLanguage(option.code)}
              className="size-5 accent-emerald"
            />
            {option.name}
            <span lang={option.code} className="ml-auto font-serif text-lg text-ink-soft italic">
              {option.ownName}
            </span>
          </label>
        ))}
        {state.errors?.language && (
          <p role="alert" className="mt-2 font-medium text-error">
            {state.errors.language}
          </p>
        )}
      </fieldset>

      {selected && (
        <div className="border-t border-line pt-4">
          <p className="font-mono text-[13px] text-ink-muted">fix payment timeout</p>
          <p lang={selected.code} className="mt-1.5 font-serif text-xl leading-snug">
            {selected.sample}
          </p>
        </div>
      )}

      {state.added && (
        <p role="status" className="rounded bg-emerald-tint px-4 py-3 text-base break-words text-emerald-ink">
          <strong>{state.added}</strong> is added. Add a repository to include them next Friday.
        </p>
      )}

      <button disabled={pending} className={primaryButton}>
        {pending ? "Adding…" : "Add client"}
      </button>
    </form>
  );
}
