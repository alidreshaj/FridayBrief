import Link from "next/link";
import { Suspense } from "react";
import { signOutAction } from "@/app/auth-actions";
import { getCurrentUser } from "@/services/current-user";
import { NavLink } from "./nav-link";

export function AppHeader() {
  return (
    <header className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-x-4 px-5 py-5 md:px-12">
      <Link href="/dashboard" className="flex min-h-11 items-center font-serif text-[25px] font-medium tracking-tight">
        FridayBrief
      </Link>
      <div className="flex flex-wrap items-center gap-x-6">
        <nav aria-label="Main" className="flex gap-6">
          {/* The current path is only known at request time on pages like /reports/[id]. */}
          <Suspense>
            <NavLink href="/dashboard" label="Dashboard" />
            <NavLink href="/clients" label="Clients" />
            <NavLink href="/schedule" label="Schedule" />
          </Suspense>
        </nav>
        <Suspense>
          <Account />
        </Suspense>
      </div>
    </header>
  );
}

async function Account() {
  const user = await getCurrentUser();
  if (!user) return null;

  return (
    <form action={signOutAction} className="flex items-center gap-6 md:border-l md:border-line md:pl-6">
      <span className="hidden text-ink-muted md:block">{user.name}</span>
      <button className="min-h-11 cursor-pointer hover:text-emerald">Sign out</button>
    </form>
  );
}
