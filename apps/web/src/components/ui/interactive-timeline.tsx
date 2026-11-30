// Restyled to HaalChaal tokens from EasyUI.
"use client";

import React, { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, Check, CheckCheck, ChevronDown, Clock, Copy, GitCommit } from "lucide-react";
import { cn } from "../../lib/utils";

export type TimelineStatus = "completed" | "in-progress" | "pending" | "failed";
export type TimelineTone = "fine" | "attention" | "urgent" | "neutral";

export interface TimelineMetric {
  label: string;
  value: string;
}

export interface TimelineItem {
  id: string;
  title: string;
  timestamp: string;
  status: TimelineStatus;
  description?: string;
  tag?: string;
  commitHash?: string;
  metrics?: TimelineMetric[];
  author?: {
    name: string;
    role?: string;
  };
  /** Overrides the colour that the status would give */
  tone?: TimelineTone;
  /** Small status chip on the title row, e.g. "Taken" */
  chip?: string;
  /** Shown under the description, e.g. a link to the transcript */
  action?: React.ReactNode;
  /** Replaces the status icon in the node on the left */
  icon?: React.ReactNode;
}

export interface InteractiveTimelineProps extends React.HTMLAttributes<HTMLDivElement> {
  items: TimelineItem[];
  defaultSelectedId?: string;
  onItemSelect?: (item: TimelineItem) => void;
  className?: string;
  /** When true, each item's detail can be folded away. Off by default so items read without clicking. */
  collapsible?: boolean;
  /** Flat items separated by a thin line, with tighter spacing */
  compact?: boolean;
}

type ResolvedTone = TimelineTone | "active";

const STATUS_TONE: Record<TimelineStatus, ResolvedTone> = {
  completed: "fine",
  "in-progress": "active",
  pending: "neutral",
  failed: "urgent",
};

interface ToneClasses {
  node: string;
  chip: string;
}

const TONE_CLASSES: Record<ResolvedTone, ToneClasses> = {
  fine: { node: "border-tulsi bg-tulsi-soft text-tulsi", chip: "bg-tulsi-soft text-tulsi" },
  active: { node: "border-neel bg-neel-soft text-neel", chip: "bg-neel-soft text-neel" },
  attention: {
    node: "border-haldi bg-haldi-soft text-haldi-ink",
    chip: "bg-haldi-soft text-haldi-ink",
  },
  urgent: {
    node: "border-sindoor bg-sindoor-soft text-sindoor",
    chip: "bg-sindoor-soft text-sindoor",
  },
  neutral: { node: "border-line bg-paper text-ink-soft", chip: "bg-wall text-ink-soft" },
};

function StatusIcon({ status }: { status: TimelineStatus }) {
  if (status === "completed") return <Check className="h-3.5 w-3.5" aria-hidden />;
  if (status === "failed") return <AlertCircle className="h-3.5 w-3.5" aria-hidden />;
  return <Clock className="h-3.5 w-3.5" aria-hidden />;
}

/** Vertical timeline whose items are readable without clicking; `collapsible` adds foldable detail. */
export const InteractiveTimeline: React.FC<InteractiveTimelineProps> = ({
  items = [],
  defaultSelectedId,
  onItemSelect,
  className,
  collapsible = false,
  compact = false,
  ...props
}) => {
  const reduceMotion = useReducedMotion();
  const initialId = defaultSelectedId ?? items[0]?.id;
  const [selectedId, setSelectedId] = useState<string | undefined>(initialId);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    new Set(initialId ? [initialId] : []),
  );
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const listId = useId();

  const handleSelect = (item: TimelineItem) => {
    setSelectedId(item.id);
    onItemSelect?.(item);

    if (!collapsible) return;

    setExpandedIds((previous) => {
      const next = new Set(previous);
      if (next.has(item.id)) next.delete(item.id);
      else next.add(item.id);
      return next;
    });
  };

  const handleCopyHash = (event: React.MouseEvent, hash: string) => {
    event.stopPropagation();
    void navigator.clipboard?.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  return (
    <div
      role="region"
      aria-label="Timeline"
      className={cn(
        "w-full rounded-panel border border-line bg-paper text-ink",
        compact ? "p-3" : "p-4 sm:p-5",
        className,
      )}
      {...props}
    >
      <ol className={cn("relative m-0 list-none p-0", !compact && "space-y-3")}>
        <li aria-hidden className="absolute top-4 bottom-4 left-[15px] w-px bg-line" />
        {items.map((item, index) => {
          const tone = TONE_CLASSES[item.tone ?? STATUS_TONE[item.status]];
          const isExpanded = !collapsible || expandedIds.has(item.id);
          const isSelected = selectedId === item.id;
          const detailId = `${listId}-item-${item.id}`;
          const hasDetail = Boolean(
            item.description ||
            item.action ||
            item.metrics?.length ||
            item.author ||
            item.commitHash,
          );

          return (
            <li
              key={item.id}
              className={cn(
                "relative flex items-start gap-3",
                compact && "pt-1 pb-3",
                compact && index < items.length - 1 && "border-b border-line",
              )}
            >
              <span
                className={cn(
                  "relative z-10 mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border",
                  tone.node,
                )}
              >
                {item.icon ?? <StatusIcon status={item.status} />}
              </span>

              <div
                className={cn(
                  "min-w-0 flex-1",
                  !compact && "rounded-card border bg-paper p-3 sm:p-4",
                  !compact && (isSelected && collapsible ? "border-neel" : "border-line"),
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="min-w-0 text-base font-medium break-words text-ink">
                        {item.title}
                      </span>
                      {item.chip && (
                        <span
                          className={cn(
                            "shrink-0 rounded-control px-2 py-0.5 text-sm font-medium",
                            tone.chip,
                          )}
                        >
                          {item.chip}
                        </span>
                      )}
                      {item.tag && (
                        <span className="shrink-0 rounded-control border border-line px-2 py-0.5 text-sm text-ink-soft">
                          {item.tag}
                        </span>
                      )}
                    </div>
                    <span className="block text-sm text-ink-soft">{item.timestamp}</span>
                  </div>

                  {collapsible && hasDetail && (
                    <button
                      type="button"
                      onClick={() => handleSelect(item)}
                      aria-expanded={isExpanded}
                      aria-controls={detailId}
                      aria-label={`${isExpanded ? "Hide" : "Show"} details for ${item.title}`}
                      className="shrink-0 rounded-control p-1 text-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neel"
                    >
                      <ChevronDown
                        aria-hidden
                        className={cn(
                          "h-4 w-4",
                          !reduceMotion && "transition-transform",
                          isExpanded && "rotate-180",
                        )}
                      />
                    </button>
                  )}
                </div>

                <AnimatePresence initial={false}>
                  {isExpanded && hasDetail && (
                    <motion.div
                      id={detailId}
                      initial={reduceMotion || !collapsible ? false : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                      transition={{ duration: reduceMotion ? 0 : 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-2 space-y-2">
                        {item.description && (
                          <p className="text-base leading-relaxed text-ink-soft">
                            {item.description}
                          </p>
                        )}

                        {item.metrics && item.metrics.length > 0 && (
                          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                            {item.metrics.map((metric) => (
                              <div
                                key={metric.label}
                                className="rounded-control border border-line bg-wall p-2"
                              >
                                <dt className="text-xs text-ink-soft">{metric.label}</dt>
                                <dd className="text-sm font-medium text-ink">{metric.value}</dd>
                              </div>
                            ))}
                          </dl>
                        )}

                        {item.action && <div className="text-sm">{item.action}</div>}

                        {(item.author || item.commitHash) && (
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-soft">
                            {item.author && (
                              <span>
                                {item.author.name}
                                {item.author.role ? ` (${item.author.role})` : ""}
                              </span>
                            )}
                            {item.commitHash && (
                              <button
                                type="button"
                                onClick={(event) => handleCopyHash(event, item.commitHash ?? "")}
                                className="inline-flex items-center gap-1.5 rounded-control border border-line px-2 py-1 text-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neel"
                                title="Copy reference"
                              >
                                <GitCommit className="h-3 w-3" aria-hidden />
                                <span>{item.commitHash.slice(0, 7)}</span>
                                {copiedHash === item.commitHash ? (
                                  <CheckCheck className="h-3 w-3 text-tulsi" aria-hidden />
                                ) : (
                                  <Copy className="h-3 w-3" aria-hidden />
                                )}
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
