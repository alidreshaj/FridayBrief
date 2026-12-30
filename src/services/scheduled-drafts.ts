import { jobRepositories } from "@/repositories";
import type { Client, User } from "@/types/models";
import { readLocalTime } from "@/types/schedule";
import { updateProjectCommits } from "./commit-service";
import { writeWeekDraft } from "./report-service";
import { startOfWeek } from "./week";

type Outcome = "created" | "alreadyWritten" | "withoutCommits" | "failed";

/** How many users were due, and what happened to their clients. */
export type ScheduledDrafts = { users: number } & Record<Outcome, number>;

/** Does for every user who chose this hour what the two dashboard buttons do by hand. */
export async function writeScheduledDrafts(now: Date): Promise<ScheduledDrafts> {
  const result: ScheduledDrafts = { users: 0, created: 0, alreadyWritten: 0, withoutCommits: 0, failed: 0 };

  // One user after the other, so that GitHub does not get all requests at once.
  for (const { userId, schedule } of await jobRepositories.scheduleRepository.listEnabled()) {
    const local = readLocalTime(now, schedule.timeZone);
    if (local.day !== schedule.day || local.hour !== schedule.hour) continue;

    result.users++;
    try {
      // The user's own date decides the week: late on Sunday in New York it is already Monday in UTC.
      for (const outcome of await writeUserDrafts(userId, startOfWeek(local.date))) result[outcome]++;
    } catch (error) {
      // One user who fails must not stop the others.
      console.error(error);
      result.failed++;
    }
  }
  return result;
}

async function writeUserDrafts(userId: string, monday: Date): Promise<Outcome[]> {
  const user = await jobRepositories.userRepository.findById(userId);
  if (!user) throw new Error(`User ${userId} not found`);

  const clients = await jobRepositories.clientRepository.listByUser(userId);
  return Promise.all(
    clients.map((client) =>
      writeClientDraft(client, user, monday).catch((error): Outcome => {
        console.error(error);
        return "failed";
      }),
    ),
  );
}

async function writeClientDraft(client: Client, user: User, monday: Date): Promise<Outcome> {
  const linked = await jobRepositories.projectRepository.listByClient(client.id);
  const projects = linked.filter((project) => project.inReports);
  const updates = await Promise.all(
    projects.map((project) => updateProjectCommits(project, user, monday, jobRepositories)),
  );

  // Without all repositories the draft would miss work and nobody would notice.
  // The dashboard button shows the user what is wrong.
  const errors = updates.flatMap(({ error }) => error ?? []);
  if (errors.length > 0) {
    console.error(`No draft for client ${client.id}: ${errors.join(" ")}`);
    return "failed";
  }

  const draft = await writeWeekDraft(client.id, monday, jobRepositories);
  if (!draft) return "withoutCommits";
  return draft.isNew ? "created" : "alreadyWritten";
}
