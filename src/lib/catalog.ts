"use client";

import { useEffect, useState } from "react";
import type { Difficulty } from "@/lib/dsa/types";
import type { PathLevel } from "@/lib/dsa/path";

/** Every published course and its lessons, from /api/catalog. */
export interface CatalogTopic {
  slug: string;
  title: string;
  chapter: string;
  problem: boolean;
  difficulty?: Difficulty;
}
export interface CatalogCourse {
  slug: string;
  title: string;
  level: PathLevel;
  topics: CatalogTopic[];
}
export interface Catalog {
  courses: CatalogCourse[];
}

let cached: Catalog | null = null;
let pending: Promise<Catalog | null> | null = null;

function fetchCatalog(): Promise<Catalog | null> {
  if (cached) return Promise.resolve(cached);
  pending ??= fetch("/api/catalog")
    .then((r) => (r.ok ? (r.json() as Promise<Catalog>) : null))
    .then((data) => {
      cached = data;
      if (!data) pending = null; // try again next time
      return data;
    })
    .catch(() => {
      pending = null;
      return null;
    });
  return pending;
}

/** The course catalog, fetched once per page load when `enabled`; null until it arrives. */
export function useCatalog(enabled = true): Catalog | null {
  const [catalog, setCatalog] = useState<Catalog | null>(cached);
  useEffect(() => {
    if (!enabled || catalog) return;
    let live = true;
    void fetchCatalog().then((data) => {
      if (live && data) setCatalog(data);
    });
    return () => {
      live = false;
    };
  }, [enabled, catalog]);
  return catalog;
}
