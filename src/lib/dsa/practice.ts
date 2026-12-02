import lessons from "./practice-lessons.json";

/**
 * Lessons with "Try it yourself" starter code, as "course/lesson". The starter
 * programs live in public/practice/<course>/<lesson>.json (Java, C++ and
 * Python), fetched only when the editor shows. Both are written by the
 * starter generator, which also checks each lesson's solutions against them.
 */
const PRACTICE: ReadonlySet<string> = new Set(lessons);

export const hasPractice = (lesson: string): boolean => PRACTICE.has(lesson);
