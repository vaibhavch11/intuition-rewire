/**
 * Courses anyone can read in full, signed in or not. Every other course shows
 * its contents to everyone, but its lessons need a free account to read.
 */
export const FREE_COURSES: ReadonlySet<string> = new Set(["arrays"]);

export function isFreeCourse(slug: string): boolean {
  return FREE_COURSES.has(slug);
}

/**
 * Single lessons anyone can read without an account, in courses that are
 * otherwise members-only: every course's introduction, its best-known
 * interview problems, and the lessons Google shows most often (Search
 * Console, by impressions, Oct–Nov 2026), so a visitor arriving from search
 * reads the page they clicked instead of hitting a sign-up wall. An account
 * adds saved practice, bookmarks and progress tracking.
 */
const OPEN_BY_COURSE: Record<string, string[]> = {
  "binary-search-tree": [
    // Introduction
    "what-is-a-binary-search-tree", "search-and-insert", "deleting-from-a-bst", "bst-traversals", "balance-height-and-memory",
    // Most asked
    "search-in-a-bst", "delete-node-in-a-bst", "validate-binary-search-tree", "lowest-common-ancestor-of-a-bst",
    "kth-smallest-element-in-a-bst", "convert-sorted-array-to-bst",
  ],
  "binary-tree": [
    "what-is-a-binary-tree", "why-binary-trees", "types-of-binary-trees", "when-to-use-a-binary-tree", "how-to-use-a-binary-tree",
    "tree-traversals", "level-order-traversal", "maximum-depth", "invert-binary-tree", "same-and-symmetric-tree",
    "merge-two-binary-trees", "subtree-of-another-tree", "lowest-common-ancestor", "top-view",
  ],
  "dynamic-programming": [
    "what-is-dynamic-programming", "memoization-top-down", "tabulation-bottom-up", "saving-memory", "solving-a-dp-problem",
    "climbing-stairs", "house-robber", "unique-paths", "coin-change", "longest-increasing-subsequence",
    "partition-equal-subset-sum", "maximum-product-subarray",
  ],
  graph: [
    "what-is-a-graph", "how-to-store-a-graph", "bfs-and-dfs", "how-to-spot-a-graph-problem",
    "flood-fill", "number-of-islands", "rotting-oranges", "course-schedule", "clone-graph", "redundant-connection",
  ],
  "hash-table": [
    "what-is-a-hash-map", "how-a-hash-map-works", "when-to-use-a-hash-map", "how-to-use-a-hash-map",
    "subarray-sum-equals-k", "longest-substring-without-repeating-characters", "count-distinct-in-every-window",
  ],
  heap: [
    "what-is-a-heap", "how-a-heap-works", "how-to-use-a-heap", "when-to-use-a-heap",
    "last-stone-weight", "kth-largest-element", "top-k-frequent-elements", "minimum-cost-of-ropes", "merge-k-sorted-lists",
    "find-median-from-data-stream",
  ],
  queue: [
    "what-is-a-queue", "types-of-queues", "when-to-use-a-queue", "how-to-use-a-queue",
    "queue-using-array", "queue-using-two-stacks",
  ],
  recursion: [
    "what-is-recursion", "the-call-stack-and-memory", "types-of-recursion", "what-is-backtracking", "backtracking-templates-and-pruning",
    "fibonacci-number", "reverse-string", "subsets", "permutations", "combination-sum", "generate-parentheses",
  ],
  searching: [
    "what-is-searching", "linear-search", "how-binary-search-works", "lower-and-upper-bound", "binary-search-on-the-answer",
    "binary-search", "first-and-last-position", "search-in-rotated-sorted-array", "find-peak-element", "koko-eating-bananas",
  ],
  "singly-linked-list": [
    "what-is-a-linked-list", "types-of-linked-lists", "why-linked-lists", "when-to-use-a-linked-list", "how-to-use-a-linked-list",
    "traversing-linked-lists", "doubly-and-circular-operations",
    "reverse-linked-list", "middle-of-linked-list", "merge-two-sorted-lists", "linked-list-cycle", "remove-nth-from-end",
    "swapping-nodes", "lru-cache",
  ],
  sorting: [
    "what-is-sorting", "bubble-sort", "selection-sort", "insertion-sort", "merge-sort", "quick-sort", "counting-and-radix-sort",
    "choosing-a-sorting-algorithm",
    "contains-duplicate", "merge-sorted-array", "minimum-absolute-difference", "non-overlapping-intervals",
    "sort-characters-by-frequency", "sort-array-by-parity", "maximum-gap",
  ],
  stack: [
    "what-is-a-stack", "why-stacks", "when-to-use-a-stack", "how-to-use-a-stack", "expression-notations", "monotonic-stack",
    "valid-parentheses", "next-greater-element", "min-max-stack", "decode-string", "trapping-rain-water",
    "largest-rectangle-in-histogram", "prefix-to-infix", "prefix-to-postfix", "postfix-to-prefix",
  ],
  strings: [
    "what-is-a-string", "intro-characters-and-bytes", "immutability-and-building", "string-operations", "how-to-spot-a-string-pattern",
    "reverse-string", "valid-palindrome", "valid-anagram", "group-anagrams", "longest-common-prefix",
    "reverse-words-in-a-string", "longest-palindromic-substring", "minimum-window-substring", "find-the-first-occurrence",
    "repeated-substring-pattern", "longest-common-subsequence",
  ],
};

/** The same lessons as "course/lesson" keys. */
export const OPEN_LESSONS: ReadonlySet<string> = new Set(
  Object.entries(OPEN_BY_COURSE).flatMap(([course, lessons]) => lessons.map((lesson) => `${course}/${lesson}`))
);

/** Whether anyone can read this lesson without an account: its whole course is free, or the lesson is open. */
export function isFreeLesson(courseSlug: string, lessonSlug: string): boolean {
  return isFreeCourse(courseSlug) || OPEN_LESSONS.has(`${courseSlug}/${lessonSlug}`);
}
