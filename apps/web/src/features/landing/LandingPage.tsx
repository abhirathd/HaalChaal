import { useReducedMotion } from "motion/react";
import { useCallback, useState } from "react";
import { BuiltWith } from "./components/BuiltWith";
import { CallFlow } from "./components/CallFlow";
import { FooterWordmark } from "./components/FooterWordmark";
import { LandingNav } from "./components/LandingNav";
import { Memories } from "./components/Memories";
import { PilotTargets } from "./components/PilotTargets";
import { SafetyFaq } from "./components/SafetyFaq";
import { SampleCallDialog } from "./components/SampleCallDialog";
import { Scale } from "./components/Scale";
import { TodayPreview } from "./components/TodayPreview";
import { TwoPlaces } from "./components/TwoPlaces";
import { SideTableHero } from "./side-table/SideTableHero";
import { useFinePointer } from "./side-table/use-fine-pointer";
import { useSmoothScroll } from "./use-smooth-scroll";

/** The "/" route judges see: a story about a daily call home, told in eleven short sections. */
export function LandingPage() {
  const [isSampleCallOpen, setIsSampleCallOpen] = useState(false);
  const openSampleCall = useCallback(() => setIsSampleCallOpen(true), []);
  const prefersReducedMotion = useReducedMotion() ?? false;
  const hasFinePointer = useFinePointer();
  useSmoothScroll(hasFinePointer && !prefersReducedMotion);

  return (
    <div className="min-h-screen bg-wall text-ink">
      <a
        href="#main"
        className="sr-only z-50 rounded-control bg-paper px-4 py-3 text-neel focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to main content
      </a>
      <SideTableHero onHearCall={openSampleCall} />
      <main id="main" tabIndex={-1} className="outline-none">
        <TwoPlaces />
        <CallFlow />
        <TodayPreview />
        <Memories />
        <PilotTargets />
        <Scale />
        <SafetyFaq />
        <BuiltWith />
      </main>
      <FooterWordmark />
      <LandingNav />
      <SampleCallDialog isOpen={isSampleCallOpen} onOpenChange={setIsSampleCallOpen} />
    </div>
  );
}
