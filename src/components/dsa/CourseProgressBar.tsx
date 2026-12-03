"use client";

import { useProgress } from "@/lib/progress";

/**
 * How much of a course the reader has finished, as a bar with "12/28 · 43%".
 * Signed-in readers only; it updates the moment a lesson is marked complete.
 */
export default function CourseProgressBar({
  sectionSlug,
  topicSlugs,
  className = "",
}: {
  sectionSlug: string;
  topicSlugs: string[];
  className?: string;
}) {
  const { status, done } = useProgress(sectionSlug);
  if (status !== "ready" || topicSlugs.length === 0) return null;

  const finished = topicSlugs.filter((slug) => done.has(slug)).length;
  const percent = Math.round((finished / topicSlugs.length) * 100);

  return (
    <div className={`flex items-center gap-space-sm ${className}`} role="img" aria-label={`${finished} of ${topicSlugs.length} complete, ${percent}%`}>
      <div className="h-2 min-w-24 flex-1 overflow-hidden rounded-full bg-surface-container-high">
        <div className="h-full rounded-full bg-primary transition-[width] duration-700 ease-out motion-reduce:transition-none" style={{ width: `${percent}%` }} />
      </div>
      <span className="shrink-0 font-code-sm text-[12px] tabular-nums text-on-surface-variant">
        {finished}/{topicSlugs.length} · {percent}%
      </span>
    </div>
  );
}
