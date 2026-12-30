"use client";

import { useOptimistic, useState, useTransition } from "react";

type Props = {
  repoName: string;
  inReports: boolean;
  action: (inReports: boolean) => Promise<void>;
};

/** Chooses whether a repository goes into reports. Saves right away. */
export function InReportsCheckbox({ repoName, inReports, action }: Props) {
  // Shows the new choice at once, and goes back to the saved one if saving fails.
  const [checked, setChecked] = useOptimistic(inReports);
  const [failed, setFailed] = useState(false);
  const [, startTransition] = useTransition();

  function change(next: boolean) {
    setFailed(false);
    startTransition(async () => {
      setChecked(next);
      try {
        await action(next);
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <div className="font-sans text-[15px]">
      <label className="flex min-h-11 cursor-pointer items-center gap-2.5 hover:text-emerald">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => change(event.target.checked)}
          aria-label={`Use ${repoName} in reports`}
          className="size-[18px] cursor-pointer accent-emerald"
        />
        In reports
      </label>
      {failed && (
        <p role="alert" className="text-error">
          Not saved. Try again in a moment.
        </p>
      )}
    </div>
  );
}
