import { BUILT_WITH } from "../landing-content";

/** The voice and language tools behind Maya. A still, wrapping list: nothing scrolls on its own. */
export function BuiltWith() {
  return (
    <section aria-labelledby="built-with-heading" className="border-y border-line py-12 md:py-16">
      <div className="mx-auto w-full max-w-[1200px] px-5 md:px-10">
        <h2 id="built-with-heading" className="mb-6 text-xl font-bold">
          Built with
        </h2>
        <ul className="flex flex-wrap gap-x-10 gap-y-3">
          {BUILT_WITH.map((name) => (
            <li key={name} className="font-display text-2xl font-bold text-ink-soft md:text-3xl">
              {name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
