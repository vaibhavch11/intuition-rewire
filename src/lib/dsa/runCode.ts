/**
 * Runs a learner's program on Compiler Explorer (godbolt.org), which compiles
 * and executes Java, C++ and Python for free, with no account or key. The
 * request goes straight from the learner's browser, so each learner uses
 * their own share of Compiler Explorer's fair-use limits.
 */

export type RunLanguage = "java" | "cpp" | "python";

/** The compilers used: current, widely used versions. */
const COMPILERS: Record<RunLanguage, { id: string; lang: string; args: string }> = {
  java: { id: "java2102", lang: "java", args: "" },
  cpp: { id: "g132", lang: "c++", args: "-std=c++20 -O2" },
  python: { id: "python312", lang: "python", args: "" },
};

export interface RunResult {
  /** Did the program build (compile) without errors? */
  built: boolean;
  /** Program output, or the compiler's errors when it didn't build. */
  stdout: string;
  stderr: string;
  exitCode: number | null;
  timedOut: boolean;
  /** Milliseconds the program ran for, when it ran. */
  ms: number | null;
}

type Line = { text: string };
const join = (lines: Line[] | undefined) => (lines ?? []).map((l) => l.text).join("\n");
// Compiler Explorer colours its messages with terminal escape codes.
const plain = (s: string) => s.replace(/\x1b\[[0-9;]*[A-Za-z]/g, "").replaceAll("<source>", "Main");

export async function runCode(language: RunLanguage, source: string, stdin: string, signal?: AbortSignal): Promise<RunResult> {
  const compiler = COMPILERS[language];
  const response = await fetch(`https://godbolt.org/api/compiler/${compiler.id}/compile`, {
    method: "POST",
    signal,
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      source,
      lang: compiler.lang,
      allowStoreCodeDebug: false,
      options: {
        userArguments: compiler.args,
        executeParameters: { args: [], stdin },
        compilerOptions: { executorRequest: true },
        filters: { execute: true },
        tools: [],
        libraries: [],
      },
    }),
  });
  if (!response.ok) throw new Error(`The code runner answered ${response.status}. Try again in a moment.`);
  const data = await response.json();

  const build = data.buildResult;
  const built = data.didExecute === true || (build ? build.code === 0 : true);
  if (!built) {
    return { built: false, stdout: "", stderr: plain(join(build?.stderr) || join(build?.stdout) || join(data.stderr)), exitCode: build?.code ?? null, timedOut: !!build?.timedOut, ms: null };
  }
  return {
    built: true,
    stdout: plain(join(data.stdout)),
    stderr: plain(join(data.stderr)),
    exitCode: typeof data.code === "number" ? data.code : null,
    timedOut: !!data.timedOut,
    ms: typeof data.execTime === "number" ? Number(data.execTime) : null,
  };
}
