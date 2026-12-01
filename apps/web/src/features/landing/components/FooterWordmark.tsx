import { Link } from "react-router";

/** The closing screen: a huge wordmark that fades into the wall, with the two ways back in. */
export function FooterWordmark() {
  return (
    <footer className="overflow-hidden pt-20 md:pt-28">
      <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 md:px-10">
        <p className="max-w-prose font-display text-xl font-bold">
          A daily call home, and one calm page for the family.
        </p>
        <nav aria-label="Get started" className="flex flex-wrap gap-x-6">
          <Link
            to="/sign-in"
            className="min-h-11 content-center text-neel underline underline-offset-4"
          >
            Try the demo dashboard
          </Link>
          <Link
            to="/sign-up"
            className="min-h-11 content-center text-neel underline underline-offset-4"
          >
            Create an account
          </Link>
        </nav>
      </div>
      <p className="mx-auto mt-14 mb-4 w-fit -rotate-2 font-hand text-xl text-ink-soft md:mt-20 md:mb-6">
        See you tomorrow at 8:05. <span className="text-neel">Maya</span>
      </p>
      <p
        aria-hidden="true"
        className="mt-2 [mask-image:linear-gradient(to_bottom,black_15%,transparent_95%)] text-center font-display text-[clamp(4rem,20vw,18rem)] leading-[0.9] font-bold text-neel select-none"
      >
        HaalChaal
      </p>
    </footer>
  );
}
