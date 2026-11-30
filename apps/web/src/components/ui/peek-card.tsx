// Restyled to HaalChaal tokens from EasyUI.
"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Copy } from "lucide-react";
import { cn } from "../../lib/utils";

export interface PeekCardData {
  title: string;
  subtitle?: string;
  amount?: string;
  status?: string;
  customer?: {
    name: string;
    email: string;
    avatar?: string;
  };
  timestamp?: string;
  metadata?: Array<{ label: string; value: string }>;
  actions?: Array<{ label: string; onClick?: () => void }>;
}

export interface PeekCardProps {
  /** Trigger element (e.g. text link, badge, invoice pill) */
  children: React.ReactNode;
  /** Peek data object or custom render function */
  data?: PeekCardData;
  /** Custom peek preview renderer */
  renderContent?: () => React.ReactNode;
  /** Hover delay in milliseconds */
  delay?: number;
  /** Placement preference: 'top' | 'bottom' | 'auto' */
  placement?: "top" | "bottom" | "auto";
  /** Loading skeleton state */
  isLoading?: boolean;
  /** Custom class name for trigger */
  className?: string;
}

const DEMO_DATA: PeekCardData = {
  title: "Payment #3948",
  subtitle: "Card payment",
  amount: "$249.00",
  status: "Succeeded",
  customer: {
    name: "Alexander Wright",
    email: "alex.w@example.com",
  },
  timestamp: "Oct 24, 2026 at 2:15 PM",
  metadata: [
    { label: "Method", value: "Mastercard •••• 4242" },
    { label: "Fee", value: "$7.52 (3%)" },
  ],
};

const CLOSE_DELAY_MS = 150;

/** Small card that previews details when its trigger is hovered, focused or tapped. */
export const PeekCard: React.FC<PeekCardProps> = ({
  children,
  data = DEMO_DATA,
  renderContent,
  delay = 200,
  placement = "auto",
  isLoading = false,
  className,
}) => {
  const reduceMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [calculatedPlacement, setCalculatedPlacement] = useState<"top" | "bottom">("top");
  const triggerRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<number | null>(null);
  const tooltipId = useId();

  const calculatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    if (placement !== "auto") {
      setCalculatedPlacement(placement);
      return;
    }
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceAbove = rect.top;
    const spaceBelow = window.innerHeight - rect.bottom;
    // Prefer above unless space there is tight
    setCalculatedPlacement(spaceAbove < 220 && spaceBelow > spaceAbove ? "bottom" : "top");
  }, [placement]);

  const clearPendingTimer = () => {
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = null;
  };

  const handleMouseEnter = () => {
    clearPendingTimer();
    timeoutRef.current = window.setTimeout(() => {
      calculatePosition();
      setIsOpen(true);
    }, delay);
  };

  // Closing waits a moment so the pointer can cross the gap between the trigger and the preview
  const handleMouseLeave = () => {
    clearPendingTimer();
    timeoutRef.current = window.setTimeout(() => setIsOpen(false), CLOSE_DELAY_MS);
  };

  useEffect(() => clearPendingTimer, []);

  const handleTriggerClick = (event: React.MouseEvent) => {
    // Tap support on touch screens
    event.stopPropagation();
    calculatePosition();
    setIsOpen(!isOpen);
  };

  const handleCopyEmail = (email?: string) => {
    if (!email) return;
    void navigator.clipboard?.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (event.target instanceof Node && !triggerRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("click", handleOutsideClick);
    return () => document.removeEventListener("click", handleOutsideClick);
  }, []);

  const offset = reduceMotion ? 0 : calculatedPlacement === "top" ? 6 : -6;

  return (
    <div
      ref={triggerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleTriggerClick}
      onKeyDown={(event) => {
        if (event.key === "Escape") setIsOpen(false);
      }}
      onFocus={() => {
        calculatePosition();
        setIsOpen(true);
      }}
      onBlur={() => setIsOpen(false)}
      tabIndex={0}
      aria-describedby={isOpen ? tooltipId : undefined}
      className={cn(
        "relative inline-flex cursor-pointer items-center rounded-control select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neel",
        className,
      )}
    >
      {children}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id={tooltipId}
            role="tooltip"
            initial={{ opacity: 0, y: offset }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: reduceMotion ? 0 : 0.12 } }}
            transition={{ duration: reduceMotion ? 0 : 0.15 }}
            className={cn(
              "absolute left-1/2 z-50 w-72 -translate-x-1/2 cursor-default rounded-card border border-line bg-paper p-4 text-left text-ink sm:w-80",
              calculatedPlacement === "top" ? "bottom-full mb-2" : "top-full mt-2",
            )}
            onClick={(event) => event.stopPropagation()}
          >
            {renderContent ? (
              renderContent()
            ) : isLoading ? (
              <div className="space-y-2.5" aria-busy="true">
                <div className="h-4 w-2/3 rounded-control bg-wall" />
                <div className="h-10 rounded-control bg-wall" />
                <div className="h-4 w-1/2 rounded-control bg-wall" />
              </div>
            ) : (
              <div className="space-y-3 text-base">
                <div className="flex items-start justify-between gap-2 border-b border-line pb-2.5">
                  <div>
                    <p className="font-semibold text-ink">{data.title}</p>
                    {data.subtitle && <p className="text-base text-ink-soft">{data.subtitle}</p>}
                  </div>
                  {data.amount && (
                    <span className="rounded-control border border-line bg-wall px-2 py-0.5 font-semibold text-ink">
                      {data.amount}
                    </span>
                  )}
                </div>

                {data.customer && (
                  <div className="flex items-center justify-between rounded-control border border-line bg-wall p-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neel-soft text-base font-medium text-neel">
                        {data.customer.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-base font-medium text-ink">
                          {data.customer.name}
                        </p>
                        <p className="truncate text-base text-ink-soft">{data.customer.email}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyEmail(data.customer?.email)}
                      className="rounded-control p-1.5 text-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neel"
                      title="Copy email"
                      aria-label="Copy email"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-tulsi" aria-hidden />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden />
                      )}
                    </button>
                  </div>
                )}

                {data.metadata && (
                  <dl className="space-y-1.5 text-base">
                    {data.metadata.map((item) => (
                      <div key={item.label} className="flex justify-between text-ink-soft">
                        <dt>{item.label}</dt>
                        <dd className="text-ink">{item.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                {data.timestamp && (
                  <div className="flex items-center justify-between border-t border-line pt-2 text-base text-ink-soft">
                    <span>{data.timestamp}</span>
                    <span className="flex items-center gap-1 text-tulsi">
                      <span className="h-1.5 w-1.5 rounded-full bg-tulsi" aria-hidden />
                      {data.status ?? "Active"}
                    </span>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
