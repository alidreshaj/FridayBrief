"use client";

import { useState, type ReactNode } from "react";
import { LANGUAGES } from "@/types/languages";

/** What the client reads for each commit. "fix payment timeout" uses the sample of each language. */
const otherSentences: Record<string, { email: string; csv: string }> = {
  en: {
    email: "Your customers now receive a confirmation email after every order.",
    csv: "You can now export your orders as a CSV file.",
  },
  de: {
    email: "Ihre Kunden erhalten nach jeder Bestellung automatisch eine Bestellbestätigung per E-Mail.",
    csv: "Sie können Ihre Bestellungen jetzt als CSV-Datei exportieren.",
  },
  fr: {
    email: "Vos clients reçoivent désormais un e-mail de confirmation après chaque commande.",
    csv: "Vous pouvez maintenant exporter vos commandes au format CSV.",
  },
  it: {
    email: "I vostri clienti ricevono ora un’e-mail di conferma dopo ogni ordine.",
    csv: "Ora potete esportare gli ordini in formato CSV.",
  },
  sq: {
    email: "Klientët tuaj tani marrin një email konfirmimi pas çdo porosie.",
    csv: "Tani mund t’i eksportoni porositë si skedar CSV.",
  },
};

/** Commits on the left, and the same work in the chosen language on the right. */
export function TranslationExample() {
  const [language, setLanguage] = useState(LANGUAGES[0]);
  const { email, csv } = otherSentences[language.code];
  const rows = [
    { commit: "fix payment timeout", sentence: language.sample },
    { commit: "add order confirmation email", sentence: email },
    { commit: "export orders to CSV", sentence: csv },
  ];

  return (
    <section aria-label="Example" className="flex flex-1 flex-col">
      <ExampleRow left={<span className="text-night-muted">You write</span>}>
        <div className="flex flex-wrap items-center gap-x-5">
          <span className="text-ink-muted">Your client reads</span>
          <div role="group" aria-label="Example language" className="-ml-2 flex flex-wrap">
            {LANGUAGES.map((option) => (
              <button
                key={option.code}
                type="button"
                lang={option.code}
                aria-pressed={option === language}
                onClick={() => setLanguage(option)}
                className="min-h-11 cursor-pointer px-2 text-ink-soft hover:text-emerald aria-pressed:font-semibold aria-pressed:text-emerald aria-pressed:underline aria-pressed:decoration-2 aria-pressed:underline-offset-[6px]"
              >
                {option.ownName}
              </button>
            ))}
          </div>
        </div>
      </ExampleRow>
      {rows.map(({ commit, sentence }) => (
        <ExampleRow
          key={commit}
          left={
            <>
              <span className="font-mono text-base">{commit}</span>
              <span
                aria-hidden
                className="hidden h-px flex-1 origin-left animate-thread bg-night-line motion-reduce:animate-none md:block"
              />
            </>
          }
        >
          {/* The new key restarts the writing animation when the language changes. */}
          <p
            key={language.code}
            lang={language.code}
            className="animate-write font-serif text-[22px] leading-snug tracking-tight text-pretty motion-reduce:animate-none md:text-[27px]"
          >
            {sentence}
          </p>
        </ExampleRow>
      ))}
      {/* Continues the dark column to the bottom of the window. */}
      <div aria-hidden className="hidden flex-1 grid-cols-[5fr_8fr] md:grid">
        <div className="bg-night" />
      </div>
    </section>
  );
}

/** Dark on the left for code, light on the right for words. */
function ExampleRow({ left, children }: { left: ReactNode; children: ReactNode }) {
  return (
    <div className="grid md:grid-cols-[5fr_8fr]">
      <div className="flex min-w-0 items-center gap-4 border-night-line/40 bg-night px-5 py-4.5 text-night-text md:border-t md:pr-0 md:pl-12">
        {left}
      </div>
      <div className="min-w-0 border-line px-5 py-4 md:border-t md:pr-16 md:pl-14">{children}</div>
    </div>
  );
}
