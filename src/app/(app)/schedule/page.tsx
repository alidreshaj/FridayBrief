import type { Metadata } from "next";
import { connection } from "next/server";
import { ScheduleForm } from "@/components/schedule-form";
import { getSchedule } from "@/services/schedule-service";

export const metadata: Metadata = { title: "Schedule" };

export default async function SchedulePage() {
  // The next date depends on the current time, so render on each request, not at build time.
  await connection();
  const saved = await getSchedule();

  return (
    <>
      <h1 className="mb-7 font-serif text-[42px] leading-none font-light tracking-tighter text-balance md:mb-12 md:text-[70px]">
        When you write
      </h1>
      <ScheduleForm saved={saved} now={new Date().toISOString()} />
    </>
  );
}
