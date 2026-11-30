import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

/**
 * Press and hold (pointer, Enter or Space) for `holdMs` to confirm. `progress` runs from 0 to 1
 * while held and falls back to 0 on release.
 */
export function useHoldToConfirm(holdMs: number, onConfirm: () => void) {
  const [progress, setProgress] = useState(0);
  const frameRef = useRef<number | null>(null);
  const startedAtRef = useRef<number | null>(null);
  const onConfirmRef = useRef(onConfirm);

  useEffect(() => {
    onConfirmRef.current = onConfirm;
  });

  const stop = useCallback(() => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
    startedAtRef.current = null;
    setProgress(0);
  }, []);

  const start = useCallback(() => {
    if (startedAtRef.current !== null) return;
    const startedAt = performance.now();
    startedAtRef.current = startedAt;
    const tick = (now: number) => {
      const done = Math.min(1, (now - startedAt) / holdMs);
      if (done >= 1) {
        stop();
        onConfirmRef.current();
        return;
      }
      setProgress(done);
      frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);
  }, [holdMs, stop]);

  useEffect(() => stop, [stop]);

  const isHoldKey = (event: KeyboardEvent) => event.key === "Enter" || event.key === " ";

  const handlers = {
    onPointerDown: (event: PointerEvent) => {
      if (event.button === 0) start();
    },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    onBlur: stop,
    onKeyDown: (event: KeyboardEvent) => {
      if (!isHoldKey(event)) return;
      event.preventDefault();
      if (!event.repeat) start();
    },
    onKeyUp: (event: KeyboardEvent) => {
      if (!isHoldKey(event)) return;
      event.preventDefault();
      stop();
    },
    onContextMenu: (event: { preventDefault: () => void }) => event.preventDefault(),
  };

  return { progress, isHolding: progress > 0, handlers };
}
