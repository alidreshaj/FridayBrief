import { commitRepository } from "@/repositories";
import type { Commit } from "@/types/models";
import { listClients } from "./client-service";
import { startOfWeek } from "./week";

export type ProjectActivity = {
  projectId: string;
  repoName: string;
  clientName: string;
  commits: Commit[];
};

/** This week's commits, grouped by project. Projects without commits are left out. */
export async function getWeeklyActivity(): Promise<ProjectActivity[]> {
  const since = startOfWeek(new Date());
  const clients = await listClients();

  const activity = await Promise.all(
    clients.flatMap((client) =>
      client.projects.map(async (project) => ({
        projectId: project.id,
        repoName: project.repoName,
        clientName: client.name,
        commits: await commitRepository.listByProjectSince(project.id, since),
      })),
    ),
  );

  return activity.filter((project) => project.commits.length > 0);
}
