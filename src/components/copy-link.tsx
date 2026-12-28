"use client";

import { useRef, useState } from "react";
import { field, secondaryButton } from "./styles";

export function CopyLink({ url }: { url: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [label, setLabel] = useState("Copy link");

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setLabel("Link copied");
    } catch {
      // The browser may block the clipboard; select the text so it can be copied by hand.
      input.current?.select();
      setLabel("Select and copy the link");
    }
  }

  return (
    <>
      <label className="mt-2 block font-medium">
        Client link
        <input ref={input} readOnly value={url} className={`${field} mt-2 min-h-12 font-mono text-[15px]`} />
      </label>
      <button type="button" onClick={copy} className={`${secondaryButton} min-h-13`}>
        <span aria-live="polite">{label}</span>
      </button>
    </>
  );
}
