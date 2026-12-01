/**
 * The blog: short, to-the-point explainers on the technology engineers are
 * using right now, each tied back to the DSA underneath it.
 *
 * To publish a post, add an entry to POSTS (newest first is not required; the
 * list is sorted by date). Text supports **bold**, `code` and *italics*.
 */

export type BlogBlock =
  | { type: "h2"; text: string }
  | { type: "p"; text: string }
  | { type: "list"; items: string[] }
  | { type: "code"; language: string; code: string };

export interface BlogPost {
  slug: string;
  title: string;
  /** 140–160 characters: the search-result snippet and the card text. */
  description: string;
  /** The category it's filed under; one of CATEGORIES. */
  tag: Category;
  /** Describes the cover diagram at /blog/<slug>.svg (drawn by the cover script). */
  coverAlt: string;
  /** ISO date, YYYY-MM-DD. */
  published: string;
  updated?: string;
  /** The whole post in two or three sentences, shown first. */
  tldr: string;
  blocks: BlogBlock[];
  /** The single line to remember. */
  takeaway: string;
  /** Lessons on this site that teach the DSA behind the post. */
  related: { href: string; label: string }[];
}

/** The blog's categories, in the order the filter shows them. */
export const CATEGORIES = ["AI Engineering", "Concepts & Architecture", "Tools & Protocols"] as const;
export type Category = (typeof CATEGORIES)[number];

/** Who the posts are credited to. */
export const AUTHOR = "IntuitionRewire";

/** The cover diagram for a post. */
export const coverUrl = (post: BlogPost) => `/blog/${post.slug}.svg`;

const POSTS: BlogPost[] = [
  {
    slug: "vector-search-explained",
    title: "Vector Search Explained: How AI Apps Find “Similar”",
    description:
      "How AI apps find similar text, images and code: embeddings, cosine similarity, and the graph and clustering tricks that make search fast at millions of items.",
    tag: "Concepts & Architecture",
    coverAlt:
      "A query, “reset my password”, is embedded into a vector and plotted among stored points; a dashed circle marks its 3 nearest neighbours.",
    published: "2026-12-02",
    tldr:
      "Vector search turns text, images or code into lists of numbers (embeddings) and finds the stored items whose numbers are closest to the query's. Checking every item is exact but slow, so real systems use approximate indexes, mostly graphs and clusters, that trade a little accuracy for a lot of speed.",
    blocks: [
      { type: "h2", text: "What it is" },
      {
        type: "p",
        text: "An **embedding model** maps a piece of content to a vector: a fixed-length list of numbers, often a few hundred to a few thousand long. Content with similar meaning lands close together, so “how do I reset my password” sits near “forgot login credentials” even though they share no words.",
      },
      {
        type: "p",
        text: "**Vector search** answers one question: given a query vector, which stored vectors are nearest? That is the classic **k-nearest-neighbours** problem.",
      },
      { type: "h2", text: "How “close” is measured" },
      {
        type: "list",
        items: [
          "**Cosine similarity**: the angle between two vectors. It ignores length and is the usual choice for text.",
          "**Dot product**: the same thing as cosine when vectors are normalised to length 1, and cheaper to compute.",
          "**Euclidean (L2) distance**: straight-line distance. Common for image features.",
        ],
      },
      {
        type: "code",
        language: "python",
        code: `import numpy as np

def top_k(query, vectors, k=3):
    # vectors: (n, d), rows normalised to length 1
    scores = vectors @ query          # cosine similarity for every item
    best = np.argpartition(-scores, k)[:k]
    return best[np.argsort(-scores[best])]`,
      },
      {
        type: "p",
        text: "This brute-force scan is **O(n · d)** per query. It is exact and perfectly fine up to a few hundred thousand vectors. Past that, it gets too slow.",
      },
      { type: "h2", text: "How it gets fast" },
      {
        type: "list",
        items: [
          "**HNSW (graph-based)**: every vector is a node linked to its near neighbours, in layers like a skip list. A search starts on a sparse top layer and greedily walks toward the query, dropping a layer each time. Roughly logarithmic, and the most common index today.",
          "**IVF (cluster-based)**: vectors are grouped into clusters around centroids. A query only scans the few clusters whose centroids are nearest.",
          "**Quantization**: vectors are compressed (for example to 8-bit or smaller codes) so more fit in memory and comparisons are cheaper.",
        ],
      },
      {
        type: "p",
        text: "All three are **approximate**: they can miss a true nearest neighbour. The knob you tune is **recall vs latency**: search more of the graph or more clusters for better results, less for speed.",
      },
      { type: "h2", text: "Where you meet it" },
      {
        type: "list",
        items: [
          "Retrieval for AI assistants (RAG): find the passages to show the model.",
          "Semantic search, recommendations and “more like this”.",
          "Duplicate and near-duplicate detection for images, code and support tickets.",
        ],
      },
      { type: "h2", text: "The DSA underneath" },
      {
        type: "p",
        text: "Top-k selection is a **heap** problem (keep a size-k heap while scanning). HNSW is a **graph** with a greedy walk, close to a best-first search. IVF is bucketing, the same idea as a **hash table** that sends each key to a small bucket instead of scanning everything.",
      },
    ],
    takeaway:
      "Vector search is k-nearest-neighbours at scale: exact by brute force, fast by walking a graph or scanning only nearby clusters, with recall as the price.",
    related: [
      { href: "/dsa/heap/what-is-a-heap", label: "What is a heap" },
      { href: "/dsa/heap/k-closest-points", label: "K closest points to origin" },
      { href: "/dsa/graph/what-is-a-graph", label: "What is a graph" },
      { href: "/dsa/hash-table/how-a-hash-map-works", label: "How a hash map works" },
    ],
  },
  {
    slug: "rag-explained",
    title: "RAG Explained: Giving an LLM Your Own Documents",
    description:
      "Retrieval-augmented generation in plain terms: how RAG finds the right passages, feeds them to an LLM, and the choices that decide if its answers are right.",
    tag: "AI Engineering",
    coverAlt:
      "RAG pipeline: docs are chunked, embedded and indexed ahead of time; each question retrieves the top-k chunks, which go into the prompt so the LLM answers with sources.",
    published: "2026-12-02",
    tldr:
      "A language model only knows what it was trained on. RAG (retrieval-augmented generation) looks up the most relevant passages from your own documents at question time and puts them in the prompt, so the model answers from your data and can point to its sources.",
    blocks: [
      { type: "h2", text: "The problem it solves" },
      {
        type: "p",
        text: "Models have a training cutoff and have never seen your private docs, tickets or code. Retraining for every change is slow and expensive. RAG keeps the model as it is and changes **what you show it**.",
      },
      { type: "h2", text: "How it works" },
      {
        type: "list",
        items: [
          "**Chunk**: split documents into passages of a few hundred words, often with a little overlap so ideas aren't cut in half.",
          "**Embed and index**: turn each chunk into a vector and store it in a vector index (often alongside a keyword index).",
          "**Retrieve**: embed the user's question and fetch the top-k most similar chunks.",
          "**Generate**: put those chunks in the prompt with an instruction like “answer only from these sources” and let the model write the answer.",
        ],
      },
      {
        type: "code",
        language: "python",
        code: `def answer(question):
    chunks = index.search(embed(question), k=5)
    context = "\\n\\n".join(c.text for c in chunks)
    prompt = f"Answer using only these sources:\\n{context}\\n\\nQ: {question}"
    return llm(prompt), [c.source for c in chunks]`,
      },
      { type: "h2", text: "What decides quality" },
      {
        type: "list",
        items: [
          "**Retrieval is most of it.** If the right chunk isn't in the top-k, the model can't use it. Measure retrieval on its own before tuning prompts.",
          "**Hybrid search** (keywords plus vectors) catches exact terms like error codes and product names that embeddings blur.",
          "**Reranking**: fetch more candidates (say 50), then reorder them with a slower, more accurate model and keep the best few.",
          "**Chunk size**: too small loses context; too large dilutes the match and wastes prompt space.",
        ],
      },
      { type: "h2", text: "RAG, fine-tuning or a long prompt?" },
      {
        type: "list",
        items: [
          "**RAG**: facts that change or are too many to fit in a prompt, and when you need citations.",
          "**Fine-tuning**: teaching a style, format or narrow skill, not adding facts.",
          "**Just paste it in**: models now accept very long prompts, so a small, fixed set of documents can simply go in whole. RAG wins once the data is large, changes often, or cost per query matters.",
        ],
      },
      { type: "h2", text: "The DSA underneath" },
      {
        type: "p",
        text: "Retrieval is **top-k nearest neighbours** (a heap over similarity scores, or an approximate graph index). Keyword search runs on an **inverted index**: a hash map from each word to the documents that contain it. Merging the two ranked lists is the same move as merging k sorted lists.",
      },
    ],
    takeaway:
      "RAG is search first, generation second: get the right passages into the prompt and the model will usually do the rest.",
    related: [
      { href: "/dsa/hash-table/what-is-a-hash-map", label: "What is a hash map" },
      { href: "/dsa/heap/top-k-frequent-elements", label: "Top K frequent elements" },
      { href: "/dsa/heap/merge-k-sorted-lists", label: "Merge k sorted lists" },
    ],
  },
  {
    slug: "mcp-model-context-protocol-explained",
    title: "MCP Explained: How AI Assistants Plug Into Your Tools",
    description:
      "The Model Context Protocol (MCP) in brief: what it is, how clients and servers talk, what tools and resources are, and why it replaced one-off AI integrations.",
    tag: "Tools & Protocols",
    coverAlt:
      "Three AI hosts (chat app, IDE, coding agent) connect through MCP over JSON-RPC to three servers (GitHub, database, files): M + N connectors instead of M x N.",
    published: "2026-12-02",
    tldr:
      "MCP (Model Context Protocol) is an open standard for connecting AI assistants to tools and data. A tool is wrapped once as an MCP server, and any assistant that speaks MCP can use it, instead of every app writing its own integration for every service.",
    blocks: [
      { type: "h2", text: "The problem it solves" },
      {
        type: "p",
        text: "Before MCP, connecting M assistants to N services meant up to **M × N** custom integrations. MCP turns that into **M + N**: each assistant implements the protocol once, each service is wrapped once. Anthropic introduced it as an open standard in late 2024, and it is now supported across the major AI apps and coding tools.",
      },
      { type: "h2", text: "The pieces" },
      {
        type: "list",
        items: [
          "**Host**: the app the user talks to, such as a chat app, an IDE or a coding agent.",
          "**Client**: the part of the host that holds one connection to one server.",
          "**Server**: a small program that exposes a service (GitHub, a database, your file system) through the protocol.",
        ],
      },
      { type: "h2", text: "What a server offers" },
      {
        type: "list",
        items: [
          "**Tools**: actions the model can call, each with a name, a description and a JSON Schema for its inputs, e.g. `create_issue(title, body)`.",
          "**Resources**: data the app can read into context, such as a file or a database row.",
          "**Prompts**: reusable templates a user can pick, like “summarise this pull request”.",
        ],
      },
      { type: "h2", text: "How they talk" },
      {
        type: "p",
        text: "Messages are **JSON-RPC 2.0**. A local server usually runs as a child process over standard input and output; a remote one is reached over HTTP. The client first asks what the server offers, then calls tools by name when the model decides to use them.",
      },
      {
        type: "code",
        language: "json",
        code: `{ "jsonrpc": "2.0", "id": 7, "method": "tools/call",
  "params": { "name": "create_issue",
              "arguments": { "title": "Login fails on Safari" } } }`,
      },
      { type: "h2", text: "What to watch" },
      {
        type: "list",
        items: [
          "**A server can act as you.** Only install servers you trust, and give them the narrowest access that works.",
          "**Tool output is untrusted input.** A web page or issue the model reads can contain instructions meant to hijack it (prompt injection). Good hosts ask before risky actions.",
          "**Tool descriptions matter.** The model picks tools from their names and descriptions, so clear, specific wording is part of the interface.",
        ],
      },
      { type: "h2", text: "The DSA underneath" },
      {
        type: "p",
        text: "Underneath, a host keeps a **hash map** from tool name to the server that owns it, so each call is routed in O(1). Matching every response to its request by `id` is the same pattern: a map of pending calls, cleared as answers arrive.",
      },
    ],
    takeaway:
      "MCP is a USB port for AI: build the connector once, and every assistant that speaks the protocol can use it.",
    related: [
      { href: "/dsa/hash-table/what-is-a-hash-map", label: "What is a hash map" },
      { href: "/dsa/hash-table/when-to-use-a-hash-map", label: "When to use a hash map" },
      { href: "/dsa/graph/what-is-a-graph", label: "What is a graph" },
    ],
  },
];

const byDate = (a: BlogPost, b: BlogPost) => b.published.localeCompare(a.published);

/** Every post, newest first. */
export function getPosts(): BlogPost[] {
  return [...POSTS].sort(byDate);
}

export function getPost(slug: string): BlogPost | undefined {
  return POSTS.find((p) => p.slug === slug);
}

/** About 220 words a minute, rounded up, counting code as text. */
export function readMinutes(post: BlogPost): number {
  const text = [
    post.tldr,
    post.takeaway,
    ...post.blocks.flatMap((b) => (b.type === "list" ? b.items : b.type === "code" ? [b.code] : [b.text])),
  ].join(" ");
  return Math.max(1, Math.ceil(text.split(/\s+/).filter(Boolean).length / 220));
}

/** "2 December 2026" */
export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
