const dayAndMonth = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: "UTC" });
const fullDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(isoDate: string): string {
  return fullDate.format(new Date(isoDate));
}

/** The day of a date and time, for example "Monday 28 December". */
export function formatDay(isoDate: string): string {
  const date = new Date(isoDate);
  return `${weekday.format(date)} ${dayAndMonth.format(date)}`;
}

/** The date without the year, for example "1 January". */
export function formatDayAndMonth(isoDate: string): string {
  return dayAndMonth.format(new Date(isoDate));
}

/** A full hour, for example "09:00". */
export function formatHour(hour: number): string {
  return `${String(hour).padStart(2, "0")}:00`;
}

/** Monday to Friday of the week, for example "21–25 December". */
export function formatWeek(weekStart: string): string {
  const monday = new Date(weekStart);
  const friday = new Date(monday);
  friday.setUTCDate(monday.getUTCDate() + 4);

  // Not Intl's formatRange: Node.js and browsers put different spaces around the
  // dash, and React needs the server and the browser to produce the same text.
  return monday.getUTCMonth() === friday.getUTCMonth()
    ? `${monday.getUTCDate()}–${dayAndMonth.format(friday)}`
    : `${dayAndMonth.format(monday)} – ${dayAndMonth.format(friday)}`;
}
