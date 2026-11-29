import { NavLink, Outlet } from "react-router";
import { cn } from "@/lib/utils";
import { ParentSwitcher } from "./ParentSwitcher";
import { ThemeToggle } from "./ThemeToggle";

const NAV_ITEMS = [
  { to: "today", label: "Today" },
  { to: "trends", label: "Trends" },
  { to: "alerts", label: "Alerts" },
  { to: "orders", label: "Orders" },
  { to: "memories", label: "Memories" },
  { to: "calls", label: "Calls" },
  { to: "settings", label: "Settings" },
] as const;

/** Dashboard frame: a left rail on desktop, a row of tabs on top on phones. */
export function AppShell() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl flex-col gap-8 px-5 py-6 md:flex-row md:gap-12 md:px-8 md:py-10">
      <aside className="space-y-4 md:sticky md:top-10 md:h-fit md:w-52 md:shrink-0">
        <p className="font-display text-2xl font-bold text-neel">HaalChaal</p>
        <ParentSwitcher />
        <nav aria-label="Main" className="flex gap-1 overflow-x-auto md:flex-col">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "rounded-md px-3 py-1.5 whitespace-nowrap text-ink-soft transition-colors hover:bg-paper hover:text-ink",
                  isActive && "bg-paper font-medium text-ink shadow-[inset_3px_0_0_var(--neel)]",
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <ThemeToggle />
      </aside>

      <main className="min-w-0 flex-1">
        <Outlet />
      </main>
    </div>
  );
}
