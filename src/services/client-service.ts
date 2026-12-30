import { clientRepository, projectRepository } from "@/repositories";
import { findLanguage } from "@/types/languages";
import type { Client, Project } from "@/types/models";
import { getCurrentUserId } from "./current-user";

const MAX_NAME_LENGTH = 80;
// "name" or "owner/name", using the characters GitHub allows.
const REPO_NAME_PATTERN = /^([A-Za-z0-9-]{1,39}\/)?[A-Za-z0-9._-]{1,100}$/;

export type ClientWithProjects = Client & { projects: Project[] };

export async function listClients(): Promise<ClientWithProjects[]> {
  const clients = await clientRepository.listByUser(await getCurrentUserId());
  return Promise.all(
    clients.map(async (client) => ({
      ...client,
      projects: await projectRepository.listByClient(client.id),
    })),
  );
}

export type NewClientErrors = { name?: string; language?: string };

/** Returns the errors per field, or null when the client was added. */
export async function addClient(name: string, language: string): Promise<NewClientErrors | null> {
  const trimmed = name.trim();
  const errors: NewClientErrors = {};
  if (!trimmed) errors.name = "Enter your client’s name.";
  else if (trimmed.length > MAX_NAME_LENGTH) errors.name = `Use at most ${MAX_NAME_LENGTH} characters.`;
  if (!findLanguage(language)) errors.language = "Choose the language your client reads.";
  if (errors.name || errors.language) return errors;

  await clientRepository.add({
    id: crypto.randomUUID(),
    userId: await getCurrentUserId(),
    name: trimmed,
    language,
    createdAt: new Date().toISOString(),
  });
  return null;
}

/**
 * Links a GitHub repository to a client, so its commits go into that client's report.
 * A repository can belong to only one client.
 * Returns an error message, or null on success.
 */
export async function addRepository(clientId: string, repoName: string): Promise<string | null> {
  const trimmed = repoName.trim();
  if (!REPO_NAME_PATTERN.test(trimmed)) return "Enter a repository name, for example owner/my-shop.";

  const clients = await listClients();
  if (!clients.some((client) => client.id === clientId)) return "Client not found.";

  // GitHub names are not case-sensitive.
  const owner = clients.find((client) =>
    client.projects.some((project) => project.repoName.toLowerCase() === trimmed.toLowerCase()),
  );
  if (owner) return `This repository is already linked to ${owner.name}.`;

  await projectRepository.add({
    id: crypto.randomUUID(),
    clientId,
    repoName: trimmed,
    inReports: true,
    createdAt: new Date().toISOString(),
  });
  return null;
}

/** Deletes a client with their repositories, commits and reports. Does nothing if it is not the user's client. */
export async function deleteClient(clientId: string): Promise<void> {
  const clients = await listClients();
  if (clients.some((client) => client.id === clientId)) await clientRepository.remove(clientId);
}

/** Chooses whether a repository goes into new reports. Reports that were already written do not change. */
export async function setInReports(projectId: string, inReports: boolean): Promise<void> {
  const projects = (await listClients()).flatMap((client) => client.projects);
  if (projects.some((project) => project.id === projectId)) await projectRepository.setInReports(projectId, inReports);
}

/** Unlinks a repository from its client. Reports that were already written keep their text. */
export async function removeRepository(projectId: string): Promise<void> {
  const projects = (await listClients()).flatMap((client) => client.projects);
  if (projects.some((project) => project.id === projectId)) await projectRepository.remove(projectId);
}
