// Writes the "Try it yourself" starter programs and checks lesson solutions against them.
//
//   node scripts/practice/build.mjs                 write public/practice/** and src/lib/dsa/practice-lessons.json
//   node scripts/practice/build.mjs --check [keys]  also run each lesson's solutions (every approach, Java/C++/Python)
//                                                   and each starter, and compare with the expected answers.
//                                                   keys: "course" or "course/lesson"; none = all.
// Python and Java run locally (python, javac/java on PATH); C++ runs on Compiler Explorer.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { LANGUAGES, expectedOutput, starter, withSolution } from "./lib.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "../..");
const args = process.argv.slice(2);
const check = args.includes("--check");
const only = args.filter((a) => !a.startsWith("--"));
const wanted = (key) => !only.length || only.some((o) => key === o || key.startsWith(`${o}/`));

// ------------------------------------------------------------------ specs
const specDir = path.join(root, "content/practice");
const specs = [];
for (const file of fs.readdirSync(specDir).filter((f) => f.endsWith(".json")).sort()) {
  const course = file.replace(/\.json$/, "");
  for (const [slug, spec] of Object.entries(JSON.parse(fs.readFileSync(path.join(specDir, file), "utf8")))) {
    specs.push({ key: `${course}/${slug}`, course, slug, spec });
  }
}

// ------------------------------------------------------------------ write starters
const all = [];
for (const { key, course, slug, spec } of specs) {
  const out = Object.fromEntries(LANGUAGES.map((l) => [l, starter(l, spec)]));
  const file = path.join(root, "public/practice", course, `${slug}.json`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(out) + "\n");
  all.push(key);
}
fs.writeFileSync(path.join(root, "src/lib/dsa/practice-lessons.json"), JSON.stringify(all.sort(), null, 2) + "\n");
console.log(`wrote ${all.length} starters`);
if (!check) process.exit(0);

// ------------------------------------------------------------------ running code
const work = fs.mkdtempSync(path.join(os.tmpdir(), "practice-"));
function runLocal(lang, source) {
  const dir = fs.mkdtempSync(path.join(work, lang));
  try {
    if (lang === "python") {
      fs.writeFileSync(path.join(dir, "main.py"), source);
      return { ok: true, out: execFileSync("python", ["-I", path.join(dir, "main.py")], { timeout: 20000, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }) };
    }
    fs.writeFileSync(path.join(dir, "Main.java"), source);
    execFileSync("javac", ["-nowarn", "-d", dir, path.join(dir, "Main.java")], { timeout: 60000, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    return { ok: true, out: execFileSync("java", ["-cp", dir, "Main"], { timeout: 20000, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }) };
  } catch (e) {
    return { ok: false, out: `${e.stdout ?? ""}${e.stderr ?? ""}${e.message ?? ""}`.slice(0, 1500) };
  }
}

let lastGodbolt = 0;
async function runCpp(source) {
  const wait = 700 - (Date.now() - lastGodbolt);
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastGodbolt = Date.now();
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetch("https://godbolt.org/api/compiler/g132/compile", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          source, lang: "c++", allowStoreCodeDebug: false,
          options: { userArguments: "-std=c++20 -O2", executeParameters: { args: [], stdin: "" }, compilerOptions: { executorRequest: true }, filters: { execute: true }, tools: [], libraries: [] },
        }),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const j = await r.json();
      const text = (lines) => (lines ?? []).map((l) => l.text).join("\n");
      if (!j.didExecute) return { ok: false, out: text(j.buildResult?.stderr).replace(/\x1b\[[0-9;]*m/g, "").slice(0, 1500) };
      return { ok: j.code === 0, out: text(j.stdout) + (j.code ? `\n[exit ${j.code}] ${text(j.stderr)}` : "") };
    } catch (e) {
      if (attempt === 2) return { ok: false, out: `runner error: ${e.message}` };
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}
const run = (lang, source) => (lang === "cpp" ? runCpp(source) : runLocal(lang, source));

/** The lines worth comparing: one per example (or per design call that returns something). */
const answerLines = (out) => out.split(/\r?\n/).filter((l) => /^Example \d+:/.test(l) || / -> .*expected: /.test(l)).map((l) => l.trimEnd());

/** A lesson's solutions: each run of back-to-back code blocks is one approach. */
function approaches(course, slug) {
  const file = path.join(root, "content/lessons", course, `${slug}.json`);
  if (!fs.existsSync(file)) return null;
  const blocks = JSON.parse(fs.readFileSync(file, "utf8")).blocks;
  const groups = [];
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i].type !== "code" || blocks[i].language === "text") continue;
    const group = {};
    let k = i;
    while (k < blocks.length && blocks[k].type === "code" && blocks[k].language !== "text" && !(blocks[k].language in group)) {
      group[blocks[k].language] = blocks[k].code;
      k++;
    }
    groups.push(group);
    i = k - 1;
  }
  return groups;
}

// ------------------------------------------------------------------ check
let failures = 0, passes = 0;
const report = [];
for (const { key, course, slug, spec } of specs) {
  if (!wanted(key)) continue;
  const groups = approaches(course, slug) ?? [];
  const skip = new Set(spec.skipGroups ?? []);
  for (const lang of LANGUAGES) {
    const expected = expectedOutput(lang, spec);
    // The starter must build and run (its answers are placeholders).
    const s = await run(lang, starter(lang, spec));
    if (!s.ok) {
      failures++;
      report.push(`FAIL ${key} starter ${lang}\n${s.out}`);
    }
    for (const [g, group] of groups.entries()) {
      if (skip.has(g) || !group[lang]) continue;
      const r = await run(lang, withSolution(lang, spec, group[lang]));
      const got = answerLines(r.out);
      const ok = r.ok && got.length === expected.length && got.every((l, i) => l === expected[i]);
      if (ok) passes++;
      else {
        failures++;
        const diff = expected.map((e, i) => (got[i] === e ? null : `  expected ${e}\n  got      ${got[i] ?? "(nothing)"}`)).filter(Boolean).join("\n");
        report.push(`FAIL ${key} approach ${g + 1} ${lang}\n${r.ok ? diff : r.out}`);
      }
    }
  }
  process.stdout.write(".");
}
console.log(`\n${passes} solution runs passed, ${failures} failed`);
if (report.length) console.log(report.join("\n\n"));
fs.rmSync(work, { recursive: true, force: true });
process.exit(failures ? 1 : 0);
