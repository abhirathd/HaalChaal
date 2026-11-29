import { NavLink, Outlet } from "react-router";
import { useParentId } from "@/hooks/use-parent-id";
import { useApiQuery } from "@/lib/api/hooks";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "today", label: "Today" },
  { to: "trends", label: "Trends" },
  { to: "alerts", label: "Alerts" },
  { to: "orders", label: "Orders" },
  { to: "memories", label: "Memories" },
  { to: "calls", label: "Calls" },
  { to: "settings", label: "Settings" },
] as const;

export function AppShell() {
  const parentId = useParentId();
  const { data: parent } = useApiQuery("parents.get", { params: { parentId } });

  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl flex-col gap-8 px-5 py-6 md:flex-row md:gap-12 md:px-8 md:py-10">
      <aside className="md:sticky md:top-10 md:h-fit md:w-48 md:shrink-0">
        <p className="font-display text-2xl font-bold text-neel">HaalChaal</p>
        {parent && (
          <p className="mt-1 text-sm text-ink-soft">
            Looking after {parent.addressAs}, {parent.city}
          </p>
        )}
        <nav aria-label="Main" className="mt-6 flex gap-1 overflow-x-auto md:flex-col">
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
      </aside>

      <main className="min-w-0 flex-1">
        <Outlet />
      </main>
    </div>
  );
}
