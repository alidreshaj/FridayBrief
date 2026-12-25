import type { Client, Project } from "@/types/models";
import type { ClientRepository, ProjectRepository } from "./interfaces";
import { createSupabaseClient } from "./supabase-client";

// Reads and saves in the Supabase database. Row Level Security also checks every
// request there, so a user never reaches the rows of someone else.

type ClientRow = { id: string; user_id: string; name: string; language: string; created_at: string };
type ProjectRow = { id: string; client_id: string; repo_name: string; created_at: string };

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

// The database uses snake_case names, the app camelCase.

function toClient(row: ClientRow): Client {
  return { id: row.id, userId: row.user_id, name: row.name, language: row.language, createdAt: row.created_at };
}

function toProject(row: ProjectRow): Project {
  return { id: row.id, clientId: row.client_id, repoName: row.repo_name, createdAt: row.created_at };
}

/** Ids can come from the address bar. The database refuses anything that is not a UUID. */
function isUuid(id: string): boolean {
  return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);
}

/** Stops the request, so a failed read never looks like an empty list. */
function databaseError(error: { message: string }): Error {
  return new Error(`Database request failed: ${error.message}`, { cause: error });
}
