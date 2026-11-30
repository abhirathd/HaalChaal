import { useRef } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { landingData } from "../landing-data";
import { useIsActive } from "../use-is-active";
import { GreetingScramble } from "./GreetingScramble";
import { HeroBackdrop } from "./HeroBackdrop";
import { VoiceBars } from "./VoiceBars";

/** The first screen: the promise, the languages, Maya's voice and the two ways in. */
export function Hero({ onHearCall }: { onHearCall: () => void }) {
  const voiceRef = useRef<HTMLDivElement>(null);
  const isVoiceActive = useIsActive(voiceRef);

  return (
    <header className="relative isolate">
      <HeroBackdrop />
      <div className="mx-auto w-full max-w-[1200px] px-5 md:px-10">
        <div className="flex items-center justify-between py-5">
          <Link to="/" className="font-display text-xl font-bold text-neel">
            HaalChaal
          </Link>
          <Link
            to="/sign-in"
            className="min-h-11 content-center text-neel underline underline-offset-4"
          >
            Sign in
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 pt-10 pb-20 md:grid-cols-12 md:pt-20 md:pb-28">
          <div className="flex flex-col gap-6 md:col-span-7">
            <h1 className="max-w-[18ch] font-display text-[2.25rem] leading-tight font-bold md:text-[3.25rem]">
              A daily call home, in her own language.
            </h1>
            <GreetingScramble />
            <p className="max-w-prose text-ink-soft">
              {landingData.persona} phones your mother every day, asks about her tablets and meals,
              and leaves you one calm page that answers a single question: is she all right today?
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="min-h-11 rounded-control px-6">
                <Link to="/sign-in">Try the demo dashboard</Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="min-h-11 rounded-control px-6"
                onClick={onHearCall}
              >
                Hear a call
              </Button>
            </div>
          </div>
          <div className="md:col-span-5 md:self-end">
            <div
              ref={voiceRef}
              className="flex flex-col gap-4 rounded-panel border border-line bg-paper p-5 md:p-6"
            >
              <VoiceBars isSpeaking={isVoiceActive} />
              <p>
                <span className="font-display font-bold">{landingData.persona}</span> is speaking to{" "}
                {landingData.addressAs}, 8:05 am in Thane.
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
