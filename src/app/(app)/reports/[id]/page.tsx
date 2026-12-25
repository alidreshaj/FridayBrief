import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReportEditor } from "@/components/report-editor";
import { ReportReader } from "@/components/report-reader";
import { getReport, isLinkExpired, listSectionCommits } from "@/services/report-service";
import { findLanguage } from "@/types/languages";

export const metadata: Metadata = { title: "Report" };

export default async function ReportPage({ params }: PageProps<"/reports/[id]">) {
  const { id } = await params;
  const found = await getReport(id);
  if (!found) notFound();

  const { report, client } = found;
  const shared = {
    report,
    commits: await listSectionCommits(report),
    clientName: client.name,
    language: client.language,
    languageName: findLanguage(client.language)?.name ?? client.language,
  };

  return (
    <>
      <Link href="/dashboard" className="mb-3 inline-flex min-h-11 items-center underline underline-offset-4 hover:text-emerald">
        Back to dashboard
      </Link>
      <h1 className="mb-7 font-serif text-[38px] leading-none font-light tracking-tighter text-balance break-words md:mb-10 md:text-[62px]">
        Report for {client.name}
      </h1>
      {report.status === "draft" ? (
        <ReportEditor {...shared} />
      ) : (
        <ReportReader
          {...shared}
          shareUrl={`${await getOrigin()}/r/${report.shareToken}`}
          linkExpired={isLinkExpired(report)}
        />
      )}
    </>
  );
}

/** The address the app is open at, for example "http://localhost:3000". */
async function getOrigin(): Promise<string> {
  const requestHeaders = await headers();
  return `${requestHeaders.get("x-forwarded-proto") ?? "http"}://${requestHeaders.get("host")}`;
}
