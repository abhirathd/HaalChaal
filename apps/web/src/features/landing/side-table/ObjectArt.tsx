import { CalendarObject } from "./objects/CalendarObject";
import { ChaiObject } from "./objects/ChaiObject";
import { DiyaObject } from "./objects/DiyaObject";
import { PhoneObject } from "./objects/PhoneObject";
import { PHOTOS } from "./objects/photo-sources";
import { PillBoxObject } from "./objects/PillBoxObject";
import { TablePhoto } from "./objects/TablePhoto";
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

/** The photograph for one object, in the state the table is in. */
export function ObjectArt({ id, scene }: { id: TableObjectId; scene: TableScene }) {
  switch (id) {
    case "letter":
      return <TablePhoto photo={PHOTOS.letter} />;
    case "phone":
      return <PhoneObject isRinging={scene.isPhoneRinging} />;
    case "pills":
      return (
        <PillBoxObject
          todayIndex={thaneWeekdayIndex(scene.now)}
          isOpen={scene.openId === "pills"}
        />
      );
    case "chai":
      return <ChaiObject />;
    case "stamp":
      return (
        <span
          key={scene.stampImpression}
          className={scene.stampImpression > 0 ? "st-pressing block" : "block"}
        >
          <TablePhoto photo={PHOTOS.stamp} />
        </span>
      );
    case "calendar":
      return <CalendarObject now={scene.now} isFlipped={scene.openId === "calendar"} />;
    case "photo":
      return <TablePhoto photo={PHOTOS.photo} />;
    case "strip":
      return <TablePhoto photo={PHOTOS.strip} />;
    case "diya":
      return <DiyaObject isLit={scene.isEvening} />;
    case "modaks":
      return <TablePhoto photo={PHOTOS.modaks} />;
  }
}
