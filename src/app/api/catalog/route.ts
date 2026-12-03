import { getSections } from "@/lib/dsa/curriculum";
import { DSA_PATH } from "@/lib/dsa/path";
import { isComingSoon, isProblem } from "@/lib/dsa/types";
import type { Catalog } from "@/lib/catalog";

/**
 * Every published course with its lessons, in the order the curriculum
 * teaches them: what the account menu, welcome popup and profile need to turn
 * saved progress into percentages and names. Only public course titles, so
 * it's safe to cache briefly.
 */
export async function GET() {
  const sections = (await getSections()).filter((s) => !isComingSoon(s));
  const order = DSA_PATH.flatMap((stage) => stage.courses.map((c) => c.slug));
  const rank = (slug: string) => {
    const i = order.indexOf(slug);
    return i === -1 ? order.length : i;
  };

  const catalog: Catalog = {
    courses: [...sections]
      .sort((a, b) => rank(a.slug) - rank(b.slug))
      .map((section) => ({
        slug: section.slug,
        title: section.title,
        level: DSA_PATH.find((stage) => stage.courses.some((c) => c.slug === section.slug))?.level ?? "Advanced",
        topics: section.topics
          .filter((t) => t.slug !== "coming-soon")
          .map((t) => ({
            slug: t.slug,
            title: t.title,
            chapter: t.chapter,
            problem: isProblem(t),
            ...(t.difficulty ? { difficulty: t.difficulty } : {}),
          })),
      })),
  };

  return Response.json(catalog, { headers: { "Cache-Control": "public, max-age=60" } });
}
