import type { Client, Commit, Project, Report, User } from "@/types/models";

export interface UserRepository {
  findById(id: string): Promise<User | null>;
}

export interface ClientRepository {
  listByUser(userId: string): Promise<Client[]>;
  findById(id: string): Promise<Client | null>;
  add(client: Client): Promise<void>;
}

export interface ProjectRepository {
  listByClient(clientId: string): Promise<Project[]>;
  add(project: Project): Promise<void>;
}

export interface CommitRepository {
  listByProjectSince(projectId: string, since: Date): Promise<Commit[]>;
}

export interface ReportRepository {
  listByClient(clientId: string): Promise<Report[]>;
  findById(id: string): Promise<Report | null>;
  findByShareToken(token: string): Promise<Report | null>;
  update(report: Report): Promise<void>;
}
