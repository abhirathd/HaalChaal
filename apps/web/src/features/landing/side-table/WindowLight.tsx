/**
 * Morning sun through a barred window, falling across the wall behind the table. Very faint, and
 * gone in the evening. Decorative only.
 */
export function WindowLight() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -top-24 right-[-6%] -z-10 h-[130%] w-[46%] origin-top-right rotate-[18deg] skew-x-[-14deg] opacity-45 blur-[22px] max-xl:hidden dark:hidden"
    >
      <div className="grid h-full grid-cols-2 gap-10">
        {[0, 1].map((pane) => (
          <div key={pane} className="flex justify-evenly bg-haldi-soft">
            {[0, 1, 2].map((bar) => (
              <span key={bar} className="h-full w-6 bg-wall" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
