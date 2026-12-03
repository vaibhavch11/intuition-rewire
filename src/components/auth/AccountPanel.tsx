"use client";

import { Bookmark, Flame, LogOut, NotebookPen, UserRound } from "lucide-react";
import Link from "@/components/Link";
import { useAllProgress } from "@/lib/progress";
import { useBookmarks } from "@/lib/bookmarks";
import { useNotes } from "@/lib/notes";
import { useCatalog } from "@/lib/catalog";
import { dayKey, lastDays, overview, streak } from "@/lib/learnerStats";

const WEEKDAY = ["S", "M", "T", "W", "T", "F", "S"];

/**
 * The menu under the avatar: who's signed in, how far they've got, this
 * week's streak, and the way to their bookmarks, notes and profile.
 */
export default function AccountPanel({
  name,
  email,
  onClose,
  onSignOut,
}: {
  name: string;
  email: string | null;
  onClose: () => void;
  onSignOut: () => void;
}) {
  const progress = useAllProgress();
  const bookmarks = useBookmarks();
  const notes = useNotes();
  const catalog = useCatalog();

  const stats = catalog && progress.status === "ready" ? overview(catalog, progress.done) : null;
  const run = progress.status === "ready" ? streak(progress.when) : null;
  const week = lastDays(7);

  const tile =
    "flex flex-1 flex-col items-start gap-1 rounded-xl border border-outline-variant/60 px-space-md py-space-sm text-left transition-colors hover:border-primary/50 hover:bg-surface-container-low";

  return (
    <div
      role="menu"
      className="absolute right-0 top-10 w-[19rem] origin-top-right rounded-2xl bg-surface-container-lowest p-space-md shadow-lg ring-1 ring-outline-variant/60 motion-safe:animate-pop-in"
    >
      {/* Who */}
      <div className="flex items-center gap-space-sm">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-container text-[15px] font-semibold text-on-primary">
          {name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold text-on-surface">{name}</p>
          {email && email !== name && <p className="truncate text-[13px] text-on-surface-variant">{email}</p>}
        </div>
      </div>

      {/* Overall progress */}
      {stats && (
        <div className="mt-space-md">
          <div className="flex items-baseline justify-between text-[12.5px]">
            <span className="font-semibold text-on-surface">DSA progress</span>
            <span className="tabular-nums text-on-surface-variant">
              {stats.done}/{stats.total} · {stats.percent}%
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-container-high">
            <div className="h-full rounded-full bg-primary transition-[width] duration-700" style={{ width: `${stats.percent}%` }} />
          </div>
        </div>
      )}

      {/* This week's streak */}
      {run && (
        <div className="mt-space-md rounded-xl bg-surface-container-low px-space-md py-space-sm">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[13px] font-semibold text-on-surface">
              <Flame size={15} className={run.current > 0 ? "text-[#f97316]" : "text-on-surface-variant"} aria-hidden />
              {run.current} day streak
            </span>
            <span className="text-[12px] text-on-surface-variant">Best {run.longest}</span>
          </div>
          <ol className="mt-space-sm flex justify-between" aria-label="Lessons finished in the last 7 days">
            {week.map((day) => {
              const count = run.perDay.get(dayKey(day)) ?? 0;
              return (
                <li key={dayKey(day)} className="flex flex-col items-center gap-1">
                  <span
                    title={`${day.toDateString()}: ${count} finished`}
                    className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-[11px] font-semibold ${
                      count > 0 ? "border-primary bg-primary text-on-primary" : "border-outline-variant text-on-surface-variant"
                    }`}
                  >
                    {count > 0 ? count : ""}
                  </span>
                  <span className="text-[10.5px] text-on-surface-variant">{WEEKDAY[day.getDay()]}</span>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {/* Saved things */}
      <div className="mt-space-md flex gap-space-sm">
        <Link href="/profile?tab=bookmarks" role="menuitem" onClick={onClose} className={tile}>
          <Bookmark size={16} className="text-primary" aria-hidden />
          <span className="text-[13px] font-semibold text-on-surface">Bookmarked</span>
          <span className="text-[12px] text-on-surface-variant">{bookmarks.status === "ready" ? bookmarks.rows.size : "–"} saved</span>
        </Link>
        <Link href="/profile?tab=notes" role="menuitem" onClick={onClose} className={tile}>
          <NotebookPen size={16} className="text-primary" aria-hidden />
          <span className="text-[13px] font-semibold text-on-surface">Notes</span>
          <span className="text-[12px] text-on-surface-variant">{notes.status === "ready" ? notes.rows.size : "–"} notes</span>
        </Link>
      </div>

      <div className="my-space-sm h-px bg-outline-variant/60" />
      <Link
        href="/profile"
        role="menuitem"
        onClick={onClose}
        className="flex w-full items-center gap-space-sm rounded-lg px-space-sm py-space-xs text-[14px] font-medium text-on-surface hover:bg-surface-container"
      >
        <UserRound size={16} className="text-on-surface-variant" aria-hidden />
        Your profile
      </Link>
      <button
        type="button"
        role="menuitem"
        onClick={onSignOut}
        className="flex w-full items-center gap-space-sm rounded-lg px-space-sm py-space-xs text-[14px] font-medium text-on-surface hover:bg-surface-container"
      >
        <LogOut size={16} className="text-on-surface-variant" aria-hidden />
        Sign out
      </button>
    </div>
  );
}
