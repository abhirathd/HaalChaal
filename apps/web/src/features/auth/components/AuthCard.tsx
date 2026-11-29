import type { ReactNode } from "react";

interface AuthCardProps {
  title: string;
  description: string;
  children: ReactNode;
}

/** The centred card both account pages sit in, under the HaalChaal wordmark. */
export function AuthCard({ title, description, children }: AuthCardProps) {
  return (
    <main className="grid min-h-dvh place-items-center bg-wall px-5 py-10">
      <div className="w-full max-w-md space-y-6">
        <p className="font-display text-3xl font-bold text-neel">HaalChaal</p>
        <div className="space-y-6 rounded-xl border border-line bg-paper p-6 sm:p-8">
          <header className="space-y-2">
            <h1 className="font-display text-2xl font-bold">{title}</h1>
            <p className="text-ink-soft">{description}</p>
          </header>
          {children}
        </div>
      </div>
    </main>
  );
}
