import Link from "next/link";
import type { ClientWeek } from "@/services/dashboard-service";
import type { ReportWithClient } from "@/services/report-service";
import { CommitList } from "./commit-list";
import { formatWeek } from "./format";
import { StatusBadge } from "./status-badge";
import { WriteDraft } from "./write-draft";

const heading = "mb-2 font-serif text-[25px] tracking-tight";

/** Clients whose report is not waiting for review: approved, not written yet, or a quiet week. */
export function AlsoThisWeek({ clientWeeks }: { clientWeeks: ClientWeek[] }) {
  return (
    <section>
      <h2 className={heading}>Also this week</h2>
      <ul className="divide-y divide-line">
        {clientWeeks.map(({ client, projects, report }) => {
          const active = projects.filter((project) => project.commits.length > 0);
          return (
            <li key={client.id} className="py-4">
              <div className="flex items-center justify-between gap-3">
                {report ? (
                  <Link
                    href={`/reports/${report.id}`}
                    className="min-w-0 font-medium break-words underline underline-offset-4 hover:text-emerald"
                  >
                    {client.name}
                  </Link>
                ) : (
                  <span className="min-w-0 font-medium break-words">{client.name}</span>
                )}
                {report ? (
                  <StatusBadge status={report.status} />
                ) : (
                  <span className="shrink-0 text-ink-muted">{active.length > 0 ? "No draft yet" : "Quiet week"}</span>
                )}
              </div>
              {active.length > 0 ? (
                active.map((project) => (
                  <div key={project.id} className="mt-5">
                    <p className="mb-3 font-serif text-lg wrap-anywhere text-emerald italic">{project.repoName}</p>
                    <CommitList commits={project.commits} />
                  </div>
                ))
              ) : (
                <p className="mt-1.5 text-ink-muted">
                  {projects.length > 0 ? "No commits this week." : "No repository to report on."}
                </p>
              )}
              {!report && active.length > 0 && <WriteDraft clientId={client.id} clientName={client.name} />}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function RecentReports({ reports }: { reports: ReportWithClient[] }) {
  return (
    <section>
      <h2 className={heading}>Earlier reports</h2>
      <ul className="divide-y divide-line">
        {reports.map(({ report, client }) => (
          <li key={report.id}>
            <Link
              href={`/reports/${report.id}`}
              className="flex min-h-13 items-center justify-between gap-3 py-2 hover:text-emerald"
            >
              <span className="min-w-0 break-words">
                {client.name}
                <span className="block text-sm text-ink-muted">{formatWeek(report.weekStart)}</span>
              </span>
              <StatusBadge status={report.status} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
