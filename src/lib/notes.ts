"use client";

import { createAccountStore, rowKey } from "./accountStore";
import { createClient } from "./supabase/browser";

/** A reader's own notes, one per lesson, kept in their account (`lesson_notes`). */
const TABLE = "lesson_notes";

export interface Note {
  body: string;
  updatedAt: string;
}

const store = createAccountStore<Note>({
  table: TABLE,
  columns: "section, topic, body, updated_at",
  read: (row) => ({ body: String(row.body), updatedAt: String(row.updated_at) }),
});

export const useNotes = store.use;

/**
 * Saves a lesson's note; an empty note is deleted. Returns whether it saved,
 * so the editor can say "Saved" or "Couldn't save".
 */
export async function saveNote(section: string, topic: string, body: string): Promise<boolean> {
  const current = store.get();
  const userId = current.userId;
  if (current.status !== "ready" || !userId) return false;

  const key = rowKey(section, topic);
  const text = body.trim() ? body : "";
  const updatedAt = new Date().toISOString();
  const table = createClient().from(TABLE);
  const { error } = text
    ? await table.upsert({ user_id: userId, section, topic, body: text, updated_at: updatedAt }, { onConflict: "user_id,section,topic" })
    : await table.delete().match({ user_id: userId, section, topic });
  if (error || store.get().userId !== userId) return false;

  const rows = new Map(store.get().rows);
  if (text) rows.set(key, { body: text, updatedAt });
  else rows.delete(key);
  store.set({ rows });
  return true;
}
