"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, Flame, X } from "lucide-react";
import Link from "@/components/Link";
import { useUser } from "@/lib/auth/useUser";
import { useAllProgress } from "@/lib/progress";
import { useCatalog } from "@/lib/catalog";
import { continueFrom, overview, streak } from "@/lib/learnerStats";
import { useStoredString, writeStored } from "@/lib/browserStore";

/**
 * Shown once after every sign-in or sign-up: how much of the course is done,
 * how much is left, the streak, and a button straight to the next lesson.
 * "Once" is per sign-in: it reappears when Supabase records a new one.
 */
export default function WelcomeDialog() {
  const user = useUser();
  const progress = useAllProgress();
  const signedIn = Boolean(user);
  const catalog = useCatalog(signedIn);
  const closeRef = useRef<HTMLButtonElement>(null);

  const key = user ? `ir:welcome:${user.id}` : "ir:welcome:none";
  const seen = useStoredString(key);
  const signInAt = user?.last_sign_in_at ?? "";
  const open = Boolean(user && signInAt && seen !== signInAt && progress.status === "ready" && catalog);

  const dismiss = () => writeStored(key, signInAt);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open || !user || !catalog) return null;

  const stats = overview(catalog, progress.done);
  const run = streak(progress.when);
  const next = continueFrom(catalog, progress.done, progress.when);
  const inProgress = stats.courses.filter((c) => c.done > 0 && c.done < c.total).sort((a, b) => b.percent - a.percent).slice(0, 3);

  const rawName = user.user_metadata?.full_name ?? user.user_metadata?.name;
  const firstName = typeof rawName === "string" && rawName.trim() ? rawName.trim().split(/\s+/)[0] : null;
  const returning = stats.done > 0;

  const radius = 34;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-space-md motion-safe:animate-fade-in" onClick={dismiss}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md rounded-2xl bg-surface-container-lowest p-space-lg shadow-2xl ring-1 ring-outline-variant/60 motion-safe:animate-pop-in"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={dismiss}
          aria-label="Close"
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container"
        >
          <X size={18} />
        </button>

        <h2 id="welcome-title" className="pr-8 text-[22px] font-bold tracking-tight text-on-surface">
          {returning ? `Welcome back${firstName ? `, ${firstName}` : ""}!` : `Welcome${firstName ? `, ${firstName}` : ""}!`}
        </h2>
        <p className="mt-1 text-[14px] text-on-surface-variant">
          {returning ? "Here's where you are in Data Structures & Algorithms." : "Your progress, bookmarks and notes now follow you to any device."}
        </p>

        {/* Overall */}
        <div className="mt-space-lg flex items-center gap-space-lg">
          <svg width="84" height="84" viewBox="0 0 84 84" role="img" aria-label={`${stats.percent}% complete`} className="shrink-0">
            <circle cx="42" cy="42" r={radius} fill="none" strokeWidth="7" className="stroke-surface-container-high" />
            <circle
              cx="42"
              cy="42"
              r={radius}
              fill="none"
              strokeWidth="7"
              strokeLinecap="round"
              transform="rotate(-90 42 42)"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - stats.percent / 100)}
              className="stroke-primary"
            />
            <text x="42" y="44" textAnchor="middle" dominantBaseline="middle" className="fill-on-surface text-[17px] font-bold">
              {stats.percent}%
            </text>
          </svg>
          <dl className="grid flex-1 grid-cols-2 gap-x-space-md gap-y-space-sm">
            <div>
              <dt className="text-[12px] text-on-surface-variant">Completed</dt>
              <dd className="text-[18px] font-bold text-on-surface">{stats.done}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-on-surface-variant">Left</dt>
              <dd className="text-[18px] font-bold text-on-surface">{stats.total - stats.done}</dd>
            </div>
            <div className="col-span-2 flex items-center gap-1.5 text-[13px] text-on-surface">
              <Flame size={15} className={run.current > 0 ? "text-[#f97316]" : "text-on-surface-variant"} aria-hidden />
              {run.current > 0 ? `${run.current} day streak${run.activeToday ? "" : " · finish a lesson today to keep it"}` : "Finish a lesson today to start a streak"}
            </div>
          </dl>
        </div>

        {/* Courses in progress */}
        {inProgress.length > 0 && (
          <ul className="mt-space-lg space-y-space-sm">
            {inProgress.map((c) => (
              <li key={c.course.slug}>
                <div className="flex justify-between text-[13px]">
                  <span className="font-medium text-on-surface">{c.course.title}</span>
                  <span className="tabular-nums text-on-surface-variant">
                    {c.done}/{c.total}
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-container-high">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${c.percent}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-space-lg flex flex-col gap-space-sm sm:flex-row">
          {next && (
            <Link
              href={`/dsa/${next.course.slug}/${next.topic.slug}`}
              onClick={dismiss}
              className="group inline-flex h-11 flex-1 items-center justify-center gap-space-sm rounded-[10px] bg-primary-container px-space-base text-[14px] font-semibold text-on-primary hover:bg-primary"
            >
              <span className="truncate">{returning ? `Continue: ${next.topic.title}` : `Start: ${next.topic.title}`}</span>
              <ArrowRight size={15} aria-hidden className="shrink-0 transition-transform group-hover:translate-x-0.5" />
            </Link>
          )}
          <Link
            href="/profile"
            onClick={dismiss}
            className="inline-flex h-11 items-center justify-center rounded-[10px] border border-outline-variant px-space-base text-[14px] font-semibold text-on-surface hover:bg-surface-container"
          >
            View profile
          </Link>
        </div>
      </div>
    </div>
  );
}
