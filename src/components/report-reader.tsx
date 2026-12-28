import type { Commit, Report } from "@/types/models";
import { CopyLink } from "./copy-link";
import { formatDate } from "./format";
import { ReportSheet, ReportText } from "./report-sheet";
import { primaryButton, secondaryButton } from "./styles";

type Props = {
  report: Report;
  /** Commits of each section, in the same order as the sections. */
  commits: Commit[][];
  clientName: string;
  language: string;
  languageName: string;
  /** Full address of the client page. */
  shareUrl: string;
  linkExpired: boolean;
};

/** An approved or sent report: read-only, with the link for the client. */
export function ReportReader({ report, commits, clientName, language, languageName, shareUrl, linkExpired }: Props) {
  const expiresOn = report.expiresAt && formatDate(report.expiresAt);

  return (
    <div className="grid gap-12 xl:grid-cols-[minmax(0,1fr)_18.5rem] xl:gap-14">
      <ReportSheet title={`Report in ${languageName}`} weekStart={report.weekStart} status={report.status}>
        <ReportText report={report} commits={commits} language={language} />
      </ReportSheet>

      <aside className="flex flex-col gap-3.5 self-start xl:sticky xl:top-6">
        <h2 className="font-serif text-[25px] tracking-tight">
          {report.status === "sent" ? "Already sent" : "Ready to send"}
        </h2>
        {linkExpired ? (
          <p className="text-ink-soft">
            The report is locked. The link expired on {expiresOn}, so {clientName} can no longer open it.
          </p>
        ) : (
          <>
            <p className="text-ink-soft">
              The report is locked. Send it to {clientName} as a PDF, or as a link that opens without an account.
            </p>
            <a href={`${shareUrl}#print`} target="_blank" className={`${primaryButton} mt-2`}>
              Download PDF
            </a>
            <CopyLink url={shareUrl} />
            <a href={shareUrl} target="_blank" className={`${secondaryButton} min-h-13`}>
              Open client page
            </a>
            <p className="text-ink-soft">The link expires on {expiresOn}.</p>
          </>
        )}
      </aside>
    </div>
  );
}
