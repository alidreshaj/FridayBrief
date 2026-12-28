"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { updateWeekCommits, type CommitUpdate } from "@/services/commit-service";
import { createDraft } from "@/services/report-service";

export async function getCommitsAction(): Promise<CommitUpdate> {
  const update = await updateWeekCommits();
  revalidatePath("/dashboard");
  return update;
}

/** Opens the new draft, or returns an error message. */
export async function writeDraftAction(clientId: string): Promise<string | null> {
  const draft = await createDraft(clientId);
  if (draft.error !== undefined) return draft.error;

  revalidatePath("/dashboard");
  redirect(`/reports/${draft.reportId}`);
}
