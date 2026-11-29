import { lazy, Suspense, useMemo } from "react";
import { buildPatternImage } from "../pattern-image";
import { useStillPage } from "../use-still-page";
import { useTokenColors } from "../use-token-colors";

const HalftoneReveal = lazy(() => import("@/components/reactbits/HalftoneReveal"));
const TOKENS = ["--ink", "--neel", "--paper"];

/**
 * A printed-photograph band: dots at rest, sharp where the pointer passes. Phones and reduced
 * motion get the plain image. The source is generated because the demo has no family photographs.
 */
export function HalftoneBand() {
  const isStill = useStillPage();
  const source = useMemo(() => buildPatternImage(960, 360), []);
  const [ink, neel, paper] = useTokenColors(TOKENS);

  return (
    <div
      aria-hidden="true"
      className="h-48 overflow-hidden rounded-[20px] border border-line bg-paper md:h-64"
      style={isStill ? { backgroundImage: `url("${source}")`, backgroundSize: "cover" } : undefined}
    >
      {isStill || !ink || !neel || !paper ? null : (
        <Suspense fallback={null}>
          <HalftoneReveal
            src={source}
            fit="cover"
            mode="duotone"
            shape="dot"
            cellSize={7}
            inkColor={ink}
            accentColor={neel}
            paperColor={paper}
            revealRadius={110}
            className="h-full w-full"
          />
        </Suspense>
      )}
    </div>
  );
}
