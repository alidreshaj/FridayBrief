import type { ReactNode } from "react";
import type { Commit, Report, ReportStatus } from "@/types/models";
import { CommitList } from "./commit-list";
import { formatWeek } from "./format";
import { StatusBadge } from "./status-badge";

// The "letter": commits in the left margin, report text on a sheet of paper.
// Used by the dashboard, the editor and the read-only view.

type SheetProps = { title: string; weekStart: string; status: ReportStatus; children: ReactNode };

export function ReportSheet({ title, weekStart, status, children }: SheetProps) {
  return (
    <section aria-label={title} className="relative flex flex-col gap-7 py-9 lg:py-11">
      <div aria-hidden className="absolute inset-y-0 right-0 left-0 rounded-[3px] bg-sheet shadow-sheet lg:left-64" />
      <SheetRow
        margin={
          <p className="text-ink-muted">
            <span className="font-medium text-ink">Your commits</span>
            <br />
            {formatWeek(weekStart)}
          </p>
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
          <p className="font-medium">{title}</p>
          <StatusBadge status={status} />
        </div>
      </SheetRow>
      {children}
    </section>
  );
}

export function SheetRow({ margin, children }: { margin?: ReactNode; children: ReactNode }) {
  return (
    <div className="relative grid gap-3 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-0">
      <div className="px-6 empty:hidden lg:pr-8 lg:pl-0 lg:empty:block">{margin}</div>
      <div className="min-w-0 px-6 lg:px-12">{children}</div>
    </div>
  );
}

type TextProps = {
  report: Report;
  /** Commits of each section, in the same order as the sections. */
  commits: Commit[][];
  language: string;
};

/** The report as read-only text, for use inside a ReportSheet. */
export function ReportText({ report, commits, language }: TextProps) {
  return (
    <>
      {/* A new draft has no summary yet. */}
      {report.content.summary && (
        <SheetRow>
          <p
            lang={language}
            className="py-3 font-serif text-[25px] leading-tight tracking-tight break-words md:text-[32px]"
          >
            {report.content.summary}
          </p>
        </SheetRow>
      )}
      {report.content.sections.map((section, index) => (
        <SheetRow key={section.title} margin={<CommitList commits={commits[index]} />}>
          <h2>
            <SectionTitle>{section.title}</SectionTitle>
          </h2>
          <ul lang={language} className="mt-2 divide-y divide-line font-serif text-xl leading-normal">
            {section.items.map((item, itemIndex) => (
              <li key={itemIndex} className="py-4 wrap-anywhere">
                {item}
              </li>
            ))}
          </ul>
        </SheetRow>
      ))}
    </>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <span className="font-serif text-[21px] break-words text-emerald italic">{children}</span>;
}
