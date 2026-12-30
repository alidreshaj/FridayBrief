import type { Client, Commit, Project, Report, SharedReport, User } from "@/types/models";
import type { Schedule } from "@/types/schedule";

export interface UserRepository {
  findById(id: string): Promise<User | null>;
}

export interface ClientRepository {
  listByUser(userId: string): Promise<Client[]>;
  findById(id: string): Promise<Client | null>;
  add(client: Client): Promise<void>;
  /** Also deletes the client's projects, commits and reports. */
  remove(id: string): Promise<void>;
}

export interface ProjectRepository {
  listByClient(clientId: string): Promise<Project[]>;
  add(project: Project): Promise<void>;
  setInReports(id: string, inReports: boolean): Promise<void>;
  /** Also deletes the project's commits. */
  remove(id: string): Promise<void>;
}

export interface CommitRepository {
  listByProjectSince(projectId: string, since: Date): Promise<Commit[]>;
  /** Saves the commits that are not saved yet and returns how many there were. */
  addNew(commits: Commit[]): Promise<number>;
}

export interface ReportRepository {
  listByClient(clientId: string): Promise<Report[]>;
  findById(id: string): Promise<Report | null>;
  /** Works without signing in, for the client who opens the link. */
  findShared(token: string): Promise<SharedReport | null>;
  add(report: Report): Promise<void>;
  update(report: Report): Promise<void>;
}

export interface ScheduleRepository {
  findByUser(userId: string): Promise<Schedule | null>;
  /** The schedules of all users that are turned on. */
  listEnabled(): Promise<{ userId: string; schedule: Schedule }[]>;
  /** Adds the user's schedule, or replaces the one they have. */
  save(userId: string, schedule: Schedule): Promise<void>;
}

export type Repositories = {
  userRepository: UserRepository;
  clientRepository: ClientRepository;
  projectRepository: ProjectRepository;
  commitRepository: CommitRepository;
  reportRepository: ReportRepository;
  scheduleRepository: ScheduleRepository;
};
