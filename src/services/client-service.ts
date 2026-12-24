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
