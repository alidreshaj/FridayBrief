import type { ReactNode } from "react";
import type { Commit, ReportStatus } from "@/types/models";
import { formatWeek } from "./format";
import { StatusBadge } from "./status-badge";

// The "letter": commits in the left margin, report text on a sheet of paper.
// Used by both the editor and the read-only view.

type SheetProps = { weekStart: string; languageName: string; status: ReportStatus; children: ReactNode };

export function ReportSheet({ weekStart, languageName, status, children }: SheetProps) {
  return (
    <section className="relative flex flex-col gap-7 py-9 lg:py-11">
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
          <p className="font-medium">Report in {languageName}</p>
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
      <div className="px-6 empty:hidden lg:px-0 lg:empty:block">{margin}</div>
      <div className="min-w-0 px-6 lg:px-12">{children}</div>
    </div>
  );
}

export function CommitList({ commits }: { commits: Commit[] }) {
  if (commits.length === 0) return null;
  return (
    <ul aria-label="Commits" className="font-mono text-[13.5px]">
      {commits.map((commit) => (
        <li key={commit.id} className="flex min-h-7.5 items-center gap-3">
          <span className="min-w-0 break-words">{commit.message}</span>
          <span
            aria-hidden
            className="hidden h-px min-w-6 flex-1 origin-left animate-thread bg-line-strong motion-reduce:animate-none lg:block"
          />
        </li>
      ))}
    </ul>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <span className="font-serif text-[21px] break-words text-emerald italic">{children}</span>;
}
