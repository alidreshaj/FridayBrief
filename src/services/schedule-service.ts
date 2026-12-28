import { scheduleRepository } from "@/repositories";
import { SCHEDULE_DAYS, type Schedule } from "@/types/schedule";
import { getCurrentUserId } from "./current-user";

/** The user's schedule, or null when they never saved one. */
export async function getSchedule(): Promise<Schedule | null> {
  return scheduleRepository.findByUser(await getCurrentUserId());
}

/** Returns an error message, or null when the schedule was saved. */
export async function saveSchedule({ enabled, day, hour, timeZone }: Schedule): Promise<string | null> {
  const userId = await getCurrentUserId();
  if (!SCHEDULE_DAYS.some((option) => option.day === day)) return "Choose Friday, Saturday or Sunday.";
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) return "Choose a full hour.";
  if (!isTimeZone(timeZone)) return "Your browser’s time zone is not supported.";

  await scheduleRepository.save(userId, { enabled: enabled === true, day, hour, timeZone });
  return null;
}

function isTimeZone(timeZone: unknown): boolean {
  if (typeof timeZone !== "string" || timeZone.length > 64) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone });
    return true;
  } catch {
    return false;
  }
}
