import type { Commit, Report } from "@/types/models";
import { CopyLink } from "./copy-link";
import { formatDate } from "./format";
import { secondaryButton } from "./styles";
import { CommitList, ReportSheet, SectionTitle, SheetRow } from "./report-sheet";

type Props = {
  report: Report;
  /** Commits of each section, in the same order as the sections. */
  commits: Commit[][];
  clientName: string;
  language: string;
  languageName: string;
  /** Full address of the client page. */
  shareUrl: string;
};

/** An approved or sent report: read-only, with the link for the client. */
export function ReportReader({ report, commits, clientName, language, languageName, shareUrl }: Props) {
  return (
    <div className="grid gap-12 xl:grid-cols-[minmax(0,1fr)_18.5rem] xl:gap-14">
      <ReportSheet weekStart={report.weekStart} languageName={languageName} status={report.status}>
        <SheetRow>
          <p lang={language} className="py-3 font-serif text-[25px] leading-tight tracking-tight break-words md:text-[32px]">
            {report.content.summary}
          </p>
        </SheetRow>
        {report.content.sections.map((section, index) => (
          <SheetRow key={section.title} margin={<CommitList commits={commits[index]} />}>
            <h2>
              <SectionTitle>{section.title}</SectionTitle>
            </h2>
            <ul lang={language} className="mt-3 space-y-3.5 font-serif text-xl leading-normal break-words">
              {section.items.map((item, itemIndex) => (
                <li key={itemIndex}>{item}</li>
              ))}
            </ul>
          </SheetRow>
        ))}
      </ReportSheet>

      <aside className="flex flex-col gap-3.5 self-start xl:sticky xl:top-6">
        <h2 className="font-serif text-[25px] tracking-tight">
          {report.status === "sent" ? "Already sent" : "Ready to send"}
        </h2>
        <p className="text-ink-soft">
          The report is locked. {clientName} can open it with this link. No account needed.
        </p>
        <CopyLink url={shareUrl} />
        <a href={shareUrl} target="_blank" className={`${secondaryButton} min-h-13`}>
          See what they see
        </a>
        {report.expiresAt && (
          <p className="text-ink-soft">The link expires on {formatDate(report.expiresAt)}.</p>
        )}
      </aside>
    </div>
  );
}
