import type {
  ClientRepository,
  CommitRepository,
  ProjectRepository,
  ReportRepository,
  UserRepository,
} from "./interfaces";
import { createSampleData, type Database } from "./sample-data";

// Data lives in memory and is lost when the server restarts. It is kept on
// globalThis so that hot reload in development does not reset it.
const globalStore = globalThis as typeof globalThis & { fridayBriefDb?: Database };
const db = (globalStore.fridayBriefDb ??= createSampleData());

// Data is copied on the way in and out, so callers cannot change what is stored
// by accident. A real database behaves the same way.

export const userRepository: UserRepository = {
  async findById(id) {
    return structuredClone(db.users.find((user) => user.id === id) ?? null);
  },
};

export const clientRepository: ClientRepository = {
  async listByUser(userId) {
    return structuredClone(db.clients.filter((client) => client.userId === userId));
  },
  async findById(id) {
    return structuredClone(db.clients.find((client) => client.id === id) ?? null);
  },
  async add(client) {
    db.clients.push(structuredClone(client));
  },
};

export const projectRepository: ProjectRepository = {
  async listByClient(clientId) {
    return structuredClone(db.projects.filter((project) => project.clientId === clientId));
  },
  async add(project) {
    db.projects.push(structuredClone(project));
  },
};

export const commitRepository: CommitRepository = {
  async listByProjectSince(projectId, since) {
    const commits = db.commits
      .filter((commit) => commit.projectId === projectId && new Date(commit.committedAt) >= since)
      .sort((a, b) => b.committedAt.localeCompare(a.committedAt));
    return structuredClone(commits);
  },
};

export const reportRepository: ReportRepository = {
  async listByClient(clientId) {
    return structuredClone(db.reports.filter((report) => report.clientId === clientId));
  },
  async findById(id) {
    return structuredClone(db.reports.find((report) => report.id === id) ?? null);
  },
  async findByShareToken(token) {
    return structuredClone(db.reports.find((report) => report.shareToken === token) ?? null);
  },
  async update(report) {
    const index = db.reports.findIndex((existing) => existing.id === report.id);
    if (index >= 0) db.reports[index] = structuredClone(report);
  },
};
