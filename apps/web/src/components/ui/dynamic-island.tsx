// Restyled to HaalChaal tokens from EasyUI. DynamicIslandStatus is our addition for call status.
"use client";

import React, { useState, useRef, useEffect, useId, useMemo, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { User, ArrowUpRight, Plus, X, ArrowLeft, Mail, Globe, ExternalLink } from "lucide-react";
import { cn } from "../../lib/utils";

export type DynamicIslandState = "collapsed" | "expanded" | "profile" | "share";

export type DynamicIslandSocialPlatform =
  "github" | "x" | "twitter" | "linkedin" | "instagram" | "email" | "website" | "custom";

export interface DynamicIslandSocialItem {
  type?: DynamicIslandSocialPlatform;
  href: string;
  label?: string;
  icon?: React.ReactNode;
}

export type DynamicIslandSocials =
  | DynamicIslandSocialItem[]
  | {
      github?: string;
      x?: string;
      twitter?: string;
      linkedin?: string;
      instagram?: string;
      email?: string;
      website?: string;
      [key: string]: string | undefined;
    };

export interface DynamicIslandMetadataItem {
  label: string;
  value: string;
}

export interface DynamicIslandProps {
  avatar?: string;
  avatarAlt?: string;
  name?: string;
  role?: string;
  description?: string;
  greeting?: string;
  statusText?: string;
  metadata?: DynamicIslandMetadataItem[];
  socials?: DynamicIslandSocials;
  defaultState?: DynamicIslandState;
  state?: DynamicIslandState;
  onStateChange?: (state: DynamicIslandState) => void;
  className?: string;
  profileContent?: React.ReactNode;
  shareContent?: React.ReactNode;
  children?: React.ReactNode;
  idPrefix?: string;
}

/* -------------------------------------------------------------------------- */
/* Built-in Social Platform Icons                                             */
/* -------------------------------------------------------------------------- */

const GithubPlatformIcon: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
    />
  </svg>
);

const XPlatformIcon: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const LinkedinPlatformIcon: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
  </svg>
);

const InstagramPlatformIcon: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

function renderPlatformIcon(item: DynamicIslandSocialItem): React.ReactNode {
  if (item.icon) return item.icon;
  switch (item.type) {
    case "github":
      return <GithubPlatformIcon className="h-4 w-4" />;
    case "x":
    case "twitter":
      return <XPlatformIcon className="h-3.5 w-3.5" />;
    case "linkedin":
      return <LinkedinPlatformIcon className="h-4 w-4" />;
    case "instagram":
      return <InstagramPlatformIcon className="h-4 w-4" />;
    case "email":
      return <Mail className="h-4 w-4" />;
    case "website":
      return <Globe className="h-4 w-4" />;
    default:
      return <ExternalLink className="h-4 w-4" />;
  }
}

/* -------------------------------------------------------------------------- */
/* DynamicIsland Component                                                    */
/* -------------------------------------------------------------------------- */

export const DynamicIsland: React.FC<DynamicIslandProps> = ({
  avatar,
  avatarAlt,
  name = "Suraj Maurya",
  role = "Frontend Developer",
  description = "Building thoughtful interfaces with React, Next.js, and Framer Motion.",
  greeting,
  statusText = "Available for work",
  metadata,
  socials,
  defaultState = "collapsed",
  state: controlledState,
  onStateChange,
  className,
  profileContent,
  shareContent,
  children,
  idPrefix,
}) => {
  const [internalState, setInternalState] = useState<DynamicIslandState>(defaultState);
  const isControlled = controlledState !== undefined;
  const currentState = isControlled ? controlledState : internalState;

  const rawId = useId();
  const instanceId = idPrefix || `dyn-island-${rawId.replace(/[:]/g, "")}`;

  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const handleStateChange = useCallback(
    (nextState: DynamicIslandState) => {
      if (!isControlled) {
        setInternalState(nextState);
      }
      onStateChange?.(nextState);
    },
    [isControlled, onStateChange],
  );

  // Close when clicking outside or pressing Escape
  useEffect(() => {
    if (currentState === "collapsed") return;

    const handlePointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        handleStateChange("collapsed");
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleStateChange("collapsed");
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [currentState, handleStateChange]);

  // Normalize socials configuration
  const normalizedSocials: DynamicIslandSocialItem[] = useMemo(() => {
    if (!socials) {
      return [
        { type: "github", href: "https://github.com", label: "GitHub" },
        { type: "x", href: "https://x.com", label: "X (Twitter)" },
        { type: "linkedin", href: "https://linkedin.com", label: "LinkedIn" },
        { type: "instagram", href: "https://instagram.com", label: "Instagram" },
        { type: "email", href: "mailto:contact@example.com", label: "Email" },
      ];
    }

    if (Array.isArray(socials)) return socials;

    const items: DynamicIslandSocialItem[] = [];
    const entries = Object.entries(socials);
    for (const [key, val] of entries) {
      if (!val) continue;
      const lower = key.toLowerCase();
      let type: DynamicIslandSocialPlatform = "custom";
      let label = key;

      if (lower === "github") {
        type = "github";
        label = "GitHub";
      } else if (lower === "x" || lower === "twitter") {
        type = "x";
        label = "X";
      } else if (lower === "linkedin") {
        type = "linkedin";
        label = "LinkedIn";
      } else if (lower === "instagram") {
        type = "instagram";
        label = "Instagram";
      } else if (lower === "email") {
        type = "email";
        label = "Email";
      } else if (lower === "website") {
        type = "website";
        label = "Website";
      }

      items.push({
        type,
        href: type === "email" && !val.startsWith("mailto:") ? `mailto:${val}` : val,
        label,
      });
    }
    return items;
  }, [socials]);

  // Spring physics matching EasyUI motion philosophy
  const springTransition = shouldReduceMotion
    ? { duration: 0 }
    : {
        type: "spring" as const,
        stiffness: 400,
        damping: 30,
        mass: 0.8,
      };

  const contentTransition = shouldReduceMotion
    ? { duration: 0 }
    : { duration: 0.2, ease: [0.22, 1, 0.36, 1] as const };

  const effectiveGreeting = greeting || (name ? `Hello, I'm ${name}` : "Welcome to EasyUI");

  // Avatar component with layoutId for spatial continuity
  const renderAvatar = (sizeClass: string, isProfile = false) => {
    return (
      <motion.div
        layoutId={`${instanceId}-avatar`}
        transition={springTransition}
        className={cn(
          "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-wall shadow-xs select-none",
          sizeClass,
        )}
      >
        {avatar ? (
          <img
            src={avatar}
            alt={avatarAlt || name || "Avatar"}
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            data-testid="dynamic-island-profile-icon"
            className="flex h-full w-full items-center justify-center text-ink-soft"
          >
            {isProfile ? (
              <User className="h-6 w-6 stroke-[1.8]" aria-hidden="true" />
            ) : (
              <User className="h-3.5 w-3.5 stroke-[1.8]" aria-hidden="true" />
            )}
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <div
      ref={containerRef}
      className="relative inline-flex items-center justify-center"
      role="region"
      aria-label="Dynamic Island"
    >
      <motion.div
        layout
        transition={springTransition}
        className={cn(
          "relative z-30 inline-flex flex-col items-center justify-center overflow-hidden border transition-colors",
          "bg-paper",
          "border-line",
          "text-ink",
          "shadow-sm",
          currentState === "profile" ? "rounded-panel" : "rounded-full",
          className,
        )}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {/* ============================================================= */}
          {/* STATE 1: COLLAPSED                                            */}
          {/* ============================================================= */}
          {currentState === "collapsed" && (
            <motion.div
              key="island-collapsed"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={contentTransition}
              className="flex min-h-[44px] items-center gap-2 px-2 py-1.5"
            >
              {renderAvatar("w-7 h-7")}
              <button
                type="button"
                onClick={() => handleStateChange("expanded")}
                aria-label="Expand dynamic island"
                aria-expanded={false}
                className="focus-ring flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-ink-soft transition-all hover:bg-wall hover:text-ink active:scale-95"
              >
                <Plus className="h-4 w-4" />
              </button>
            </motion.div>
          )}

          {/* ============================================================= */}
          {/* STATE 2: EXPANDED                                             */}
          {/* ============================================================= */}
          {currentState === "expanded" && (
            <motion.div
              key="island-expanded"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={contentTransition}
              className="flex min-h-[44px] max-w-[calc(100vw-2rem)] items-center gap-2.5 px-3 py-1.5"
            >
              {renderAvatar("w-7 h-7")}

              {/* Greeting / Summary text */}
              <div className="flex min-w-0 items-center pr-1">
                <span className="max-w-[140px] truncate text-xs font-medium tracking-tight text-ink sm:max-w-[210px] sm:text-sm">
                  {effectiveGreeting}
                </span>
              </div>

              {children}

              {/* Action Buttons */}
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleStateChange("profile")}
                  aria-label="View profile"
                  title="View profile"
                  className="focus-ring flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-ink-soft transition-all hover:bg-wall hover:text-ink active:scale-95"
                >
                  <User className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => handleStateChange("share")}
                  aria-label="Share links"
                  title="Share links"
                  className="focus-ring flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-ink-soft transition-all hover:bg-wall hover:text-ink active:scale-95"
                >
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>

                <div className="mx-0.5 h-3.5 w-px bg-wall" />

                <button
                  type="button"
                  onClick={() => handleStateChange("collapsed")}
                  aria-label="Collapse dynamic island"
                  title="Collapse"
                  className="focus-ring flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-ink-soft transition-all hover:bg-wall hover:text-ink active:scale-95"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          )}

          {/* ============================================================= */}
          {/* STATE 3: PROFILE                                              */}
          {/* ============================================================= */}
          {currentState === "profile" && (
            <motion.div
              key="island-profile"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={contentTransition}
              className="flex w-full max-w-[min(380px,calc(100vw-2rem))] flex-col gap-3.5 p-4"
            >
              {profileContent || (
                <>
                  {/* Profile Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      {renderAvatar("w-12 h-12", true)}
                      <div className="flex min-w-0 flex-col">
                        <div className="flex items-center gap-1.5">
                          <h4 className="truncate text-sm font-semibold tracking-tight text-ink">
                            {name}
                          </h4>
                          {statusText && (
                            <span
                              className="inline-flex items-center gap-1 rounded-full border border-line bg-tulsi-soft px-1.5 py-0.5 text-[10px] font-medium text-tulsi"
                              title={statusText}
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-tulsi motion-safe:animate-pulse" />
                              <span className="max-w-[90px] truncate">{statusText}</span>
                            </span>
                          )}
                        </div>
                        {role && <p className="mt-0.5 truncate text-xs text-ink-soft">{role}</p>}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleStateChange("expanded")}
                      aria-label="Back to summary"
                      title="Back to summary"
                      className="focus-ring flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-soft transition-all hover:bg-wall hover:text-ink active:scale-95"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Profile Description */}
                  {description && (
                    <p className="text-xs leading-relaxed text-ink-soft">{description}</p>
                  )}

                  {/* Optional Metadata Badges */}
                  {metadata && metadata.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {metadata.map((item, idx) => (
                        <div
                          key={idx}
                          className="inline-flex items-center gap-1.5 rounded-md border border-line bg-wall px-2.5 py-1 text-[11px] text-ink"
                        >
                          <span className="text-ink-soft">{item.label}:</span>
                          <span className="font-medium text-ink">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Profile Actions Footer */}
                  <div className="mt-0.5 flex items-center justify-between border-t border-line/80 pt-1">
                    <button
                      type="button"
                      onClick={() => handleStateChange("share")}
                      className="focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded px-1.5 py-1 text-xs font-medium text-ink transition-colors hover:text-ink"
                    >
                      <span>Share Profile</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStateChange("expanded")}
                      className="focus-ring inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-1 text-xs text-ink-soft transition-colors hover:text-ink"
                    >
                      <ArrowLeft className="h-3 w-3" />
                      <span>Back</span>
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          )}

          {/* ============================================================= */}
          {/* STATE 4: SHARE                                                */}
          {/* ============================================================= */}
          {currentState === "share" && (
            <motion.div
              key="island-share"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={contentTransition}
              className="flex min-h-[44px] max-w-[calc(100vw-2rem)] items-center gap-1.5 px-2.5 py-1.5"
            >
              {shareContent || (
                <>
                  <button
                    type="button"
                    onClick={() => handleStateChange("expanded")}
                    aria-label="Back to overview"
                    title="Back to overview"
                    className="focus-ring flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-soft transition-all hover:bg-wall hover:text-ink active:scale-95"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>

                  <div className="mx-1 h-3.5 w-px shrink-0 bg-wall" />

                  {/* Social icons row */}
                  <div className="no-scrollbar flex items-center gap-1 overflow-x-auto py-0.5">
                    {normalizedSocials.length === 0 ? (
                      <span className="px-2 text-xs text-ink-soft">No links configured</span>
                    ) : (
                      normalizedSocials.map((item, idx) => (
                        <a
                          key={`${item.href}-${idx}`}
                          href={item.href}
                          target={item.type === "email" ? undefined : "_blank"}
                          rel={item.type === "email" ? undefined : "noopener noreferrer"}
                          aria-label={item.label || item.type || "Social link"}
                          title={item.label || item.type}
                          className="group focus-ring relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-soft transition-all hover:bg-wall hover:text-ink active:scale-95"
                        >
                          {renderPlatformIcon(item)}
                        </a>
                      ))
                    )}
                  </div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Status island: one morphing pill for live status (HaalChaal addition)      */
/* -------------------------------------------------------------------------- */

export interface DynamicIslandStatusProps {
  /** Changes when the island should morph to a new shape, e.g. "idle", "calling", "live". */
  stateKey: string;
  /**
   * Text a screen reader hears when the state changes. Pass it when the children hold a ticking
   * value such as a call timer, so the timer itself is not announced every second.
   */
  announcement?: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * The island's pill without the profile parts: it springs to fit whatever status it holds and
 * cross-fades between states. Without an announcement the pill is the live region itself.
 */
export const DynamicIslandStatus: React.FC<DynamicIslandStatusProps> = ({
  stateKey,
  announcement,
  children,
  className,
}) => {
  const shouldReduceMotion = useReducedMotion();
  return (
    <motion.div
      layout={!shouldReduceMotion}
      transition={{ type: "spring", stiffness: 400, damping: 32, mass: 0.8 }}
      role={announcement === undefined ? "status" : undefined}
      className={cn(
        "relative inline-flex min-h-11 max-w-full items-center overflow-hidden rounded-full bg-ink text-paper",
        className,
      )}
    >
      {announcement === undefined ? null : (
        <span role="status" className="sr-only">
          {announcement}
        </span>
      )}
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={stateKey}
          initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96, filter: "blur(3px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.96, filter: "blur(3px)" }}
          transition={{ duration: 0.2 }}
          className="flex min-w-0 items-center gap-2.5 px-4 py-2"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
};
