import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { getClientPageTexts } from "@/components/client-page-texts";
import { LinkProblem } from "@/components/link-problem";
import { PrintButton } from "@/components/print-button";
import { getSharedReport } from "@/services/report-service";

// Both functions below need the report; cache() loads it once per request.
const loadReport = cache(async (token: string) => {
  // Whether a link has expired depends on the current time, so wait for a real request.
  await connection();
  return getSharedReport(token);
});

export async function generateMetadata({ params }: PageProps<"/r/[token]">): Promise<Metadata> {
  const shared = await loadReport((await params).token);
  return {
    // The browser also suggests this title as the PDF's file name.
    title: shared && !shared.expired ? { absolute: getClientPageTexts(shared.client.language).title(shared.client.name) } : "Report",
    // The link is private: keep it out of search engines and out of other sites' logs.
    robots: { index: false, follow: false },
    referrer: "no-referrer",
  };
}

export default async function ClientPage({ params }: PageProps<"/r/[token]">) {
  const shared = await loadReport((await params).token);
  if (!shared) notFound();

  const { authorName } = shared;
  const language = shared.expired ? shared.language : shared.client.language;
  const texts = getClientPageTexts(language);
  const expiresOn = formatDay(shared.expiresAt, texts.locale);

  if (shared.expired) {
    return <LinkProblem lang={language} title={texts.expiredTitle} body={texts.expiredBody(expiresOn, authorName)} />;
  }

  const { report, client } = shared;
  return (
    <article lang={language} className="break-words">
      <header className="flex flex-wrap justify-between gap-x-6 text-base">
        <span className="font-medium">{authorName}</span>
        <span className="text-ink-soft">{formatFriday(report.weekStart, texts.locale)}</span>
      </header>

      <h1 className="mt-14 mb-4 font-serif text-xl md:mt-28 md:text-2xl print:mt-10 print:text-xl">
        {texts.title(client.name)}
      </h1>
      <p className="font-serif text-[35px] leading-[1.1] font-light tracking-tighter text-pretty md:text-[62px] print:text-[28pt]">
        {report.content.summary}
      </p>

      <div className="mt-14 space-y-11 md:mt-24 md:space-y-16 print:mt-10 print:space-y-8">
        {report.content.sections.map((section) => (
          <section key={section.title} className="relative grid gap-3 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-10">
            {/* The end of the commit line, arriving from off the page. */}
            <span
              aria-hidden
              className="absolute top-4.5 right-full mr-5 hidden h-px w-[13vw] origin-left animate-thread bg-emerald motion-reduce:animate-none md:block print:hidden"
            />
            <h2 className="font-serif text-2xl leading-normal text-emerald italic">{section.title}</h2>
            <ul className="max-w-[31em] space-y-5 font-serif text-xl leading-normal md:text-2xl md:leading-normal print:space-y-2 print:text-base">
              {section.items.map((item, index) => (
                <li key={index} className="break-inside-avoid text-pretty">
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <p className="mt-14 break-inside-avoid font-serif text-xl md:mt-24 md:text-2xl lg:ml-60 print:mt-10 print:ml-0 print:text-base">
        {texts.regards}
        <br />
        <span className="text-[34px] leading-snug tracking-tight italic md:text-[42px] print:text-2xl">{authorName}</span>
      </p>

      <footer className="mt-14 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-line pt-7 md:mt-24 print:hidden">
        <PrintButton label={texts.savePdf} />
        <span className="text-ink-muted">{texts.validUntil(expiresOn)}</span>
      </footer>
    </article>
  );
}

function formatDay(isoDate: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(isoDate));
}

/** The Friday of the reported week, for example "Freitag, 25. Dezember 2026". */
function formatFriday(weekStart: string, locale: string): string {
  const friday = new Date(weekStart);
  friday.setUTCDate(friday.getUTCDate() + 4);
  return new Intl.DateTimeFormat(locale, { dateStyle: "full", timeZone: "UTC" }).format(friday);
}
