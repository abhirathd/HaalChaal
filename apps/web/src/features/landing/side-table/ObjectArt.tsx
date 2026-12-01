import { landingData } from "../landing-data";
import { CalendarArt } from "./art/CalendarArt";
import { ChaiArt } from "./art/ChaiArt";
import { DiyaArt } from "./art/DiyaArt";
import { InlandLetterArt } from "./art/InlandLetterArt";
import { MedicineStripArt } from "./art/MedicineStripArt";
import { ModaksArt } from "./art/ModaksArt";
import { PhoneArt } from "./art/PhoneArt";
import { PillBoxArt } from "./art/PillBoxArt";
import { StampArt } from "./art/StampArt";
import { WeddingPhotoArt } from "./art/WeddingPhotoArt";
import type { TableObjectId } from "./table-objects";
import { thaneWeekdayIndex } from "./thane-date";

export interface TableScene {
  now: Date;
  openId: TableObjectId | null;
  isEvening: boolean;
  isPhoneRinging: boolean;
  /** Goes up by one each time the stamp is pressed, which replays its press. */
  stampImpression: number;
}

/** The drawing for one object, in the state the table is in. */
export function ObjectArt({ id, scene }: { id: TableObjectId; scene: TableScene }) {
  switch (id) {
    case "letter":
      return (
        <InlandLetterArt addressee={`Chi. ${landingData.adminName}`} city="San Francisco, USA" />
      );
    case "phone":
      return <PhoneArt isRinging={scene.isPhoneRinging} />;
    case "pills":
      return (
        <PillBoxArt todayIndex={thaneWeekdayIndex(scene.now)} isOpen={scene.openId === "pills"} />
      );
    case "chai":
      return <ChaiArt />;
    case "stamp":
      return (
        <span
          key={scene.stampImpression}
          className={scene.stampImpression > 0 ? "st-pressing block" : "block"}
        >
          <StampArt />
        </span>
      );
    case "calendar":
      return <CalendarArt now={scene.now} isFlipped={scene.openId === "calendar"} />;
    case "photo":
      return <WeddingPhotoArt />;
    case "strip":
      return <MedicineStripArt />;
    case "diya":
      return <DiyaArt isLit={scene.isEvening} />;
    case "modaks":
      return <ModaksArt />;
  }
}
