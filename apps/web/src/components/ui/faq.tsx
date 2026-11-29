"use client";

import React, { useState, useId } from "react";
import { motion, AnimatePresence } from "motion/react";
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
  searchPlaceholder = "Search questions...",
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
          transition={motionTransitions.springSnappy}
          className="shrink-0 text-[#6F6F6F] transition-colors group-hover:text-[#FAFAFA]"
        >
          {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        </motion.div>
      );
    }

    return (
      <motion.div
        animate={{ rotate: isOpen ? 180 : 0 }}
        transition={motionTransitions.springSnappy}
        className="shrink-0 text-[#6F6F6F] transition-colors group-hover:text-[#FAFAFA]"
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
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#525252]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="focus-ring h-10 w-full rounded-xl border border-[#1F1F1F] bg-[#141414] pr-4 pl-10 text-xs text-[#FAFAFA] transition-colors placeholder:text-[#6B6B6B] focus:border-[#4A4A4A] focus:outline-none"
          />
        </div>
      )}

      {/* Optional Category Filter Pills */}
      {showCategories && categories.length > 1 && (
        <div className="flex scrollbar-none items-center gap-1.5 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "focus-ring cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors",
                selectedCategory === cat
                  ? "border border-[#1F1F1F] bg-[#141414] text-[#FAFAFA]"
                  : "text-[#6B6B6B] hover:bg-[#0E0E0E] hover:text-[#FAFAFA]",
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* FAQ Items List */}
      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-[#1F1F1F] bg-[#0E0E0E] p-8 text-center">
          <HelpCircle className="mx-auto mb-2 h-6 w-6 text-[#6B6B6B] opacity-60" />
          <p className="text-xs text-[#6B6B6B]">No matching questions found.</p>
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
                  "overflow-hidden rounded-xl border transition-all duration-200",
                  isOpen
                    ? "border-[#4A4A4A] bg-[#141414] shadow-[0_4px_20px_rgba(0,0,0,0.4)]"
                    : "border-[#1F1F1F] bg-[#0E0E0E] hover:border-[#4A4A4A]",
                )}
              >
                <button
                  id={headerId}
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={contentId}
                  className="group focus-ring flex w-full cursor-pointer items-center justify-between p-4 text-left transition-colors sm:p-5"
                >
                  <div className="flex items-center gap-3 pr-4">
                    {item.icon && (
                      <span className="shrink-0 text-[#525252] transition-colors group-hover:text-[#FAFAFA]">
                        {item.icon}
                      </span>
                    )}
                    <div>
                      <div className="text-xs font-medium text-[#FAFAFA] transition-colors group-hover:text-white sm:text-sm">
                        {item.question}
                      </div>
                      {item.badge && (
                        <span className="mt-1 inline-block rounded border border-[#1F1F1F] bg-[#141414] px-1.5 py-0.5 font-mono text-[9px] leading-none text-[#A1A1A1]">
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
                      transition={motionTransitions.springGentle}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-[#1F1F1F] px-4 pt-3 pb-4 text-xs leading-relaxed text-[#A1A1A1] sm:px-5 sm:pb-5 sm:text-sm">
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
        <div className="flex flex-col divide-y divide-[#1F1F1F] overflow-hidden rounded-xl border border-[#1F1F1F] bg-[#0E0E0E]">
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
                  className="group focus-ring flex w-full cursor-pointer items-center justify-between p-4 text-left text-[#FAFAFA] transition-colors hover:bg-[#141414] sm:p-5"
                >
                  <div className="flex items-center gap-3 pr-4">
                    {item.icon && (
                      <span className="shrink-0 text-[#525252] transition-colors group-hover:text-[#FAFAFA]">
                        {item.icon}
                      </span>
                    )}
                    <div>
                      <div className="text-xs font-medium text-[#FAFAFA] transition-colors group-hover:text-white sm:text-sm">
                        {item.question}
                      </div>
                      {item.badge && (
                        <span className="mt-1 inline-block rounded border border-[#1F1F1F] bg-[#141414] px-1.5 py-0.5 font-mono text-[9px] leading-none text-[#A1A1A1]">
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
                      transition={motionTransitions.springGentle}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pt-1 pb-4 text-xs leading-relaxed text-[#A1A1A1] sm:px-5 sm:pb-5 sm:text-sm">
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
