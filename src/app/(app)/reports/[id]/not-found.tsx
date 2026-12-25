import Link from "next/link";

export default function ReportNotFound() {
  return (
    <>
      <h1 className="font-serif text-[38px] leading-none font-light tracking-tighter md:text-[62px]">
        This report doesn’t exist.
      </h1>
      <p className="mt-5 text-ink-soft">Check the address, or{" "}
        <Link href="/dashboard" className="text-ink underline underline-offset-4 hover:text-emerald">
          go back to the dashboard
        </Link>
        .</p>
    </>
  );
}
