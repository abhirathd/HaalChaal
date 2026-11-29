import { SETTINGS_SECTIONS } from "../logic/sections";

function scrollToSection(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
  target.focus({ preventScroll: true });
}

/** Links to each section: a sticky list on desktop, a scrolling row on phones. */
export function SectionIndex() {
  return (
    <nav
      aria-label="Settings sections"
      className="sticky top-0 z-10 -mx-4 overflow-x-auto bg-wall px-4 py-2 lg:top-6 lg:mx-0 lg:self-start lg:overflow-visible lg:px-0 lg:py-0"
    >
      <ul className="flex gap-1 lg:flex-col">
        {SETTINGS_SECTIONS.map((section) => (
          <li key={section.id} className="shrink-0">
            <a
              href={`#${section.id}`}
              onClick={(event) => {
                event.preventDefault();
                scrollToSection(section.id);
              }}
              className="flex min-h-11 items-center rounded-md px-3 text-ink-soft hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {section.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
