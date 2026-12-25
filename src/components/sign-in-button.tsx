"use client";

import { useFormStatus } from "react-dom";
import { primaryButton } from "./styles";

export function SignInButton() {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className={primaryButton}>
      {pending ? "Connecting to GitHub…" : "Continue with GitHub"}
    </button>
  );
}
