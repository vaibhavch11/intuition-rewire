import type { Catalog, CatalogCourse, CatalogTopic } from "./catalog";

/**
 * Pure helpers that turn a reader's saved progress into what the menu, the
 * welcome popup and the profile show: per-course percentages, the overall
 * total, where to continue, and their daily streak.
 */

export interface CourseProgress {
  course: CatalogCourse;
  done: number;
  total: number;
  percent: number;
}

export interface Overview {
  courses: CourseProgress[];
  done: number;
  total: number;
  percent: number;
  started: number;
  finished: number;
}

const pct = (done: number, total: number) => (total === 0 ? 0 : Math.round((done / total) * 100));

export function overview(catalog: Catalog, done: Map<string, Set<string>>): Overview {
  const courses = catalog.courses.map((course) => {
    const finished = done.get(course.slug);
    const count = finished ? course.topics.filter((t) => finished.has(t.slug)).length : 0;
    return { course, done: count, total: course.topics.length, percent: pct(count, course.topics.length) };
  });
  const totalDone = courses.reduce((n, c) => n + c.done, 0);
  const total = courses.reduce((n, c) => n + c.total, 0);
  return {
    courses,
    done: totalDone,
    total,
    percent: pct(totalDone, total),
    started: courses.filter((c) => c.done > 0).length,
    finished: courses.filter((c) => c.total > 0 && c.done === c.total).length,
  };
}

/**
 * The next lesson to open: the first unfinished one in the course worked on
 * most recently, or the very first lesson for a new reader.
 */
export function continueFrom(
  catalog: Catalog,
  done: Map<string, Set<string>>,
  when: Map<string, string>
): { course: CatalogCourse; topic: CatalogTopic } | null {
  let latest: { section: string; at: string } | null = null;
  for (const [key, at] of when) {
    if (!latest || at > latest.at) latest = { section: key.slice(0, key.indexOf("/")), at };
  }
  const ordered = latest
    ? [...catalog.courses.filter((c) => c.slug === latest.section), ...catalog.courses]
    : catalog.courses;
  for (const course of ordered) {
    const finished = done.get(course.slug);
    const topic = course.topics.find((t) => !finished?.has(t.slug));
    if (topic) return { course, topic };
  }
  return null;
}

/** A calendar day in the reader's own time zone, as "YYYY-MM-DD". */
export function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDays(date: Date, n: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + n);
  return next;
}

export interface Streak {
  /** Days in a row with at least one lesson finished, up to today (or yesterday, if today isn't done yet). */
  current: number;
  longest: number;
  activeToday: boolean;
  totalDays: number;
  /** Lessons finished on each active day. */
  perDay: Map<string, number>;
}

export function streak(when: Map<string, string>, today = new Date()): Streak {
  const perDay = new Map<string, number>();
  for (const at of when.values()) {
    const key = dayKey(new Date(at));
    perDay.set(key, (perDay.get(key) ?? 0) + 1);
  }

  const activeToday = perDay.has(dayKey(today));
  // A streak stays alive until a whole day is missed.
  let day = activeToday ? today : addDays(today, -1);
  let current = 0;
  while (perDay.has(dayKey(day))) {
    current++;
    day = addDays(day, -1);
  }

  // The longest run anywhere in the history.
  const days = [...perDay.keys()].sort();
  let longest = 0;
  let run = 0;
  let prev: string | null = null;
  for (const key of days) {
    const expected = prev ? dayKey(addDays(new Date(`${prev}T00:00:00`), 1)) : null;
    run = prev && key === expected ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = key;
  }

  return { current, longest: Math.max(longest, current), activeToday, totalDays: perDay.size, perDay };
}

/** The last `n` days, oldest first, for the week dots and the heatmap. */
export function lastDays(n: number, today = new Date()): Date[] {
  return Array.from({ length: n }, (_, i) => addDays(today, i - (n - 1)));
}
