import { useEffect, useRef, useState } from "react";
import { TextScramble } from "@/components/ui/text-scramble";
import { GREETINGS } from "../landing-content";
import { useIsActive } from "../use-is-active";
import { useStillPage } from "../use-still-page";

const CYCLE_MILLISECONDS = 3400;

/** "How are you?" cycling through five languages. Still pages list all five instead. */
export function GreetingScramble() {
  const ref = useRef<HTMLDivElement>(null);
  const isStill = useStillPage();
  const isActive = useIsActive(ref);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (isStill || !isActive) return;
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % GREETINGS.length),
      CYCLE_MILLISECONDS,
    );
    return () => window.clearInterval(timer);
  }, [isStill, isActive]);

  const greeting = GREETINGS[index] ?? GREETINGS[0];
  const languages = GREETINGS.map((item) => item.language).join(", ");

  return (
    <div ref={ref} className="min-h-9 text-xl text-neel md:text-2xl">
      <p className="sr-only">How are you? asked in {languages}.</p>
      {isStill ? (
        <p aria-hidden="true" className="flex flex-wrap gap-x-4 gap-y-1">
          {GREETINGS.map((item) => (
            <span key={item.language} lang={item.lang}>
              {item.text}
            </span>
          ))}
        </p>
      ) : greeting ? (
        <span aria-hidden="true" lang={greeting.lang}>
          <TextScramble
            key={greeting.language}
            as="span"
            characterSet={greeting.text.replace(/[\s?]/g, "")}
            duration={0.9}
          >
            {greeting.text}
          </TextScramble>
        </span>
      ) : null}
    </div>
  );
}
