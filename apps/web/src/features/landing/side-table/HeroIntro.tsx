import type { Ref } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { GreetingScramble } from "../components/GreetingScramble";
import { landingData } from "../landing-data";
import { useStillPage } from "../use-still-page";
import { StampedWord } from "./StampedWord";

interface HeroIntroProps {
  impression: number;
  isEvening: boolean;
  onWatchDemo: () => void;
  headlineRef: Ref<HTMLHeadingElement>;
}

/** The middle of the table: the stamped name, the promise and the two ways in. */
export function HeroIntro({ impression, isEvening, onWatchDemo, headlineRef }: HeroIntroProps) {
  const isStill = useStillPage();

  return (
    <div className="relative z-20 mx-auto flex max-w-[35rem] flex-col items-center px-5 pt-6 text-center md:pt-[clamp(3.5rem,9vh,6.5rem)]">
      <p
        aria-live="polite"
        className="mb-3 rounded-full border border-line bg-paper/80 px-3.5 py-1 text-sm text-ink-soft backdrop-blur-sm"
      >
        <span
          aria-hidden="true"
          className={cn(
            "mr-1.5 inline-block size-2 rounded-full align-middle",
            isEvening ? "bg-flame" : "bg-tulsi",
          )}
        />
        {isEvening ? "6:35 pm in San Francisco" : "8:05 am in Thane"}
      </p>
      <StampedWord impression={impression} />
      <p className="mt-1 text-base text-ink-soft">
        <span lang="hi-Latn" className="font-hand text-lg text-neel">
          haal-chaal
        </span>
        , the way you ask after someone&apos;s day
      </p>
      <h1
        ref={headlineRef}
        className="mt-6 max-w-[20ch] font-display text-[clamp(2rem,3.4vw,3rem)] leading-[1.15] font-bold"
      >
        A daily call home, in her own language.
      </h1>
      <div
        className={cn(
          "mt-4 flex flex-col items-center gap-1",
          !isStill && "md:flex-row md:items-baseline md:gap-3",
        )}
      >
        <span className="font-hand text-lg text-ink-soft">Maya asks</span>
        <GreetingScramble />
      </div>
      <p className="mt-3 max-w-prose text-ink-soft">
        {landingData.persona} phones your mother every day, asks about her tablets and meals, and
        leaves you one calm page that answers a single question: is she all right today?
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button asChild size="lg" className="min-h-11 rounded-control px-6">
          <Link to="/sign-in">Try the demo dashboard</Link>
        </Button>
        <Button
          size="lg"
          variant="outline"
          className="min-h-11 rounded-control bg-paper px-6"
          onClick={onWatchDemo}
        >
          Watch the demo
        </Button>
      </div>
    </div>
  );
}
