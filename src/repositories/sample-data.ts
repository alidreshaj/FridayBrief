import type { Client, Commit, Project, Report, User } from "@/types/models";

export type Database = {
  users: User[];
  clients: Client[];
  projects: Project[];
  commits: Commit[];
  reports: Report[];
};

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

/** Builds sample data around the given date, so "this week" is never empty. */
export function createSampleData(now = new Date()): Database {
  // Monday 00:00 UTC of the current week.
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const monday = today - ((now.getUTCDay() + 6) % 7) * DAY_MS;

  const weekStart = (weeksAgo: number) =>
    new Date(monday - weeksAgo * 7 * DAY_MS).toISOString().slice(0, 10);
  // A moment earlier this week: never before Monday, never in the future.
  const hoursAgo = (hours: number) =>
    new Date(Math.max(monday, now.getTime() - hours * HOUR_MS)).toISOString();
  const daysFromNow = (days: number) => new Date(now.getTime() + days * DAY_MS).toISOString();

  const createdAt = daysFromNow(-60);

  return {
    users: [
      {
        id: "user-1",
        name: "Alex Developer",
        email: "alex@example.com",
        githubUsername: "alex-dev",
        createdAt,
      },
    ],
    clients: [
      { id: "client-1", userId: "user-1", name: "Acme GmbH", language: "de", createdAt },
      { id: "client-2", userId: "user-1", name: "Northwind Ltd", language: "en", createdAt },
      // Has no commits this week, to cover the empty case.
      { id: "client-3", userId: "user-1", name: "Studio Lumière", language: "fr", createdAt },
    ],
    projects: [
      { id: "project-1", clientId: "client-1", repoName: "acme-shop", createdAt },
      { id: "project-2", clientId: "client-1", repoName: "acme-admin", createdAt },
      { id: "project-3", clientId: "client-2", repoName: "northwind-api", createdAt },
      { id: "project-4", clientId: "client-3", repoName: "lumiere-site", createdAt },
    ],
    // Some messages are deliberately vague, like real commit history.
    commits: [
      { id: "commit-1", projectId: "project-1", sha: "a1f9c2e", message: "fix payment timeout", committedAt: hoursAgo(5) },
      { id: "commit-2", projectId: "project-1", sha: "7bd04a1", message: "add order confirmation email", committedAt: hoursAgo(28) },
      { id: "commit-3", projectId: "project-1", sha: "c3e8812", message: "wip", committedAt: hoursAgo(30) },
      { id: "commit-4", projectId: "project-2", sha: "f02a9bd", message: "export orders to CSV", committedAt: hoursAgo(50) },
      { id: "commit-5", projectId: "project-3", sha: "9c41de7", message: "speed up product search query", committedAt: hoursAgo(8) },
      { id: "commit-6", projectId: "project-3", sha: "2aa7f30", message: "fix stuff", committedAt: hoursAgo(33) },
    ],
    reports: [
      {
        id: "report-1",
        clientId: "client-1",
        weekStart: weekStart(0),
        status: "draft",
        shareToken: null,
        expiresAt: null,
        content: {
          summary: "Diese Woche haben wir den Bezahlvorgang stabiler gemacht und die Verwaltung erweitert.",
          sections: [
            {
              title: "acme-shop",
              items: [
                "Wir haben das Problem behoben, bei dem die Zahlung abgebrochen wurde.",
                "Kunden erhalten jetzt eine Bestellbestätigung per E-Mail.",
              ],
            },
            { title: "acme-admin", items: ["Bestellungen können jetzt als CSV-Datei exportiert werden."] },
          ],
        },
      },
      {
        id: "report-2",
        clientId: "client-2",
        weekStart: weekStart(1),
        status: "approved",
        shareToken: "demo-northwind",
        expiresAt: daysFromNow(30),
        content: {
          summary: "Last week we focused on making the product search faster.",
          sections: [
            {
              title: "northwind-api",
              items: ["Search results now load noticeably faster.", "We fixed several small errors."],
            },
          ],
        },
      },
      {
        id: "report-3",
        clientId: "client-1",
        weekStart: weekStart(1),
        status: "sent",
        shareToken: "demo-acme",
        expiresAt: daysFromNow(23),
        content: {
          summary: "Letzte Woche haben wir die Anmeldung verbessert.",
          sections: [{ title: "acme-shop", items: ["Sie können Ihr Passwort jetzt selbst zurücksetzen."] }],
        },
      },
      // Its link has expired, to cover that case.
      {
        id: "report-4",
        clientId: "client-1",
        weekStart: weekStart(6),
        status: "sent",
        shareToken: "demo-expired",
        expiresAt: daysFromNow(-5),
        content: {
          summary: "Diese Woche haben wir die Produktseiten überarbeitet.",
          sections: [{ title: "acme-shop", items: ["Produktbilder werden jetzt größer angezeigt."] }],
        },
      },
    ],
  };
}
