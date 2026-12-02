"use client";

import { useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { DeSection } from "@/lib/de/curriculum";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The Data Engineering syllabus: a board of six sections with their courses,
 * and under it the chosen course split into modules and lessons. Lessons are
 * still being written, so nothing links anywhere yet.
 */
export default function DeCurriculum({ sections }: { sections: DeSection[] }) {
  // Number the courses 1, 2, 3… across sections.
  let counter = 0;
  const rows = sections.flatMap((s) => s.courses.map((course) => ({ course, section: s, n: ++counter })));

  const [selected, setSelected] = useState(rows[0]?.course.slug ?? "");
  const panelRef = useRef<HTMLDivElement>(null);
  const current = rows.find((r) => r.course.slug === selected) ?? rows[0];
  if (!current) return null;
  const { course } = current;
  const lessonCount = course.modules.reduce((n, m) => n + m.lessons.length, 0);

  const choose = (slug: string) => {
    setSelected(slug);
    // On phones the panel sits far below the board: bring it into view.
    requestAnimationFrame(() => panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  return (
    <>
      {/* The board: six sections, in order, with their courses */}
      <section aria-labelledby="de-curriculum-title" className="rounded-2xl border border-outline-variant/60 bg-surface-container-lowest">
        <div className="border-b border-outline-variant/50 px-space-base py-space-md sm:px-space-lg">
          <h2 id="de-curriculum-title" className="text-[18px] font-bold tracking-tight text-on-surface sm:text-[20px]">
            Curriculum
          </h2>
          <p className="text-[13.5px] text-on-surface-variant">
            {rows.length} courses in {sections.length} sections. Click a course to see its modules.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((section) => (
            <div key={section.n} className="border-b border-outline-variant/40 pb-space-md sm:border-r sm:even:border-r-0 lg:even:border-r lg:[&:nth-child(3n)]:border-r-0">
              <div className="flex items-center gap-space-md px-space-base pb-space-sm pt-space-md sm:px-space-lg">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-[14px] font-bold text-primary">
                  {section.n}
                </span>
                <span>
                  <span className="block text-[16px] font-bold leading-tight text-on-surface">{section.title}</span>
                  <span className="block text-[12.5px] text-on-surface-variant">{section.hint}</span>
                </span>
              </div>

              <ol className="px-space-sm sm:px-space-md">
                {rows
                  .filter((r) => r.section.n === section.n)
                  .map((row) => {
                    const active = row.course.slug === course.slug;
                    const lessons = row.course.modules.reduce((n, m) => n + m.lessons.length, 0);
                    return (
                      <li key={row.course.slug}>
                        <button
                          type="button"
                          onClick={() => choose(row.course.slug)}
                          aria-pressed={active}
                          className={`flex w-full items-center gap-space-sm rounded-lg border-l-2 py-2 pl-space-sm pr-space-sm text-left transition-colors ${
                            active ? "border-primary bg-primary-fixed/50" : "border-transparent hover:bg-surface-container-low"
                          }`}
                        >
                          <span className="w-5 shrink-0 font-code-sm text-[11.5px] tabular-nums text-on-surface-variant/70">{row.n}</span>
                          <span className={`min-w-0 flex-1 text-[15px] font-semibold ${active ? "text-primary" : "text-on-surface"}`}>
                            {row.course.title}
                          </span>
                          <span className="shrink-0 text-[12.5px] tabular-nums text-on-surface-variant">{lessons} lessons</span>
                        </button>
                      </li>
                    );
                  })}
              </ol>
            </div>
          ))}
        </div>
      </section>

      {/* The chosen course, split into modules */}
      <div ref={panelRef} className="scroll-mt-[calc(var(--spacing-header-height)+16px)]">
        <section
          key={course.slug}
          aria-label={`${course.title}: modules and lessons`}
          className="mt-space-lg overflow-hidden rounded-2xl border border-outline-variant/60 bg-surface-container-lowest motion-safe:animate-fade-in"
        >
          <div className="flex flex-col gap-space-md border-b border-outline-variant/50 px-space-base py-space-lg sm:flex-row sm:items-start sm:justify-between sm:px-space-lg">
            <div>
              <p className="font-code-sm text-[11px] font-semibold uppercase tracking-[0.14em] text-on-surface-variant">
                {pad(current.n)} · Section {current.section.n}: {current.section.title}
              </p>
              <h3 className="mt-0.5 text-[22px] font-bold leading-tight tracking-tight text-on-surface sm:text-[26px]">{course.title}</h3>
              <p className="mt-1 max-w-2xl text-[14.5px] leading-relaxed text-on-surface-variant">{course.blurb}</p>
              <p className="mt-space-sm font-code-sm text-[12px] text-on-surface-variant">
                {course.modules.length} modules · {lessonCount} lessons
              </p>
            </div>
            <span className="inline-flex h-8 shrink-0 items-center self-start rounded-full bg-surface-container-low px-space-md text-[12.5px] font-semibold text-on-surface-variant">
              Coming soon
            </span>
          </div>

          {/* Modules: the first is open; the rest open with a tap. */}
          <div className="divide-y divide-outline-variant/40">
            {course.modules.map((module, mi) => (
              <details key={module.title} open={mi === 0} className="group/mod">
                <summary className="flex cursor-pointer list-none items-center gap-space-md px-space-base py-space-md transition-colors hover:bg-surface-container-low sm:px-space-lg [&::-webkit-details-marker]:hidden">
                  <span className="w-6 shrink-0 font-code-sm text-[12px] font-semibold tabular-nums text-on-surface-variant">{mi + 1}.</span>
                  <span className="min-w-0 flex-1 text-[15px] font-semibold text-on-surface">{module.title}</span>
                  <span className="shrink-0 text-[12.5px] text-on-surface-variant">
                    {module.lessons.length} {module.lessons.length === 1 ? "lesson" : "lessons"}
                  </span>
                  <ChevronDown size={16} aria-hidden className="shrink-0 text-on-surface-variant transition-transform duration-200 group-open/mod:rotate-180" />
                </summary>
                <ol className="pb-space-sm">
                  {module.lessons.map((lesson) => (
                    <li
                      key={lesson}
                      className="flex items-center gap-space-md py-2 pl-[3.25rem] pr-space-base text-[14px] text-on-surface-variant sm:pl-[3.75rem] sm:pr-space-lg"
                    >
                      <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-outline" />
                      <span className="min-w-0 flex-1">{lesson}</span>
                    </li>
                  ))}
                </ol>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
