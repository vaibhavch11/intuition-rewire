"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Bookmark, CheckCircle2, Code2, Flame, NotebookPen, Trash2, Trophy } from "lucide-react";
import Link from "@/components/Link";
import { useUser } from "@/lib/auth/useUser";
import { useAllProgress } from "@/lib/progress";
import { setBookmarked, useBookmarks } from "@/lib/bookmarks";
import { saveNote, useNotes } from "@/lib/notes";
import { useCatalog, type Catalog, type CatalogCourse, type CatalogTopic } from "@/lib/catalog";
import { continueFrom, dayKey, lastDays, overview, streak, type Streak } from "@/lib/learnerStats";
import { rowKey } from "@/lib/accountStore";

type Tab = "progress" | "bookmarks" | "notes";
const TABS: { id: Tab; label: string }[] = [
  { id: "progress", label: "Progress & streak" },
  { id: "bookmarks", label: "Bookmarks" },
  { id: "notes", label: "Notes" },
];

const DIFFICULTY_TONE: Record<string, string> = {
  Easy: "text-[#15803d] dark:text-[#4ade80]",
  Medium: "text-[#b45309] dark:text-[#fbbf24]",
  Hard: "text-[#b91c1c] dark:text-[#f87171]",
};

const shortDate = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

/** Every saved row, resolved to its course and lesson, in curriculum order. */
function resolve<T>(catalog: Catalog, rows: Map<string, T>) {
  const out: { course: CatalogCourse; topic: CatalogTopic; value: T }[] = [];
  for (const course of catalog.courses) {
    for (const topic of course.topics) {
      const value = rows.get(rowKey(course.slug, topic.slug));
      if (value !== undefined) out.push({ course, topic, value });
    }
  }
  return out;
}

export default function ProfileView() {
  const user = useUser();
  const progress = useAllProgress();
  const bookmarks = useBookmarks();
  const notes = useNotes();
  const catalog = useCatalog(Boolean(user));
  // The tab lives in the URL (?tab=bookmarks / ?tab=notes), so the account menu can link straight to it.
  const params = useSearchParams();
  const router = useRouter();
  const wanted = params.get("tab");
  const tab: Tab = wanted === "bookmarks" || wanted === "notes" ? wanted : "progress";
  const choose = (next: Tab) => router.replace(next === "progress" ? "/profile" : `/profile?tab=${next}`, { scroll: false });

  if (user === undefined) return <p className="text-on-surface-variant">Loading…</p>;
  if (user === null) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg text-center">
        <h1 className="text-[22px] font-bold text-on-surface">Your profile</h1>
        <p className="mt-space-sm text-on-surface-variant">Sign in to see your progress, streak, bookmarks and notes.</p>
        <Link
          href="/login?next=%2Fprofile"
          className="mt-space-lg inline-flex h-11 items-center rounded-[10px] bg-primary-container px-space-lg font-semibold text-on-primary hover:bg-primary"
        >
          Sign in
        </Link>
      </div>
    );
  }

  const rawName = user.user_metadata?.full_name ?? user.user_metadata?.name;
  // No full email address on the page: without a name, just the part before the @.
  const name = typeof rawName === "string" && rawName.trim() ? rawName.trim() : (user.email?.split("@")[0] ?? "You");
  const ready = progress.status === "ready" && catalog;
  const stats = ready ? overview(catalog, progress.done) : null;
  const run = progress.status === "ready" ? streak(progress.when) : null;

  return (
    <>
      {/* Who, and the headline numbers */}
      <section className="flex flex-col gap-space-lg sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-space-md">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary-container text-[26px] font-bold text-on-primary">
            {name.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-[26px] font-bold tracking-tight text-on-surface">{name}</h1>
            <p className="text-[13px] text-on-surface-variant">Learning since {shortDate(user.created_at)}</p>
          </div>
        </div>
      </section>

      <dl className="mt-space-lg grid grid-cols-2 gap-space-sm sm:grid-cols-4">
        {[
          { icon: <CheckCircle2 size={18} />, label: "Completed", value: stats ? `${stats.done}/${stats.total}` : "–" },
          { icon: <Trophy size={18} />, label: "Overall", value: stats ? `${stats.percent}%` : "–" },
          { icon: <Flame size={18} />, label: "Current streak", value: run ? `${run.current} ${run.current === 1 ? "day" : "days"}` : "–" },
          { icon: <Bookmark size={18} />, label: "Bookmarked", value: bookmarks.status === "ready" ? String(bookmarks.rows.size) : "–" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-outline-variant/60 bg-surface-container-lowest px-space-md py-space-md">
            <dt className="flex items-center gap-1.5 text-[13px] text-on-surface-variant">
              <span className="text-primary">{s.icon}</span>
              {s.label}
            </dt>
            <dd className="mt-1 text-[22px] font-bold tracking-tight text-on-surface">{s.value}</dd>
          </div>
        ))}
      </dl>

      {/* Tabs */}
      <div role="tablist" aria-label="Profile sections" className="mt-space-xl flex gap-space-xs border-b border-outline-variant/60">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => choose(t.id)}
            className={`-mb-px border-b-2 px-space-md py-space-sm text-[14.5px] font-semibold transition-colors ${
              tab === t.id ? "border-primary text-primary" : "border-transparent text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-space-lg" role="tabpanel">
        {tab === "progress" && (
          <ProgressTab catalog={catalog} stats={stats} run={run} status={progress.status} done={progress.done} when={progress.when} />
        )}
        {tab === "bookmarks" && <BookmarksTab catalog={catalog} />}
        {tab === "notes" && <NotesTab catalog={catalog} />}
        {(bookmarks.status === "unavailable" || notes.status === "unavailable") && tab !== "progress" && (
          <p className="mt-space-md text-[13px] text-on-surface-variant">Saving isn&rsquo;t switched on for this site yet.</p>
        )}
      </div>
    </>
  );
}

function ProgressTab({
  catalog,
  stats,
  run,
  status,
  done,
  when,
}: {
  catalog: Catalog | null;
  stats: ReturnType<typeof overview> | null;
  run: Streak | null;
  status: string;
  done: Map<string, Set<string>>;
  when: Map<string, string>;
}) {
  if (status === "unavailable") return <p className="text-on-surface-variant">Progress couldn&rsquo;t be loaded right now.</p>;
  if (!catalog || !stats || !run) return <p className="text-on-surface-variant">Loading your progress…</p>;

  const next = continueFrom(catalog, done, when);
  const levels = ["Beginner", "Intermediate", "Advanced"] as const;

  return (
    <div className="grid gap-space-lg lg:grid-cols-[1fr_20rem]">
      <section className="rounded-2xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg">
        <div className="flex flex-wrap items-center justify-between gap-space-sm">
          <h2 className="text-[18px] font-bold text-on-surface">Course progress</h2>
          {next && (
            <Link href={`/dsa/${next.course.slug}/${next.topic.slug}`} className="text-[14px] font-semibold text-primary hover:underline">
              {stats.done > 0 ? "Continue" : "Start"}: {next.topic.title} →
            </Link>
          )}
        </div>
        <p className="mt-1 text-[13.5px] text-on-surface-variant">
          {stats.done} of {stats.total} lessons and problems done, {stats.total - stats.done} to go. {stats.finished} of {stats.courses.length}{" "}
          courses finished.
        </p>

        {levels.map((level) => {
          const rows = stats.courses.filter((c) => c.course.level === level);
          if (rows.length === 0) return null;
          return (
            <div key={level} className="mt-space-lg">
              <h3 className="font-code-sm text-[11px] font-semibold uppercase tracking-[0.14em] text-on-surface-variant">{level}</h3>
              <ul className="mt-space-sm space-y-space-sm">
                {rows.map((c) => (
                  <li key={c.course.slug}>
                    <Link href={`/dsa/${c.course.slug}`} className="group block rounded-lg px-space-sm py-1.5 hover:bg-surface-container-low">
                      <div className="flex items-baseline justify-between gap-space-sm text-[14px]">
                        <span className="font-semibold text-on-surface group-hover:text-primary">{c.course.title}</span>
                        <span className="shrink-0 tabular-nums text-on-surface-variant">
                          {c.done}/{c.total} · {c.percent}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-container-high">
                        <div
                          className={`h-full rounded-full ${c.done === c.total && c.total > 0 ? "bg-[#22c55e]" : "bg-primary"}`}
                          style={{ width: `${c.percent}%` }}
                        />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>

      <StreakCard run={run} />
    </div>
  );
}

/** The streak, and a calendar of the last 18 weeks shaded by lessons finished each day. */
function StreakCard({ run }: { run: Streak }) {
  const weeks = 18;
  // Each column is one week, Sunday at the top: start on a Sunday, and leave
  // the rest of this week (still to come) blank.
  const rest = 6 - new Date().getDay();
  const days = lastDays(weeks * 7 - rest);
  const padded: (Date | null)[] = [...days, ...Array.from({ length: rest }, () => null)];
  const shade = (n: number) =>
    n === 0 ? "bg-surface-container-high" : n === 1 ? "bg-primary/35" : n <= 3 ? "bg-primary/65" : "bg-primary";

  return (
    <section className="h-fit rounded-2xl border border-outline-variant/60 bg-surface-container-lowest p-space-lg">
      <h2 className="flex items-center gap-1.5 text-[18px] font-bold text-on-surface">
        <Flame size={18} className={run.current > 0 ? "text-[#f97316]" : "text-on-surface-variant"} aria-hidden />
        Streak
      </h2>
      <dl className="mt-space-md grid grid-cols-3 gap-space-sm text-center">
        {[
          { label: "Current", value: run.current },
          { label: "Longest", value: run.longest },
          { label: "Active days", value: run.totalDays },
        ].map((s) => (
          <div key={s.label} className="rounded-xl bg-surface-container-low py-space-sm">
            <dd className="text-[20px] font-bold text-on-surface">{s.value}</dd>
            <dt className="text-[12px] text-on-surface-variant">{s.label}</dt>
          </div>
        ))}
      </dl>
      <p className="mt-space-sm text-[13px] text-on-surface-variant">
        {run.activeToday
          ? "You've finished a lesson today. Nice."
          : run.current > 0
            ? "Finish a lesson today to keep your streak going."
            : "Finish a lesson to start a streak."}
      </p>

      <div className="mt-space-md overflow-x-auto">
        <div className="grid w-max grid-flow-col grid-rows-7 gap-[3px]" role="img" aria-label="Lessons finished per day, last 18 weeks">
          {padded.map((day, i) =>
            day ? (
              <span
                key={dayKey(day)}
                title={`${day.toDateString()}: ${run.perDay.get(dayKey(day)) ?? 0} finished`}
                className={`h-3 w-3 rounded-[3px] ${shade(run.perDay.get(dayKey(day)) ?? 0)}`}
              />
            ) : (
              <span key={`pad-${i}`} className="h-3 w-3" />
            )
          )}
        </div>
      </div>
      <div className="mt-space-sm flex items-center justify-end gap-1 text-[11px] text-on-surface-variant">
        Less
        {[0, 1, 2, 4].map((n) => (
          <span key={n} className={`h-3 w-3 rounded-[3px] ${shade(n)}`} />
        ))}
        More
      </div>
    </section>
  );
}

function BookmarksTab({ catalog }: { catalog: Catalog | null }) {
  const bookmarks = useBookmarks();
  const progress = useAllProgress();
  const [filter, setFilter] = useState<"all" | "lesson" | "problem">("all");

  const items = useMemo(() => (catalog ? resolve(catalog, bookmarks.rows) : []), [catalog, bookmarks.rows]);
  if (bookmarks.status === "loading" || !catalog) return <p className="text-on-surface-variant">Loading your bookmarks…</p>;
  if (bookmarks.status !== "ready") return null;

  const shown = items.filter((i) => filter === "all" || (filter === "problem") === i.topic.problem);
  const counts = { all: items.length, lesson: items.filter((i) => !i.topic.problem).length, problem: items.filter((i) => i.topic.problem).length };

  if (items.length === 0) {
    return (
      <Empty icon={<Bookmark size={22} />} title="No bookmarks yet">
        Tap <strong>Bookmark</strong> under any lesson or problem to save it here, grouped by course and chapter.
      </Empty>
    );
  }

  // Course, then chapter, keeping curriculum order.
  const groups: { course: CatalogCourse; chapters: { title: string; items: typeof shown }[] }[] = [];
  for (const item of shown) {
    let group = groups.find((g) => g.course.slug === item.course.slug);
    if (!group) groups.push((group = { course: item.course, chapters: [] }));
    let chapter = group.chapters.find((c) => c.title === item.topic.chapter);
    if (!chapter) group.chapters.push((chapter = { title: item.topic.chapter, items: [] }));
    chapter.items.push(item);
  }

  return (
    <div>
      <div className="flex flex-wrap gap-space-xs">
        {(["all", "lesson", "problem"] as const).map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`rounded-full border px-space-md py-1 text-[13px] font-semibold transition-colors ${
              filter === f ? "border-primary bg-primary-fixed text-primary" : "border-outline-variant text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {f === "all" ? "All" : f === "lesson" ? "Lessons" : "Problems"} ({counts[f]})
          </button>
        ))}
      </div>

      <div className="mt-space-lg space-y-space-lg">
        {groups.map((group) => (
          <section key={group.course.slug} className="rounded-2xl border border-outline-variant/60 bg-surface-container-lowest">
            <header className="flex items-center justify-between border-b border-outline-variant/50 px-space-lg py-space-md">
              <Link href={`/dsa/${group.course.slug}`} className="text-[16px] font-bold text-on-surface hover:text-primary">
                {group.course.title}
              </Link>
              <span className="text-[12.5px] text-on-surface-variant">{group.chapters.reduce((n, c) => n + c.items.length, 0)} saved</span>
            </header>
            {group.chapters.map((chapter) => (
              <div key={chapter.title} className="px-space-lg py-space-sm">
                <h3 className="py-1 font-code-sm text-[11px] font-semibold uppercase tracking-[0.12em] text-on-surface-variant">{chapter.title}</h3>
                <ul>
                  {chapter.items.map(({ course, topic, value }) => {
                    const finished = progress.done.get(course.slug)?.has(topic.slug) ?? false;
                    return (
                      <li key={topic.slug} className="group flex items-center gap-space-sm rounded-lg px-space-xs py-1.5 hover:bg-surface-container-low">
                        {topic.problem ? (
                          <Code2 size={15} className="shrink-0 text-primary" aria-label="Problem" />
                        ) : (
                          <span aria-label="Lesson" className="ml-1 mr-1 h-1.5 w-1.5 shrink-0 rounded-full bg-outline" />
                        )}
                        <Link href={`/dsa/${course.slug}/${topic.slug}`} className="min-w-0 flex-1 truncate text-[14.5px] text-on-surface hover:text-primary">
                          {topic.title}
                        </Link>
                        {topic.difficulty && topic.difficulty !== "Fundamental" && (
                          <span className={`shrink-0 text-[12px] font-semibold ${DIFFICULTY_TONE[topic.difficulty] ?? ""}`}>{topic.difficulty}</span>
                        )}
                        {finished && <CheckCircle2 size={15} className="shrink-0 text-[#22c55e]" aria-label="Completed" />}
                        <span className="hidden shrink-0 text-[12px] text-on-surface-variant sm:inline">{shortDate(value)}</span>
                        <button
                          type="button"
                          onClick={() => void setBookmarked(course.slug, topic.slug, false)}
                          aria-label={`Remove bookmark: ${topic.title}`}
                          className="shrink-0 rounded p-1 text-on-surface-variant opacity-60 hover:bg-surface-container hover:text-[#b91c1c] hover:opacity-100"
                        >
                          <Trash2 size={14} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}

function NotesTab({ catalog }: { catalog: Catalog | null }) {
  const notes = useNotes();
  const items = useMemo(() => (catalog ? resolve(catalog, notes.rows) : []), [catalog, notes.rows]);
  if (notes.status === "loading" || !catalog) return <p className="text-on-surface-variant">Loading your notes…</p>;
  if (notes.status !== "ready") return null;

  if (items.length === 0) {
    return (
      <Empty icon={<NotebookPen size={22} />} title="No notes yet">
        Open <strong>Notes</strong> under any lesson to write down the key idea or where you got stuck. Your notes collect here, by course.
      </Empty>
    );
  }

  const groups: { course: CatalogCourse; items: typeof items }[] = [];
  for (const item of items) {
    let group = groups.find((g) => g.course.slug === item.course.slug);
    if (!group) groups.push((group = { course: item.course, items: [] }));
    group.items.push(item);
  }

  return (
    <div className="space-y-space-lg">
      {groups.map((group) => (
        <section key={group.course.slug}>
          <h2 className="text-[16px] font-bold text-on-surface">
            {group.course.title} <span className="text-[13px] font-normal text-on-surface-variant">· {group.items.length}</span>
          </h2>
          <div className="mt-space-sm grid gap-space-sm sm:grid-cols-2">
            {group.items.map(({ course, topic, value }) => (
              <article key={topic.slug} className="flex flex-col rounded-2xl border border-outline-variant/60 bg-surface-container-lowest p-space-md">
                <div className="flex items-start justify-between gap-space-sm">
                  <div className="min-w-0">
                    <Link href={`/dsa/${course.slug}/${topic.slug}`} className="block truncate text-[14.5px] font-semibold text-on-surface hover:text-primary">
                      {topic.title}
                    </Link>
                    <p className="text-[12px] text-on-surface-variant">
                      {topic.chapter} · edited {shortDate(value.updatedAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Delete your note on "${topic.title}"?`)) void saveNote(course.slug, topic.slug, "");
                    }}
                    aria-label={`Delete note: ${topic.title}`}
                    className="shrink-0 rounded p-1 text-on-surface-variant opacity-60 hover:bg-surface-container hover:text-[#b91c1c] hover:opacity-100"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <p className="mt-space-sm line-clamp-6 whitespace-pre-wrap text-[14px] leading-relaxed text-on-surface-variant">{value.body}</p>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function Empty({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-outline-variant bg-surface-container-lowest px-space-lg py-space-xl text-center">
      <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-primary-fixed text-primary">{icon}</span>
      <h2 className="mt-space-sm text-[17px] font-bold text-on-surface">{title}</h2>
      <p className="mx-auto mt-1 max-w-md text-[14px] text-on-surface-variant">{children}</p>
    </div>
  );
}
