import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { SETTINGS_SECTIONS } from "../logic/sections";

function scrollToSection(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
  target.focus({ preventScroll: true });
}

/** The section nearest the top of the screen, so the list can highlight it. */
function useCurrentSection(): [string, (id: string) => void] {
  const [currentId, setCurrentId] = useState<string>(SETTINGS_SECTIONS[0].id);

  useEffect(() => {
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        const first = SETTINGS_SECTIONS.find((section) => visible.has(section.id));
        if (first) setCurrentId(first.id);
      },
      { rootMargin: "-10% 0px -65% 0px" },
    );
    for (const section of SETTINGS_SECTIONS) {
      const element = document.getElementById(section.id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, []);

  return [currentId, setCurrentId];
}

/** A sticky list of sections on laptops; phones use the accordion instead. */
export function SectionIndex() {
  const [currentId, setCurrentId] = useCurrentSection();

  return (
    <nav
      aria-label="Settings sections"
      className="hidden md:sticky md:top-6 md:col-span-3 md:block md:self-start"
    >
      <ul className="space-y-1">
        {SETTINGS_SECTIONS.map((section) => {
          const isCurrent = section.id === currentId;
          return (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                aria-current={isCurrent ? "location" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  setCurrentId(section.id);
                  scrollToSection(section.id);
                }}
                className={cn(
                  "flex min-h-11 items-center rounded-control border-l-2 px-3 hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  isCurrent
                    ? "border-neel bg-paper font-medium text-ink"
                    : "border-transparent text-ink-soft",
                )}
              >
                {section.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
