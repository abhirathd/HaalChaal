import {
  BellIcon,
  BookHeartIcon,
  ChartLineIcon,
  PackageIcon,
  PhoneIcon,
  SettingsIcon,
  SunIcon,
} from "lucide-react";
import { NavLink, Outlet, useMatch } from "react-router";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/paceui/sidebar";
import { useParentId } from "@/hooks/use-parent-id";
import { useApiQuery } from "@/lib/api/hooks";
import { TOUR_TARGETS, tourTarget, type TourTarget } from "@/lib/tour";
import { AppTour } from "./AppTour";
import { ParentSwitcher } from "./ParentSwitcher";
import { ThemeToggle } from "./ThemeToggle";

interface NavItem {
  to: string;
  label: string;
  icon: typeof SunIcon;
  tour?: TourTarget;
}

const NAV_ITEMS: NavItem[] = [
  { to: "today", label: "Today", icon: SunIcon },
  { to: "trends", label: "Trends", icon: ChartLineIcon },
  { to: "alerts", label: "Alerts", icon: BellIcon, tour: TOUR_TARGETS.alerts },
  { to: "orders", label: "Orders", icon: PackageIcon, tour: TOUR_TARGETS.orders },
  { to: "memories", label: "Memories", icon: BookHeartIcon },
  { to: "calls", label: "Calls", icon: PhoneIcon },
  { to: "settings", label: "Settings", icon: SettingsIcon },
];

/** One sidebar link; active for its section and anything under it (calls/:callId). */
function NavItemLink({ item, badge }: { item: NavItem; badge?: number }) {
  const parentId = useParentId();
  const isActive = useMatch(`/p/${parentId}/${item.to}/*`) !== null;
  const { isMobile, setOpenMobile } = useSidebar();
  const Icon = item.icon;

  return (
    <SidebarMenuItem {...(item.tour ? tourTarget(item.tour) : {})}>
      <SidebarMenuButton
        render={<NavLink to={item.to} viewTransition />}
        isActive={isActive}
        onClick={() => {
          // The phone menu is a sheet that would otherwise stay open over the new page.
          if (isMobile) setOpenMobile(false);
        }}
      >
        <Icon aria-hidden />
        <span>{item.label}</span>
      </SidebarMenuButton>
      {badge !== undefined && badge > 0 && (
        <SidebarMenuBadge aria-label={`${badge} open`}>{badge}</SidebarMenuBadge>
      )}
    </SidebarMenuItem>
  );
}

/** Dashboard frame: a sidebar on desktop (a sheet on phones) with the parent, nav and theme. */
export function AppShell() {
  const parentId = useParentId();
  const openAlerts = useApiQuery("alerts.list", {
    params: { parentId },
    query: { status: "open" },
  });

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="gap-3 p-4">
          <p className="font-display text-2xl font-bold text-neel">HaalChaal</p>
          <ParentSwitcher />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <nav aria-label="Main">
                <SidebarMenu>
                  {NAV_ITEMS.map((item) => (
                    <NavItemLink
                      key={item.to}
                      item={item}
                      badge={item.to === "alerts" ? openAlerts.data?.length : undefined}
                    />
                  ))}
                </SidebarMenu>
              </nav>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="p-4">
          <ThemeToggle />
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="bg-wall">
        <header className="flex items-center gap-3 px-5 pt-4 md:hidden">
          <SidebarTrigger aria-label="Open the menu" />
          <p className="font-display text-xl font-bold text-neel">HaalChaal</p>
        </header>
        {/* SidebarInset already renders the page's <main>. */}
        <div className="mx-auto w-full max-w-[1280px] min-w-0 flex-1 px-5 py-5 md:px-10 md:py-10">
          <Outlet />
        </div>
      </SidebarInset>
      <AppTour />
    </SidebarProvider>
  );
}
