import type { ReactNode, Ref } from "react";
import { cn } from "@/lib/utils";
import { placementStyle } from "./placement-style";
import type { TableObjectPlacement } from "./table-objects";

interface TableObjectProps {
  placement: TableObjectPlacement;
  /** Order on the table, so objects are laid down one after another. */
  order: number;
  isOpen: boolean;
  onPress: () => void;
  buttonRef?: Ref<HTMLButtonElement>;
  className?: string;
  children: ReactNode;
}

/**
 * One thing on Aai's side table. On wide screens it sits at its place around the headline; on
 * phones it joins a simple grid under the buttons. It lifts on hover and answers a press.
 */
export function TableObject({
  placement,
  order,
  isOpen,
  onPress,
  buttonRef,
  className,
  children,
}: TableObjectProps) {
  return (
    <button
      ref={buttonRef}
      type="button"
      aria-label={placement.label}
      aria-expanded={isOpen}
      onClick={onPress}
      style={placementStyle(placement, order)}
      className={cn(
        "st-object z-10 w-(--pw) cursor-pointer rounded-card p-1 outline-offset-4",
        "md:absolute md:top-(--y) md:left-(--x) md:w-(--w)",
        placement.isWideOnly && "max-xl:hidden",
        className,
      )}
    >
      <span className="st-object-art block">{children}</span>
    </button>
  );
}
