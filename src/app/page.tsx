import { Suspense } from "react";
import { SignInButton } from "@/components/sign-in-button";
import { TranslationExample } from "@/components/translation-example";
import { signInAction } from "./auth-actions";

/** Sign-in screen. */
export default function LoginPage({ searchParams }: PageProps<"/">) {
  return (
    <main className="flex flex-1 flex-col bg-sheet">
      <div className="grid md:grid-cols-[5fr_8fr]">
        <div className="bg-night px-5 py-6 font-serif text-[27px] font-medium tracking-tight text-night-text md:px-12">
          FridayBrief
        </div>
        <div className="px-5 py-10 md:py-20 md:pr-16 md:pl-14">
          <h1 className="font-serif text-[42px] leading-none font-light tracking-tighter text-balance md:text-[56px] xl:text-[76px]">
            Your week of code, in words your client understands.
          </h1>
          <p className="mt-6 mb-8 max-w-[34em] text-lg text-pretty text-ink-soft">
            Every Friday, FridayBrief turns your GitHub commits into a report in your client’s language. You read it, fix
            it and approve it.
          </p>
          <Suspense>
            <SignInError searchParams={searchParams} />
          </Suspense>
          <form action={signInAction} className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <SignInButton />
            <span className="text-ink-muted">Your clients never need an account.</span>
          </form>
        </div>
      </div>
      <TranslationExample />
    </main>
  );
}

async function SignInError({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  if (!(await searchParams).error) return null;
  return (
    <p role="alert" className="mb-5 text-base font-medium text-error">
      GitHub didn’t complete the sign-in. Please try again.
    </p>
  );
}
