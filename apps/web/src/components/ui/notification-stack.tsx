// Restyled to HaalChaal tokens from EasyUI.
"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, Bell, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "../../lib/utils";

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  type?: "success" | "info" | "warning";
  time?: string;
}

export interface StackNotification {
  id: string;
  title: string;
  description?: string;
  icon?: React.ReactNode;
  tone?: "urgent" | "attention" | "neutral";
  meta?: string;
  action?: React.ReactNode;
}

export interface NotificationStackProps {
  /** Demo mode only: starting notifications the stack manages itself */
  initialNotifications?: NotificationItem[];
  className?: string;
  /** How many cards show while collapsed (default 3 in demo mode, 2 when `items` is given) */
  maxVisible?: number;
  /** Controlled mode: render exactly these notifications, newest first */
  items?: StackNotification[];
  onExpandChange?: (isExpanded: boolean) => void;
  /** Start with every card shown instead of stacked. */
  defaultExpanded?: boolean;
}

const TONE_STYLES = {
  urgent: { icon: "text-sindoor" },
  attention: { icon: "text-haldi-ink" },
  neutral: { icon: "text-neel" },
} as const;

const DEMO_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "1",
    title: "Medicine taken",
    description: "Morning tablets were confirmed on the call.",
    type: "success",
    time: "Just now",
  },
  {
    id: "2",
    title: "Call summary ready",
    description: "Read how the afternoon call went.",
    type: "info",
    time: "2m ago",
  },
  {
    id: "3",
    title: "Refill due soon",
    description: "Blood pressure tablets run out in 4 days.",
    type: "warning",
    time: "10m ago",
  },
];

function demoToStackNotification(item: NotificationItem): StackNotification {
  const icon =
    item.type === "success" ? (
      <CheckCircle2 className="h-4 w-4 text-tulsi" aria-hidden />
    ) : item.type === "warning" ? (
      <AlertCircle className="h-4 w-4 text-haldi-ink" aria-hidden />
    ) : (
      <Info className="h-4 w-4 text-neel" aria-hidden />
    );
  return {
    id: item.id,
    title: item.title,
    description: item.description,
    meta: item.time,
    icon,
  };
}

interface StackViewProps {
  notifications: StackNotification[];
  maxVisible: number;
  isExpanded: boolean;
  onToggle: () => void;
  onDismiss?: (id: string) => void;
}

function StackView({ notifications, maxVisible, isExpanded, onToggle, onDismiss }: StackViewProps) {
  const reduceMotion = useReducedMotion();
  const visible = isExpanded ? notifications : notifications.slice(0, maxVisible);
  const canExpand = notifications.length > maxVisible;

  return (
    <div
      className={cn(
        "relative",
        isExpanded ? "flex flex-col gap-2" : "grid",
        !isExpanded && canExpand && "cursor-pointer",
      )}
      style={!isExpanded ? { paddingBottom: (visible.length - 1) * 10 } : undefined}
      role={!isExpanded && canExpand ? "button" : undefined}
      tabIndex={!isExpanded && canExpand ? 0 : undefined}
      aria-label={
        !isExpanded && canExpand ? `Show all ${notifications.length} notifications` : undefined
      }
      onClick={!isExpanded && canExpand ? onToggle : undefined}
      onKeyDown={
        !isExpanded && canExpand
          ? (event) => {
              if (event.key === "Enter" && event.target === event.currentTarget) onToggle();
            }
          : undefined
      }
    >
      <AnimatePresence initial={false} mode="popLayout">
        {visible.map((item, index) => {
          const tone = TONE_STYLES[item.tone ?? "neutral"];
          const depth = isExpanded ? 0 : index;
          return (
            <motion.div
              key={item.id}
              layout={!reduceMotion}
              initial={false}
              animate={{
                opacity: 1,
                y: depth * 10,
                scale: 1 - depth * 0.04,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
              style={{
                gridArea: isExpanded ? undefined : "1 / 1",
                zIndex: notifications.length - index,
              }}
              className="rounded-[14px] border border-line bg-paper p-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-start gap-2.5">
                  <div className={cn("mt-0.5 shrink-0", tone.icon)}>
                    {item.icon ?? <Info className="h-4 w-4" aria-hidden />}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-col items-start gap-0.5 sm:flex-row sm:items-center sm:gap-2">
                      <h4 className="text-base font-medium text-ink">{item.title}</h4>
                      {item.meta && <span className="text-sm text-ink-soft">{item.meta}</span>}
                    </div>
                    {item.description && (
                      <p className="mt-0.5 text-base leading-snug text-ink-soft">
                        {item.description}
                      </p>
                    )}
                    {item.action && <div className="mt-2 text-sm">{item.action}</div>}
                  </div>
                </div>
                {onDismiss && (
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onDismiss(item.id);
                    }}
                    className="shrink-0 rounded-[10px] p-1 text-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neel"
                    aria-label={`Dismiss ${item.title}`}
                  >
                    <X className="h-3.5 w-3.5" aria-hidden />
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

/** Stack of notification cards that expands to show them all. Pass `items` to control it. */
export const NotificationStack: React.FC<NotificationStackProps> = ({
  initialNotifications = DEMO_NOTIFICATIONS,
  className,
  maxVisible,
  items,
  onExpandChange,
  defaultExpanded = false,
}) => {
  const [demoNotifications, setDemoNotifications] =
    useState<NotificationItem[]>(initialNotifications);
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const isControlled = items !== undefined;

  const notifications = isControlled ? items : demoNotifications.map(demoToStackNotification);
  const limit = maxVisible ?? (isControlled ? 2 : 3);

  const toggle = () => {
    const next = !isExpanded;
    setIsExpanded(next);
    onExpandChange?.(next);
  };

  const dismiss = (id: string) => {
    setDemoNotifications((previous) => previous.filter((item) => item.id !== id));
  };

  const addSampleNotification = () => {
    const sample: NotificationItem = {
      id: Date.now().toString(),
      title: "Call completed",
      description: "A new call summary is ready to read.",
      type: "info",
      time: "Just now",
    };
    setDemoNotifications((previous) => [sample, ...previous]);
  };

  return (
    <div className={cn("flex w-full max-w-sm flex-col gap-3 select-none", className)}>
      <div className="flex items-center justify-between px-1">
        {isControlled ? (
          <span />
        ) : (
          <div className="flex items-center gap-2 text-sm font-medium text-ink-soft">
            <Bell className="h-3.5 w-3.5" aria-hidden />
            <span>Notifications ({notifications.length})</span>
          </div>
        )}
        <div className="flex items-center gap-3">
          {!isControlled && (
            <button
              type="button"
              onClick={addSampleNotification}
              className="rounded-[10px] text-xs font-medium text-neel focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neel"
            >
              + Simulate
            </button>
          )}
          {notifications.length > limit && (
            <button
              type="button"
              onClick={toggle}
              aria-expanded={isExpanded}
              className="rounded-[10px] text-xs text-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neel"
            >
              {isExpanded ? "Show fewer" : "Show all"}
            </button>
          )}
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="rounded-[14px] border border-line bg-paper p-6 text-center text-sm text-ink-soft">
          No pending notifications
        </div>
      ) : (
        <StackView
          notifications={notifications}
          maxVisible={limit}
          isExpanded={isExpanded}
          onToggle={toggle}
          onDismiss={isControlled ? undefined : dismiss}
        />
      )}
    </div>
  );
};
