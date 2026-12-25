"use server";

import { revalidatePath } from "next/cache";
import { approveReport, updateReport, type ApprovalErrors } from "@/services/report-service";

export type ReportFormState = { saved?: boolean; errors?: ApprovalErrors };

/** Handles both buttons: "Approve" first saves the text, then approves it. */
export async function submitReportAction(reportId: string, formData: FormData): Promise<ReportFormState> {
  const summary = String(formData.get("summary") ?? "");
  // One text area per section, with one bullet point per line.
  const points = formData.getAll("points").map((text) => String(text).split("\n"));

  const message = await updateReport(reportId, summary, points);
  if (message) return { errors: { message } };

  const errors = formData.get("intent") === "approve" ? await approveReport(reportId) : null;
  revalidatePath(`/reports/${reportId}`);
  return errors ? { errors } : { saved: true };
}
