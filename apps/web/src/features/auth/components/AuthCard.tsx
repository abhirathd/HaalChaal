import type { ReactNode } from "react";
import { SpotlightCard } from "@/components/ui/spotlight-card";

interface AuthCardProps {
  title: string;
  description: string;
  children: ReactNode;
}

const SPOTLIGHT_COLOR = "color-mix(in srgb, var(--neel) 8%, transparent)";

/** The centred card both account pages sit in, on a quiet wall, under the HaalChaal wordmark. */
export function AuthCard({ title, description, children }: AuthCardProps) {
  return (
    <main className="grid min-h-dvh place-items-center bg-wall px-5 py-10 md:px-10">
      <div className="w-full max-w-md space-y-6">
        <p className="font-display text-3xl font-bold text-neel">HaalChaal</p>
        <SpotlightCard
          spotlightColor={SPOTLIGHT_COLOR}
          className="rounded-[20px] border-line bg-paper p-5 hover:border-line md:p-6"
        >
          <div className="space-y-6">
            <header className="space-y-2">
              <h1 className="font-display text-[1.6rem] leading-tight font-bold md:text-[2rem]">
                {title}
              </h1>
              <p className="text-ink-soft">{description}</p>
            </header>
            {children}
          </div>
        </SpotlightCard>
      </div>
    </main>
  );
}
