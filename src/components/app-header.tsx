import Link from "next/link";
import { Suspense } from "react";
import { NavLink } from "./nav-link";

export function AppHeader() {
  return (
    <header className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-x-4 px-5 py-5 md:px-12">
      <Link href="/clients" className="flex min-h-11 items-center font-serif text-[25px] font-medium tracking-tight">
        FridayBrief
      </Link>
      {/* The Dashboard link is added together with that screen. */}
      <nav aria-label="Main">
        {/* The current path is only known at request time on pages like /reports/[id]. */}
        <Suspense>
          <NavLink href="/clients" label="Clients" />
        </Suspense>
      </nav>
    </header>
  );
}
