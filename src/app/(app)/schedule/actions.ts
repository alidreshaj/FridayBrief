"use server";

import { revalidatePath } from "next/cache";
import { saveSchedule } from "@/services/schedule-service";
import type { Schedule } from "@/types/schedule";

/** Returns an error message, or null when the schedule was saved. */
export async function saveScheduleAction(schedule: Schedule): Promise<string | null> {
  const error = await saveSchedule(schedule);
  if (!error) revalidatePath("/schedule");
  return error;
}
