import type { Metadata } from "next";
import { DE_SECTIONS, deStats } from "@/lib/de/curriculum";
import { pageMetadata } from "@/lib/seo";
import DeCurriculum from "@/components/de/DeCurriculum";

export function generateMetadata(): Metadata {
  const stats = deStats();
  return pageMetadata({
    title: "Data Engineering Course | IntuitionRewire",
    description: `A Data Engineering track from first principles: ${stats.courses} courses and ${stats.lessons} lessons on SQL, Python, data modeling, warehouses, pipelines, Spark and Kafka. Lessons are on the way.`,
    path: "/data-engineering",
  });
}

/**
 * The Data Engineering track: what it is, then the full planned curriculum.
 * Lessons aren't written yet, so the page shows the syllabus only.
 */
export default function DataEngineeringPage() {
  const stats = deStats();

  return (
    <main className="mx-auto w-full max-w-7xl px-gutter-mobile py-space-xl lg:px-gutter-desktop">
      <section className="max-w-3xl">
        <p className="flex items-center gap-space-sm font-code-sm text-[11px] uppercase tracking-[0.18em] text-primary">
          Data Engineering
          <span className="rounded-full bg-surface-container-low px-2 py-0.5 text-[10.5px] tracking-[0.08em] text-on-surface-variant">
            Coming soon
          </span>
        </p>
        <h1 className="mt-space-sm text-[32px] font-bold leading-[1.1] tracking-tight text-on-surface sm:text-[44px]">
          Learn Data Engineering from <span className="text-primary-container">first principles</span>.
        </h1>
        <p className="mt-space-md text-[16px] leading-relaxed text-on-surface-variant sm:text-[17px]">
          Start with what data engineering is, why companies need it and when to use it. Then build the skills in order:
          SQL and Python, storing and modeling data, moving it through batch and streaming pipelines, and running it all in
          production. Every lesson asks the same questions: what is it, why does it exist, when do you use it, and how does it
          work.
        </p>
        <dl className="mt-space-lg flex flex-wrap gap-space-xl">
          {[
            { value: stats.sections, label: "sections" },
            { value: stats.courses, label: "courses" },
            { value: stats.modules, label: "modules" },
            { value: stats.lessons, label: "lessons" },
          ].map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse">
              <dt className="text-[13px] text-on-surface-variant">{stat.label}</dt>
              <dd className="text-[24px] font-bold tracking-tight text-on-surface">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mt-space-2xl">
        <DeCurriculum sections={DE_SECTIONS} />
      </div>
    </main>
  );
}
