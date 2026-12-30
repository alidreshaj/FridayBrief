import {
  clientRepository,
  commitRepository,
  projectRepository,
  reportRepository,
} from "@/repositories";
import type { Repositories } from "@/repositories/interfaces";
import type { Client, Commit, Report, SharedReport } from "@/types/models";
import { getCurrentUserId } from "./current-user";
import { writeDraft } from "./draft-writer";
import { startOfWeek } from "./week";

const DAY_MS = 24 * 60 * 60 * 1000;
const SHARE_LINK_DAYS = 30;

export type ReportWithClient = { report: Report; client: Client };

/** A report of the current user, or null if it does not exist or is not theirs. */
export async function getReport(id: string): Promise<ReportWithClient | null> {
  const userId = await getCurrentUserId();
  const report = await reportRepository.findById(id);
  if (!report) return null;

  const client = await clientRepository.findById(report.clientId);
  if (!client || client.userId !== userId) return null;

  return { report, client };
}

/** All reports of the current user, newest week first. */
export async function listReports(): Promise<ReportWithClient[]> {
  const clients = await clientRepository.listByUser(await getCurrentUserId());
  const perClient = await Promise.all(
    clients.map(async (client) => {
      const reports = await reportRepository.listByClient(client.id);
      return reports.map((report) => ({ report, client }));
    }),
  );
  return perClient.flat().sort((a, b) => b.report.weekStart.localeCompare(a.report.weekStart));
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

/** Writes this week's draft for a client of the current user, or finds the one that already exists. */
export async function createDraft(
  clientId: string,
): Promise<{ reportId: string; error?: undefined } | { error: string }> {
  const userId = await getCurrentUserId();
  const client = await clientRepository.findById(clientId);
  if (!client || client.userId !== userId) return { error: "Client not found." };

  const draft = await writeWeekDraft(clientId, startOfWeek(new Date()), {
    commitRepository,
    projectRepository,
    reportRepository,
  });
  return draft ? { reportId: draft.reportId } : { error: "There are no commits to write about this week." };
}

/**
 * Writes the draft of a week from the saved commits. The caller chooses the repositories to use.
 * There is one report per week, so if it already exists, returns that one unchanged.
 * Returns null when there are no commits to write about.
 */
export async function writeWeekDraft(
  clientId: string,
  monday: Date,
  {
    commitRepository,
    projectRepository,
    reportRepository,
  }: Pick<Repositories, "commitRepository" | "projectRepository" | "reportRepository">,
): Promise<{ reportId: string; isNew: boolean } | null> {
  const weekStart = monday.toISOString().slice(0, 10);
  const existing = (await reportRepository.listByClient(clientId)).find((report) => report.weekStart === weekStart);
  if (existing) return { reportId: existing.id, isNew: false };

  const projects = (await projectRepository.listByClient(clientId)).filter((project) => project.inReports);
  const work = await Promise.all(
    projects.map(async (project) => ({
      project,
      commits: await commitRepository.listByProjectSince(project.id, monday),
    })),
  );
  const content = writeDraft(work);
  if (content.sections.length === 0) return null;

  const report: Report = {
    id: crypto.randomUUID(),
    clientId,
    weekStart,
    content,
    status: "draft",
    shareToken: null,
    expiresAt: null,
  };
  await reportRepository.add(report);
  return { reportId: report.id, isNew: true };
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

/**
 * Turns an approved report back into a draft. Its link stops working at once, because a
 * client never sees a draft. The next approval creates a new link.
 */
export async function reopenReport(id: string): Promise<void> {
  const found = await getReport(id);
  if (!found || found.report.status === "draft") return;
  await reportRepository.update({ ...found.report, status: "draft", shareToken: null, expiresAt: null });
}

export function isLinkExpired(report: Report): boolean {
  return report.expiresAt !== null && new Date(report.expiresAt) <= new Date();
}

/**
 * What a client may see through a link: never a draft, and no text once the link has expired.
 * Returns null when the link does not belong to any report.
 */
export async function getSharedReport(token: string): Promise<SharedReport | null> {
  return reportRepository.findShared(token);
}
