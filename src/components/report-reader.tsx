import { reopenReportAction } from "@/app/(app)/reports/[id]/actions";
import type { Commit, Report } from "@/types/models";
import { ConfirmButton } from "./confirm-button";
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
        <div className="mt-2 border-t border-line pt-3">
          <ConfirmButton
            label="Edit again"
            title="Edit this report again?"
            description={`It becomes a draft, and the link you have now stops working. When you approve it again, you get a new link for ${clientName}. A PDF you already sent stays as it is.`}
            confirmLabel="Edit again"
            pendingLabel="Opening…"
            className="min-h-11 cursor-pointer font-medium underline underline-offset-4 hover:text-emerald"
            action={reopenReportAction.bind(null, report.id)}
          />
        </div>
      </aside>
    </div>
  );
}
