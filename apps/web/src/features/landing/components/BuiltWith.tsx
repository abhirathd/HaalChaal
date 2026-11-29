import { InfiniteSlider } from "@/components/ui/infinite-slider";
import { BUILT_WITH } from "../landing-content";
import { useStillPage } from "../use-still-page";

const nameClass = "font-display text-2xl font-bold text-ink-soft md:text-3xl";

/** The voice and language tools behind Maya, as slow-moving text. Static under reduced motion. */
export function BuiltWith() {
  const isStill = useStillPage();

  return (
    <section aria-labelledby="built-with-heading" className="border-y border-line py-12 md:py-16">
      <div className="mx-auto w-full max-w-[1200px] px-5 md:px-10">
        <h2 id="built-with-heading" className="mb-6 text-xl font-bold">
          Built with
        </h2>
        {isStill ? (
          <ul className="flex flex-wrap gap-x-10 gap-y-3">
            {BUILT_WITH.map((name) => (
              <li key={name} className={nameClass}>
                {name}
              </li>
            ))}
          </ul>
        ) : (
          <InfiniteSlider gap={64} speed={28} speedOnHover={1}>
            {BUILT_WITH.map((name) => (
              <span key={name} className={nameClass}>
                {name}
              </span>
            ))}
          </InfiniteSlider>
        )}
      </div>
    </section>
  );
}
