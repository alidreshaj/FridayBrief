/** When the drafts are written automatically. */
export type Schedule = {
  enabled: boolean;
  /** 5 is Friday, 6 is Saturday, 7 is Sunday. */
  day: number;
  /** A full hour, from 0 to 23, in the user's time zone. */
  hour: number;
  /** For example "Europe/Berlin". */
  timeZone: string;
};

/** A report covers the week from Monday, so an earlier day would leave out the rest of the week. */
export const SCHEDULE_DAYS = [
  { day: 5, name: "Friday" },
  { day: 6, name: "Saturday" },
  { day: 7, name: "Sunday" },
];

/** The calendar date, the day of the week (7 is Sunday) and the hour in a time zone. */
export function readLocalTime(now: Date, timeZone: string): { date: Date; day: number; hour: number } {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    hourCycle: "h23",
  }).formatToParts(now);
  const read = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value);

  // The user's calendar date, kept in UTC so that adding days never crosses a clock change.
  const date = new Date(Date.UTC(read("year"), read("month") - 1, read("day")));
  return { date, day: date.getUTCDay() || 7, hour: read("hour") };
}

/** The next date with this day and hour in the time zone, as YYYY-MM-DD. */
export function nextScheduledDate({ day, hour, timeZone }: Omit<Schedule, "enabled">, now: Date): string {
  const local = readLocalTime(now, timeZone);
  let daysLeft = (day - local.day + 7) % 7;
  if (daysLeft === 0 && local.hour >= hour) daysLeft = 7;
  const { date } = local;
  date.setUTCDate(date.getUTCDate() + daysLeft);
  return date.toISOString().slice(0, 10);
}
