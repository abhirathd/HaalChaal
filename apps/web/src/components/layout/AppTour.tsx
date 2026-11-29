import { lazy, Suspense, useEffect, useState } from "react";
import { useLocation } from "react-router";
import type { TourStep } from "@/components/ui/product-tour";
import { isTourPending, markTourSeen, onTourRequested, TOUR_TARGETS } from "@/lib/tour";

// The tour runs once after onboarding or on request, so its code loads only then.
const ProductTour = lazy(() =>
  import("@/components/ui/product-tour").then((module) => ({ default: module.ProductTour })),
);

const selector = (target: string) => `[data-tour="${target}"]`;

const STEPS: TourStep[] = [
  {
    target: selector(TOUR_TARGETS.headline),
    title: "How she is today",
    body: "One sentence after every call: what she took, ate and said. Read this first.",
  },
  {
    target: selector(TOUR_TARGETS.dayBoard),
    title: "Her day at a glance",
    body: "Medicines and meals move from Due to Done as Maya hears about them on the call.",
  },
  {
    target: selector(TOUR_TARGETS.callNow),
    title: "Call her now",
    body: "Maya can call straight away. You can follow the call and read what is said.",
  },
  {
    target: selector(TOUR_TARGETS.alerts),
    title: "Alerts",
    body: "Anything that needs you, like a missed medicine or low mood, waits here with a next step.",
  },
  {
    target: selector(TOUR_TARGETS.orders),
    title: "Orders",
    body: "Refills she asks for come here first, so nothing is bought without your say.",
  },
];

/** Waits until the Today screen has drawn its headline, so the tour has something to point at. */
function useTodayIsReady(enabled: boolean): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    const check = () => {
      if (document.querySelector(selector(TOUR_TARGETS.headline))) setReady(true);
    };
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      setReady(false);
    };
  }, [enabled]);
  return ready;
}

/** Runs the product tour on Today after onboarding, or when Settings asks to replay it. */
export function AppTour() {
  const [requested, setRequested] = useState(isTourPending);
  const { pathname } = useLocation();
  const onToday = pathname.endsWith("/today");
  const ready = useTodayIsReady(requested && onToday);

  useEffect(() => onTourRequested(() => setRequested(true)), []);

  if (!requested) return null;
  return (
    <Suspense fallback={null}>
      <ProductTour
        steps={STEPS}
        open={requested && onToday && ready}
        onClose={() => {
          markTourSeen();
          setRequested(false);
        }}
      />
    </Suspense>
  );
}
