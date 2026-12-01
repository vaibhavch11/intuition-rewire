import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import BlogGrid from "@/components/blog/BlogGrid";
import { AUTHOR, CATEGORIES, coverUrl, getPosts } from "@/lib/blog/posts";
import { absoluteUrl, pageMetadata, SITE_NAME } from "@/lib/seo";

const TITLE = "Blog: Today's Tech, Explained in Minutes | IntuitionRewire";
const DESCRIPTION =
  "Short, straight-to-the-point explainers on the technology engineers use today, from AI tooling to vector search, each tied back to the DSA underneath it.";

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/blog" });

const shortDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export default function BlogIndexPage() {
  const posts = getPosts();
  // Only categories that have a post get a chip.
  const categories = CATEGORIES.filter((c) => posts.some((p) => p.tag === c));

  return (
    <main className="mx-auto w-full max-w-7xl px-gutter-mobile py-space-2xl lg:px-gutter-desktop">
      <Breadcrumbs
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
        ]}
      />
      <h1 className="mt-space-md max-w-2xl text-[30px] font-semibold leading-tight tracking-tight text-on-surface sm:text-[34px]">
        Tech Blog: Today&rsquo;s Tools, Explained in Minutes
      </h1>
      <p className="mt-space-sm max-w-2xl text-[16.5px] leading-relaxed text-on-surface-variant">
        Short, straight-to-the-point explainers on the technology engineers use today, each tied back to the data
        structures underneath it.
      </p>

      <BlogGrid
        categories={[...categories]}
        posts={posts.map((p) => ({
          slug: p.slug,
          title: p.title,
          description: p.description,
          tag: p.tag,
          cover: coverUrl(p),
          coverAlt: p.coverAlt,
          author: AUTHOR,
          published: p.published,
          date: shortDate(p.published),
        }))}
      />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Blog",
          name: `${SITE_NAME} Blog`,
          url: absoluteUrl("/blog"),
          description: DESCRIPTION,
          blogPost: posts.map((p) => ({
            "@type": "BlogPosting",
            headline: p.title,
            url: absoluteUrl(`/blog/${p.slug}`),
            image: absoluteUrl(coverUrl(p)),
            datePublished: p.published,
          })),
        }}
      />
    </main>
  );
}
