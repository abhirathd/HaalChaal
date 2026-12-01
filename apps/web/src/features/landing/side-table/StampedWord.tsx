/** The product's name block-printed in indigo, with a turmeric layer a little out of register. */
export function StampedWord({ impression }: { impression: number }) {
  return (
    <div aria-hidden="true" className="relative mx-auto w-fit select-none">
      <span
        key={`haldi-${impression}`}
        className="st-stamped st-ink absolute inset-0 translate-x-[5px] translate-y-[3px] font-display text-[clamp(4rem,9vw,7.5rem)] leading-[1.15] font-bold text-haldi opacity-60 [--delay:90ms]"
      >
        हालचाल
      </span>
      <span
        key={`neel-${impression}`}
        className="st-stamped st-ink relative block font-display text-[clamp(4rem,9vw,7.5rem)] leading-[1.15] font-bold text-neel"
      >
        हालचाल
      </span>
    </div>
  );
}
