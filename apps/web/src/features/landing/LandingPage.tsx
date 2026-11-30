import { useState } from "react";
import { BuiltWith } from "./components/BuiltWith";
import { CallFlow } from "./components/CallFlow";
import { FooterWordmark } from "./components/FooterWordmark";
import { Hero } from "./components/Hero";
import { LandingNav } from "./components/LandingNav";
import { Memories } from "./components/Memories";
import { PilotTargets } from "./components/PilotTargets";
import { SafetyFaq } from "./components/SafetyFaq";
import { SampleCallDialog } from "./components/SampleCallDialog";
import { Scale } from "./components/Scale";
import { TodayPreview } from "./components/TodayPreview";
import { TwoPlaces } from "./components/TwoPlaces";

/** The "/" route judges see: a story about a daily call home, told in eleven short sections. */
export function LandingPage() {
  const [isSampleCallOpen, setIsSampleCallOpen] = useState(false);

  return (
    <div className="min-h-screen bg-wall text-ink">
      <a
        href="#main"
        className="sr-only z-50 rounded-control bg-paper px-4 py-3 text-neel focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to main content
      </a>
      <Hero onHearCall={() => setIsSampleCallOpen(true)} />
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
