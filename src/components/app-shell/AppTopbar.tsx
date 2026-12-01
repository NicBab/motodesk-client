"use client";

import Link from "next/link";
import { BarChart3, CalendarDays, Clock, UserCog } from "lucide-react";

const navigationItems = [
  {
    href: "/time-clock",
    label: "Time Clock",
    icon: Clock,
  },
  {
    href: "/employees",
    label: "Employees",
    icon: UserCog,
  },
  {
    href: "/scheduling",
    label: "Scheduling",
    icon: CalendarDays,
  },
  {
    href: "/reports",
    label: "Reports",
    icon: BarChart3,
  },
] as const;

export function AppTopbar() {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-zinc-200 bg-white px-6">
      <nav className="flex items-center gap-1">
        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
            >
              <Icon className="h-4 w-4" />

              {item.label}
            </Link>
          );
        })}
      </nav>

    </header>
  );
}
