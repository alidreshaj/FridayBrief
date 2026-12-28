import Link from "next/link";
import type { Dashboard } from "@/services/dashboard-service";
import { findLanguage } from "@/types/languages";
import { formatWeek } from "./format";
import { ReportSheet, ReportText, SheetRow } from "./report-sheet";
import { primaryButton } from "./styles";

/** The large part of the dashboard: the drafts to review, or why there are none. */
export function DashboardLead({ dashboard }: { dashboard: Dashboard }) {
  const { drafts } = dashboard;
  if (drafts.length === 0) return <NothingToReview dashboard={dashboard} />;

  return (
    <div>
      <Headline>
        {drafts.length === 1 ? "One letter" : `${drafts.length} letters`} to read before the weekend.
      </Headline>
      <div className="space-y-12">
        {drafts.map(({ report, client, commits }) => (
          <ReportSheet
            key={report.id}
            title={`${client.name}, in ${findLanguage(client.language)?.name}`}
            weekStart={report.weekStart}
            status={report.status}
          >
            <ReportText report={report} commits={commits} language={client.language} />
            <SheetRow>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-3">
                <Link href={`/reports/${report.id}`} className={primaryButton}>
                  Review draft
                </Link>
                <p className="text-ink-muted">{client.name} sees nothing until you approve.</p>
              </div>
            </SheetRow>
          </ReportSheet>
        ))}
      </div>
    </div>
  );
}

function NothingToReview({ dashboard: { clientWeeks, weekStart } }: { dashboard: Dashboard }) {
  if (clientWeeks.length === 0) {
    return (
      <Message
        title="Who are you writing to?"
        text="Add your first client and choose the language they read. Their Friday report starts there."
      >
        <Link href="/clients" className={primaryButton}>
          Add your first client
        </Link>
      </Message>
    );
  }

  const active = clientWeeks.filter(({ projects, report }) => report || projects.some((p) => p.commits.length > 0));
  if (active.length === 0) {
    return (
      <Message
        title="A quiet week so far."
        text={`There are no commits for the week of ${formatWeek(weekStart)} yet. Get this week’s commits to check GitHub.`}
      />
    );
  }
  if (active.every(({ report }) => report)) {
    return (
      <Message
        title="The week is wrapped up."
        text="Every report is approved. Send your clients their links, and have a good weekend."
      />
    );
  }
  return (
    <Message
      title="No drafts waiting for you."
      text="There are commits this week without a report. Find the client under “Also this week” and choose “Write draft”."
    />
  );
}

function Message({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div>
      <Headline>{title}</Headline>
      <section className="rounded-[3px] bg-sheet px-6 py-9 shadow-sheet md:px-16 md:py-14">
        <p className="max-w-[30em] font-serif text-xl leading-normal text-pretty md:text-2xl md:leading-normal">{text}</p>
        {children && <div className="mt-7">{children}</div>}
      </section>
    </div>
  );
}

function Headline({ children }: { children: React.ReactNode }) {
  return (
    <h1 className="mb-8 font-serif text-[42px] leading-none font-light tracking-tighter text-balance md:mb-12 md:text-[70px]">
      {children}
    </h1>
  );
}
