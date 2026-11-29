// Restyled to HaalChaal tokens from EasyUI.
"use client";

import React, { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { cn } from "../../lib/utils";

export interface StackedCard {
  id: string | number;
  title: string;
  description: string;
  /** Optional picture; without one the card shows a plain panel. */
  image?: string;
  imageAlt?: string;
  href?: string;
  ctaLabel?: string;
}

export interface StackedCardsProps extends React.HTMLAttributes<HTMLDivElement> {
  cards?: StackedCard[];
  title?: string;
  subtitle?: string;
  className?: string;
}

const defaultCards: StackedCard[] = [
  {
    id: 1,
    title: "A call every morning",
    description:
      "Amma or Papa gets a short, friendly call at a time that suits them, in the language they speak at home.",
  },
  {
    id: 2,
    title: "Medicines, checked",
    description:
      "We ask which doses were taken and tell you straight away if one was missed, so you are not left guessing.",
  },
  {
    id: 3,
    title: "Alerts that matter",
    description:
      "If something needs your attention, you hear from us with what happened and what to do next.",
  },
];

interface CardItemProps {
  card: StackedCard;
  index: number;
  total: number;
  progress: MotionValue<number>;
  isReducedMotion: boolean;
}

const CardItem: React.FC<CardItemProps> = ({ card, index, total, progress, isReducedMotion }) => {
  const isEven = index % 2 === 0;

  // Calculate scaling range: card begins scaling down when the next card scrolls in
  const step = 1 / total;
  const range: [number, number] = [Math.max(0, index * step), 1];

  // Stacking depth: deeper cards in the stack scale down slightly more
  const targetScale = total > 1 ? 1 - (total - index - 1) * 0.075 : 1;

  // Smooth scale-down as cards stack, and expand back when unstacking
  const scale = useTransform(progress, range, [1, targetScale]);

  // Progressive sticky top offset creating the stacked header tabs
  const stickyTop = `calc(4.5rem + ${index * 16}px)`;

  return (
    <div
      style={{
        position: "sticky",
        top: stickyTop,
        zIndex: index + 1,
      }}
      className="w-full"
    >
      <motion.article
        style={isReducedMotion ? undefined : { scale, transformOrigin: "top center" }}
        className={cn(
          "relative w-full overflow-hidden rounded-[20px] border border-line text-ink",
          isEven ? "bg-neel-soft" : "bg-paper",
        )}
      >
        <div className="grid h-full min-h-[460px] grid-cols-1 sm:min-h-[500px] md:grid-cols-2">
          {/* Content Column */}
          <div className="order-2 flex flex-col justify-between p-6 sm:p-10 md:order-1 lg:p-12">
            <div className="space-y-3 sm:space-y-4">
              <h3 className="font-display text-2xl leading-tight font-bold sm:text-4xl lg:text-5xl">
                {card.title}
              </h3>
            </div>

            <div className="pt-6 sm:pt-10">
              <p className="max-w-xl text-base leading-relaxed text-ink-soft lg:text-lg">
                {card.description}
              </p>

              {card.ctaLabel && card.href && (
                <div className="mt-6 sm:mt-8">
                  <a
                    href={card.href}
                    className="inline-flex items-center rounded-[10px] bg-neel px-5 py-2.5 text-base font-medium text-primary-foreground transition-colors hover:bg-neel/90"
                  >
                    {card.ctaLabel}
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Image Column */}
          <div className="relative order-1 h-[220px] min-h-[220px] w-full overflow-hidden bg-paper sm:h-[280px] md:order-2 md:h-auto">
            {card.image && (
              <img
                src={card.image}
                alt={card.imageAlt ?? card.title}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}
          </div>
        </div>
      </motion.article>
    </div>
  );
};

export const StackedCards: React.FC<StackedCardsProps> = ({
  cards = defaultCards,
  title,
  subtitle,
  className,
  ...props
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const isReducedMotion = useReducedMotion() ?? false;

  // Track overall scroll progress through the stacked cards section
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  if (!cards || cards.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Highlights"
      className={cn("relative w-full py-8 sm:py-16", className)}
      {...props}
    >
      <div className="mx-auto w-full max-w-[1160px] px-4 sm:px-6 lg:px-8">
        {(title || subtitle) && (
          <div className="mb-8 text-center sm:mb-12 sm:text-left">
            {title && (
              <h2 className="font-display text-2xl font-bold text-ink sm:text-4xl lg:text-5xl">
                {title}
              </h2>
            )}
            {subtitle && <p className="mt-2 text-base text-ink-soft lg:text-lg">{subtitle}</p>}
          </div>
        )}

        {/* Naturally flowing column that progressively stacks and scales as user scrolls */}
        <div ref={containerRef} className="relative flex flex-col gap-10 pb-24 sm:gap-16 sm:pb-36">
          {cards.map((card, index) => (
            <CardItem
              key={card.id}
              card={card}
              index={index}
              total={cards.length}
              progress={scrollYProgress}
              isReducedMotion={isReducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default StackedCards;
