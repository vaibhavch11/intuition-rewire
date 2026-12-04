/**
 * The blog: short, to-the-point explainers on the technology engineers are
 * using right now, each tied back to the DSA underneath it.
 *
 * To publish a post, add an entry to POSTS (newest first is not required; the
 * list is sorted by date). Text supports **bold**, `code` and *italics*.
 * A post's diagrams live in public/blog/<slug>/.
 */

export type BlogBlock =
  | { type: "h2"; text: string }
  | { type: "p"; text: string }
  | { type: "list"; items: string[] }
  | { type: "code"; language: string; code: string }
  /** A diagram from public/, drawn in the Excalidraw style. */
  | { type: "figure"; src: string; alt: string; caption?: string; width: number; height: number };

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
    slug: "how-a-website-works",
    title: "How a Website Works: What Happens After You Press Enter",
    description:
      "What happens between pressing Enter and seeing a web page: DNS, TCP, TLS, HTTP and rendering, explained step by step with simple diagrams.",
    tag: "Concepts & Architecture",
    coverAlt:
      "Diagram: typing intuitionrewire.com leads through five coloured steps, DNS, TCP, TLS, HTTP and Render, to a loaded page in about 0.3 seconds.",
    published: "2026-12-04",
    tldr:
      "When you open a website, your browser does five things in order. It finds the server's address (**DNS**), connects to it (**TCP**), secures the connection (**TLS**), asks for the page (**HTTP**) and draws it on screen (**rendering**). On a normal connection this takes about 0.3 seconds.",
    blocks: [
      { type: "h2", text: "A few words first" },
      {
        type: "list",
        items: [
          "**Browser**: the app you use to open websites, such as Chrome or Safari.",
          "**Server**: a computer, usually in a data centre, that stores a website's files and sends them to anyone who asks.",
          "**IP address**: a server's number on the internet, such as `203.0.113.7`. Computers find each other by number, not by name.",
          "**ms (millisecond)**: one thousandth of a second. 300 ms is 0.3 seconds.",
        ],
      },

      { type: "h2", text: "The five steps" },
      {
        type: "p",
        text: "This is everything that happens after you type `intuitionrewire.com` and press Enter. Read it from top to bottom. Each arrow is a message sent from one computer to another.",
      },
      {
        type: "figure",
        src: "/blog/how-a-website-works/big-picture.svg",
        alt: "Sequence diagram with three columns: your browser, a DNS resolver and a web server. 1 DNS: the browser asks where intuitionrewire.com is and gets 203.0.113.7. 2 TCP: it opens a connection to the server. 3 TLS: they agree on a secret key. 4 HTTP: it sends GET / and gets 200 OK with HTML, CSS and JS. 5 Render: the browser paints the page.",
        caption: "Each step has its own colour, used in every diagram below.",
        width: 720,
        height: 430,
      },

      { type: "h2", text: "Step 1 · DNS: find the address" },
      {
        type: "p",
        text: "Your browser knows the name `intuitionrewire.com`, but it needs the server's IP address to reach it. **DNS** (Domain Name System) looks the address up, much like finding a number in your phone's contacts.",
      },
      {
        type: "figure",
        src: "/blog/how-a-website-works/dns.svg",
        alt: "You type intuitionrewire.com. A table, the internet's phonebook, maps it to 203.0.113.7, which is what you get back. A note says the answer is saved after the first visit, so next time no lookup is needed.",
        width: 720,
        height: 290,
      },
      {
        type: "list",
        items: [
          "The browser first checks whether it already has the answer from an earlier visit. This saved copy is called the **cache**.",
          "If not, it asks a **DNS resolver**: a server, usually run by your internet provider, whose job is to find these answers.",
          "This takes about **20 ms**, and almost no time on a repeat visit.",
        ],
      },

      { type: "h2", text: "Step 2 · TCP: open a connection" },
      {
        type: "p",
        text: "Now the browser knows where the server is. Before sending any real data, the two computers check that they can reach each other. **TCP** (Transmission Control Protocol) does this with three short messages, called the **handshake**.",
      },
      {
        type: "figure",
        src: "/blog/how-a-website-works/tcp-handshake.svg",
        alt: "Browser and web server exchange three messages: 1. SYN, can we talk? 2. SYN-ACK, yes, can you hear me? 3. ACK, yes! Then the connection is open. One trip there and back takes about 25 ms.",
        width: 720,
        height: 340,
      },
      {
        type: "list",
        items: [
          "**SYN**: the browser asks to connect.",
          "**SYN-ACK**: the server agrees.",
          "**ACK**: the browser confirms, and the connection is open.",
        ],
      },
      {
        type: "p",
        text: "A message going there and back is called a **round trip**, about **25 ms** here. TCP also numbers every piece of data, so nothing arrives out of order and anything lost is sent again.",
      },

      { type: "h2", text: "Step 3 · TLS: secure the connection" },
      {
        type: "p",
        text: "Data on the internet passes through other machines on its way, such as your Wi-Fi router. Without protection, any of them could read it. **TLS** (Transport Layer Security) **encrypts** the connection: it scrambles the data so only your browser and the server can read it. TLS is the **S** in **HTTPS**, and the reason you see a padlock next to the address.",
      },
      {
        type: "figure",
        src: "/blog/how-a-website-works/tls.svg",
        alt: "The browser says hello and what it supports. The server replies with its certificate, proving it is intuitionrewire.com. Both sides now share a secret key. Afterwards the browser sends GET /, but others see only scrambled bytes like 8f#Kq2!x9@Lw.",
        width: 720,
        height: 350,
      },
      {
        type: "list",
        items: [
          "The server sends its **certificate**, a digital ID that proves it really is `intuitionrewire.com`.",
          "The browser and server agree on a **secret key**, without ever sending the key itself over the network.",
          "Everything after this is scrambled with that key. This step takes about **35 ms**.",
        ],
      },

      { type: "h2", text: "Step 4 · HTTP: ask for the page" },
      {
        type: "p",
        text: "The connection is open and secure, so the browser can ask for the page. **HTTP** (HyperText Transfer Protocol) is the format for this: the browser sends a **request**, and the server sends back a **response**.",
      },
      {
        type: "figure",
        src: "/blog/how-a-website-works/http.svg",
        alt: "The request reads GET / HTTP/1.1, Host: intuitionrewire.com, Accept: text/html. The response reads HTTP/1.1 200 OK, Content-Type: text/html, then the HTML. The HTML lists more files, style.css for colours and layout, app.js for clicks and actions, and logo.png for pictures, and the browser asks for those too.",
        width: 720,
        height: 360,
      },
      {
        type: "list",
        items: [
          "`GET /` means “send me the home page”. The `/` is the **path**: the part of the URL after the site's name.",
          "`200 OK` means the server found the page and is sending it. If it can't find the page, you get `404 Not Found`.",
          "The HTML lists other files the page needs: **CSS** for colours and layout, **JavaScript** for clicks and actions, and images. The browser asks for each one the same way.",
        ],
      },
      {
        type: "p",
        text: "This is usually the slowest step, about **130 ms**, because the server has to prepare the page and send every file.",
      },

      { type: "h2", text: "Step 5 · Render: draw the page" },
      {
        type: "p",
        text: "The browser now has all the files, but they are only text. **Rendering** turns that text into the page you see.",
      },
      {
        type: "figure",
        src: "/blog/how-a-website-works/render.svg",
        alt: "HTML becomes the DOM, the page's parts. CSS becomes the CSSOM, the page's styles. Both combine into a render tree, then layout works out where each part goes and how big it is, then paint turns it into pixels.",
        width: 720,
        height: 290,
      },
      {
        type: "list",
        items: [
          "The browser reads the HTML and builds the **DOM**: a tree with one entry for every heading, paragraph, button and image on the page.",
          "It reads the CSS and builds the **CSSOM**, which records the style (colour, size, font) of each of those parts.",
          "It combines the two, works out where each part goes and how big it is (**layout**), then colours the pixels on your screen (**paint**). This takes about **90 ms**.",
        ],
      },

      { type: "h2", text: "Where the time goes" },
      {
        type: "figure",
        src: "/blog/how-a-website-works/timeline.svg",
        alt: "A bar split into the five steps, about 300 ms in total: DNS 20 ms, TCP 25 ms, TLS 35 ms, HTTP 130 ms, Render 90 ms.",
        width: 720,
        height: 260,
      },
      {
        type: "p",
        text: "DNS, TCP and TLS all happen before any of the page arrives. Websites save time here by letting the browser remember DNS answers, by reusing one connection for many files, and by using a **CDN** (Content Delivery Network): copies of the site kept on servers in many cities, so the one nearest to you answers.",
      },

      { type: "h2", text: "Quick recap" },
      {
        type: "figure",
        src: "/blog/how-a-website-works/recap.svg",
        alt: "Summary card. 1 DNS: name to IP address, the phonebook. 2 TCP: SYN, SYN-ACK, ACK, open a connection. 3 TLS: certificate and shared secret key, lock it. 4 HTTP: GET / to 200 OK plus files, ask and receive. 5 Render: DOM and CSSOM to layout to paint, draw the pixels. All five take about 0.3 seconds.",
        width: 720,
        height: 380,
      },

      { type: "h2", text: "The DSA underneath" },
      {
        type: "list",
        items: [
          "**Hash map**: the DNS cache stores name-to-address pairs and finds an answer in O(1) time.",
          "**Tree**: domain names are organised as a tree (`.com`, then `intuitionrewire.com`), and the DOM is a tree too.",
          "**Graph**: the internet is a graph of connected routers, and your data travels along a path through it.",
          "**Queue**: TCP hands data to the browser in the order it was sent: first in, first out.",
        ],
      },
    ],
    takeaway:
      "Find the address (DNS), connect (TCP), secure it (TLS), ask for the page (HTTP), draw it (Render). About 0.3 seconds, every time you press Enter.",
    related: [
      { href: "/dsa/hash-table/what-is-a-hash-map", label: "What is a hash map" },
      { href: "/dsa/binary-tree/what-is-a-binary-tree", label: "What is a binary tree" },
      { href: "/dsa/graph/what-is-a-graph", label: "What is a graph" },
      { href: "/dsa/queue/what-is-a-queue", label: "What is a queue" },
    ],
  },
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
    ...post.blocks.flatMap((b) =>
      b.type === "list" ? b.items : b.type === "code" ? [b.code] : b.type === "figure" ? [b.caption ?? ""] : [b.text]
    ),
  ].join(" ");
  return Math.max(1, Math.ceil(text.split(/\s+/).filter(Boolean).length / 220));
}

/** "2 December 2026" */
export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
