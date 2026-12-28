import type { Metadata } from "next";
import { connection } from "next/server";
import { AlsoThisWeek, RecentReports } from "@/components/dashboard-aside";
import { DashboardLead } from "@/components/dashboard-lead";
import { GetCommits } from "@/components/get-commits";
import { getDashboard } from "@/services/dashboard-service";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  // The data changes while the app runs, so render on each request, not at build time.
  await connection();
  const dashboard = await getDashboard();
  // Drafts are already shown in full in the main column.
  const otherClients = dashboard.clientWeeks.filter(({ report }) => report?.status !== "draft");

  return (
    <div className="grid gap-12 xl:grid-cols-[minmax(0,1fr)_18.5rem] xl:gap-14">
      <DashboardLead dashboard={dashboard} />
      <aside className="grid content-start gap-11 md:grid-cols-2 xl:grid-cols-1 xl:pt-4">
        {dashboard.clientWeeks.length > 0 && (
          <div className="md:col-span-2 xl:col-span-1">
            <GetCommits />
          </div>
        )}
        {otherClients.length > 0 && <AlsoThisWeek clientWeeks={otherClients} />}
        {dashboard.recentReports.length > 0 && <RecentReports reports={dashboard.recentReports} />}
      </aside>
    </div>
  );
}
