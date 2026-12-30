import type { Report } from "@/types/models";
import type { Schedule } from "@/types/schedule";
import { store } from "./repositories";

// Short ways to put data into the store. Names are used as ids, which keeps the tests readable.

const createdAt = "2026-12-01T00:00:00Z";

export function addUser(id: string, schedule?: Partial<Schedule>) {
  store.users.push({ id, name: id, email: `${id}@example.com`, githubUsername: id, createdAt });
  if (schedule) store.schedules.set(id, { enabled: true, day: 5, hour: 17, timeZone: "UTC", ...schedule });
}

export function addClient(id: string, userId = "ana") {
  store.clients.push({ id, userId, name: id, language: "en", createdAt });
}

export function addProject(repoName: string, clientId: string, inReports = true) {
  store.projects.push({ id: repoName, clientId, repoName, inReports, createdAt });
}

export function addCommit(projectId: string, message: string, committedAt = "2026-12-29T09:00:00Z") {
  store.commits.push({ id: message, projectId, sha: message, message, committedAt });
}

export function addReport(id: string, clientId: string, changes: Partial<Report> = {}) {
  store.reports.push({
    id,
    clientId,
    weekStart: "2026-12-28",
    content: { summary: "A good week.", sections: [{ title: "shop", items: ["We fixed the payments."] }] },
    status: "draft",
    shareToken: null,
    expiresAt: null,
    ...changes,
  });
}
