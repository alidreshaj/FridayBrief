// Class names shared by several components.

const button =
  "inline-flex cursor-pointer items-center justify-center rounded border font-medium transition-colors disabled:cursor-default disabled:opacity-60";

export const primaryButton = `${button} min-h-13 border-emerald bg-emerald px-6 text-[17px] text-sheet hover:bg-emerald-deep`;

export const secondaryButton = `${button} min-h-11 border-ink px-4 text-[15px] hover:bg-hover`;

/** For the last step before something is deleted. */
export const dangerButton = `${button} min-h-11 border-error bg-error px-4 text-[15px] whitespace-nowrap text-sheet hover:brightness-90`;

/** Looks like a link, for something that is rarely needed. */
export const quietButton =
  "min-h-11 shrink-0 cursor-pointer font-sans text-[15px] text-ink-muted underline underline-offset-4 hover:text-error";

export const field =
  "w-full rounded border border-line-strong bg-sheet px-3.5 font-normal hover:border-ink aria-invalid:border-2 aria-invalid:border-error";
