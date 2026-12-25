// Class names shared by several components.

const button =
  "inline-flex cursor-pointer items-center justify-center rounded border font-medium transition-colors disabled:cursor-default disabled:opacity-60";

export const primaryButton = `${button} min-h-13 border-emerald bg-emerald px-6 text-[17px] text-sheet hover:bg-emerald-deep`;

export const secondaryButton = `${button} min-h-11 border-ink px-4 text-[15px] hover:bg-hover`;

export const field =
  "w-full rounded border border-line-strong bg-sheet px-3.5 text-[17px] font-normal hover:border-ink aria-invalid:border-2 aria-invalid:border-error";
