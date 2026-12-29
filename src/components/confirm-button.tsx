"use client";

import { useId, useRef, useState, useTransition } from "react";
import { dangerButton, primaryButton, quietButton, secondaryButton } from "./styles";

type Props = {
  /** The text of the button on the page, for example "Remove". */
  label: string;
  /** For screen readers, when the label alone does not say what it is about. */
  ariaLabel?: string;
  /** The question, for example "Delete Acme?". */
  title: string;
  /** What happens, and what is lost. */
  description: string;
  /** The text of the button that really does it. */
  confirmLabel: string;
  /** Shown while it runs, for example "Deleting…". */
  pendingLabel: string;
  /** Red, for something that cannot be undone. */
  danger?: boolean;
  /** The look of the button on the page. */
  className?: string;
  action: () => Promise<void>;
};

/** A button that asks before it does something the user may regret. */
export function ConfirmButton({
  label,
  ariaLabel,
  title,
  description,
  confirmLabel,
  pendingLabel,
  danger = false,
  className = quietButton,
  action,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  function open() {
    setFailed(false);
    dialog.current?.showModal();
  }

  function confirm() {
    setFailed(false);
    startTransition(async () => {
      try {
        // Afterwards the page no longer shows this button, and the dialog goes with it.
        await action();
      } catch {
        startTransition(() => setFailed(true));
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label={ariaLabel}
        className={className}
      >
        {label}
      </button>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="m-auto w-[min(30rem,calc(100vw-2.5rem))] rounded-[3px] bg-sheet px-6 py-7 font-sans text-base text-ink shadow-sheet backdrop:bg-ink/45 md:p-9"
      >
        <h2 id={titleId} className="font-serif text-[28px] leading-tight tracking-tight wrap-anywhere">
          {title}
        </h2>
        <p className="mt-3 text-ink-soft">{description}</p>
        {failed && (
          <p role="alert" className="mt-4 font-medium text-error">
            That did not work, nothing was changed. Try again in a moment.
          </p>
        )}
        <div className="mt-7 flex flex-wrap gap-3">
          {/* First, so that it has the focus when the dialog opens. */}
          <button type="button" onClick={() => dialog.current?.close()} className={`${secondaryButton} flex-1`}>
            Cancel
          </button>
          <button type="button" disabled={pending} onClick={confirm} className={`${danger ? dangerButton : primaryButton} flex-1`}>
            {pending ? pendingLabel : confirmLabel}
          </button>
        </div>
      </dialog>
    </>
  );
}
