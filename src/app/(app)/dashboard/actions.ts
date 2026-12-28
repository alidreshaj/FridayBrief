"use server";

import { revalidatePath } from "next/cache";
import { updateWeekCommits, type CommitUpdate } from "@/services/commit-service";

export async function getCommitsAction(): Promise<CommitUpdate> {
  const update = await updateWeekCommits();
  revalidatePath("/dashboard");
  return update;
}
