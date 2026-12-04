"use client";

import { useEffect, useState } from "react";

export interface PageHeading {
  id: string;
  text: string;
}

/** A section counts as "being read" once its heading is in the top 30% of the window. */
const readLine = () => Math.max(120, window.innerHeight * 0.3);

/**
 * The post's sections, listed beside it on wide screens. The section being
 * read is highlighted, and clicking one jumps to it.
 */
export default function OnThisPage({ headings }: { headings: PageHeading[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      // The last heading that has scrolled past the reading line.
      let current: string | null = null;
      const line = readLine();
      for (const { id } of headings) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      // At the very bottom, the last sections may never reach the line.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        current = headings[headings.length - 1]?.id ?? current;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [headings]);

  if (headings.length < 2) return null;

  return (
    <nav aria-labelledby="on-this-page" className="sticky top-24">
      <p id="on-this-page" className="font-code-sm text-[11px] font-semibold uppercase tracking-[0.14em] text-on-surface">
        On this page
      </p>
      <ul className="mt-space-sm border-l border-outline-variant/70">
        {headings.map(({ id, text }) => {
          const isActive = id === active;
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                title={text}
                aria-current={isActive ? "location" : undefined}
                className={`-ml-px block truncate border-l-2 py-1.5 pl-space-md text-[14px] transition-colors ${
                  isActive
                    ? "border-primary font-medium text-on-surface"
                    : "border-transparent text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
