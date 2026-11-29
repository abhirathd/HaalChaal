"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2, AlertCircle, Info, X, Bell } from "lucide-react";
import { cn } from "../../lib/utils";
import { motionTransitions } from "../../lib/motion-tokens";

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  type?: "success" | "info" | "warning";
  time?: string;
}

export interface NotificationStackProps {
  initialNotifications?: NotificationItem[];
  className?: string;
  maxVisible?: number;
}

export const NotificationStack: React.FC<NotificationStackProps> = ({
  initialNotifications = [
    {
      id: "1",
      title: "Deployment Successful",
      description: "Production build v2.4.0 deployed to edge nodes.",
      type: "success",
      time: "Just now",
    },
    {
      id: "2",
      title: "Component Synced",
      description: "magnetic-button synced from EasyUI GitHub registry.",
      type: "info",
      time: "2m ago",
    },
    {
      id: "3",
      title: "API Limit Warning",
      description: "85% of monthly request quota utilized.",
      type: "warning",
      time: "10m ago",
    },
  ],
  className,
  maxVisible = 3,
}) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [isExpanded, setIsExpanded] = useState(false);

  const dismiss = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const addSampleNotification = () => {
    const types: ("success" | "info" | "warning")[] = ["success", "info", "warning"];
    const randomType = types[Math.floor(Math.random() * types.length)];
    const newNotif: NotificationItem = {
      id: Date.now().toString(),
      title:
        randomType === "success"
          ? "Cache Invalidation Done"
          : randomType === "warning"
            ? "High Memory Usage"
            : "New Webhook Triggered",
      description: "Triggered by automated pipeline workflow #841.",
      type: randomType,
      time: "Just now",
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const getIcon = (type?: "success" | "info" | "warning") => {
    switch (type) {
      case "success":
        return <CheckCircle2 className="h-4 w-4 text-white" />;
      case "warning":
        return <AlertCircle className="h-4 w-4 text-[#D4D4D4]" />;
      default:
        return <Info className="h-4 w-4 text-[#ECECEC]" />;
    }
  };

  return (
    <div className={cn("flex w-full max-w-sm flex-col gap-3 select-none", className)}>
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2 text-xs font-medium text-[#A1A1A1]">
          <Bell className="h-3.5 w-3.5 text-[#525252]" />
          <span>Notifications ({notifications.length})</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={addSampleNotification}
            className="cursor-pointer text-[11px] font-medium text-[#FAFAFA] transition-colors hover:text-white"
          >
            + Simulate
          </button>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="cursor-pointer text-[11px] text-[#6B6B6B] transition-colors hover:text-[#A1A1A1]"
          >
            {isExpanded ? "Stack" : "Expand"}
          </button>
        </div>
      </div>

      <div className="relative min-h-[140px]">
        <AnimatePresence mode="popLayout">
          {notifications.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-xl border border-[#1F1F1F] bg-[#0E0E0E] p-6 text-center text-xs text-[#6B6B6B]"
            >
              No pending notifications
            </motion.div>
          ) : (
            notifications
              .slice(0, isExpanded ? notifications.length : maxVisible)
              .map((item, index) => {
                const offset = index * 12;
                const scale = 1 - index * 0.04;
                const zIndex = notifications.length - index;

                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: -20, scale: 0.95 }}
                    animate={{
                      opacity: 1,
                      y: isExpanded ? index * 74 : offset,
                      scale: isExpanded ? 1 : scale,
                      zIndex,
                    }}
                    exit={{ opacity: 0, x: 80, scale: 0.9 }}
                    transition={motionTransitions.springResponsive}
                    drag="x"
                    dragConstraints={{ left: 0, right: 100 }}
                    onDragEnd={(_, info) => {
                      if (info.offset.x > 60) {
                        dismiss(item.id);
                      }
                    }}
                    style={{
                      position: isExpanded ? "relative" : "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                    }}
                    className="cursor-grab rounded-xl border border-[#1F1F1F] bg-[#0E0E0E] p-3.5 shadow-md transition-colors hover:border-[#4A4A4A] active:cursor-grabbing"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <div className="mt-0.5 shrink-0">{getIcon(item.type)}</div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-xs font-semibold text-[#FAFAFA]">{item.title}</h4>
                            <span className="text-[10px] text-[#6B6B6B]">{item.time}</span>
                          </div>
                          <p className="mt-0.5 text-[11px] leading-snug text-[#A1A1A1]">
                            {item.description}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => dismiss(item.id)}
                        className="cursor-pointer rounded p-0.5 text-[#525252] transition-colors hover:text-[#FAFAFA]"
                        aria-label="Dismiss"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.div>
                );
              })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
