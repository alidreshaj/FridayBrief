import type { Metadata } from "next";
import { connection } from "next/server";
import { AddClientForm } from "@/components/add-client-form";
import { AddRepositoryForm } from "@/components/add-repository-form";
import { ConfirmButton } from "@/components/confirm-button";
import { InReportsCheckbox } from "@/components/in-reports-checkbox";
import { listClients } from "@/services/client-service";
import { findLanguage } from "@/types/languages";
import { deleteClientAction, removeRepositoryAction, setInReportsAction } from "./actions";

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
                <ul className="min-w-0 font-mono text-sm">
                  {client.projects.map((project) => (
                    <li key={project.id} className="flex flex-wrap items-center gap-x-5 md:justify-end">
                      <span className={`min-w-0 break-all ${project.inReports ? "" : "text-ink-muted"}`}>
                        {project.repoName}
                      </span>
                      <div className="flex shrink-0 items-start gap-5">
                        <InReportsCheckbox
                          repoName={project.repoName}
                          inReports={project.inReports}
                          action={setInReportsAction.bind(null, project.id)}
                        />
                        <ConfirmButton
                          label="Remove"
                          ariaLabel={`Remove ${project.repoName}`}
                          title={`Remove ${project.repoName}?`}
                          description={`Its commits will no longer go into reports for ${client.name}. Reports you already have keep their text. Nothing changes on GitHub.`}
                          confirmLabel="Remove repository"
                          pendingLabel="Removing…"
                          danger
                          action={removeRepositoryAction.bind(null, project.id)}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="flex w-full flex-wrap items-start justify-between gap-x-8">
                  <AddRepositoryForm clientId={client.id} clientName={client.name} />
                  <ConfirmButton
                    label="Delete client"
                    ariaLabel={`Delete ${client.name}`}
                    title={`Delete ${client.name}?`}
                    description="All their reports and saved commits are deleted too, and links you sent them stop working. This cannot be undone. Nothing changes on GitHub."
                    confirmLabel="Delete client"
                    pendingLabel="Deleting…"
                    danger
                    action={deleteClientAction.bind(null, client.id)}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}

        <AddClientForm />
      </div>
    </>
  );
}
