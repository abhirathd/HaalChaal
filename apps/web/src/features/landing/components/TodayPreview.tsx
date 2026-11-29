import { useEffect, useRef, useState } from "react";
import { Spotlight } from "@/components/ui/spotlight";
import { cn } from "@/lib/utils";
import { landingData } from "../landing-data";
import { herDayLines } from "../landing-format";
import { useIsActive } from "../use-is-active";
import { useStillPage } from "../use-still-page";
import { PREVIEW_ZONES, type PreviewZoneId } from "./preview-zones";
import { SectionShell } from "./SectionShell";

const TOUR_MILLISECONDS = 3600;

/** A static replica of Today, built from the demo data. A light follows the pointer or tours it. */
export function TodayPreview() {
  const frameRef = useRef<HTMLDivElement>(null);
  const isStill = useStillPage();
  const isActive = useIsActive(frameRef);
  const [zoneIndex, setZoneIndex] = useState(0);
  const [isPointerInside, setIsPointerInside] = useState(false);
  const isTouring = isActive && !isStill && !isPointerInside;

  useEffect(() => {
    if (!isTouring) return;
    const timer = window.setInterval(
      () => setZoneIndex((current) => (current + 1) % PREVIEW_ZONES.length),
      TOUR_MILLISECONDS,
    );
    return () => window.clearInterval(timer);
  }, [isTouring]);

  const zone = PREVIEW_ZONES[zoneIndex] ?? PREVIEW_ZONES[0];
  const lit = (id: PreviewZoneId) =>
    cn(
      "rounded-[14px] transition-shadow duration-500",
      !isStill && zone.id === id
        ? "shadow-[0_0_0_2px_var(--neel)]"
        : "shadow-[0_0_0_2px_transparent]",
    );
  const point = (id: PreviewZoneId) => ({
    onMouseEnter: () => {
      setIsPointerInside(true);
      setZoneIndex(PREVIEW_ZONES.findIndex((item) => item.id === id));
    },
  });

  return (
    <SectionShell
      id="what-rohan-sees"
      title={`What ${landingData.adminName} sees`}
      intro="One screen, built to be read in three seconds between meetings."
    >
      <div className="flex flex-col justify-center gap-4 md:col-span-4">
        <p className="font-display text-xl font-bold" aria-hidden={isStill ? undefined : true}>
          {zone.caption}
        </p>
        {isStill ? null : (
          <p className="text-sm text-ink-soft">Move your pointer over the screen to look closer.</p>
        )}
      </div>
      <div className="md:col-span-8">
        <div
          ref={frameRef}
          onMouseLeave={() => setIsPointerInside(false)}
          className="relative rounded-[20px] border border-line bg-wall p-4 md:p-6"
        >
          <Spotlight size={260} />
          <p className="mb-4 text-sm text-ink-soft">Today, for {landingData.addressAs}</p>
          <div className="flex flex-col gap-5">
            <div className={cn("w-fit", lit("status"))} {...point("status")}>
              <p className="rounded-full bg-tulsi-soft px-4 py-2 text-tulsi">
                <span className="font-semibold">Spoke for {landingData.callLength}</span>
              </p>
            </div>
            <div className={cn("p-1", lit("headline"))} {...point("headline")}>
              <h3 className="max-w-[28ch] font-display text-[1.5rem] leading-tight font-bold md:text-[1.75rem]">
                {landingData.headline}
              </h3>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <section
                aria-label="Her day"
                className={cn("rounded-[20px] border border-line bg-paper p-5", lit("her-day"))}
                {...point("her-day")}
              >
                <h3 className="mb-3 text-xl font-bold">Her day</h3>
                <ul className="flex flex-col gap-2">
                  {herDayLines(landingData.snapshot).map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </section>
              <section
                aria-label="Needs a look"
                className={cn("rounded-[20px] border border-line bg-paper p-5", lit("alerts"))}
                {...point("alerts")}
              >
                <h3 className="mb-3 text-xl font-bold">Needs a look</h3>
                <ul className="flex flex-col gap-4">
                  {landingData.previewAlerts.map((alert) => (
                    <li key={alert.id} className="flex flex-col gap-1">
                      <p className="w-fit rounded-[10px] bg-haldi-soft px-2 py-0.5 text-sm font-semibold text-haldi-ink">
                        Have a look
                      </p>
                      <p className="font-semibold">{alert.title}</p>
                      <p className="text-sm text-ink-soft">{alert.suggestedAction}</p>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
