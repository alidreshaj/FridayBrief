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

/** The next date with this day and hour in the time zone, as YYYY-MM-DD. */
export function nextScheduledDate({ day, hour, timeZone }: Omit<Schedule, "enabled">, now: Date): string {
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
  let daysLeft = (day - date.getUTCDay() + 7) % 7;
  if (daysLeft === 0 && read("hour") >= hour) daysLeft = 7;
  date.setUTCDate(date.getUTCDate() + daysLeft);
  return date.toISOString().slice(0, 10);
}
