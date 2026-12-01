import { Link } from "react-router";

interface HeroTopBarProps {
  /** Null when the tour cannot run here (touch screens, reduced motion). */
  isMayaShown: boolean | null;
  onToggleMaya: () => void;
}

/** Wordmark, Maya's tour switch and sign in. */
export function HeroTopBar({ isMayaShown, onToggleMaya }: HeroTopBarProps) {
  return (
    <div className="relative z-30 mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-5 py-5 md:px-10">
      <Link to="/" className="font-display text-xl font-bold text-neel">
        HaalChaal
      </Link>
      <div className="flex items-center gap-5">
        {isMayaShown === null ? null : (
          <button
            type="button"
            onClick={onToggleMaya}
            aria-pressed={!isMayaShown}
            className="min-h-11 text-sm text-ink-soft underline-offset-4 hover:underline"
          >
            {isMayaShown ? "Hide Maya's tour" : "Show Maya's tour"}
          </button>
        )}
        <Link
          to="/sign-in"
          className="min-h-11 content-center text-neel underline underline-offset-4"
        >
          Sign in
        </Link>
      </div>
    </div>
  );
}
