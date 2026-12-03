"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Bookmark, NotebookPen, ThumbsDown, ThumbsUp } from "lucide-react";
import Link from "@/components/Link";
import { useStoredString, writeStored } from "@/lib/browserStore";
import { setBookmarked, useBookmarks } from "@/lib/bookmarks";
import { saveNote, useNotes } from "@/lib/notes";
import { rowKey } from "@/lib/accountStore";

type Vote = "up" | "down" | null;

interface Reaction {
  vote: Vote;
  bookmarked: boolean;
}

const EMPTY: Reaction = { vote: null, bookmarked: false };

/**
 * Thumbs up / down, Bookmark and Notes under a lesson's title. Signed-in
 * readers' bookmarks and notes are saved to their account (and listed on
 * their profile); signed-out readers' bookmarks stay in this browser and move
 * to the account when they sign in.
 */
export default function LessonReactions({
  sectionSlug,
  topicSlug,
}: {
  sectionSlug: string;
  topicSlug: string;
}) {
  const key = `ir:reaction:${sectionSlug}/${topicSlug}`;
  const raw = useStoredString(key);
  const bookmarks = useBookmarks();
  const notes = useNotes();
  const [notesOpen, setNotesOpen] = useState(false);

  const reaction = useMemo<Reaction>(() => {
    if (!raw) return EMPTY;
    try {
      return JSON.parse(raw) as Reaction;
    } catch {
      return EMPTY;
    }
  }, [raw]);

  const update = (next: Reaction) => writeStored(key, JSON.stringify(next));

  // In the account when signed in; in this browser otherwise.
  const accountBookmarks = bookmarks.status === "ready";
  const bookmarked = accountBookmarks ? bookmarks.rows.has(rowKey(sectionSlug, topicSlug)) : reaction.bookmarked;
  const toggleBookmark = () =>
    accountBookmarks ? void setBookmarked(sectionSlug, topicSlug, !bookmarked) : update({ ...reaction, bookmarked: !reaction.bookmarked });

  const hasNote = notes.status === "ready" && notes.rows.has(rowKey(sectionSlug, topicSlug));

  const actionClass = (active: boolean) =>
    `font-body-md text-body-md flex items-center gap-space-sm rounded px-space-xs py-space-2xs transition-colors ${
      active ? "text-primary" : "text-on-surface-variant hover:text-primary"
    }`;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-space-lg">
        <button
          type="button"
          aria-label="Helpful"
          aria-pressed={reaction.vote === "up"}
          onClick={() => update({ ...reaction, vote: reaction.vote === "up" ? null : "up" })}
          className={actionClass(reaction.vote === "up")}
        >
          <ThumbsUp size={17} />
          {reaction.vote === "up" ? 1 : 0}
        </button>

        <button
          type="button"
          aria-label="Not helpful"
          aria-pressed={reaction.vote === "down"}
          onClick={() => update({ ...reaction, vote: reaction.vote === "down" ? null : "down" })}
          className={actionClass(reaction.vote === "down")}
        >
          <ThumbsDown size={17} />
          {reaction.vote === "down" ? 1 : 0}
        </button>

        <button type="button" aria-pressed={bookmarked} onClick={toggleBookmark} className={actionClass(bookmarked)}>
          <Bookmark size={17} fill={bookmarked ? "currentColor" : "none"} />
          {bookmarked ? "Bookmarked" : "Bookmark"}
        </button>

        {notes.status !== "unavailable" && (
          <button
            type="button"
            aria-expanded={notesOpen}
            onClick={() => setNotesOpen((v) => !v)}
            className={actionClass(notesOpen || hasNote)}
          >
            <NotebookPen size={17} />
            {hasNote ? "Your note" : "Notes"}
          </button>
        )}
      </div>

      {notesOpen && <NoteEditor sectionSlug={sectionSlug} topicSlug={topicSlug} />}
    </div>
  );
}

/** A note for this lesson that saves itself a moment after you stop typing. */
function NoteEditor({ sectionSlug, topicSlug }: { sectionSlug: string; topicSlug: string }) {
  const notes = useNotes();
  const saved = notes.rows.get(rowKey(sectionSlug, topicSlug));
  const [text, setText] = useState(saved?.body ?? "");
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loadedRef = useRef(Boolean(saved));

  // The saved note arrives after the editor opens: show it once.
  useEffect(() => {
    if (!loadedRef.current && saved) {
      loadedRef.current = true;
      setText(saved.body);
    }
  }, [saved]);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  if (notes.status === "signed-out") {
    return (
      <p className="mt-space-md rounded-xl border border-outline-variant/60 bg-surface-container-low px-space-md py-space-sm text-[14px] text-on-surface-variant">
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>{" "}
        to keep notes on lessons. They&rsquo;re saved to your account and listed on your profile.
      </p>
    );
  }

  const onChange = (value: string) => {
    setText(value);
    setState("saving");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const ok = await saveNote(sectionSlug, topicSlug, value);
      setState(ok ? "saved" : "error");
    }, 800);
  };

  return (
    <div className="mt-space-md rounded-xl border border-outline-variant/60 bg-surface-container-low p-space-md">
      <label htmlFor="lesson-note" className="flex items-center justify-between text-[13px] font-semibold text-on-surface">
        Your notes on this lesson
        <span className="font-normal text-on-surface-variant" aria-live="polite">
          {notes.status === "loading"
            ? "Loading…"
            : state === "saving"
              ? "Saving…"
              : state === "saved"
                ? "Saved"
                : state === "error"
                  ? "Couldn't save"
                  : "Only you can see these"}
        </span>
      </label>
      <textarea
        id="lesson-note"
        value={text}
        disabled={notes.status !== "ready"}
        onChange={(e) => onChange(e.target.value)}
        rows={5}
        maxLength={20000}
        placeholder="Key idea, a trick to remember, where you got stuck…"
        className="mt-space-sm w-full resize-y rounded-lg border border-outline-variant/70 bg-surface-container-lowest p-space-sm text-[14px] leading-relaxed text-on-surface outline-none focus:border-primary"
      />
    </div>
  );
}
