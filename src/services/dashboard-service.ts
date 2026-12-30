import { commitRepository } from "@/repositories";
import type { Client, Commit, Project, Report } from "@/types/models";
import { listClients } from "./client-service";
import { listReports, listSectionCommits, type ReportWithClient } from "./report-service";
import { startOfWeek } from "./week";

const RECENT_REPORTS = 5;

export type Draft = ReportWithClient & {
  /** Commits of each section, in the same order as the sections. */
  commits: Commit[][];
};

export type ClientWeek = {
  client: Client;
  /** The repositories that go into reports. */
  projects: (Project & { commits: Commit[] })[];
  /** This week's report, or null if there is none yet. */
  report: Report | null;
};

export type Dashboard = {
  /** Monday of this week, "YYYY-MM-DD". */
  weekStart: string;
  /** Drafts waiting for review, also from earlier weeks. */
  drafts: Draft[];
  /** What happened this week, for every client. */
  clientWeeks: ClientWeek[];
  /** Approved and sent reports from earlier weeks. */
  recentReports: ReportWithClient[];
};

export async function getDashboard(): Promise<Dashboard> {
  const monday = startOfWeek(new Date());
  const weekStart = monday.toISOString().slice(0, 10);
  const [clients, reports] = await Promise.all([listClients(), listReports()]);

  const drafts = await Promise.all(
    reports
      .filter(({ report }) => report.status === "draft")
      .map(async (draft) => ({ ...draft, commits: await listSectionCommits(draft.report) })),
  );

  const clientWeeks = await Promise.all(
    clients.map(async ({ projects, ...client }) => ({
      client,
      projects: await Promise.all(
        projects.filter((project) => project.inReports).map(async (project) => ({
          ...project,
          commits: await commitRepository.listByProjectSince(project.id, monday),
        })),
      ),
      report:
        reports.find(({ report }) => report.clientId === client.id && report.weekStart === weekStart)?.report ?? null,
    })),
  );

  const recentReports = reports
    .filter(({ report }) => report.status !== "draft" && report.weekStart < weekStart)
    .slice(0, RECENT_REPORTS);

  return { weekStart, drafts, clientWeeks, recentReports };
}
