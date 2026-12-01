import { cn } from "@/lib/utils";
import { useStillPage } from "../use-still-page";
import { MEMORY_STRIP_CARDS, type MemoryStripCard } from "./memory-strip-cards";
import "./memory-strip.css";

const TILTS = [
  "-rotate-2",
  "rotate-1",
  "-rotate-1",
  "rotate-2",
  "-rotate-[1.5deg]",
  "rotate-[1.5deg]",
  "rotate-0",
];

function StripCard({ card, index }: { card: MemoryStripCard; index: number }) {
  const isStory = card.kind === "story";
  return (
    <figure
      className={cn(
        "relative flex w-[17.5rem] shrink-0 flex-col gap-2 rounded-card border border-line paper-grain p-5 shadow-[0_16px_32px_-20px_color-mix(in_oklab,var(--ink)_55%,transparent)] transition-transform duration-300 hover:-translate-y-1 hover:rotate-0",
        isStory ? "bg-paper" : "bg-neel-soft",
        TILTS[index % TILTS.length],
      )}
    >
      <span
        aria-hidden="true"
        className="absolute -top-2 left-1/2 size-4 -translate-x-1/2 rounded-full border-2 border-ink bg-haldi"
      />
      <p
        className={cn(
          "font-display font-bold",
          isStory ? "text-2xl text-neel" : "text-base text-ink-soft",
        )}
      >
        {card.label}
      </p>
      <blockquote lang={card.lang} className="font-hand text-[1.1rem] leading-relaxed text-ink">
        {isStory ? card.text : `“${card.text}”`}
      </blockquote>
      <figcaption className="mt-auto text-sm text-ink-soft">{card.title}</figcaption>
    </figure>
  );
}

/**
 * Stories and lines from the calls, pinned up like notes and drifting slowly past. Hover or focus
 * stops them. Phones and reduced motion get a row you can swipe instead.
 */
export function MemoryStrip() {
  const isStill = useStillPage();

  if (isStill) {
    return (
      <ul
        className="-mx-5 flex snap-x gap-5 overflow-x-auto px-5 pt-4 pb-6"
        aria-label="Stories and lines from her calls"
      >
        {MEMORY_STRIP_CARDS.map((card, index) => (
          <li key={card.id} className="snap-start">
            <StripCard card={card} index={index} />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="st-strip-frame -mx-[max(1.25rem,calc((100vw-1200px)/2+2.5rem))] overflow-clip py-6">
      <ul className="st-strip flex w-max gap-7 px-7" aria-label="Stories and lines from her calls">
        {[...MEMORY_STRIP_CARDS, ...MEMORY_STRIP_CARDS].map((card, index) => (
          <li
            key={`${card.id}-${index}`}
            aria-hidden={index >= MEMORY_STRIP_CARDS.length || undefined}
          >
            <StripCard card={card} index={index} />
          </li>
        ))}
      </ul>
    </div>
  );
}
