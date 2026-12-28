"use client";

import { useEffect } from "react";
import { secondaryButton } from "./styles";

/**
 * Opens the browser's print window, where the page can be saved as a PDF.
 * An address that ends in "#print" opens it right away.
 */
export function PrintButton({ label }: { label: string }) {
  useEffect(() => {
    if (window.location.hash !== "#print") return;
    // Remove it first, so that reloading the page does not print again.
    window.history.replaceState(null, "", window.location.pathname);
    // Without the fonts, the PDF would look different from the page.
    document.fonts.ready.then(() => window.print());
  }, []);

  return (
    <button type="button" onClick={() => window.print()} className={`${secondaryButton} min-h-13 px-6`}>
      {label}
    </button>
  );
}
