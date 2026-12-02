"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Loader2, Play, RotateCcw, SquareTerminal } from "lucide-react";
import { readStored, useStoredString, writeStored } from "@/lib/browserStore";
import { runCode, type RunLanguage, type RunResult } from "@/lib/dsa/runCode";
import { SHOWN_LANGUAGES } from "@/lib/dsa/languages";
import { DOTS, LANGUAGE_KEY, LanguageName } from "./CodeTabs";
import { highlight, type TokenKind } from "./highlight";

const TOKEN_CLASS: Record<TokenKind, string> = {
  plain: "",
  comment: "tok-comment",
  string: "tok-string",
  number: "tok-number",
  keyword: "tok-keyword",
  function: "tok-function",
  type: "tok-type",
  punct: "tok-punct",
  meta: "tok-meta",
};

type Starters = Record<RunLanguage, string>;

const INDENT = "    ";
const draftKey = (lesson: string, language: string) => `ir:practice:${lesson}:${language}`;

/** Type into the textarea the way the browser would, so Ctrl+Z still undoes it. */
function insertText(area: HTMLTextAreaElement, text: string) {
  area.focus();
  // execCommand keeps the browser's undo history; setRangeText is the fallback.
  if (!document.execCommand?.("insertText", false, text)) {
    area.setRangeText(text, area.selectionStart, area.selectionEnd, "end");
    area.dispatchEvent(new Event("input", { bubbles: true }));
  }
}

/**
 * "Try it yourself": a small code editor under a problem, already holding a
 * starter program (the function to fill in plus code that runs it on the
 * examples). Run sends it to Compiler Explorer and shows what it printed.
 * Each language's draft is kept in this browser, so leaving and coming back
 * keeps the learner's work.
 */
export default function CodePlayground({ lesson }: { lesson: string }) {
  const [starters, setStarters] = useState<Starters | null>(null);
  const [failed, setFailed] = useState(false);
  const stored = useStoredString(LANGUAGE_KEY);
  const language: RunLanguage = (SHOWN_LANGUAGES as readonly string[]).includes(stored ?? "") ? (stored as RunLanguage) : "java";
  const [drafts, setDrafts] = useState<Partial<Record<RunLanguage, string>>>({});
  const [stdin, setStdin] = useState("");
  const [result, setResult] = useState<RunResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);
  const tabEscapes = useRef(false);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => {
    let live = true;
    fetch(`/practice/${lesson}.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: Starters) => {
        if (!live) return;
        setStarters(data);
        // Bring back whatever the learner wrote here before.
        const saved: Partial<Record<RunLanguage, string>> = {};
        for (const l of SHOWN_LANGUAGES) {
          const draft = readStored(draftKey(lesson, l));
          if (draft) saved[l] = draft;
        }
        setDrafts(saved);
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
      abort.current?.abort();
    };
  }, [lesson]);

  const code = drafts[language] ?? starters?.[language] ?? "";
  const lines = useMemo(() => highlight(code, language), [code, language]);
  const lineCount = code.split("\n").length;

  const setCode = useCallback(
    (next: string) => {
      setDrafts((d) => ({ ...d, [language]: next }));
      writeStored(draftKey(lesson, language), next);
    },
    [language, lesson]
  );

  async function run() {
    if (running) return;
    abort.current?.abort();
    const controller = new AbortController();
    abort.current = controller;
    const timer = setTimeout(() => controller.abort(), 30_000);
    setRunning(true);
    setError(null);
    setResult(null);
    try {
      setResult(await runCode(language, code, stdin, controller.signal));
    } catch (e) {
      setError(
        controller.signal.aborted
          ? "The code runner took too long to answer. Check your internet connection and try again."
          : e instanceof Error
            ? e.message
            : "Couldn't reach the code runner. Try again in a moment."
      );
    } finally {
      clearTimeout(timer);
      setRunning(false);
    }
  }

  function reset() {
    if (!starters) return;
    if (drafts[language] && drafts[language] !== starters[language] && !window.confirm("Replace your code with the starter code?")) return;
    setDrafts((d) => ({ ...d, [language]: starters[language] }));
    writeStored(draftKey(lesson, language), starters[language]);
    setResult(null);
    setError(null);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    const el = event.currentTarget;
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      void run();
      return;
    }
    // Escape, then Tab, leaves the editor (so keyboard users are never trapped in it).
    if (event.key === "Escape") {
      tabEscapes.current = true;
      return;
    }
    if (event.key === "Tab" && !tabEscapes.current) {
      event.preventDefault();
      const { selectionStart: start, value } = el;
      const lineStart = value.lastIndexOf("\n", start - 1) + 1;
      if (event.shiftKey) {
        // Shift+Tab: take one indent off the current line.
        const strip = value.slice(lineStart).match(/^ {1,4}/)?.[0].length ?? 0;
        if (strip) {
          el.setSelectionRange(lineStart, lineStart + strip);
          insertText(el, "");
          el.setSelectionRange(Math.max(lineStart, start - strip), Math.max(lineStart, start - strip));
        }
      } else {
        insertText(el, INDENT);
      }
      return;
    }
    tabEscapes.current = false;
    if (event.key === "Enter" && !event.shiftKey) {
      // Keep the indentation, and add a level after a line ending in { or :
      event.preventDefault();
      const { selectionStart: start, value } = el;
      const lineStart = value.lastIndexOf("\n", start - 1) + 1;
      const line = value.slice(lineStart, start);
      const indent = line.match(/^\s*/)?.[0] ?? "";
      const opens = /[{:(\[]\s*$/.test(line);
      insertText(el, `\n${indent}${opens ? INDENT : ""}`);
    }
  }

  if (failed) return null;

  const output = error ?? (result ? (result.built ? [result.stdout, result.stderr].filter(Boolean).join("\n") : result.stderr) : "");
  const status = running
    ? "Running…"
    : error
      ? "Couldn't run"
      : !result
        ? "Press Run (or Ctrl + Enter) to see what your code prints."
        : !result.built
          ? "Didn't compile: fix the error below and run again."
          : result.timedOut
            ? "Stopped: the program ran too long (an endless loop?)."
            : result.exitCode
              ? `Finished with an error (exit code ${result.exitCode}).`
              : `Ran successfully${result.ms !== null ? ` in ${result.ms} ms` : ""}.`;
  const tone = running || !result ? "text-on-surface-variant" : error || !result.built || result.timedOut || result.exitCode ? "text-error" : "text-[#15803d] dark:text-[#4ade80]";

  return (
    <section aria-labelledby="try-it-title" className="my-space-2xl overflow-hidden rounded-2xl border border-outline-variant/60 bg-surface-container-lowest shadow-sm">
      <header className="border-b border-outline-variant/40 bg-surface-container-low px-space-md py-space-sm sm:px-space-lg">
        <h2 id="try-it-title" className="flex items-center gap-space-sm font-headline-md text-[18px] leading-7 text-on-surface">
          <SquareTerminal size={18} aria-hidden className="text-primary" />
          Try it yourself
        </h2>
        <p className="text-[13.5px] text-on-surface-variant">
          Write your solution inside the function, then press <strong className="font-semibold text-on-surface">Run</strong>. The
          test code underneath prints your answer for each example, next to the expected one.
        </p>
      </header>

      <div className="code-editor">
        {/* Language tabs and the actions. */}
        <div className="flex items-center justify-between gap-space-sm border-b border-white/10 bg-black/20 pr-space-sm">
          <div role="tablist" aria-label="Language" className="flex min-w-0 overflow-x-auto">
            {SHOWN_LANGUAGES.map((l) => {
              const selected = l === language;
              return (
                <button
                  key={l}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    writeStored(LANGUAGE_KEY, l);
                    setResult(null);
                    setError(null);
                  }}
                  className={`relative flex h-10 shrink-0 items-center gap-space-xs whitespace-nowrap px-3 font-label-md text-[13px] transition-colors sm:px-space-md ${
                    selected ? "bg-[var(--editor-bg)] font-semibold text-[var(--editor-text)]" : "text-[var(--editor-muted)] hover:bg-white/5 hover:text-[var(--editor-text)]"
                  }`}
                >
                  <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: DOTS[l] }} />
                  <LanguageName language={l} />
                  {selected && <span aria-hidden className="absolute inset-x-0 top-0 h-0.5 bg-[var(--editor-active-edge)]" />}
                </button>
              );
            })}
          </div>
          <div className="flex shrink-0 items-center gap-space-xs">
            <button
              type="button"
              onClick={reset}
              disabled={!starters}
              className="inline-flex h-8 items-center gap-space-xs rounded-md px-space-sm font-label-md text-[13px] text-[var(--editor-muted)] transition-colors hover:bg-white/10 hover:text-[var(--editor-text)] disabled:opacity-40"
            >
              <RotateCcw size={14} aria-hidden />
              <span className="hidden sm:inline">Reset</span>
            </button>
            <button
              type="button"
              onClick={() => void run()}
              disabled={!starters || running}
              title="Run (Ctrl + Enter)"
              className="inline-flex h-8 items-center gap-space-xs rounded-md bg-[#16a34a] px-space-md font-label-md text-[13px] font-semibold text-white transition-colors hover:bg-[#15803d] disabled:opacity-60"
            >
              {running ? <Loader2 size={14} aria-hidden className="animate-spin" /> : <Play size={14} aria-hidden fill="currentColor" />}
              Run
            </button>
          </div>
        </div>

        {/* The editor: a transparent textarea over the highlighted code, scrolling together.
            A fixed height, so switching language never changes the layout. */}
        <div className="h-[420px] overflow-auto font-code-md text-code-md">
          <div className="flex min-h-full min-w-max py-space-sm">
            <div aria-hidden className="sticky left-0 z-10 w-11 shrink-0 select-none bg-[var(--editor-bg)] pr-space-md text-right text-[var(--editor-gutter)]">
              {Array.from({ length: lineCount }, (_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>
            <div className="relative min-w-0 flex-1 pr-space-lg">
              <pre aria-hidden className="m-0 whitespace-pre font-[inherit] text-[var(--editor-text)]">
                {starters ? (
                  lines.map((tokens, i) => (
                    <div key={i}>
                      {tokens.length ? tokens.map((t, j) => (TOKEN_CLASS[t.kind] ? <span key={j} className={TOKEN_CLASS[t.kind]}>{t.text}</span> : t.text)) : " "}
                    </div>
                  ))
                ) : (
                  <div className="text-[var(--editor-muted)]">Loading the starter code…</div>
                )}
              </pre>
              {starters && (
                <textarea
                  ref={area}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  onKeyDown={onKeyDown}
                  spellCheck={false}
                  autoCapitalize="off"
                  autoComplete="off"
                  autoCorrect="off"
                  wrap="off"
                  aria-label={`Your ${language === "cpp" ? "C++" : language === "java" ? "Java" : "Python"} code. Tab indents; press Escape then Tab to leave the editor; Ctrl + Enter runs it.`}
                  className="absolute inset-0 h-full w-full resize-none overflow-hidden whitespace-pre bg-transparent p-0 font-[inherit] text-transparent caret-[var(--editor-text)] outline-none selection:bg-[#264f78]"
                  style={{ font: "inherit", letterSpacing: "inherit", lineHeight: "inherit", tabSize: 4 }}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Optional input, for programs that read it. */}
      <details className="border-t border-outline-variant/40">
        <summary className="cursor-pointer px-space-md py-space-sm font-label-md text-[13px] text-on-surface-variant hover:text-on-surface sm:px-space-lg">
          Custom input (optional)
        </summary>
        <div className="px-space-md pb-space-md sm:px-space-lg">
          <textarea
            value={stdin}
            onChange={(e) => setStdin(e.target.value)}
            rows={3}
            spellCheck={false}
            placeholder="Anything typed here is sent to your program's standard input."
            className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-space-sm py-space-xs font-code-md text-code-md text-on-surface outline-none focus:border-primary"
          />
        </div>
      </details>

      {/* What the program printed. */}
      <div className="border-t border-outline-variant/40 px-space-md py-space-sm sm:px-space-lg" aria-live="polite">
        <p className={`font-label-md text-[13px] font-semibold ${tone}`}>{status}</p>
        {output && (
          <pre className="mt-space-xs max-h-60 overflow-auto rounded-lg bg-surface-container-low px-space-md py-space-sm font-code-md text-[13px] leading-5 text-on-surface">
            {output}
          </pre>
        )}
        <p className="mt-space-xs text-[12px] text-on-surface-variant">
          Your code is saved in this browser. Runs on{" "}
          <a href="https://godbolt.org" target="_blank" rel="noopener noreferrer" className="underline hover:text-primary">
            Compiler Explorer
          </a>
          , free.
        </p>
      </div>
    </section>
  );
}
