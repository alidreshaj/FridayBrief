"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** A menu link that is underlined while its screen is open. */
export function NavLink({ href, label }: { href: Route; label: string }) {
  const active = usePathname() === href;
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className="flex min-h-11 items-center hover:text-emerald aria-[current=page]:font-medium aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-[7px]"
    >
      {label}
    </Link>
  );
}
