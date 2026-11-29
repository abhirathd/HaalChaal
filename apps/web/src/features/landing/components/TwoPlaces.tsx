import { AirportMatrixClock } from "@/components/ui/airport-matrix-clock";
import { landingData } from "../landing-data";
import { SectionShell } from "./SectionShell";

/** The time gap that makes the product necessary, shown on a flipping airport board. */
export function TwoPlaces() {
  return (
    <SectionShell
      id="two-places"
      title="Two places, one family"
      intro="Her morning call is his evening."
    >
      <div className="md:col-span-7">
        <div className="rounded-[20px] border border-line bg-paper p-2 md:p-3">
          <AirportMatrixClock
            cities={["thane", "san-francisco"]}
            format="12h"
            showControls={false}
            updateInterval={30_000}
          />
        </div>
        <p className="mt-3 text-sm text-ink-soft">
          The board shows the time right now in Mumbai, which keeps Thane time, and in Los Angeles,
          which keeps San Francisco time. Move over a row to flip it.
        </p>
      </div>
      <dl className="flex flex-col gap-6 md:col-span-5 md:self-center">
        <div>
          <dt className="font-display text-2xl font-bold text-neel">8:05 am, Thane</dt>
          <dd className="text-ink-soft">
            Maya calls {landingData.addressAs} after her morning tablets.
          </dd>
        </div>
        <div>
          <dt className="font-display text-2xl font-bold text-haldi-ink">6:35 pm, San Francisco</dt>
          <dd className="text-ink-soft">
            {landingData.adminName} gets home and reads how the call went, before he picks up the
            phone.
          </dd>
        </div>
      </dl>
    </SectionShell>
  );
}
