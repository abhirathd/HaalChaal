import type { CSSProperties } from "react";
import type { TableObjectPlacement } from "./table-objects";

/** Desktop position, width and tilt as CSS variables; shared with the object's note. */
export function placementStyle(placement: TableObjectPlacement, order = 0): CSSProperties {
  return {
    "--x": placement.left,
    "--y": placement.top,
    "--w": placement.width,
    "--pw": placement.phoneWidth,
    "--tilt": `${placement.tilt}deg`,
    "--delay": `${250 + order * 90}ms`,
  } as CSSProperties;
}
