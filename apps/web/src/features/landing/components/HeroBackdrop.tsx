import { lazy, Suspense, useRef } from "react";
import { useIsActive } from "../use-is-active";
import { useStillPage } from "../use-still-page";

const GrainShader = lazy(() => import("./GrainShader"));

/**
 * The hero's one effect. A flat neel and haldi wash is always there; the grain shader loads on
 * top of it on larger screens, and stops moving when off screen or the tab is hidden.
 */
export function HeroBackdrop() {
  const ref = useRef<HTMLDivElement>(null);
  const isStill = useStillPage();
  const isActive = useIsActive(ref);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="absolute inset-0 -z-10 overflow-hidden bg-neel-soft"
    >
      <div className="absolute -right-24 -bottom-32 h-[28rem] w-[28rem] rounded-full bg-haldi-soft" />
      {isStill ? null : (
        <Suspense fallback={null}>
          <GrainShader isMoving={isActive} />
        </Suspense>
      )}
      <div className="absolute inset-0 bg-wall/60" />
    </div>
  );
}
