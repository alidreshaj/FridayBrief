"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { submitReportAction, type ReportFormState } from "@/app/(app)/reports/[id]/actions";
import type { Commit, Report } from "@/types/models";
import { CommitList } from "./commit-list";
import { ReportSheet, SectionTitle, SheetRow } from "./report-sheet";
import { field, primaryButton, secondaryButton } from "./styles";

type Props = {
  report: Report;
  /** Commits of each section, in the same order as the sections. */
  commits: Commit[][];
  clientName: string;
  language: string;
  languageName: string;
};

export function ReportEditor({ report, commits, clientName, language, languageName }: Props) {
  const [summary, setSummary] = useState(report.content.summary);
  const [points, setPoints] = useState(() => report.content.sections.map((section) => section.items.join("\n")));
  const [changed, setChanged] = useState(false);
  const [state, send, pending] = useActionState(async (_: ReportFormState, formData: FormData) => {
    const result = await submitReportAction(report.id, formData);
    setChanged(false);
    return result;
  }, {});

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Passing the clicked button adds its name and value ("intent") to the form data.
    const button = (event.nativeEvent as SubmitEvent).submitter;
    const formData = new FormData(event.currentTarget, button);
    startTransition(() => send(formData));
  }

  const { errors } = state;

  return (
    <form
      onSubmit={submit}
      onChange={() => setChanged(true)}
      noValidate
      className="grid gap-12 xl:grid-cols-[minmax(0,1fr)_18.5rem] xl:gap-14"
    >
      <ReportSheet title={`Report in ${languageName}`} weekStart={report.weekStart} status={report.status}>
        <SheetRow>
          <label className="block">
            <span className="mb-2 block font-medium">Summary</span>
            <textarea
              name="summary"
              lang={language}
              rows={3}
              readOnly={pending}
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              aria-invalid={errors?.summary ? true : undefined}
              className={`${field} field-sizing-content py-3 font-serif text-2xl leading-snug tracking-tight md:text-[28px]`}
            />
            <FieldError text={errors?.summary} />
          </label>
        </SheetRow>

        {report.content.sections.map((section, index) => (
          <SheetRow key={section.title} margin={<CommitList commits={commits[index]} />}>
            <label className="block">
              <span className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4">
                <SectionTitle>{section.title}</SectionTitle>
                <span className="text-sm text-ink-muted">One point per line</span>
              </span>
              <textarea
                name="points"
                lang={language}
                rows={3}
                readOnly={pending}
                value={points[index]}
                onChange={(event) => setPoints(points.map((text, i) => (i === index ? event.target.value : text)))}
                aria-invalid={errors?.sections?.[index] ? true : undefined}
                className={`${field} field-sizing-content py-3 font-serif text-xl`}
              />
              <FieldError text={errors?.sections?.[index]} />
            </label>
          </SheetRow>
        ))}
      </ReportSheet>

      <aside className="flex flex-col gap-3.5 self-start xl:sticky xl:top-6">
        <h2 className="font-serif text-[25px] tracking-tight">Ready to approve?</h2>
        <p className="text-ink-soft">
          Write in {languageName}, in words {clientName} understands.
        </p>
        <p className="text-ink-soft">Approving locks the report and creates a link for {clientName}.</p>
        {errors?.message && (
          <p role="alert" className="font-medium text-error">
            {errors.message}
          </p>
        )}
        <button name="intent" value="approve" disabled={pending} className={`${primaryButton} mt-2`}>
          Approve
        </button>
        <button name="intent" value="save" disabled={pending} className={`${secondaryButton} min-h-13`}>
          Save draft
        </button>
        <p role="status" className="min-h-6 text-ink-soft">
          {pending ? "Saving…" : changed ? "You have unsaved changes." : state.saved ? "Draft saved." : null}
        </p>
      </aside>
    </form>
  );
}

function FieldError({ text }: { text?: string | null }) {
  if (!text) return null;
  return (
    <span role="alert" className="mt-2 block font-medium text-error">
      {text}
    </span>
  );
}
