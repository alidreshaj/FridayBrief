const dayAndMonth = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
const fullDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(isoDate: string): string {
  return fullDate.format(new Date(isoDate));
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

/** The first line of a commit message. The lines below it hold the details. */
export function commitTitle(message: string): string {
  return message.split("\n", 1)[0];
}
