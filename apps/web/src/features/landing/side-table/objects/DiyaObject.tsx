import { cn } from "@/lib/utils";
import { PHOTOS } from "./photo-sources";
import { TablePhoto } from "./TablePhoto";

/** A brass diya. Lit, it shows the flame photograph with a soft glow that breathes. */
export function DiyaObject({ isLit }: { isLit: boolean }) {
  return (
    <span className="relative block">
      <span
        aria-hidden="true"
        className={cn(
          "st-glow absolute top-[19%] left-[92%] size-[70%] -translate-1/2 rounded-full bg-flame blur-2xl transition-opacity duration-700",
          isLit ? "opacity-60" : "opacity-0!",
        )}
      />
      <TablePhoto
        photo={PHOTOS.diyaUnlit}
        className={cn("transition-opacity duration-700", isLit && "opacity-0")}
      />
      <TablePhoto
        photo={PHOTOS.diyaLit}
        className={cn(
          "absolute inset-0 transition-opacity duration-700",
          isLit ? "opacity-100" : "opacity-0",
        )}
      />
    </span>
  );
}
