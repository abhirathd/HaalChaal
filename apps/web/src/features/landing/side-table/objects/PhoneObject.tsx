import { cn } from "@/lib/utils";
import { PHOTOS } from "./photo-sources";
import { TablePhoto } from "./TablePhoto";

/** Aai's rotary phone. Until the reader has heard the call, it rings in short bursts. */
export function PhoneObject({ isRinging }: { isRinging: boolean }) {
  return (
    <span className="relative block">
      {isRinging ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 160 40"
          className="st-ring-lines absolute -top-[14%] left-0 w-full overflow-visible stroke-ink-soft"
          fill="none"
          strokeWidth={2.5}
          strokeLinecap="round"
        >
          <path d="M14 34 Q4 22 14 8" />
          <path d="M26 36 Q14 22 26 4" />
          <path d="M146 34 Q156 22 146 8" />
          <path d="M134 36 Q146 22 134 4" />
        </svg>
      ) : null}
      <span className={cn("block", isRinging && "st-ringing")}>
        <TablePhoto photo={PHOTOS.phone} />
      </span>
    </span>
  );
}
