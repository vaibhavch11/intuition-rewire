"use client";

import { useSyncExternalStore } from "react";
import { createClient } from "./supabase/browser";
import { isSupabaseConfigured } from "./supabase/config";

/**
 * A small per-account store: rows keyed "section/topic", loaded when a reader
 * signs in and cleared when they sign out. Bookmarks and notes are both built
 * on it. Like lesson progress, every table uses row-level security, so each
 * reader only ever sees their own rows.
 *
 * Status "unavailable" means signed in but the table couldn't be read (for
 * example it isn't set up yet): features then stay out of sight.
 */
export type AccountStatus = "loading" | "signed-out" | "unavailable" | "ready";

export interface AccountState<T> {
  status: AccountStatus;
  userId: string | null;
  rows: Map<string, T>;
}

export const rowKey = (section: string, topic: string) => `${section}/${topic}`;

export function createAccountStore<T>(options: {
  table: string;
  columns: string;
  /** Turns a row from the table into the value kept in the store. */
  read: (row: Record<string, unknown>) => T;
  /** Runs once after sign-in, before loading (e.g. to bring over browser-only data). */
  beforeLoad?: (userId: string) => Promise<void>;
}) {
  const SERVER: AccountState<T> = { status: "loading", userId: null, rows: new Map() };
  let state = SERVER;
  const listeners = new Set<() => void>();
  let started = false;

  function set(next: Partial<AccountState<T>>) {
    state = { ...state, ...next };
    for (const listener of listeners) listener();
  }

  async function load(userId: string) {
    if (options.beforeLoad) await options.beforeLoad(userId);
    const { data, error } = await createClient().from(options.table).select(options.columns);
    if (state.userId !== userId) return; // signed out or switched meanwhile
    if (error || !data) {
      set({ status: "unavailable" });
      return;
    }
    const rows = new Map<string, T>();
    for (const row of data as unknown as Record<string, unknown>[]) {
      rows.set(rowKey(String(row.section), String(row.topic)), options.read(row));
    }
    set({ status: "ready", rows });
  }

  function start() {
    if (started) return;
    started = true;
    if (!isSupabaseConfigured()) {
      set({ status: "signed-out" });
      return;
    }
    createClient().auth.onAuthStateChange((_event, session) => {
      const userId = session?.user.id ?? null;
      if (!userId) {
        set({ status: "signed-out", userId: null, rows: new Map() });
        return;
      }
      if (userId === state.userId && state.status !== "signed-out") return;
      set({ status: "loading", userId, rows: new Map() });
      // Supabase calls made inside this callback can deadlock it, so load after.
      setTimeout(() => void load(userId), 0);
    });
  }

  function subscribe(listener: () => void) {
    start();
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  return {
    get: () => state,
    set,
    use: () => useSyncExternalStore(subscribe, () => state, () => SERVER),
  };
}
