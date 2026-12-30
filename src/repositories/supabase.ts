import type { SupabaseClient } from "@supabase/supabase-js";
import type { Client, Commit, Project, Report, ReportContent, ReportStatus, SharedReport, User } from "@/types/models";
import type { Schedule } from "@/types/schedule";
import type { Repositories } from "./interfaces";
import { createVisitorClient } from "./supabase-client";

// Reads and saves in the Supabase database. Row Level Security also checks every request
// of a user there, so they never reach the rows of someone else.

type UserRow = { id: string; name: string; email: string; github_username: string; created_at: string };
type ClientRow = { id: string; user_id: string; name: string; language: string; created_at: string };
type ProjectRow = { id: string; client_id: string; repo_name: string; in_reports: boolean; created_at: string };
type CommitRow = { id: string; project_id: string; sha: string; message: string; committed_at: string };
type ReportRow = {
  id: string;
  client_id: string;
  week_start: string;
  content: ReportContent;
  status: ReportStatus;
  share_token: string | null;
  expires_at: string | null;
};

type ScheduleRow = { user_id: string; enabled: boolean; day: number; hour: number; time_zone: string };

/** The database leaves out the last three once the link has expired. */
type SharedReportRow = { language: string; author_name: string; expires_at: string } & (
  | { client_name: string; week_start: string; content: ReportContent }
  | { client_name: null; week_start: null; content: null }
);

/** All repositories, using the given connection: as the signed-in user, or as the scheduled job. */
export function createRepositories(connect: () => Promise<SupabaseClient> | SupabaseClient): Repositories {
  return {
    userRepository: {
      async findById(id) {
        const supabase = await connect();
        const { data, error } = await supabase.from("users").select("*").eq("id", id).maybeSingle();
        if (error) throw databaseError(error);
        return data && toUser(data);
      },
    },

    clientRepository: {
      async listByUser(userId) {
        const supabase = await connect();
        const { data, error } = await supabase.from("clients").select("*").eq("user_id", userId).order("created_at");
        if (error) throw databaseError(error);
        return data.map(toClient);
      },

      async findById(id) {
        if (!isUuid(id)) return null;
        const supabase = await connect();
        const { data, error } = await supabase.from("clients").select("*").eq("id", id).maybeSingle();
        if (error) throw databaseError(error);
        return data && toClient(data);
      },

      async add(client) {
        const supabase = await connect();
        const row: ClientRow = {
          id: client.id,
          user_id: client.userId,
          name: client.name,
          language: client.language,
          created_at: client.createdAt,
        };
        const { error } = await supabase.from("clients").insert(row);
        if (error) throw databaseError(error);
      },

      async remove(id) {
        const supabase = await connect();
        // single() fails when no row was deleted, so a failed delete never looks done.
        const { error } = await supabase.from("clients").delete().eq("id", id).select("id").single();
        if (error) throw databaseError(error);
      },
    },

    projectRepository: {
      async listByClient(clientId) {
        const supabase = await connect();
        const { data, error } = await supabase.from("projects").select("*").eq("client_id", clientId).order("created_at");
        if (error) throw databaseError(error);
        return data.map(toProject);
      },

      async add(project) {
        const supabase = await connect();
        const row: ProjectRow = {
          id: project.id,
          client_id: project.clientId,
          repo_name: project.repoName,
          in_reports: project.inReports,
          created_at: project.createdAt,
        };
        const { error } = await supabase.from("projects").insert(row);
        if (error) throw databaseError(error);
      },

      async setInReports(id, inReports) {
        const supabase = await connect();
        const changes: Pick<ProjectRow, "in_reports"> = { in_reports: inReports };
        // single() fails when no row was changed, so a lost change never looks saved.
        const { error } = await supabase.from("projects").update(changes).eq("id", id).select("id").single();
        if (error) throw databaseError(error);
      },

      async remove(id) {
        const supabase = await connect();
        // single() fails when no row was deleted, so a failed delete never looks done.
        const { error } = await supabase.from("projects").delete().eq("id", id).select("id").single();
        if (error) throw databaseError(error);
      },
    },

    commitRepository: {
      async listByProjectSince(projectId, since) {
        const supabase = await connect();
        const { data, error } = await supabase
          .from("commits")
          .select("*")
          .eq("project_id", projectId)
          .gte("committed_at", since.toISOString())
          .order("committed_at", { ascending: false });
        if (error) throw databaseError(error);
        return data.map(toCommit);
      },

      async addNew(commits) {
        if (commits.length === 0) return 0;
        const supabase = await connect();
        const rows = commits.map(
          (commit): CommitRow => ({
            id: commit.id,
            project_id: commit.projectId,
            sha: commit.sha,
            message: commit.message,
            committed_at: commit.committedAt,
          }),
        );
        // The database skips a commit that the project already has, and returns only the new ones.
        const { data, error } = await supabase
          .from("commits")
          .upsert(rows, { onConflict: "project_id,sha", ignoreDuplicates: true })
          .select("id");
        if (error) throw databaseError(error);
        return data.length;
      },
    },

    reportRepository: {
      async listByClient(clientId) {
        const supabase = await connect();
        const { data, error } = await supabase.from("reports").select("*").eq("client_id", clientId);
        if (error) throw databaseError(error);
        return data.map(toReport);
      },

      async findById(id) {
        if (!isUuid(id)) return null;
        const supabase = await connect();
        const { data, error } = await supabase.from("reports").select("*").eq("id", id).maybeSingle();
        if (error) throw databaseError(error);
        return data && toReport(data);
      },

      async findShared(token) {
        if (!isUuid(token)) return null;
        // Visitors cannot read the tables, only this one function in the database.
        const { data, error } = await createVisitorClient()
          .rpc("get_shared_report", { token })
          .maybeSingle<SharedReportRow>();
        if (error) throw databaseError(error);
        return data && toSharedReport(data);
      },

      async add(report) {
        const supabase = await connect();
        const row: ReportRow = {
          id: report.id,
          client_id: report.clientId,
          week_start: report.weekStart,
          content: report.content,
          status: report.status,
          share_token: report.shareToken,
          expires_at: report.expiresAt,
        };
        const { error } = await supabase.from("reports").insert(row);
        if (error) throw databaseError(error);
      },

      async update(report) {
        const supabase = await connect();
        const changes: Omit<ReportRow, "id" | "client_id" | "week_start"> = {
          content: report.content,
          status: report.status,
          share_token: report.shareToken,
          expires_at: report.expiresAt,
        };
        // single() fails when no row was changed, so a lost change never looks saved.
        const { error } = await supabase.from("reports").update(changes).eq("id", report.id).select("id").single();
        if (error) throw databaseError(error);
      },
    },

    scheduleRepository: {
      async findByUser(userId) {
        const supabase = await connect();
        const { data, error } = await supabase.from("schedules").select("*").eq("user_id", userId).maybeSingle();
        if (error) throw databaseError(error);
        return data && toSchedule(data);
      },

      async listEnabled() {
        const supabase = await connect();
        const { data, error } = await supabase.from("schedules").select("*").eq("enabled", true);
        if (error) throw databaseError(error);
        return data.map((row) => ({ userId: row.user_id, schedule: toSchedule(row) }));
      },

      async save(userId, schedule) {
        const supabase = await connect();
        const row: ScheduleRow = {
          user_id: userId,
          enabled: schedule.enabled,
          day: schedule.day,
          hour: schedule.hour,
          time_zone: schedule.timeZone,
        };
        const { error } = await supabase.from("schedules").upsert(row);
        if (error) throw databaseError(error);
      },
    },
  };
}

// The database uses snake_case names, the app camelCase.

function toUser(row: UserRow): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    githubUsername: row.github_username,
    createdAt: row.created_at,
  };
}

function toClient(row: ClientRow): Client {
  return { id: row.id, userId: row.user_id, name: row.name, language: row.language, createdAt: row.created_at };
}

function toProject(row: ProjectRow): Project {
  return {
    id: row.id,
    clientId: row.client_id,
    repoName: row.repo_name,
    inReports: row.in_reports,
    createdAt: row.created_at,
  };
}

function toCommit(row: CommitRow): Commit {
  return {
    id: row.id,
    projectId: row.project_id,
    sha: row.sha,
    message: row.message,
    committedAt: row.committed_at,
  };
}

function toReport(row: ReportRow): Report {
  return {
    id: row.id,
    clientId: row.client_id,
    weekStart: row.week_start,
    content: row.content,
    status: row.status,
    shareToken: row.share_token,
    expiresAt: row.expires_at,
  };
}

function toSchedule(row: ScheduleRow): Schedule {
  return { enabled: row.enabled, day: row.day, hour: row.hour, timeZone: row.time_zone };
}

function toSharedReport(row: SharedReportRow): SharedReport {
  const link = { language: row.language, authorName: row.author_name, expiresAt: row.expires_at };
  if (row.content === null) return { ...link, expired: true };
  return { ...link, expired: false, clientName: row.client_name, weekStart: row.week_start, content: row.content };
}

/** Ids can come from the address bar. The database refuses anything that is not a UUID. */
function isUuid(id: string): boolean {
  return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);
}

/** Stops the request, so a failed read never looks like an empty list. */
function databaseError(error: { message: string }): Error {
  return new Error(`Database request failed: ${error.message}`, { cause: error });
}
