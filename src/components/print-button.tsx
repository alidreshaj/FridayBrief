"use client";

import { secondaryButton } from "./styles";

/** Opens the browser's print window, where the page can be saved as a PDF. */
export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => window.print()} className={`${secondaryButton} min-h-13 px-6`}>
      {label}
    </button>
  );
}
