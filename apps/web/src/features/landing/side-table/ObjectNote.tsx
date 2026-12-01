import { X } from "lucide-react";
import { useEffect, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { placementStyle } from "./placement-style";
import type { ObjectNoteContent, TableObjectPlacement } from "./table-objects";

const NOTE_GAP = "14px";
/** The furthest right a note may start and still fit inside the table. */
const KEEP_INSIDE = "calc(100% - 16rem - 16px)";

/** Where a note sits beside its object on wide screens. Phones pin it to the bottom instead. */
function noteStyle(placement: TableObjectPlacement): CSSProperties {
  const base = placementStyle(placement);
  if (placement.noteSide === "right") {
    return {
      ...base,
      "--note-left": `min(calc(var(--x) + var(--w) + ${NOTE_GAP}), ${KEEP_INSIDE})`,
      "--note-top": "var(--y)",
    } as CSSProperties;
  }
  if (placement.noteSide === "left") {
    return {
      ...base,
      "--note-right": `calc(100% - var(--x) + ${NOTE_GAP})`,
      "--note-top": "var(--y)",
    } as CSSProperties;
  }
  return {
    ...base,
    "--note-left": `min(var(--x), ${KEEP_INSIDE})`,
    "--note-bottom": `calc(100% - var(--y) + ${NOTE_GAP})`,
  } as CSSProperties;
}

interface ObjectNoteProps {
  placement: TableObjectPlacement;
  note: ObjectNoteContent;
  onClose: () => void;
}

/** A handwritten note pinned beside the object that was pressed. Escape or the cross closes it. */
export function ObjectNote({ placement, note, onClose }: ObjectNoteProps) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      role="note"
      style={noteStyle(placement)}
      className={cn(
        "st-note z-30 rounded-card border border-line bg-paper paper-grain px-5 pt-4 pb-5 shadow-[0_18px_40px_-18px_color-mix(in_oklab,var(--ink)_45%,transparent)] [--tilt:-1.5deg]",
        "max-md:fixed max-md:inset-x-4 max-md:bottom-4",
        "md:absolute md:w-[16rem]",
        placement.noteSide === "left" && "md:top-(--note-top) md:right-(--note-right)",
        placement.noteSide === "right" && "md:top-(--note-top) md:left-(--note-left)",
        placement.noteSide === "top" && "md:bottom-(--note-bottom) md:left-(--note-left)",
      )}
    >
      <span
        aria-hidden="true"
        className="absolute -top-2 left-1/2 size-4 -translate-x-1/2 rounded-full border-2 border-ink bg-haldi"
      />
      <div className="flex items-start justify-between gap-3">
        <p className="font-hand text-lg leading-snug text-neel">{note.title}</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close note"
          className="-mt-1 -mr-2 grid size-9 shrink-0 place-items-center rounded-control text-ink-soft hover:bg-wall"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
      <p lang={note.lang} className="mt-1 font-hand text-[1.05rem] leading-relaxed text-ink">
        {note.body}
      </p>
    </div>
  );
}
