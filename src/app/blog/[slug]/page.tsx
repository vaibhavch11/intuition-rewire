import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import Link from "@/components/Link";
import JsonLd from "@/components/seo/JsonLd";
import CodeLines from "@/components/dsa/CodeLines";
import RichText from "@/components/dsa/RichText";
import OnThisPage, { type PageHeading } from "@/components/blog/OnThisPage";
import { AUTHOR, coverUrl, formatDate, getPost, getPosts, readMinutes, type BlogBlock } from "@/lib/blog/posts";
import { absoluteUrl, fitTitle, pageMetadata, plainText, SITE_NAME, SITE_URL } from "@/lib/seo";

// Rendered per request like the lessons: this deployment has no cache for
// prerendered pages, so a build-time-only page would 404 in production.
// Unknown slugs still 404 through notFound().
export const dynamic = "force-dynamic";

export async function generateMetadata(props: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const post = getPost(slug);
  if (!post) notFound();
  return pageMetadata({
    title: fitTitle(`${post.title} | ${SITE_NAME}`, post.title),
    description: post.description,
    path: `/blog/${post.slug}`,
    article: { modifiedTime: post.updated ?? post.published, section: post.tag },
  });
}

/** "Step 1 · DNS: find the address" -> "step-1-dns-find-the-address" */
const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[`*]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** An id for every section heading, unique within the post. */
function sectionHeadings(blocks: BlogBlock[]): PageHeading[] {
  const seen = new Map<string, number>();
  return blocks.flatMap((b) => {
    if (b.type !== "h2") return [];
    const base = slugify(b.text) || "section";
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    return [{ id: n ? `${base}-${n + 1}` : base, text: b.text }];
  });
}

function Block({ block, id }: { block: BlogBlock; id?: string }) {
  switch (block.type) {
    case "h2":
      return (
        <h2 id={id} className="font-headline-md text-headline-md mt-space-xl scroll-mt-24 text-on-surface">
          {block.text}
        </h2>
      );
    case "p":
      return (
        <p className="font-body-lg text-body-lg mt-space-sm text-on-surface-variant">
          <RichText text={block.text} />
        </p>
      );
    case "list":
      return (
        <ul className="font-body-lg text-body-lg mt-space-sm space-y-space-xs text-on-surface-variant">
          {block.items.map((item) => (
            <li key={item} className="ml-space-lg list-disc pl-1 marker:text-primary/60">
              <RichText text={item} />
            </li>
          ))}
        </ul>
      );
    case "code":
      return (
        <div className="mt-space-md overflow-hidden rounded-xl ring-1 ring-outline-variant/60">
          <CodeLines code={block.code} language={block.language} size="sm" />
        </div>
      );
    case "figure":
      return (
        <figure className="mt-space-md">
          {/* Opens full size, where a phone can pinch-zoom into the small text. */}
          <a
            href={block.src}
            target="_blank"
            rel="noopener"
            className="block overflow-hidden rounded-2xl bg-white p-space-sm ring-1 ring-outline-variant/50 transition-shadow hover:ring-primary/40 dark:bg-[#141414]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG drawing; nothing to optimise */}
            <img
              src={block.src}
              alt={block.alt}
              width={block.width}
              height={block.height}
              loading="lazy"
              className="drawing-art mx-auto h-auto w-full"
              style={{ maxWidth: block.width }}
            />
          </a>
          {/* Without a caption, only phones show a line here: the tap hint. */}
          <figcaption className={`mt-space-xs text-center text-[13px] text-on-surface-variant ${block.caption ? "" : "sm:hidden"}`}>
            {block.caption && <RichText text={block.caption} />}
            <span className="block sm:hidden">Tap the diagram to see it full size.</span>
          </figcaption>
        </figure>
      );
  }
}

export default async function BlogPostPage(props: PageProps<"/blog/[slug]">) {
  const { slug } = await props.params;
  const post = getPost(slug);
  if (!post) notFound();
  const others = getPosts().filter((p) => p.slug !== post.slug).slice(0, 3);
  const url = absoluteUrl(`/blog/${post.slug}`);
  const headings = sectionHeadings(post.blocks);
  let h2Index = 0;

  return (
    // On wide screens the post sits beside an "On this page" list of its sections.
    <main className="mx-auto w-full max-w-3xl px-gutter-mobile py-space-2xl lg:px-gutter-desktop xl:grid xl:max-w-6xl xl:grid-cols-[minmax(0,48rem)_13rem] xl:justify-center xl:gap-14">
      <div className="min-w-0">
        <Breadcrumbs
          crumbs={[
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title, path: `/blog/${post.slug}` },
          ]}
        />

        <article>
          <header className="mt-space-md">
            <p className="flex flex-wrap items-center gap-x-space-sm gap-y-1 font-code-sm text-[12px] text-on-surface-variant">
              <span className="rounded-full bg-primary-fixed px-2 py-0.5 font-semibold text-primary">{post.tag}</span>
              <span>{AUTHOR}</span>
              <span aria-hidden>·</span>
              <time dateTime={post.published}>{formatDate(post.published)}</time>
              <span aria-hidden>·</span>
              <span>{readMinutes(post)} min read</span>
            </p>
            <h1 className="font-headline-xl text-headline-xl-mobile mt-space-sm text-on-surface lg:text-headline-xl">
              {post.title}
            </h1>
          </header>

          <figure className="mt-space-lg overflow-hidden rounded-2xl bg-white p-space-sm ring-1 dark:bg-[#141414] ring-outline-variant/50">
            {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG drawing; nothing to optimise */}
            <img src={coverUrl(post)} alt={post.coverAlt} width={640} height={360} fetchPriority="high" className="drawing-art mx-auto h-auto w-full max-w-[640px]" />
          </figure>

          <div className="mt-space-lg rounded-xl border-l-4 border-primary bg-primary-fixed/40 px-space-base py-space-md">
            <p className="font-code-sm text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">TL;DR</p>
            <p className="mt-1 text-[16px] leading-relaxed text-on-surface">
              <RichText text={post.tldr} />
            </p>
          </div>

          {post.blocks.map((block, i) => (
            <Block key={i} block={block} id={block.type === "h2" ? headings[h2Index++].id : undefined} />
          ))}

          <div className="mt-space-xl rounded-xl bg-surface-container-low px-space-base py-space-md">
            <p className="font-code-sm text-[11px] font-semibold uppercase tracking-[0.14em] text-on-surface-variant">
              Key takeaway
            </p>
            <p className="mt-1 text-[16px] font-semibold leading-relaxed text-on-surface">
              <RichText text={post.takeaway} />
            </p>
          </div>
        </article>

        {post.related.length > 0 && (
          <section aria-labelledby="related-title" className="mt-space-xl">
            <h2 id="related-title" className="text-[18px] font-bold text-on-surface">
              Learn the DSA behind it
            </h2>
            <ul className="mt-space-sm grid gap-space-sm sm:grid-cols-2">
              {post.related.map((r) => (
                <li key={r.href}>
                  <Link
                    href={r.href}
                    className="group flex items-center justify-between gap-space-sm rounded-lg border border-outline-variant/60 px-space-md py-space-sm text-[15px] font-semibold text-on-surface transition-colors hover:border-primary/40 hover:text-primary"
                  >
                    {r.label}
                    <ArrowRight size={15} aria-hidden className="shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {others.length > 0 && (
          <section aria-labelledby="more-title" className="mt-space-xl border-t border-outline-variant/50 pt-space-lg">
            <h2 id="more-title" className="text-[18px] font-bold text-on-surface">
              More from the blog
            </h2>
            <ul className="mt-space-sm space-y-space-xs">
              {others.map((p) => (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}`} className="text-[15px] font-semibold text-primary hover:underline">
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: plainText(post.description),
            url,
            mainEntityOfPage: url,
            datePublished: post.published,
            dateModified: post.updated ?? post.published,
            articleSection: post.tag,
            inLanguage: "en",
            image: [absoluteUrl(coverUrl(post)), absoluteUrl("/og/default.png?v=2")],
            author: { "@type": "Organization", name: AUTHOR, url: SITE_URL },
            publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL, logo: absoluteUrl("/og/logo.png") },
          }}
        />
      </div>

      <aside className="hidden xl:block">
        <OnThisPage headings={headings} />
      </aside>
    </main>
  );
}
