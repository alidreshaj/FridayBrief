import type { Metadata } from "next";
import { connection } from "next/server";
import { AddClientForm } from "@/components/add-client-form";
import { AddRepositoryForm } from "@/components/add-repository-form";
import { listClients } from "@/services/client-service";
import { findLanguage } from "@/types/languages";

export const metadata: Metadata = { title: "Clients" };

export default async function ClientsPage() {
  // The data changes while the app runs, so render on each request, not at build time.
  await connection();
  const clients = await listClients();

  return (
    <>
      <h1 className="mb-7 font-serif text-[42px] leading-none font-light tracking-tighter text-balance md:mb-12 md:text-[70px]">
        Who you write to
      </h1>

      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-20">
        {clients.length === 0 ? (
          <p className="max-w-[15em] border-t border-line py-7 font-serif text-3xl leading-tight">
            No clients yet. Add the first one, and their Friday report starts here.
          </p>
        ) : (
          <ul className="border-b border-line">
            {clients.map((client) => (
              <li key={client.id} className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 border-t border-line py-6">
                <div className="min-w-0">
                  <h2 className="font-serif text-[28px] leading-tight tracking-tight break-words md:text-4xl">
                    {client.name}
                  </h2>
                  <p className="mt-1.5 text-ink-soft">Reads in {findLanguage(client.language)?.name}</p>
                </div>
                <ul className="min-w-0 font-mono text-sm leading-7 break-all">
                  {client.projects.map((project) => (
                    <li key={project.id}>{project.repoName}</li>
                  ))}
                </ul>
                <AddRepositoryForm clientId={client.id} clientName={client.name} />
              </li>
            ))}
          </ul>
        )}

        <AddClientForm />
      </div>
    </>
  );
}
