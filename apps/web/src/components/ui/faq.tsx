// Restyled to HaalChaal tokens from EasyUI.
"use client";

import React, { useState, useId } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ChevronDown, Plus, Minus, Search, HelpCircle } from "lucide-react";
import { cn } from "../../lib/utils";
import { motionTransitions } from "../../lib/motion-tokens";

export interface FAQItem {
  id: string;
  question: string;
  answer: React.ReactNode;
  category?: string;
  badge?: string;
  icon?: React.ReactNode;
}

export interface FAQProps {
  /** List of FAQ items */
  items: FAQItem[];
  /** Allow multiple items to be expanded simultaneously */
  allowMultiple?: boolean;
  /** Initial open item IDs (uncontrolled) */
  defaultOpen?: string[] | string;
  /** Explicit open item IDs (controlled) */
  openIds?: string[];
  /** Callback fired when open items change */
  onOpenChange?: (ids: string[]) => void;
  /** Visual indicator icon style: chevron or plus-minus */
  iconStyle?: "chevron" | "plus-minus" | "custom";
  /** Custom open/closed icon renderer */
  renderIcon?: (isOpen: boolean) => React.ReactNode;
  /** Enable search filter bar */
  searchable?: boolean;
  /** Placeholder text for search bar */
  searchPlaceholder?: string;
  /** Enable category filter tabs */
  showCategories?: boolean;
  /** Card visual layout presentation: single card container or separated individual cards */
  variant?: "unified" | "separated";
  /** Additional container styling */
  className?: string;
}

export const FAQ: React.FC<FAQProps> = ({
  items = [],
  allowMultiple = false,
  defaultOpen,
  openIds: controlledOpenIds,
  onOpenChange,
  iconStyle = "chevron",
  renderIcon,
  searchable = false,
  searchPlaceholder = "Search questions",
  showCategories = false,
  variant = "unified",
  className,
}) => {
  const defaultInitial = defaultOpen
    ? Array.isArray(defaultOpen)
      ? defaultOpen
      : [defaultOpen]
    : [];

  const [internalOpenIds, setInternalOpenIds] = useState<string[]>(defaultInitial);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const baseId = useId();
  const isReducedMotion = useReducedMotion() ?? false;
  const indicatorTransition = isReducedMotion ? { duration: 0 } : motionTransitions.springSnappy;
  const panelTransition = isReducedMotion ? { duration: 0 } : motionTransitions.springGentle;

  const isControlled = controlledOpenIds !== undefined;
  const activeOpenIds = isControlled ? controlledOpenIds : internalOpenIds;

  // Extract unique categories if requested
  const categories = React.useMemo(() => {
    if (!showCategories) return [];
    const cats = new Set<string>();
    items.forEach((item) => {
      if (item.category) cats.add(item.category);
    });
    return cats.size > 0 ? ["All", ...Array.from(cats)] : [];
  }, [items, showCategories]);

  // Filter items based on search and category
  const filteredItems = React.useMemo(() => {
    return items.filter((item) => {
      const matchCategory = selectedCategory === "All" || item.category === selectedCategory;
      const matchSearch =
        !searchQuery.trim() ||
        item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (typeof item.answer === "string" &&
          item.answer.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchCategory && matchSearch;
    });
  }, [items, selectedCategory, searchQuery]);

  const toggleItem = (id: string) => {
    let nextIds: string[];
    if (allowMultiple) {
      nextIds = activeOpenIds.includes(id)
        ? activeOpenIds.filter((item) => item !== id)
        : [...activeOpenIds, id];
    } else {
      nextIds = activeOpenIds.includes(id) ? [] : [id];
    }

    if (!isControlled) {
      setInternalOpenIds(nextIds);
    }
    if (onOpenChange) {
      onOpenChange(nextIds);
    }
  };

  const renderItemIndicator = (isOpen: boolean) => {
    if (renderIcon) {
      return renderIcon(isOpen);
    }

    if (iconStyle === "plus-minus") {
      return (
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={indicatorTransition}
          className="shrink-0 text-ink-soft transition-colors group-hover:text-ink"
        >
          {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        </motion.div>
      );
    }

    return (
      <motion.div
        animate={{ rotate: isOpen ? 180 : 0 }}
        transition={indicatorTransition}
        className="shrink-0 text-ink-soft transition-colors group-hover:text-ink"
      >
        <ChevronDown className="h-4 w-4" />
      </motion.div>
    );
  };

  return (
    <div className={cn("mx-auto w-full max-w-3xl space-y-4", className)}>
      {/* Optional Search Bar */}
      {searchable && (
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-soft" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="h-11 w-full rounded-[10px] border border-line bg-paper pr-4 pl-10 text-base text-ink transition-colors placeholder:text-ink-soft focus:border-neel"
          />
        </div>
      )}

      {/* Optional Category Filter Pills */}
      {showCategories && categories.length > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "cursor-pointer rounded-[10px] px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors",
                selectedCategory === cat
                  ? "border border-line bg-paper text-ink"
                  : "text-ink-soft hover:bg-paper hover:text-ink",
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* FAQ Items List */}
      {filteredItems.length === 0 ? (
        <div className="rounded-[14px] border border-line bg-paper p-8 text-center">
          <HelpCircle className="mx-auto mb-2 h-6 w-6 text-ink-soft" />
          <p className="text-base text-ink-soft">
            No questions match your search. Try a different word.
          </p>
        </div>
      ) : variant === "separated" ? (
        /* Separated Cards Mode */
        <div className="space-y-2.5">
          {filteredItems.map((item) => {
            const isOpen = activeOpenIds.includes(item.id);
            const contentId = `${baseId}-content-${item.id}`;
            const headerId = `${baseId}-header-${item.id}`;

            return (
              <div
                key={item.id}
                className={cn(
                  "overflow-hidden rounded-[14px] border bg-paper transition-colors duration-200",
                  isOpen ? "border-neel" : "border-line hover:border-neel",
                )}
              >
                <button
                  id={headerId}
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={contentId}
                  className="group flex w-full cursor-pointer items-center justify-between p-4 text-left transition-colors sm:p-5"
                >
                  <div className="flex items-center gap-3 pr-4">
                    {item.icon && (
                      <span className="shrink-0 text-ink-soft transition-colors group-hover:text-ink">
                        {item.icon}
                      </span>
                    )}
                    <div>
                      <div className="text-base font-medium text-ink">{item.question}</div>
                      {item.badge && (
                        <span className="mt-1 inline-block rounded-[10px] border border-line bg-neel-soft px-2 py-0.5 text-[13px] leading-snug text-neel">
                          {item.badge}
                        </span>
                      )}
                    </div>
                  </div>
                  {renderItemIndicator(isOpen)}
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={contentId}
                      role="region"
                      aria-labelledby={headerId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={panelTransition}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-line px-4 pt-3 pb-4 text-base leading-relaxed text-ink-soft sm:px-5 sm:pb-5">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      ) : (
        /* Unified Accordion Card Mode */
        <div className="flex flex-col divide-y divide-line overflow-hidden rounded-[14px] border border-line bg-paper">
          {filteredItems.map((item) => {
            const isOpen = activeOpenIds.includes(item.id);
            const contentId = `${baseId}-content-${item.id}`;
            const headerId = `${baseId}-header-${item.id}`;

            return (
              <div key={item.id} className="transition-colors">
                <button
                  id={headerId}
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={contentId}
                  className="group flex w-full cursor-pointer items-center justify-between p-4 text-left text-ink transition-colors hover:bg-wall sm:p-5"
                >
                  <div className="flex items-center gap-3 pr-4">
                    {item.icon && (
                      <span className="shrink-0 text-ink-soft transition-colors group-hover:text-ink">
                        {item.icon}
                      </span>
                    )}
                    <div>
                      <div className="text-base font-medium text-ink">{item.question}</div>
                      {item.badge && (
                        <span className="mt-1 inline-block rounded-[10px] border border-line bg-neel-soft px-2 py-0.5 text-[13px] leading-snug text-neel">
                          {item.badge}
                        </span>
                      )}
                    </div>
                  </div>
                  {renderItemIndicator(isOpen)}
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={contentId}
                      role="region"
                      aria-labelledby={headerId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={panelTransition}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pt-1 pb-4 text-base leading-relaxed text-ink-soft sm:px-5 sm:pb-5">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
