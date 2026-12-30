import type { Repositories } from "@/repositories/interfaces";
import type { Client, Commit, Project, Report, User } from "@/types/models";
import type { Schedule } from "@/types/schedule";

// Keeps the data in memory instead of Supabase. It does not check who asks, so a test
// also shows that the services check this themselves.

const empty = () => ({
  users: [] as User[],
  clients: [] as Client[],
  projects: [] as Project[],
  commits: [] as Commit[],
  reports: [] as Report[],
  schedules: new Map<string, Schedule>(),
});

export const store = empty();

export function resetStore() {
  Object.assign(store, empty());
}

const byId = <Row extends { id: string }>(rows: Row[], id: string) => rows.find((row) => row.id === id) ?? null;

export const jobRepositories: Repositories = {
  userRepository: {
    findById: async (id) => byId(store.users, id),
  },
  clientRepository: {
    listByUser: async (userId) => store.clients.filter((client) => client.userId === userId),
    findById: async (id) => byId(store.clients, id),
    add: async (client) => void store.clients.push(client),
    remove: async (id) => void (store.clients = store.clients.filter((client) => client.id !== id)),
  },
  projectRepository: {
    listByClient: async (clientId) => store.projects.filter((project) => project.clientId === clientId),
    add: async (project) => void store.projects.push(project),
    setInReports: async (id, inReports) => {
      store.projects = store.projects.map((project) => (project.id === id ? { ...project, inReports } : project));
    },
    remove: async (id) => void (store.projects = store.projects.filter((project) => project.id !== id)),
  },
  commitRepository: {
    listByProjectSince: async (projectId, since) =>
      store.commits.filter((commit) => commit.projectId === projectId && new Date(commit.committedAt) >= since),
    addNew: async (commits) => {
      const added = commits.filter(
        ({ projectId, sha }) => !store.commits.some((saved) => saved.projectId === projectId && saved.sha === sha),
      );
      store.commits.push(...added);
      return added.length;
    },
  },
  reportRepository: {
    listByClient: async (clientId) => store.reports.filter((report) => report.clientId === clientId),
    findById: async (id) => byId(store.reports, id),
    findShared: async () => null,
    add: async (report) => void store.reports.push(report),
    update: async (changed) => {
      store.reports = store.reports.map((report) => (report.id === changed.id ? changed : report));
    },
  },
  scheduleRepository: {
    findByUser: async (userId) => store.schedules.get(userId) ?? null,
    listEnabled: async () =>
      [...store.schedules].filter(([, { enabled }]) => enabled).map(([userId, schedule]) => ({ userId, schedule })),
    save: async (userId, schedule) => void store.schedules.set(userId, schedule),
  },
};

// The app has two sets of repositories. Here both use the same data.
export const {
  clientRepository,
  commitRepository,
  projectRepository,
  reportRepository,
  scheduleRepository,
  userRepository,
} = jobRepositories;
