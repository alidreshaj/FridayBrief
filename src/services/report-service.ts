import { clientRepository, reportRepository } from "@/repositories";
import type { Client, Report, ReportContent } from "@/types/models";
import { getCurrentUserId } from "./current-user";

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

/** Saves edited text. Returns an error message, or null on success. */
export async function updateReport(id: string, content: ReportContent): Promise<string | null> {
  const found = await getReport(id);
  if (!found) return "Report not found.";
  if (found.report.status !== "draft") return "Only a draft can be edited.";
  if (!content.summary.trim()) return "The summary cannot be empty.";

  await reportRepository.update({ ...found.report, content });
  return null;
}

/** Approves a draft and creates the client's link. */
export async function approveReport(id: string): Promise<string | null> {
  const found = await getReport(id);
  if (!found) return "Report not found.";
  if (found.report.status !== "draft") return "Only a draft can be approved.";

  const expiresAt = new Date(Date.now() + SHARE_LINK_DAYS * 24 * 60 * 60 * 1000);
  await reportRepository.update({
    ...found.report,
    status: "approved",
    shareToken: crypto.randomUUID(),
    expiresAt: expiresAt.toISOString(),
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
