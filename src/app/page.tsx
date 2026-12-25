import Link from "next/link";
import { primaryButton } from "@/components/styles";
import { TranslationExample } from "@/components/translation-example";

/** Sign-in screen. */
export default function LoginPage() {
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
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {/* Only a link for now. The real GitHub sign-in comes with Supabase in phase 2. */}
            <Link href="/dashboard" className={primaryButton}>
              Continue with GitHub
            </Link>
            <span className="text-ink-muted">Your clients never need an account.</span>
          </div>
        </div>
      </div>
      <TranslationExample />
    </main>
  );
}
