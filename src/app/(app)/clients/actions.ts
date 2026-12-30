"use server";

import { revalidatePath } from "next/cache";
import {
  addClient,
  addRepository,
  deleteClient,
  removeRepository,
  setInReports,
  type NewClientErrors,
} from "@/services/client-service";

export type ClientFormState = { errors?: NewClientErrors; added?: string };
export type RepositoryFormState = { error?: string; added?: string };

export async function addClientAction(formData: FormData): Promise<ClientFormState> {
  const name = String(formData.get("name") ?? "");
  const errors = await addClient(name, String(formData.get("language") ?? ""));
  if (errors) return { errors };

  revalidatePath("/clients");
  return { added: name.trim() };
}

export async function addRepositoryAction(clientId: string, formData: FormData): Promise<RepositoryFormState> {
  const repoName = String(formData.get("repo") ?? "");
  const error = await addRepository(clientId, repoName);
  if (error) return { error };

  revalidatePath("/clients");
  return { added: repoName.trim() };
}

export async function deleteClientAction(clientId: string): Promise<void> {
  await deleteClient(clientId);
  revalidatePath("/clients");
}

export async function setInReportsAction(projectId: string, inReports: boolean): Promise<void> {
  await setInReports(projectId, inReports);
  revalidatePath("/clients");
}

export async function removeRepositoryAction(projectId: string): Promise<void> {
  await removeRepository(projectId);
  revalidatePath("/clients");
}
