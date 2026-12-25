import { clientRepository, commitRepository, projectRepository, reportRepository } from "@/repositories";
import type { Client, Commit, Report } from "@/types/models";
import { getCurrentUserId } from "./current-user";

const DAY_MS = 24 * 60 * 60 * 1000;
const SHARE_LINK_DAYS = 30;

export type ReportWithClient = { report: Report; client: Client };

/** A report of the current user, or null if it does not exist or is not theirs. */
export async function getReport(id: string): Promise<ReportWithClient | null> {
  const report = await reportRepository.findById(id);
  if (!report) return null;

  const client = await clientRepository.findById(report.clientId);
  if (!client || client.userId !== getCurrentUserId()) return null;

  return { report, client };
}

/** The newest reports across all clients of the current user. */
export async function listRecentReports(limit = 5): Promise<ReportWithClient[]> {
  const clients = await clientRepository.listByUser(getCurrentUserId());
  const perClient = await Promise.all(
    clients.map(async (client) => {
      const reports = await reportRepository.listByClient(client.id);
      return reports.map((report) => ({ report, client }));
    }),
  );
  return perClient
    .flat()
    .sort((a, b) => b.report.weekStart.localeCompare(a.report.weekStart))
    .slice(0, limit);
}

/** The commits behind each section of the report, in the same order as the sections. */
export async function listSectionCommits(report: Report): Promise<Commit[][]> {
  const weekStart = new Date(report.weekStart);
  const weekEnd = new Date(weekStart.getTime() + 7 * DAY_MS);
  const projects = await projectRepository.listByClient(report.clientId);

  return Promise.all(
    report.content.sections.map(async (section) => {
      const project = projects.find((candidate) => candidate.repoName === section.title);
      if (!project) return [];
      const commits = await commitRepository.listByProjectSince(project.id, weekStart);
      return commits.filter((commit) => new Date(commit.committedAt) < weekEnd);
    }),
  );
}

/**
 * Saves the edited text of a draft, even if it is unfinished.
 * `points` holds the bullet points of each section, in the same order as the sections.
 * Returns an error message, or null on success.
 */
export async function updateReport(id: string, summary: string, points: string[][]): Promise<string | null> {
  const found = await getReport(id);
  if (!found) return "Report not found.";
  if (found.report.status !== "draft") return "This report is approved and can no longer be edited.";

  const sections = found.report.content.sections.map((section, index) => ({
    title: section.title,
    items: (points[index] ?? section.items).map((item) => item.trim()).filter(Boolean),
  }));
  await reportRepository.update({ ...found.report, content: { summary: summary.trim(), sections } });
  return null;
}

export type ApprovalErrors = {
  message?: string;
  summary?: string;
  /** One entry per section; null when the section is fine. */
  sections?: (string | null)[];
};

/** Approves a complete draft and creates the client's link. Returns null on success. */
export async function approveReport(id: string): Promise<ApprovalErrors | null> {
  const found = await getReport(id);
  if (!found) return { message: "Report not found." };
  if (found.report.status !== "draft") return { message: "This report is already approved." };

  const { summary, sections } = found.report.content;
  const sectionErrors = sections.map((section) =>
    section.items.length === 0 ? `Add at least one point for ${section.title}.` : null,
  );
  if (!summary || sectionErrors.some(Boolean)) {
    return {
      message: "Some fields are empty. Fill them in to approve.",
      summary: summary ? undefined : "Write a short summary before you approve.",
      sections: sectionErrors,
    };
  }

  await reportRepository.update({
    ...found.report,
    status: "approved",
    shareToken: crypto.randomUUID(),
    expiresAt: new Date(Date.now() + SHARE_LINK_DAYS * DAY_MS).toISOString(),
  });
  return null;
}

/** What a client may see through a link: never a draft, never an expired link. */
export async function getSharedReport(token: string): Promise<ReportWithClient | null> {
  const report = await reportRepository.findByShareToken(token);
  if (!report || report.status === "draft") return null;
  if (!report.expiresAt || new Date(report.expiresAt) <= new Date()) return null;

  const client = await clientRepository.findById(report.clientId);
  return client ? { report, client } : null;
}
