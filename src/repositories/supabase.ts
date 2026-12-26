import type { Client, Commit, Project, Report, ReportContent, ReportStatus, User } from "@/types/models";
import type {
  ClientRepository,
  CommitRepository,
  ProjectRepository,
  ReportRepository,
  UserRepository,
} from "./interfaces";
import { createSupabaseClient } from "./supabase-client";

// Reads and saves in the Supabase database. Row Level Security also checks every
// request there, so a user never reaches the rows of someone else.

type UserRow = { id: string; name: string; email: string; github_username: string; created_at: string };
type ClientRow = { id: string; user_id: string; name: string; language: string; created_at: string };
type ProjectRow = { id: string; client_id: string; repo_name: string; created_at: string };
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

const PERMISSION_DENIED = "42501";

export const userRepository: UserRepository = {
  async findById(id) {
    const supabase = await createSupabaseClient();
    const { data, error } = await supabase.from("users").select("*").eq("id", id).maybeSingle();
    if (error) throw databaseError(error);
    return data && toUser(data);
  },
};

export const clientRepository: ClientRepository = {
  async listByUser(userId) {
    const supabase = await createSupabaseClient();
    const { data, error } = await supabase.from("clients").select("*").eq("user_id", userId).order("created_at");
    if (error) throw databaseError(error);
    return data.map(toClient);
  },

  async findById(id) {
    if (!isUuid(id)) return null;
    const supabase = await createSupabaseClient();
    const { data, error } = await supabase.from("clients").select("*").eq("id", id).maybeSingle();
    if (error) throw databaseError(error);
    return data && toClient(data);
  },

  async add(client) {
    const supabase = await createSupabaseClient();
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
};

export const projectRepository: ProjectRepository = {
  async listByClient(clientId) {
    const supabase = await createSupabaseClient();
    const { data, error } = await supabase.from("projects").select("*").eq("client_id", clientId).order("created_at");
    if (error) throw databaseError(error);
    return data.map(toProject);
  },

  async add(project) {
    const supabase = await createSupabaseClient();
    const row: ProjectRow = {
      id: project.id,
      client_id: project.clientId,
      repo_name: project.repoName,
      created_at: project.createdAt,
    };
    const { error } = await supabase.from("projects").insert(row);
    if (error) throw databaseError(error);
  },
};

export const commitRepository: CommitRepository = {
  async listByProjectSince(projectId, since) {
    const supabase = await createSupabaseClient();
    const { data, error } = await supabase
      .from("commits")
      .select("*")
      .eq("project_id", projectId)
      .gte("committed_at", since.toISOString())
      .order("committed_at", { ascending: false });
    if (error) throw databaseError(error);
    return data.map(toCommit);
  },
};

export const reportRepository: ReportRepository = {
  async listByClient(clientId) {
    const supabase = await createSupabaseClient();
    const { data, error } = await supabase.from("reports").select("*").eq("client_id", clientId);
    if (error) throw databaseError(error);
    return data.map(toReport);
  },

  async findById(id) {
    if (!isUuid(id)) return null;
    const supabase = await createSupabaseClient();
    const { data, error } = await supabase.from("reports").select("*").eq("id", id).maybeSingle();
    if (error) throw databaseError(error);
    return data && toReport(data);
  },

  async findByShareToken(token) {
    const supabase = await createSupabaseClient();
    const { data, error } = await supabase.from("reports").select("*").eq("share_token", token).maybeSingle();
    // Visitors who are not signed in may not read reports yet, so for them no link exists.
    if (error?.code === PERMISSION_DENIED) return null;
    if (error) throw databaseError(error);
    return data && toReport(data);
  },

  async update(report) {
    const supabase = await createSupabaseClient();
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
};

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
  return { id: row.id, clientId: row.client_id, repoName: row.repo_name, createdAt: row.created_at };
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

/** Ids can come from the address bar. The database refuses anything that is not a UUID. */
function isUuid(id: string): boolean {
  return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);
}

/** Stops the request, so a failed read never looks like an empty list. */
function databaseError(error: { message: string }): Error {
  return new Error(`Database request failed: ${error.message}`, { cause: error });
}
