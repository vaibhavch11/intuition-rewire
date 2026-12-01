"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import Link from "@/components/Link";

export type BlogCard = {
  slug: string;
  title: string;
  description: string;
  tag: string;
  cover: string;
  coverAlt: string;
  author: string;
  published: string;
  date: string;
};

/**
 * The blog's cards: category chips and a search box above a three-column
 * grid. Everything is in the server-rendered HTML; filtering only hides cards.
 */
export default function BlogGrid({ posts, categories }: { posts: BlogCard[]; categories: string[] }) {
  const [category, setCategory] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter(
      (p) =>
        (!category || p.tag === category) &&
        (!q || `${p.title} ${p.description} ${p.tag}`.toLowerCase().includes(q))
    );
  }, [posts, category, query]);

  const chip = (active: boolean) =>
    `whitespace-nowrap rounded-lg border px-space-md py-2 text-[14px] transition-colors ${
      active
        ? "border-primary/30 bg-primary-fixed font-semibold text-primary"
        : "border-outline-variant/60 bg-surface-container-lowest text-on-surface-variant hover:border-outline hover:text-on-surface"
    }`;

  return (
    <>
      <div className="mt-space-lg flex flex-col gap-space-md lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Filter by category" className="-mx-gutter-mobile flex gap-space-sm overflow-x-auto px-gutter-mobile pb-1 lg:mx-0 lg:flex-wrap lg:px-0 lg:pb-0">
          <button type="button" aria-pressed={!category} onClick={() => setCategory(null)} className={chip(!category)}>
            All
          </button>
          {categories.map((c) => (
            <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)} className={chip(category === c)}>
              {c}
            </button>
          ))}
        </div>
        <label className="relative block w-full shrink-0 lg:w-[340px]">
          <span className="sr-only">Search the blog</span>
          <Search size={16} aria-hidden className="pointer-events-none absolute left-space-md top-1/2 -translate-y-1/2 text-on-surface-variant" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search..."
            className="h-11 w-full rounded-xl border border-outline-variant/60 bg-surface-container-lowest pl-10 pr-space-md text-[14.5px] text-on-surface placeholder:text-on-surface-variant/70 outline-none transition-colors focus:border-primary/50"
          />
        </label>
      </div>

      {shown.length === 0 ? (
        <p className="mt-space-xl text-center text-[15px] text-on-surface-variant">No posts match that yet.</p>
      ) : (
        <ul className="mt-space-lg grid gap-space-lg sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((post) => (
            <li key={post.slug}>
              <Link
                href={`/blog/${post.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl bg-surface-container-lowest shadow-[0_1px_2px_rgba(19,27,46,0.04),0_8px_24px_-12px_rgba(19,27,46,0.12)] ring-1 ring-outline-variant/40 transition-shadow hover:shadow-[0_1px_2px_rgba(19,27,46,0.06),0_16px_32px_-14px_rgba(19,27,46,0.22)]"
              >
                <div className="flex aspect-[16/9] items-center justify-center bg-white p-space-sm dark:bg-[#141414]">
                  {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG drawing; nothing to optimise */}
                  <img src={post.cover} alt={post.coverAlt} width={640} height={360} loading="lazy" className="drawing-art h-full w-full object-contain" />
                </div>
                <div className="flex flex-1 flex-col px-space-base pb-space-base pt-space-md sm:px-space-lg">
                  <h2 className="text-[20px] font-semibold leading-snug tracking-tight text-on-surface group-hover:text-primary sm:text-[21px]">
                    {post.title}
                  </h2>
                  <p className="mt-space-sm line-clamp-3 text-[15px] leading-relaxed text-on-surface-variant">{post.description}</p>
                  <p className="mt-auto flex items-center gap-space-sm pt-space-md text-[13.5px] text-on-surface-variant">
                    <span>{post.author}</span>
                    <span aria-hidden className="h-1 w-1 rounded-full bg-on-surface-variant/50" />
                    <time dateTime={post.published}>{post.date}</time>
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
