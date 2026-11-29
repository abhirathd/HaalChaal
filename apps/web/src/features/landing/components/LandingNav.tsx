import { ScrollProgressNav } from "@/components/ui/scroll-progress-nav";
import { NAV_SECTIONS } from "../landing-content";

/** Section links with a progress line. Desktop only: phones scroll one column and need no map. */
export function LandingNav() {
  return (
    <ScrollProgressNav
      sections={NAV_SECTIONS}
      position="top-right"
      scrollThreshold={600}
      className="max-md:hidden"
    />
  );
}
