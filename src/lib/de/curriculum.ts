/**
 * The Data Engineering track, planned in full before any lesson is written.
 * Sections run in the order to take them; each course is split into modules,
 * and each module lists its lessons. Every lesson answers the same questions:
 * what is it, why does it exist, when to use it, how it works, then practice.
 */

export type DeModule = { title: string; lessons: string[] };
export type DeCourse = { slug: string; title: string; blurb: string; modules: DeModule[] };
export type DeSection = { n: number; title: string; hint: string; courses: DeCourse[] };

export const DE_SECTIONS: DeSection[] = [
  {
    n: 0,
    title: "First principles",
    hint: "Start here: what, why, when and how",
    courses: [
      {
        slug: "what-is-data-engineering",
        title: "What is Data Engineering?",
        blurb: "The problem data engineers solve, the people around them, and the life of a piece of data from the app to the dashboard.",
        modules: [
          {
            title: "Data, from the ground up",
            lessons: [
              "What data is: events, records and files",
              "Where data comes from: apps, databases, logs, APIs and devices",
              "Structured, semi-structured and unstructured data",
            ],
          },
          {
            title: "Why data engineering exists",
            lessons: [
              "The problem: scattered, messy, late and too big",
              "What breaks without a data engineer",
              "When you need data engineering, and when a spreadsheet is enough",
            ],
          },
          {
            title: "Who does what",
            lessons: [
              "What a data engineer does all day",
              "Data engineer vs data analyst vs data scientist",
              "Data engineer vs ML engineer vs backend engineer",
            ],
          },
          {
            title: "The data engineering lifecycle",
            lessons: [
              "Generate, ingest, store, transform, serve",
              "The undercurrents: security, quality, orchestration",
              "One real pipeline end to end: orders to a dashboard",
            ],
          },
          {
            title: "Two ideas you'll meet everywhere",
            lessons: ["OLTP vs OLAP: running the app vs analysing it", "Batch vs streaming: every hour or every second"],
          },
          {
            title: "Your map",
            lessons: ["The modern data stack, one box at a time", "How this track is ordered, and why"],
          },
        ],
      },
    ],
  },
  {
    n: 1,
    title: "Core skills",
    hint: "The tools every later course uses",
    courses: [
      {
        slug: "sql",
        title: "SQL for Data Engineers",
        blurb: "From your first SELECT to window functions and query plans: the language every data system speaks.",
        modules: [
          {
            title: "Getting started",
            lessons: ["Tables, rows, columns and types", "SELECT, WHERE, ORDER BY and LIMIT", "Filtering with AND, OR, IN, LIKE and BETWEEN"],
          },
          {
            title: "Summarising data",
            lessons: ["COUNT, SUM, AVG, MIN and MAX", "GROUP BY and HAVING", "DISTINCT and counting unique values"],
          },
          {
            title: "Combining tables",
            lessons: ["Inner joins, drawn", "Left, right and full joins", "Self joins and cross joins", "UNION, INTERSECT and EXCEPT"],
          },
          {
            title: "Thinking in steps",
            lessons: ["Subqueries", "CTEs: naming the steps", "Recursive CTEs"],
          },
          {
            title: "Window functions",
            lessons: ["ROW_NUMBER, RANK and DENSE_RANK", "Running totals and moving averages", "LAG and LEAD: comparing with the previous row"],
          },
          {
            title: "Messy real data",
            lessons: ["NULLs and how they trip you up", "CASE expressions", "Dates, times and strings"],
          },
          {
            title: "Changing data",
            lessons: ["CREATE, ALTER and DROP", "INSERT, UPDATE and DELETE", "MERGE: upserts"],
          },
          {
            title: "Making queries fast",
            lessons: ["Indexes: what they are and what they cost", "Transactions", "Reading a query plan"],
          },
          { title: "Practice", lessons: ["SQL problem set: 40 graded problems"] },
        ],
      },
      {
        slug: "python",
        title: "Python for Data Engineers",
        blurb: "Just enough Python to move, clean and test data: files, APIs, pandas and code that handles data bigger than memory.",
        modules: [
          {
            title: "Python fast-track",
            lessons: ["Types, variables and operators", "Lists, dicts, sets and tuples", "Loops, conditions and comprehensions", "Functions and modules"],
          },
          {
            title: "Working with files",
            lessons: ["Reading and writing CSV", "JSON and nested data", "Processing big files line by line"],
          },
          {
            title: "Code that survives production",
            lessons: ["Errors and exceptions", "Logging", "Retries and timeouts"],
          },
          {
            title: "Talking to the outside world",
            lessons: ["Calling REST APIs", "Pagination and rate limits", "Reading from a database in Python"],
          },
          {
            title: "pandas",
            lessons: ["DataFrames and Series", "Cleaning: missing values, types and duplicates", "Grouping, joining and reshaping"],
          },
          {
            title: "Data bigger than memory",
            lessons: ["Iterators and generators", "Chunked processing"],
          },
          {
            title: "Professional Python",
            lessons: ["Virtual environments and dependencies", "Packaging your code", "Testing with pytest"],
          },
        ],
      },
      {
        slug: "computing-foundations",
        title: "Computing Foundations",
        blurb: "The command line, Git, networking and distributed systems: the ground every data platform stands on.",
        modules: [
          { title: "The command line", lessons: ["Files and folders", "Pipes, grep and friends", "Shell scripts"] },
          { title: "Git and GitHub", lessons: ["Commits and history", "Branches and pull requests"] },
          { title: "Networking, just enough", lessons: ["HTTP and APIs", "Ports, DNS and why connections fail"] },
          {
            title: "How data sits on disk",
            lessons: ["Memory vs disk", "Row-oriented vs column-oriented storage", "Compression"],
          },
          {
            title: "Distributed systems basics",
            lessons: ["Why one machine isn't enough", "Partitioning and replication", "The CAP theorem"],
          },
        ],
      },
    ],
  },
  {
    n: 2,
    title: "Storing data",
    hint: "Databases, models and warehouses",
    courses: [
      {
        slug: "databases",
        title: "Databases",
        blurb: "How relational and NoSQL databases store data, keep it correct, and grow as it does.",
        modules: [
          {
            title: "Relational databases",
            lessons: ["Tables, keys and constraints", "ACID: what a database promises", "PostgreSQL in practice"],
          },
          { title: "Under the hood", lessons: ["How indexes work: B-trees", "Isolation levels and locking"] },
          {
            title: "NoSQL",
            lessons: ["Document stores", "Key-value stores", "Wide-column stores", "Graph databases", "Choosing the right database"],
          },
          { title: "Scaling", lessons: ["Vertical vs horizontal scaling", "Read replicas", "Sharding"] },
        ],
      },
      {
        slug: "data-modeling",
        title: "Data Modeling",
        blurb: "Designing tables that answer business questions: normalization, star schemas and history that changes over time.",
        modules: [
          {
            title: "Modeling basics",
            lessons: ["Entities and relationships", "ER diagrams", "Keys: natural vs surrogate"],
          },
          {
            title: "Normalization",
            lessons: ["1NF, 2NF and 3NF", "When to denormalize"],
          },
          {
            title: "Dimensional modeling",
            lessons: ["Facts and dimensions", "Choosing the grain", "Star vs snowflake schema"],
          },
          {
            title: "Change over time",
            lessons: ["Slowly changing dimensions: types 0, 1 and 2", "Snapshots and history tables"],
          },
          {
            title: "Other approaches",
            lessons: ["Data Vault", "One Big Table"],
          },
          { title: "Case study", lessons: ["Modeling an e-commerce business from scratch"] },
        ],
      },
      {
        slug: "warehouses-and-lakes",
        title: "Warehouses, Lakes & Lakehouses",
        blurb: "Where analytics data lives: columnar warehouses, file-based lakes and the lakehouse that joins them.",
        modules: [
          {
            title: "Data warehouses",
            lessons: ["What a data warehouse is", "Why warehouses are columnar", "BigQuery vs Snowflake vs Redshift"],
          },
          {
            title: "File formats",
            lessons: ["CSV and JSON: easy but slow", "Parquet and ORC", "Avro and schemas"],
          },
          { title: "Organising data", lessons: ["Partitioning", "Clustering and sort keys"] },
          {
            title: "Lakes and lakehouses",
            lessons: ["Data lakes", "The lakehouse: Delta Lake and Iceberg", "Medallion architecture: bronze, silver, gold"],
          },
          { title: "Architectures", lessons: ["Data marts", "Data mesh"] },
        ],
      },
    ],
  },
  {
    n: 3,
    title: "Moving & transforming data",
    hint: "Pipelines, from batch to streaming",
    courses: [
      {
        slug: "pipelines",
        title: "Pipelines: ETL & ELT",
        blurb: "Getting data out of sources, cleaning it and loading it, in ways that are safe to re-run.",
        modules: [
          {
            title: "Extract",
            lessons: ["From databases", "From APIs", "From files", "Change data capture (CDC)"],
          },
          {
            title: "Transform",
            lessons: ["Cleaning and validating", "Deduplicating", "Joining and aggregating"],
          },
          { title: "Load", lessons: ["Full vs incremental loads", "Upserts"] },
          {
            title: "Designing pipelines",
            lessons: ["ETL vs ELT", "Idempotency: safe to re-run", "Backfills", "Late-arriving data"],
          },
        ],
      },
      {
        slug: "dbt",
        title: "Transformations with dbt",
        blurb: "SQL transformations as tested, documented code inside the warehouse.",
        modules: [
          { title: "dbt basics", lessons: ["What dbt is and why teams use it", "Models, ref and sources"] },
          { title: "Trusting your models", lessons: ["Tests", "Documentation"] },
          { title: "Advanced dbt", lessons: ["Incremental models", "Snapshots", "Macros and Jinja"] },
        ],
      },
      {
        slug: "airflow",
        title: "Orchestration with Airflow",
        blurb: "Running pipelines on a schedule, in the right order, and recovering when they fail.",
        modules: [
          { title: "Orchestration basics", lessons: ["Why orchestration", "DAGs, tasks and dependencies"] },
          { title: "Scheduling", lessons: ["Schedules and data intervals", "Retries and sensors", "Backfills"] },
          { title: "Building DAGs", lessons: ["Operators", "Passing data: XCom and TaskFlow"] },
          { title: "Alternatives", lessons: ["Prefect and Dagster: when to pick them"] },
        ],
      },
      {
        slug: "spark",
        title: "Big Data with Spark",
        blurb: "Processing data too big for one machine: how Spark splits the work, and how to keep it fast.",
        modules: [
          {
            title: "Why distributed processing",
            lessons: ["When one machine isn't enough", "The MapReduce idea"],
          },
          {
            title: "Spark basics",
            lessons: ["Driver, executors and partitions", "DataFrames", "Transformations vs actions: lazy evaluation"],
          },
          {
            title: "Performance",
            lessons: ["Shuffles", "Joins and broadcast joins", "Data skew", "Caching and tuning"],
          },
        ],
      },
      {
        slug: "kafka-streaming",
        title: "Streaming with Kafka",
        blurb: "Data that never stops: messages, partitions, delivery guarantees and processing events as they arrive.",
        modules: [
          {
            title: "Messaging basics",
            lessons: ["Messages vs streams", "Async vs sync communication"],
          },
          {
            title: "Kafka",
            lessons: ["Topics, partitions and offsets", "Producers and consumer groups", "Delivery guarantees: at-most, at-least, exactly once"],
          },
          {
            title: "Stream processing",
            lessons: ["Event time vs processing time", "Windows and watermarks", "Spark Structured Streaming", "Flink, briefly"],
          },
        ],
      },
    ],
  },
  {
    n: 4,
    title: "Production",
    hint: "Cloud, quality and serving",
    courses: [
      {
        slug: "cloud",
        title: "Cloud for Data Engineers",
        blurb: "The cloud services pipelines run on, with AWS first and the GCP and Azure equivalents alongside.",
        modules: [
          { title: "Cloud basics", lessons: ["What the cloud gives you", "AWS, GCP and Azure side by side"] },
          {
            title: "Core services",
            lessons: ["Object storage: S3", "Compute", "Managed databases and warehouses"],
          },
          { title: "Running safely", lessons: ["Identity and access (IAM)", "Networking basics"] },
          { title: "Cost", lessons: ["What makes a pipeline expensive"] },
        ],
      },
      {
        slug: "quality-and-governance",
        title: "Quality, Governance & Operations",
        blurb: "Keeping data correct, secure and observable, and shipping pipelines like software.",
        modules: [
          { title: "Data quality", lessons: ["Data quality tests", "Data contracts"] },
          {
            title: "Observability",
            lessons: ["Freshness, volume and schema checks", "Alerting"],
          },
          { title: "Governance", lessons: ["Lineage", "Metadata catalogs"] },
          {
            title: "Security and privacy",
            lessons: ["Encryption", "Masking and PII", "GDPR basics"],
          },
          {
            title: "DevOps for data",
            lessons: ["Docker", "CI/CD for pipelines", "Terraform: infrastructure as code"],
          },
        ],
      },
      {
        slug: "serving-data",
        title: "Serving Data",
        blurb: "The last step: getting data to dashboards, business tools and AI systems.",
        modules: [
          { title: "Analytics", lessons: ["BI and dashboards", "Semantic layers and metrics"] },
          { title: "Back to the business", lessons: ["Reverse ETL"] },
          {
            title: "Data for AI",
            lessons: ["Feature stores", "Vector databases", "RAG pipelines"],
          },
        ],
      },
    ],
  },
  {
    n: 5,
    title: "Projects & interviews",
    hint: "Build it, then prove it",
    courses: [
      {
        slug: "capstone-projects",
        title: "Capstone Projects",
        blurb: "Three end-to-end projects that use everything in the track.",
        modules: [
          {
            title: "Batch project",
            lessons: ["An e-commerce sales warehouse: Python, Postgres, dbt and Airflow"],
          },
          {
            title: "Streaming project",
            lessons: ["Real-time ride events: Kafka and Spark Structured Streaming"],
          },
          {
            title: "Lakehouse project",
            lessons: ["Raw files to a medallion lakehouse, served to a dashboard"],
          },
        ],
      },
      {
        slug: "interview-prep",
        title: "Interview Prep",
        blurb: "Practice for every round of a data engineering interview.",
        modules: [
          { title: "SQL round", lessons: ["Timed SQL problem set"] },
          { title: "Coding round", lessons: ["Python data-wrangling problems"] },
          { title: "Modeling round", lessons: ["Data modeling case studies"] },
          { title: "Design round", lessons: ["Data engineering system design"] },
        ],
      },
    ],
  },
];

/** Totals for the page header and the home card. */
export function deStats() {
  const courses = DE_SECTIONS.flatMap((s) => s.courses);
  const modules = courses.reduce((n, c) => n + c.modules.length, 0);
  const lessons = courses.reduce((n, c) => n + c.modules.reduce((m, mod) => m + mod.lessons.length, 0), 0);
  return { sections: DE_SECTIONS.length, courses: courses.length, modules, lessons };
}
