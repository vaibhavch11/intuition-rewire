"use client";

import { createAccountStore, rowKey } from "./accountStore";
import { createClient } from "./supabase/browser";

/**
 * Saved lessons and problems, kept in the reader's account (`lesson_bookmarks`).
 * Before accounts, bookmarks lived only in this browser under
 * `ir:reaction:<section>/<topic>`; those are carried over on sign-in.
 */
const TABLE = "lesson_bookmarks";
const LEGACY_PREFIX = "ir:reaction:";

/** When each bookmark was saved (ISO time). */
const store = createAccountStore<string>({
  table: TABLE,
  columns: "section, topic, created_at",
  read: (row) => String(row.created_at),
  beforeLoad: importLegacy,
});

async function importLegacy(userId: string) {
  let entries: { key: string; section: string; topic: string }[] = [];
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key?.startsWith(LEGACY_PREFIX)) continue;
      const raw = window.localStorage.getItem(key);
      const saved = raw ? (JSON.parse(raw) as { bookmarked?: boolean }) : null;
      if (!saved?.bookmarked) continue;
      const path = key.slice(LEGACY_PREFIX.length);
      const slash = path.indexOf("/");
      if (slash > 0) entries.push({ key, section: path.slice(0, slash), topic: path.slice(slash + 1) });
    }
  } catch {
    entries = [];
  }
  if (entries.length === 0) return;

  const { error } = await createClient()
    .from(TABLE)
    .upsert(
      entries.map((e) => ({ user_id: userId, section: e.section, topic: e.topic })),
      { onConflict: "user_id,section,topic", ignoreDuplicates: true }
    );
  if (error) return; // kept in the browser, to try again next time
  // Moved: clear the browser copy's bookmark, keeping its thumbs up/down.
  for (const e of entries) {
    try {
      const saved = JSON.parse(window.localStorage.getItem(e.key) ?? "{}");
      window.localStorage.setItem(e.key, JSON.stringify({ ...saved, bookmarked: false }));
    } catch {
      // Storage unavailable: nothing to clear.
    }
  }
}

export const useBookmarks = store.use;

/** Saves or removes a bookmark. Shown straight away, saved behind it. */
export async function setBookmarked(section: string, topic: string, on: boolean) {
  const current = store.get();
  const userId = current.userId;
  if (current.status !== "ready" || !userId) return;

  const key = rowKey(section, topic);
  const apply = (value: boolean) => {
    const rows = new Map(store.get().rows);
    if (value) rows.set(key, new Date().toISOString());
    else rows.delete(key);
    store.set({ rows });
  };
  apply(on);

  const table = createClient().from(TABLE);
  const row = { user_id: userId, section, topic };
  const { error } = on
    ? await table.upsert(row, { onConflict: "user_id,section,topic", ignoreDuplicates: true })
    : await table.delete().match(row);
  if (error && store.get().userId === userId) apply(!on);
}
