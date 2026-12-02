"use client";

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * A row of track cards that scrolls sideways: two cards per view on phones,
 * four on large screens, with arrow buttons to page through the rest.
 */
export default function TrackCarousel({ children }: { children: ReactNode }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [canBack, setCanBack] = useState(false);
  const [canForward, setCanForward] = useState(false);

  // Which arrows make sense right now.
  const update = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setCanBack(el.scrollLeft > 4);
    setCanForward(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    update();
    const el = scroller.current;
    if (!el) return;
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  // Move by one card.
  const step = (direction: 1 | -1) => {
    const el = scroller.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    el.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: "smooth" });
  };

  const arrow =
    "absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-outline-variant/70 bg-surface-container-lowest text-on-surface shadow-[0_8px_20px_-12px_rgba(53,37,205,0.45)] transition-all hover:border-primary/60 hover:text-primary disabled:pointer-events-none disabled:opacity-0 sm:flex";

  return (
    <div className="relative">
      <button type="button" aria-label="Previous tracks" onClick={() => step(-1)} disabled={!canBack} className={`${arrow} -left-5 xl:-left-14`}>
        <ChevronLeft size={20} aria-hidden />
      </button>

      <div
        ref={scroller}
        className="-mx-1 flex snap-x snap-mandatory gap-space-sm overflow-x-auto scroll-smooth px-1 pb-3 pt-1 [scrollbar-width:none] sm:gap-space-md [&::-webkit-scrollbar]:hidden"
      >
        {Children.map(children, (child) => (
          <div className="flex w-[calc((100%-var(--spacing-space-sm,0.75rem))/2)] shrink-0 snap-start sm:w-[calc((100%-2*var(--spacing-space-md,1rem))/3)] lg:w-[calc((100%-3*var(--spacing-space-md,1rem))/4)] [&>*]:w-full">
            {child}
          </div>
        ))}
      </div>

      <button type="button" aria-label="More tracks" onClick={() => step(1)} disabled={!canForward} className={`${arrow} -right-5 xl:-right-14`}>
        <ChevronRight size={20} aria-hidden />
      </button>
    </div>
  );
}
