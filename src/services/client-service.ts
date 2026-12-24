import { clientRepository, projectRepository } from "@/repositories";
import type { Client, Project } from "@/types/models";
import { getCurrentUserId } from "./current-user";

export const LANGUAGES: Record<string, string> = {
  en: "English",
  de: "German",
  fr: "French",
  it: "Italian",
  sq: "Albanian",
};

const MAX_NAME_LENGTH = 80;
// "name" or "owner/name", using the characters GitHub allows.
const REPO_NAME_PATTERN = /^([A-Za-z0-9-]{1,39}\/)?[A-Za-z0-9._-]{1,100}$/;

export type ClientWithProjects = Client & { projects: Project[] };

export async function listClients(): Promise<ClientWithProjects[]> {
  const clients = await clientRepository.listByUser(getCurrentUserId());
  return Promise.all(
    clients.map(async (client) => ({
      ...client,
      projects: await projectRepository.listByClient(client.id),
    })),
  );
}

/** Returns an error message, or null when the client was added. */
export async function addClient(name: string, language: string): Promise<string | null> {
  const trimmed = name.trim();
  if (!trimmed) return "Enter a client name.";
  if (trimmed.length > MAX_NAME_LENGTH) return `Use at most ${MAX_NAME_LENGTH} characters.`;
  if (!Object.hasOwn(LANGUAGES, language)) return "Choose a language from the list.";

  await clientRepository.add({
    id: crypto.randomUUID(),
    userId: getCurrentUserId(),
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
    createdAt: new Date().toISOString(),
  });
  return null;
}
