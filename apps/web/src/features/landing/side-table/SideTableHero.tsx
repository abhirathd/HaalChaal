import { useCallback, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { landingData } from "../landing-data";
import { useStillPage } from "../use-still-page";
import { EveningSky } from "./EveningSky";
import { HeroIntro } from "./HeroIntro";
import { HeroTopBar } from "./HeroTopBar";
import { MayaGuide } from "./MayaGuide";
import type { TourTargetId } from "./maya-tour";
import { ObjectArt, type TableScene } from "./ObjectArt";
import { PHOTOS } from "./objects/photo-sources";
import { TablePhoto } from "./objects/TablePhoto";
import { ObjectNote } from "./ObjectNote";
import { TableObject } from "./TableObject";
import { diyaNote, OBJECT_NOTES, TABLE_OBJECTS, type TableObjectId } from "./table-objects";
import { useFinePointer } from "./use-fine-pointer";
import { useSideTable } from "./use-side-table";
import { WindowLight } from "./WindowLight";
import { YouTag } from "./YouTag";
import "./side-table.css";

const { addressAs } = landingData;

/**
 * The first screen: Aai's side table. Ten everyday things sit around the promise; each one tells
 * part of the story when pressed. Maya's pointer walks the table once on a desktop.
 */
interface SideTableHeroProps {
  /** The "Watch the demo" button: the video from the start. */
  onWatchDemo: () => void;
  /** Aai's phone: the video from the moment the call starts. */
  onHearCall: () => void;
}

export function SideTableHero({ onWatchDemo, onHearCall }: SideTableHeroProps) {
  // The date on the calendar and the pill box; a page left open past midnight can keep it.
  const [now] = useState(() => new Date());
  const isStill = useStillPage();
  const hasFinePointer = useFinePointer();
  const table = useSideTable(onHearCall);
  const [isMayaShown, setIsMayaShown] = useState(true);
  const canTour = hasFinePointer && !isStill;

  const tableRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const objectRefs = useRef<Partial<Record<TableObjectId, HTMLButtonElement | null>>>({});
  const getTarget = useCallback(
    (id: TourTargetId) =>
      id === "headline" ? headlineRef.current : (objectRefs.current[id] ?? null),
    [],
  );

  const scene: TableScene = {
    now,
    openId: table.openId,
    isEvening: table.isEvening,
    isPhoneRinging: !table.hasHeardCall,
    stampImpression: table.impression,
  };
  const openPlacement = TABLE_OBJECTS.find((placement) => placement.id === table.openId);
  const openNote =
    table.openId === "diya"
      ? diyaNote(table.isEvening)
      : table.openId
        ? OBJECT_NOTES[table.openId]
        : undefined;

  return (
    <header
      className={cn(
        "st-scene relative isolate z-10 overflow-clip bg-wall text-ink",
        table.isEvening && "dark",
      )}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 paper-grain" />
      {table.isEvening ? <EveningSky /> : <WindowLight />}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-1 left-[30%] w-[52%] md:left-[24%] md:w-[36%]"
      >
        <TablePhoto photo={PHOTOS.garland} className="st-sway" />
      </div>
      <HeroTopBar
        isMayaShown={canTour ? isMayaShown : null}
        onToggleMaya={() => setIsMayaShown((shown) => !shown)}
      />
      <div
        ref={tableRef}
        className="relative mx-auto w-full max-w-[1440px] md:min-h-[max(calc(100svh-84px),720px)]"
      >
        <HeroIntro
          impression={table.impression}
          isEvening={table.isEvening}
          onWatchDemo={onWatchDemo}
          headlineRef={headlineRef}
        />
        <p className="mt-12 text-center font-hand text-lg text-ink-soft md:hidden">
          On {addressAs}&apos;s side table. Tap anything.
        </p>
        <div className="grid grid-cols-3 place-items-center gap-x-3 gap-y-6 px-5 pt-6 pb-16 md:contents">
          {TABLE_OBJECTS.map((placement, order) => (
            <TableObject
              key={placement.id}
              placement={placement}
              order={order}
              isOpen={table.openId === placement.id}
              onPress={() => table.press(placement.id)}
              buttonRef={(element) => {
                objectRefs.current[placement.id] = element;
              }}
            >
              <ObjectArt id={placement.id} scene={scene} />
            </TableObject>
          ))}
        </div>
        {openPlacement && openNote ? (
          <ObjectNote
            key={openPlacement.id}
            placement={openPlacement}
            note={openNote}
            onClose={table.closeNote}
          />
        ) : null}
        {canTour && isMayaShown ? (
          <>
            <MayaGuide containerRef={tableRef} getTarget={getTarget} />
            <YouTag containerRef={tableRef} />
          </>
        ) : null}
        <a
          href="#two-places"
          className="absolute bottom-4 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-1 text-sm text-ink-soft hover:text-neel md:flex"
        >
          See how a call goes
          <span aria-hidden="true" className="h-6 w-px bg-current" />
        </a>
      </div>
    </header>
  );
}
