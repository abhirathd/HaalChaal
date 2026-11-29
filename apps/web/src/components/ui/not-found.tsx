// Restyled to HaalChaal tokens from EasyUI.
"use client";

import { type ElementType, type ReactNode, useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";

export interface NotFoundSuggestion {
  label: string;
  href: string;
  description?: string;
}

export interface NotFoundProps {
  errorCode?: string;
  badgeLabel?: string;
  title?: string;
  description?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  homeHref?: string;
  homeLabel?: string;
  showBack?: boolean;
  backLabel?: string;
  secondaryActionLabel?: string;
  onBack?: () => void;
  onSecondaryAction?: () => void;
  children?: ReactNode;
  /**
   * The missing path, shown in a small chip. Left undefined it's read from
   * window.location.pathname after mount (the query string is never shown).
   * Pass `null` to hide it.
   */
  path?: string | null;
  /** Up to 3 helpful destinations */
  suggestions?: NotFoundSuggestion[];
  /** Pass your router's Link (taking `href`) so navigation stays client-side */
  LinkComponent?: ElementType;
  /** Browser tab title (React 19 hoists it into <head>) */
  documentTitle?: string;
  /** Heading level when the component is embedded inside another page. */
  headingLevel?: 1 | 2;
  /** Emit page-level title and noindex metadata (enabled for standalone 404 pages). */
  includeDocumentMetadata?: boolean;
  /** Pointer parallax on the illustration (fine pointers only, default true) */
  parallax?: boolean;
  footer?: ReactNode;
  className?: string;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const primaryButton =
  "inline-flex h-11 items-center justify-center rounded-[10px] bg-neel px-6 text-base font-medium text-primary-foreground transition-colors hover:bg-neel/90";
const secondaryButton =
  "inline-flex h-11 items-center justify-center rounded-[10px] border border-line bg-paper px-6 text-base font-medium text-ink transition-colors hover:border-neel";

/** A large "404" on a paper card. It follows the pointer a little, and stays still for reduced motion. */
export function Illustration({ parallax = true }: { parallax?: boolean }) {
  const isReducedMotion = useReducedMotion() ?? false;
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 90, damping: 18, mass: 0.6 });
  const smoothY = useSpring(pointerY, { stiffness: 90, damping: 18, mass: 0.6 });
  const shiftX = useTransform(smoothX, (value) => value * 8);
  const shiftY = useTransform(smoothY, (value) => value * 5);

  useEffect(() => {
    if (!parallax || isReducedMotion) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const handleMove = (event: PointerEvent) => {
      pointerX.set((event.clientX / window.innerWidth - 0.5) * 2);
      pointerY.set((event.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMove);
  }, [parallax, isReducedMotion, pointerX, pointerY]);

  return (
    <div
      role="img"
      aria-label="The number 404 on a sheet of paper"
      className="relative mx-auto flex h-48 w-full max-w-[360px] items-center justify-center rounded-[20px] border border-line bg-paper"
    >
      <motion.span
        aria-hidden="true"
        style={isReducedMotion || !parallax ? undefined : { x: shiftX, y: shiftY }}
        className="font-display text-7xl font-bold text-neel sm:text-8xl"
      >
        404
      </motion.span>
    </div>
  );
}

/** Says plainly that the page is missing and offers the way back. */
export function NotFound({
  errorCode = "404",
  badgeLabel,
  title = "We could not find that page.",
  description = "The link may be old or mistyped. You can go back or start again from the home page.",
  actionLabel,
  onAction,
  homeHref = "/",
  homeLabel,
  showBack = true,
  backLabel,
  secondaryActionLabel,
  onBack,
  onSecondaryAction,
  children,
  path,
  suggestions,
  LinkComponent,
  documentTitle,
  headingLevel = 1,
  includeDocumentMetadata = true,
  parallax = true,
  footer,
  className = "",
}: NotFoundProps) {
  const isReducedMotion = useReducedMotion() ?? false;
  const Anchor: ElementType = LinkComponent ?? "a";
  const Heading = headingLevel === 1 ? motion.h1 : motion.h2;
  const headingRef = useRef<HTMLHeadingElement>(null);

  const [detectedPath, setDetectedPath] = useState<string | null>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  useEffect(() => {
    setDetectedPath(window.location.pathname);
    setCanGoBack(window.history.length > 1);
    // Moves focus to the heading so screen readers announce the page after navigation.
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  const shownPath = path === undefined ? detectedPath : path;
  const effectiveDocumentTitle = documentTitle ?? `${title} · HaalChaal`;
  const effectiveHomeLabel = actionLabel ?? homeLabel ?? "Go to the home page";
  const effectiveBackLabel = secondaryActionLabel ?? backLabel ?? "Go back";
  const goBack = () => {
    if (onSecondaryAction) return onSecondaryAction();
    if (onBack) return onBack();
    window.history.back();
  };
  const isBackVisible =
    showBack &&
    (canGoBack || Boolean(onBack) || Boolean(onSecondaryAction) || Boolean(secondaryActionLabel));
  const rise = (delay: number) =>
    isReducedMotion
      ? { initial: false as const }
      : {
          initial: { opacity: 0, y: 8 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.4, delay, ease: EASE_OUT },
        };

  return (
    <main
      className={`flex min-h-dvh w-full flex-col items-center justify-center bg-wall px-5 py-14 text-center text-ink sm:px-8 ${className}`}
    >
      {includeDocumentMetadata && (
        <>
          <title>{effectiveDocumentTitle}</title>
          <meta name="robots" content="noindex" />
        </>
      )}

      <div className="flex w-full max-w-xl flex-col items-center">
        <Illustration parallax={parallax} />

        <motion.p {...rise(0.1)} className="mt-6 text-base text-ink-soft">
          {badgeLabel ?? `Error ${errorCode}`}
        </motion.p>

        <Heading
          ref={headingRef}
          tabIndex={-1}
          {...rise(0.15)}
          className="mt-2 font-display text-3xl leading-tight font-bold text-ink outline-none sm:text-4xl"
        >
          {title}
        </Heading>

        <motion.p {...rise(0.2)} className="mt-4 max-w-md text-lg leading-relaxed text-ink-soft">
          {description}
        </motion.p>

        {shownPath && (
          <motion.p
            {...rise(0.25)}
            title={shownPath}
            className="mt-5 max-w-full truncate rounded-[10px] border border-line bg-paper px-3 py-1.5 text-sm text-ink-soft"
          >
            {shownPath.length > 80 ? `${shownPath.slice(0, 79)}…` : shownPath}
          </motion.p>
        )}

        {children ? (
          <motion.div
            {...rise(0.3)}
            className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row"
          >
            {children}
          </motion.div>
        ) : (
          <motion.div
            {...rise(0.3)}
            className="mt-8 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center"
          >
            {onAction ? (
              <button type="button" onClick={onAction} className={primaryButton}>
                {effectiveHomeLabel}
              </button>
            ) : (
              <Anchor href={homeHref} className={primaryButton}>
                {effectiveHomeLabel}
              </Anchor>
            )}

            {isBackVisible && (
              <button type="button" onClick={goBack} className={secondaryButton}>
                {effectiveBackLabel}
              </button>
            )}
          </motion.div>
        )}

        {suggestions && suggestions.length > 0 && (
          <motion.nav {...rise(0.4)} aria-label="Helpful links" className="mt-12 w-full">
            <p className="mb-3 text-base text-ink-soft">You may be looking for</p>
            <ul className="grid grid-cols-1 gap-3 text-left sm:grid-cols-3">
              {suggestions.slice(0, 3).map((suggestion) => (
                <li key={suggestion.href}>
                  <Anchor
                    href={suggestion.href}
                    className="flex h-full flex-col rounded-[14px] border border-line bg-paper p-4 transition-colors hover:border-neel"
                  >
                    <span className="text-base font-medium text-ink">{suggestion.label}</span>
                    {suggestion.description && (
                      <span className="mt-1 text-sm leading-snug text-ink-soft">
                        {suggestion.description}
                      </span>
                    )}
                  </Anchor>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}

        {footer && (
          <motion.div {...rise(0.45)} className="mt-12 text-base text-ink-soft">
            {footer}
          </motion.div>
        )}
      </div>
    </main>
  );
}

export default NotFound;

/** Example usage with three destinations. */
export function NotFoundDemo() {
  return (
    <NotFound
      path="/p/old-page"
      suggestions={[
        { label: "Today", href: "/p", description: "How your parent is doing today" },
        { label: "Sign in", href: "/sign-in", description: "If you were signed out" },
        { label: "Home", href: "/", description: "About HaalChaal" },
      ]}
      footer="If you think this is a mistake, tell us and we will look into it."
    />
  );
}
