import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lessonDir = path.join(root, "lessons");
const referenceDir = path.join(root, "reference");
fs.mkdirSync(lessonDir, { recursive: true });
fs.mkdirSync(referenceDir, { recursive: true });

const sources = {
  tutorial: ["PostgreSQL tutorial", "https://www.postgresql.org/docs/current/tutorial.html"],
  ddl: ["PostgreSQL data definition", "https://www.postgresql.org/docs/current/ddl.html"],
  queries: ["PostgreSQL queries", "https://www.postgresql.org/docs/current/queries.html"],
  functions: ["PostgreSQL functions and operators", "https://www.postgresql.org/docs/current/functions.html"],
  indexes: ["PostgreSQL indexes", "https://www.postgresql.org/docs/current/indexes.html"],
  explain: ["PostgreSQL: Using EXPLAIN", "https://www.postgresql.org/docs/current/using-explain.html"],
  stats: ["PostgreSQL planner statistics", "https://www.postgresql.org/docs/current/planner-stats.html"],
  mvcc: ["PostgreSQL concurrency control", "https://www.postgresql.org/docs/current/mvcc.html"],
  locks: ["PostgreSQL explicit locking", "https://www.postgresql.org/docs/current/explicit-locking.html"],
  wal: ["PostgreSQL reliability and WAL", "https://www.postgresql.org/docs/current/wal.html"],
  backup: ["PostgreSQL backup and restore", "https://www.postgresql.org/docs/current/backup.html"],
  ha: ["PostgreSQL high availability", "https://www.postgresql.org/docs/current/high-availability.html"],
  partition: ["PostgreSQL table partitioning", "https://www.postgresql.org/docs/current/ddl-partitioning.html"],
  monitor: ["PostgreSQL monitoring", "https://www.postgresql.org/docs/current/monitoring.html"],
  ddia: ["Designing Data-Intensive Applications", "https://dataintensive.net/"],
  redis: ["Redis documentation", "https://redis.io/docs/latest/"],
  mongo: ["MongoDB data modeling", "https://www.mongodb.com/docs/manual/data-modeling/"],
  dynamo: ["DynamoDB data modeling", "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/data-modeling.html"],
  cassandra: ["Cassandra data modeling", "https://cassandra.apache.org/doc/stable/cassandra/developing/data-modeling/"],
  elastic: ["Elasticsearch distributed architecture", "https://www.elastic.co/docs/deploy-manage/distributed-architecture/clusters-nodes-shards"],
  pgvector: ["pgvector documentation", "https://github.com/pgvector/pgvector"],
  kafka: ["Apache Kafka documentation", "https://kafka.apache.org/documentation/"],
  debezium: ["Debezium documentation", "https://debezium.io/documentation/reference/stable/"],
  bigquery: ["BigQuery overview", "https://docs.cloud.google.com/bigquery/docs/introduction"],
  dbt: ["dbt dimensional modeling guide", "https://www.getdbt.com/blog/guide-to-dimensional-modeling"],
};

const phases = [
  { title: "Phase 1 · SQL as a production tool", range: [1, 8] },
  { title: "Phase 2 · Relational schema design", range: [9, 16] },
  { title: "Phase 3 · Storage, indexes, and query performance", range: [17, 24] },
  { title: "Phase 4 · Transactions and concurrent correctness", range: [25, 31] },
  { title: "Phase 5 · Operate and scale relational databases", range: [32, 40] },
  { title: "Phase 6 · NoSQL and specialized stores", range: [41, 48] },
  { title: "Phase 7 · Applied data engineering", range: [49, 56] },
  { title: "Phase 8 · Interviews and capstone", range: [57, 60] },
];

// title, skill, lever, failure mode, concrete scenario, practice, source key, reference
const lessons = [
  ["The Data System Behind a Product", "trace one product action through authoritative storage, derived views, and analytical copies", "one authoritative write path", "treating every copy as equally authoritative", "A checkout writes an order transaction, invalidates a cache, emits an event, updates search, and later feeds analytics.", "Draw the data path for creating and then viewing a social post. Mark the source of truth and every rebuildable copy.", "ddia", "glossary"],
  ["Tables, Rows, Keys, and Constraints", "create a table whose keys and constraints encode product identity and validity", "keys plus database constraints", "leaving identity and validity to application convention", "An orders table uses a generated primary key, a customer foreign key, a nonnegative total check, and a unique provider reference.", "Model users and API keys. Choose primary, foreign, unique, not-null, and check constraints before writing queries.", "ddl", "sql-cheatsheet"],
  ["SELECT, Filtering, Sorting, and Limits", "write deterministic read queries that return only the required rows and columns", "explicit projection and ordering", "using SELECT star and nondeterministic limits", "An operations page requests the 50 oldest pending jobs with the columns needed to investigate them.", "Write a query for the ten newest paid orders for one customer. Add a deterministic tie-breaker.", "queries", "sql-cheatsheet"],
  ["Joins and Relationship Queries", "choose the correct join by stating which unmatched rows must survive", "join semantics from the question", "choosing joins by memorized syntax", "A retention report must keep every signup cohort even when a cohort has no later purchases.", "Query projects with their owner and optional latest deployment. Explain which rows survive each join.", "queries", "sql-cheatsheet"],
  ["Aggregation and Grouping", "define a population and grain before computing grouped metrics", "declared result grain", "mixing row-level and aggregate meanings", "A dashboard reports daily successful payments, distinct paying users, and gross volume by currency.", "State the grain, then write weekly active users without double-counting repeated events.", "functions", "sql-cheatsheet"],
  ["CTEs, Subqueries, and Window Functions", "separate query stages and compute rank or history without collapsing rows", "staged transformations", "using clever nesting that hides the grain", "A support view ranks each customer's incidents while preserving every incident row.", "Use a CTE and row_number to return the latest event per device. Explain the tie-breaker.", "queries", "sql-cheatsheet"],
  ["Inserts, Updates, Deletes, and Upserts", "mutate data with explicit scope, conflict behavior, and returned evidence", "bounded, observable mutations", "running broad updates without a predicate or invariant", "A webhook inserts a provider event once and returns the existing row on a retry.", "Write an idempotent insert for an external event ID, then a guarded update for one tenant.", "ddl", "sql-cheatsheet"],
  ["SQL Drill: Product and Operational Questions", "translate ambiguous product questions into grain, joins, filters, and verifiable SQL", "question-to-query discipline", "writing SQL before defining the question precisely", "A marketplace team asks for conversion, unpaid inventory holds, seller concentration, and retrying jobs.", "Answer four questions against a small marketplace schema, then invent one edge case for each answer.", "tutorial", "sql-cheatsheet"],
  ["Requirements Become Access Patterns", "turn product behavior into named reads, writes, volumes, latency goals, and invariants", "an access-pattern inventory", "drawing entities before understanding workloads", "A messaging product reads recent conversation pages, appends messages, tracks unread counts, and searches history.", "List the top five reads and writes for a collaborative editor, including expected cardinality and freshness.", "ddia", "schema-design-runbook"],
  ["Entities, Relationships, and Cardinality", "model identity, ownership, and one-to-one, one-to-many, and many-to-many relationships", "cardinality plus lifecycle", "copying object-model shapes directly into tables", "Teams have members through a membership entity that carries role, invitation state, and join time.", "Model organizations, repositories, users, and repository permissions. Name every relationship and delete rule.", "ddl", "schema-design-runbook"],
  ["Normalization and Functional Dependency", "split facts so each authoritative fact has one update location", "one home per fact", "normalizing mechanically without considering boundaries", "A customer's email belongs to the customer, not to every order row that happens to display it.", "Find update anomalies in a flat order export, then decompose it through third normal form.", "ddia", "schema-pattern-catalog"],
  ["Schema Patterns: Associations, Hierarchies, History, and Derived Data", "select a schema pattern from its invariants, query shape, and change history", "pattern chosen from forces", "reaching for EAV or JSON as a universal escape hatch", "A project system uses association entities for roles, an adjacency list for folders, and append-only status history for audits.", "Choose patterns for threaded comments, account balances, product attributes, and document revisions; reject one tempting anti-pattern.", "ddl", "schema-pattern-catalog"],
  ["Types, Nullability, Time, Money, and Identifiers", "choose representations that preserve domain meaning across boundaries", "semantic data types", "using strings and nulls for every uncertain concept", "Payments store integer minor units plus currency; events store UTC instants; local schedules store zone-aware intent.", "Define columns for prices, time windows, optional cancellation, public IDs, and internal keys. Explain each choice.", "ddl", "schema-design-runbook"],
  ["Integrity Constraints as Executable Policy", "place invariants in the strongest authoritative layer that can enforce them", "database-enforced invariants", "assuming request validation protects every writer", "A partial unique index allows at most one active subscription per customer while retaining history.", "Encode positive quantity, valid state, unique active membership, and tenant-safe ownership using constraints.", "ddl", "schema-design-runbook"],
  ["Multi-Tenant Schema and Isolation", "bind tenant identity into keys, queries, constraints, and operational boundaries", "tenant-scoped identity", "filtering by tenant only in UI or middleware", "A composite key makes tenant_id part of both parent and child identity so cross-tenant references cannot exist.", "Model projects and tasks for shared-schema SaaS. Show how an omitted tenant predicate is prevented or detected.", "ddl", "schema-pattern-catalog"],
  ["Schema Drill: Collaborative Project Product", "produce a defensible schema from requirements through queries, constraints, indexes, and evolution", "end-to-end schema reasoning", "presenting an ER diagram without workload evidence", "The product has organizations, projects, memberships, tasks, comments, labels, audit history, and tenant isolation.", "Deliver an access-pattern table, ER sketch, DDL outline, three critical indexes, and one safe future migration.", "ddia", "schema-design-runbook"],
  ["Pages, Locality, and the Cost of a Query", "predict query cost from pages touched, random access, sequential access, and network round trips", "minimizing expensive work", "equating concise SQL with cheap execution", "Fetching 100 adjacent rows can be cheaper than 100 point reads because locality and round trips dominate.", "For three endpoint queries, estimate rows examined, pages touched, result bytes, and client round trips.", "explain", "query-tuning-runbook"],
  ["B-Trees and Composite Indexes", "design a composite B-tree from equality, range, ordering, and selectivity requirements", "index column order from predicates", "creating one single-column index per filter", "An index on tenant_id, status, created_at supports one tenant's pending jobs ordered oldest first.", "Design indexes for three feed queries. For each, state usable prefixes and the write/storage cost.", "indexes", "query-tuning-runbook"],
  ["Covering, Partial, Expression, GIN, and BRIN Indexes", "choose a specialized index only when its operator and workload match", "operator-to-index alignment", "indexing every column defensively", "A partial index covers active rows; GIN serves containment; BRIN summarizes naturally ordered append-only pages.", "Match six query shapes to B-tree, covering, partial, expression, GIN, BRIN, or no index.", "indexes", "query-tuning-runbook"],
  ["Read a Query Plan with EXPLAIN", "read a plan from leaves upward and compare estimated versus actual work", "runtime evidence from plans", "optimizing from query text alone", "A nested loop is fine for ten outer rows and disastrous for ten million; actual row counts reveal which world exists.", "Annotate a plan with scan type, join strategy, estimates, actual rows, loops, sort, and biggest evidence gap.", "explain", "query-tuning-runbook"],
  ["Statistics, Cardinality, and Planner Mistakes", "recognize cardinality misestimation and repair the evidence before forcing a plan", "accurate data distribution evidence", "treating the optimizer as random or infallible", "Correlated country and postal-code predicates fool independent selectivity estimates until extended statistics describe them.", "Given estimated and actual row counts, form three hypotheses and choose the cheapest discriminating measurement.", "stats", "query-tuning-runbook"],
  ["Pagination, Batching, and Large Result Sets", "choose keyset pagination and bounded batches that remain stable at scale", "monotonic cursors and bounded work", "using deep OFFSET pages or unbounded IN lists", "A feed cursor uses created_at plus id, preserving a total order while new rows arrive.", "Design stable pagination for duplicate timestamps and a resumable backfill over 200 million rows.", "queries", "query-tuning-runbook"],
  ["ORMs, N+1 Queries, and Connection Pools", "reason across application, driver, pool, transaction, and database boundaries", "bounded round trips and connections", "assuming an ORM removes database behavior", "Rendering 100 orders triggers 101 queries while an oversized pool turns traffic into database contention.", "Instrument an endpoint mentally: count queries, bytes, connections, transaction time, and cancellation behavior.", "monitor", "query-tuning-runbook"],
  ["Performance Drill: Diagnose a Slow Endpoint", "move from symptom to evidence, hypothesis, experiment, and verified repair", "a measurement-driven diagnosis loop", "adding an index before locating the time", "A p99 regression could be pool wait, lock wait, bad cardinality, I/O, result volume, or application fanout.", "Use the tuning runbook to rank hypotheses, request evidence, propose one reversible change, and define success.", "explain", "query-tuning-runbook"],
  ["ACID as Product Behavior", "translate atomicity, consistency, isolation, and durability into user-visible guarantees", "explicit business invariants", "reciting ACID without naming failure behavior", "A transfer never exposes debit without credit, preserves balance rules, isolates concurrent changes, and survives acknowledgment.", "Write the user-visible promise for checkout, then map each part to transaction and recovery behavior.", "mvcc", "transaction-runbook"],
  ["Isolation Levels and Anomalies", "identify dirty reads, nonrepeatable reads, phantoms, lost updates, and write skew", "anomaly-driven isolation choice", "choosing serializable everywhere or nowhere", "Two doctors independently go off call after each snapshot still shows the other doctor available.", "For inventory, quotas, and scheduling, name the invariant, construct a race, and choose a control.", "mvcc", "transaction-runbook"],
  ["MVCC and Snapshots", "explain how row versions let readers and writers overlap and why cleanup matters", "snapshot visibility", "assuming readers always see the newest committed row", "A long transaction keeps old tuple versions visible, delaying cleanup and increasing table/index bloat.", "Trace two transactions through update, snapshot read, commit, and vacuum eligibility.", "mvcc", "transaction-runbook"],
  ["Locks, Contention, and Deadlocks", "keep lock scope and duration small while handling deadlocks as expected concurrency", "consistent lock ordering", "holding transactions open across network calls", "Two transfers lock accounts in opposite order; the database aborts one cycle participant.", "Define lock order, timeout, retry, and observability for a batch that updates shared accounts.", "locks", "transaction-runbook"],
  ["Idempotency, Uniqueness, and Safe Retries", "make repeated requests converge on one durable effect", "a durable idempotency identity", "checking then inserting without an atomic constraint", "A payment request key maps to one normalized request and stored response inside the same authoritative transaction.", "Design idempotency for job creation, including key scope, payload mismatch, expiry, and concurrent duplicates.", "ddl", "transaction-runbook"],
  ["Multi-Step Workflows and the Transactional Outbox", "atomically record local state and an event, then deliver downstream effects idempotently", "state plus outbox in one commit", "dual-writing the database and message broker", "Order creation inserts both the order and outbox event; CDC publishes later; consumers deduplicate by event ID.", "Design the outbox, relay, consumer, retries, ordering key, and reconciliation path for subscription changes.", "debezium", "transaction-runbook"],
  ["Concurrency Drill: Inventory and Payments", "defend invariants under duplicate, delayed, reordered, and concurrent work", "correctness under adversarial timing", "testing only the happy sequential path", "A checkout reserves limited inventory, authorizes payment, expires holds, and handles duplicate callbacks.", "Draw five races, select database controls, state retry behavior, and write reconciliation queries.", "mvcc", "transaction-runbook"],
  ["Workload and Capacity Estimation", "turn traffic, row size, retention, indexes, and growth into a capacity envelope", "order-of-magnitude workload math", "sizing from current table bytes alone", "Ten thousand writes per second multiply through WAL, indexes, replicas, backups, and retained history.", "Estimate storage, read/write IOPS, bandwidth, connections, and headroom for one year of event ingestion.", "ddia", "operations-runbook"],
  ["Replication and Read Scaling", "select synchronous or asynchronous replicas from loss, latency, and freshness requirements", "named replica semantics", "sending read-after-write traffic to lagging replicas", "A user updates a profile then reads from a replica that has not replayed the write.", "Route five read classes across primary and replicas; define acceptable lag and fallback behavior.", "ha", "operations-runbook"],
  ["Backups, Restore, and Point-in-Time Recovery", "design recovery around tested RPO and RTO rather than backup existence", "restore drills with measured objectives", "equating replication with backup", "A bad migration replicates instantly; a base backup plus archived WAL restores to the second before it ran.", "Define RPO, RTO, backup cadence, retention, encryption, restore test, and evidence for a payments database.", "backup", "migration-runbook"],
  ["High Availability and Failover", "reason through detection, fencing, promotion, client reconnection, and data reconciliation", "a complete failover protocol", "treating automatic promotion as the whole solution", "A partition can leave an old primary accepting writes unless fencing prevents split brain.", "Write a failover timeline with thresholds, lost-write bounds, DNS/connection behavior, and rollback criteria.", "ha", "operations-runbook"],
  ["Table Partitioning and Retention", "use partitioning for pruning, lifecycle, and operations without confusing it with indexing", "partition boundaries from workload", "creating thousands of tiny partitions or expecting every query to accelerate", "Monthly event partitions let retention drop old data as metadata instead of deleting billions of rows.", "Choose a partition key and interval for telemetry; test pruning, uniqueness, late arrivals, and retention.", "partition", "operations-runbook"],
  ["Sharding and Routing", "design shard keys, routing, rebalancing, and cross-shard behavior from access patterns", "stable, balanced routing keys", "sharding early or choosing a hot sequential key", "Tenant-based shards localize most queries but require a strategy for giant tenants and global analytics.", "Compare hash, range, directory, and tenant routing for a SaaS product; plan resharding before launch.", "ddia", "datastore-decision-matrix"],
  ["Safe Migrations and Online Backfills", "evolve schemas with expand, migrate, verify, contract, and rollback-compatible releases", "compatibility across deploy versions", "renaming or rewriting a hot table in one step", "A nullable column ships first, dual writes begin, a resumable backfill runs, reads switch, then constraints tighten.", "Plan a zero-downtime type change with checkpoints, throttling, validation, and rollback.", "ddl", "migration-runbook"],
  ["Database Observability and Capacity Signals", "connect user latency to query, wait, cache, replication, storage, and saturation evidence", "service-level plus database evidence", "monitoring CPU alone", "High latency with low CPU may be lock waits, pool starvation, I/O latency, replica conflict, or downstream cancellation.", "Build a dashboard and alert set for latency, throughput, errors, saturation, lag, locks, bloat, and recovery risk.", "monitor", "operations-runbook"],
  ["Production Drill: Lead a Database Incident", "stabilize, investigate, communicate, recover, and prevent recurrence without compounding damage", "safe incident sequencing", "making irreversible changes under uncertainty", "A release increases p99, replica lag grows, connections saturate, and an index build is already running.", "Produce a timeline: declare, freeze, measure, mitigate, verify, communicate, recover, and capture follow-ups.", "monitor", "operations-runbook"],
  ["Choose SQL, NoSQL, or Both", "choose a store from invariants, access patterns, scale shape, operability, and evolution", "requirements before product names", "using NoSQL as a synonym for scale", "PostgreSQL owns orders while Redis caches sessions and search serves derived discovery queries.", "Evaluate a social feed, ledger, catalog, telemetry stream, and knowledge graph with the decision matrix.", "ddia", "datastore-decision-matrix"],
  ["Key-Value and In-Memory Systems with Redis", "match keys, native data structures, TTL, eviction, persistence, and clustering to the workload", "key lifecycle and loss semantics", "treating Redis as a magically durable dictionary", "A rate limiter uses atomic counters and TTLs; session durability requirements determine whether cache loss is acceptable.", "Design keys and failure behavior for sessions, leaderboards, locks, and cached objects; name hot-key risks.", "redis", "schema-pattern-catalog"],
  ["Document Patterns with MongoDB: Embed, Reference, Bucket, and Version", "shape documents around atomic aggregates and bounded read patterns", "data accessed together stored together", "embedding unbounded arrays or copying volatile facts everywhere", "A product embeds bounded current attributes, references sellers, buckets measurements, and versions evolving document shapes.", "Model a catalog and review system; justify every embed/reference boundary and growth limit.", "mongo", "schema-pattern-catalog"],
  ["DynamoDB and Cassandra Patterns: Item Collections and Query Tables", "design partition and sort keys from exact queries, distribution, order, and size", "one bounded partition path per query", "scanning or inventing access patterns after schema creation", "Conversation ID distributes messages while timestamp orders them; alternate queries get explicit secondary indexes or tables.", "Create an access-pattern matrix and key design for chat, including hot conversations and retention.", "dynamo", "schema-pattern-catalog"],
  ["Search Indexes and Elasticsearch", "treat search as a derived, relevance-oriented read model with explicit freshness", "rebuildable search projections", "making a search index the transactional authority", "A product update commits in the database, then CDC updates an inverted index that may lag briefly.", "Define mapping, shard key, update flow, reindex plan, freshness SLO, and source-of-truth reconciliation.", "elastic", "datastore-decision-matrix"],
  ["Graph and Time-Series Workloads", "recognize when traversal shape or time-window operations justify a specialized model", "native workload shape", "choosing a specialty store for a single feature", "Fraud-ring traversal favors edges; metrics favor append, compression, retention, tags, and time windows.", "Compare relational, graph, and time-series designs for dependencies and telemetry. State the crossover point.", "ddia", "datastore-decision-matrix"],
  ["Vector Search for Retrieval Systems", "balance exactness, approximate recall, filtering, updates, and operational simplicity", "measured recall-latency tradeoffs", "treating vector similarity as authorization or truth", "PostgreSQL plus pgvector may win early; HNSW improves latency but filtering and recall require evaluation.", "Design tenant-safe retrieval with metadata filters, evaluation queries, index choice, freshness, and fallback.", "pgvector", "datastore-decision-matrix"],
  ["Polyglot Persistence Design Drill", "combine authoritative and derived stores without ambiguous ownership or unsafe dual writes", "one owner per fact", "adding stores without propagation and rebuild plans", "A marketplace uses PostgreSQL for orders, Redis for cache, search for discovery, Kafka for changes, and BigQuery for analytics.", "Draw ownership, propagation, consistency, failure, replay, reconciliation, retention, and deletion across five stores.", "ddia", "datastore-decision-matrix"],
  ["OLTP, OLAP, and Workload Isolation", "separate point transactions from broad analytical scans while preserving trustworthy data flow", "workload isolation by purpose", "running unbounded analytics on the primary", "CDC moves operational changes into analytical storage whose compute can scale independently.", "Classify ten workloads, place each, set freshness needs, and decide whether a replica is enough.", "bigquery", "data-pipeline-runbook"],
  ["Analytical Schema Patterns: Facts, Dimensions, Grain, and History", "declare fact grain and model dimensions, snapshots, and changing history for consistent metrics", "grain before columns", "mixing events, snapshots, and entities in one fact table", "Order-line facts join customer and product dimensions; type-2 history preserves attributes as they were at purchase.", "Model revenue and retention with fact grain, dimensions, conformed keys, late data, and history strategy.", "dbt", "schema-pattern-catalog"],
  ["Columnar Storage, Partitioning, and Clustering", "predict analytical cost from columns read, partitions scanned, clustering, and bytes processed", "prune data before compute", "copying OLTP indexes and row layouts into OLAP", "A date partition removes years; clustering by tenant and event type prunes blocks inside the selected dates.", "Design a query-efficient event table for common filters, including skew, late arrivals, and cost controls.", "bigquery", "data-pipeline-runbook"],
  ["Batch Pipelines, Idempotency, and Backfills", "build rerunnable transformations with checkpoints, atomic publication, and data validation", "deterministic, resumable units of work", "assuming a scheduled job runs exactly once", "A daily partition rebuild writes to staging, validates counts and invariants, then atomically replaces the published partition.", "Design a backfill that can stop, resume, retry, coexist with live data, and prove completeness.", "ddia", "data-pipeline-runbook"],
  ["Event Logs and Streaming with Kafka", "design topics, keys, partitions, consumer groups, ordering, retention, and replay", "partition key defines order and scale", "promising global order or exactly-once business effects", "Order ID as key preserves per-order sequence while consumers scale across partitions and deduplicate effects.", "Design a payment-event topic and consumers; state schema, key, retention, lag SLO, replay, and poison-event handling.", "kafka", "data-pipeline-runbook"],
  ["Change Data Capture and Data Contracts", "propagate committed changes through versioned, owned, observable contracts", "log-based capture plus compatibility", "reading mutable tables as undocumented public APIs", "Debezium reads WAL, emits versioned records, and consumers monitor lag and handle schema evolution.", "Define ownership, envelope, compatibility, deletion, replay, snapshot, and failure handling for customer CDC.", "debezium", "data-pipeline-runbook"],
  ["Data Quality, Lineage, Governance, and Privacy", "turn trust, ownership, lineage, access, retention, and deletion into enforceable controls", "quality and governance as system behavior", "adding dashboards after untrusted data spreads", "A metric has an owner, contract tests, source lineage, freshness SLO, classification, access policy, and deletion propagation.", "Create a control sheet for one sensitive dataset from collection through analytical consumption and deletion.", "bigquery", "data-pipeline-runbook"],
  ["Data-Platform Architecture Drill", "design a right-sized operational-to-analytical path with explicit guarantees and operations", "minimal architecture that meets guarantees", "copying a fashionable platform reference diagram", "Product transactions flow through CDC to a durable log, transformations, governed analytics, and monitored consumers.", "Present requirements, diagram, contracts, scale math, failure modes, backfill, quality, privacy, and cost controls.", "ddia", "data-pipeline-runbook"],
  ["The Datastore Decision Framework", "drive a store decision from correctness, workload, scale, evolution, and operations", "a falsifiable decision record", "feature comparison without workload evidence", "The strongest answer names why the default fails, what the alternative buys, and the new failure modes accepted.", "Use the matrix on five interview prompts and state what new evidence would reverse each decision.", "ddia", "datastore-decision-matrix"],
  ["The Schema and SQL Interview", "clarify requirements, model aloud, write correct SQL, test edge cases, and discuss scale", "visible reasoning with invariants", "silently racing to syntax", "A good solution declares grain, keys, null behavior, duplicates, constraints, indexes, and representative test rows.", "Run a 45-minute marketplace prompt: schema, three SQL queries, edge cases, indexes, and migration question.", "tutorial", "interview-runbook"],
  ["The Data-System Architecture Interview", "structure a data deep dive from requirements through scale, correctness, failure, and operations", "requirements-to-tradeoff narrative", "listing technologies without data flow or guarantees", "A feed design explains authoritative writes, fanout model, indexes, cache, partitions, lag, replay, and hot users.", "Deliver a 45-minute data architecture for messaging, then score yourself against the runbook.", "ddia", "interview-runbook"],
  ["Capstone: Production Product Data Platform", "synthesize schema, SQL, transactions, performance, scale, specialized stores, analytics, and operations", "one coherent evidence-backed architecture", "optimizing components without end-to-end guarantees", "A multi-tenant collaboration product needs OLTP, search, audit history, events, analytics, recovery, and safe evolution.", "Produce the complete design packet and implement a small SQLite/PostgreSQL-flavored slice with tests and query plans.", "ddia", "interview-runbook"],
].map((row, index) => ({
  id: index + 1,
  title: row[0],
  skill: row[1],
  lever: row[2],
  trap: row[3],
  scenario: row[4],
  practice: row[5],
  source: sources[row[6]],
  reference: row[7],
}));

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function slug(value) {
  return value.toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function number(id) {
  return String(id).padStart(2, "0");
}

function phaseFor(id) {
  return phases.find((phase) => id >= phase.range[0] && id <= phase.range[1]);
}

function padOptions(values) {
  const words = values.map((value) => value.trim().split(/\s+/));
  const target = Math.max(...words.map((value) => value.length));
  return words.map((value) => {
    while (value.length < target) value.push("in-practice");
    return value.join(" ");
  });
}

const genericAlternatives = [
  "more application conventions",
  "more vendor feature flags",
  "more infrastructure components",
];

function lessonQuiz(lesson) {
  const previous = lessons[Math.max(0, lesson.id - 2)];
  const next = lessons[Math.min(lessons.length - 1, lesson.id)];
  return [
    {
      prompt: `What is the primary lever in ${lesson.title}?`,
      options: padOptions([lesson.lever, ...genericAlternatives]),
      answer: 0,
      explain: `The lesson's lever is ${lesson.lever}. The other choices may exist, but they do not establish the required behavior.`,
    },
    {
      prompt: `Which approach most directly avoids the failure mode: ${lesson.trap}?`,
      options: padOptions([
        `make ${lesson.lever} explicit`,
        "add another storage product",
        "increase every timeout value",
        "defer every design decision",
      ]),
      answer: 0,
      explain: `Make ${lesson.lever} explicit, then verify it against the scenario. Technology cannot repair an unstated invariant.`,
    },
    {
      prompt: `Spaced review: which earlier idea should remain visible while applying today's lesson?`,
      options: padOptions([
        previous.lever,
        next.trap,
        "the shortest implementation",
        "the newest vendor product",
      ]),
      answer: 0,
      explain: `${previous.title} established ${previous.lever}; retrieval here keeps that idea available while the course interleaves new material.`,
    },
    {
      prompt: "What is the strongest evidence that the design is ready to trust?",
      options: padOptions([
        "measured behavior under edge cases",
        "a polished architecture diagram",
        "a familiar technology name",
        "a large configuration file",
      ]),
      answer: 0,
      explain: "A database design earns trust through observed behavior under representative, boundary, concurrent, and failure cases.",
    },
  ];
}

function codeExample(lesson) {
  if (lesson.id <= 8) {
    return `-- State the grain before the query.
SELECT tenant_id, status, COUNT(*) AS item_count
FROM work_items
WHERE created_at >= :window_start
GROUP BY tenant_id, status
ORDER BY tenant_id, status;`;
  }
  if (lesson.id <= 16) {
    return `CREATE TABLE example_membership (
  tenant_id  bigint NOT NULL,
  user_id    bigint NOT NULL,
  role       text NOT NULL CHECK (role IN ('member', 'admin')),
  joined_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, user_id)
);`;
  }
  if (lesson.id <= 24) {
    return `EXPLAIN (ANALYZE, BUFFERS)
SELECT id, created_at
FROM work_items
WHERE tenant_id = :tenant
  AND status = 'pending'
ORDER BY created_at, id
LIMIT 50;`;
  }
  if (lesson.id <= 31) {
    return `BEGIN;
INSERT INTO idempotency_keys (tenant_id, request_key, request_hash)
VALUES (:tenant, :key, :hash)
ON CONFLICT (tenant_id, request_key) DO NOTHING;
-- Apply the business effect only for the winning request.
COMMIT;`;
  }
  if (lesson.id <= 40) {
    return `-- Verification query belongs beside every operational change.
SELECT state, COUNT(*) AS rows, MAX(updated_at) AS newest
FROM migration_work
GROUP BY state
ORDER BY state;`;
  }
  if (lesson.id <= 48) {
    return `Access pattern:
  actor: authenticated tenant member
  operation: recent items by parent, newest first
  scale: high writes, bounded page reads
  guarantees: tenant isolation; stable order
  key shape: tenant/parent partition + time/id order`;
  }
  if (lesson.id <= 56) {
    return `Data contract:
  grain: one committed business event
  key: aggregate identifier
  ordering: within aggregate only
  compatibility: additive by default
  quality: uniqueness + referential + freshness checks
  replay: idempotent consumer with checkpoint`;
  }
  return `Interview decision:
  requirement -> invariant -> workload -> model
  model -> query/index/key -> scale boundary
  scale boundary -> failure mode -> mitigation
  mitigation -> evidence -> operational ownership`;
}

function flowConfig(lesson) {
  const nodes = [
    { id: "observe", label: "Observe", detail: "requirements and evidence" },
    { id: "model", label: "Model", detail: "shape and invariant" },
    { id: "decide", label: "Decide", detail: lesson.lever },
    { id: "verify", label: "Verify", detail: "edge and failure cases" },
  ];
  const steps = [
    { at: "observe", caption: `Start with the actual workload. ${lesson.scenario}` },
    { at: "model", caption: `Name identity, grain, ownership, ordering, freshness, and the invariant before selecting a mechanism.` },
    { at: "decide", caption: `The decision lever is ${lesson.lever}. It connects the product promise to database behavior.` },
    { at: "verify", risk: "model", caption: `Challenge the design against the recurring trap: ${lesson.trap}. Measure or test the behavior that would distinguish success from a plausible-looking failure.` },
  ];
  return { nodes, steps };
}

function js(value) {
  return JSON.stringify(value, null, 2).replaceAll("</", "<\\/");
}

function renderLesson(lesson) {
  const id = number(lesson.id);
  const filename = `${id}-${slug(lesson.title)}.html`;
  const previous = lessons[lesson.id - 2];
  const next = lessons[lesson.id];
  const phase = phaseFor(lesson.id);
  const quizzes = lessonQuiz(lesson);
  const flow = flowConfig(lesson);
  const prevLink = previous
    ? `<a rel="prev" href="${number(previous.id)}-${slug(previous.title)}.html">← ${number(previous.id)} ${escapeHtml(previous.title)}</a>`
    : `<a rel="prev" href="../00-table_of_contents.html">← Course contents</a>`;
  const nextLink = next
    ? `<a rel="next" href="${number(next.id)}-${slug(next.title)}.html">${number(next.id)} ${escapeHtml(next.title)} →</a>`
    : `<a rel="next" href="../00-table_of_contents.html">Course contents →</a>`;

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escapeHtml(lesson.skill)}">
  <title>Lesson ${id} - ${escapeHtml(lesson.title)}</title>
  <link rel="stylesheet" href="../assets/course.css">
  <link rel="stylesheet" href="../assets/dbviz.css">
  <link rel="stylesheet" href="../../assets/progress.css">
</head>
<body>
<main>
  <span class="kicker">Lesson ${id} · ~25 minutes · Databases · ${escapeHtml(phase.title.split(" · ")[0])}</span>
  <h1>${escapeHtml(lesson.title)}</h1>
  <p class="lede">One skill, learned today: ${escapeHtml(lesson.skill)}.</p>

  <div class="mission">
    <span class="callout-label">Why this matters</span>
    <p>The mission is to design and operate production data systems, not merely recognize terminology. This lesson makes <strong>${escapeHtml(lesson.lever)}</strong> a decision you can apply while building a product or explaining an architecture under interview pressure.</p>
  </div>

  <h2>Begin with the product promise</h2>
  <p>${escapeHtml(lesson.scenario)}</p>
  <p>A database choice is useful only after the promised behavior is concrete. State who performs the action, which fact becomes authoritative, how quickly it must be visible, how much work exists, what can race, and what must remain true during failure. Those statements turn a vague feature into a data-system problem.</p>
  <p>The central lever here is <strong>${escapeHtml(lesson.lever)}</strong>. It narrows the design space and gives you a testable explanation for the schema, query, index, transaction, or component that follows.</p>

  <h2>The reasoning loop</h2>
  <div id="flow"></div>

  <div class="pattern">
    <span class="callout-label">Reusable pattern</span>
    <p><strong>Observe → model → decide → verify.</strong> Begin with workload evidence, name the grain and invariant, apply the smallest mechanism that provides the guarantee, and verify representative plus adversarial cases. This loop works for a single query and for a multi-store platform.</p>
  </div>

  <h2>Make it concrete</h2>
  <pre><code>${escapeHtml(codeExample(lesson))}</code></pre>
  <p>Read the example as an engineering claim, not a magic incantation. Identify which line establishes identity or scope, which line bounds work, and which behavior still depends on deployment context. In an interview, narrating those connections is more valuable than recalling every clause from memory.</p>
  <div class="decision-grid">
    <div><strong>Correctness</strong>Which invariant is authoritative, and what concurrent or partial execution could violate it?</div>
    <div><strong>Performance</strong>How many rows, pages, partitions, bytes, round trips, or downstream effects does the common path touch?</div>
    <div><strong>Evolution</strong>Can old and new application versions coexist while data and contracts change?</div>
    <div><strong>Operations</strong>Which metric, query, restore, replay, or reconciliation procedure proves the system is healthy?</div>
  </div>

  <div class="warning">
    <span class="callout-label">Failure mode to recognize</span>
    <p>${escapeHtml(lesson.trap)}. Say how this would appear in user behavior or production evidence, then identify the earliest layer capable of preventing it.</p>
  </div>

  <h2>Practice with a tight feedback loop</h2>
  <div class="practice">
    <span class="callout-label">Your exercise</span>
    <p>${escapeHtml(lesson.practice)}</p>
    <p><strong>Self-check:</strong> your answer should name the workload, grain or identity, invariant, chosen mechanism, rejected alternative, scale boundary, failure mode, and verification evidence. If any item is absent, revise before comparing technology choices.</p>
  </div>

  <h2>Check yourself</h2>
  <div id="quiz"></div>

  <h2>Keep the durable version</h2>
  <p>Open the <a href="../reference/${lesson.reference}.html">${escapeHtml(lesson.reference.replaceAll("-", " "))}</a> and add one annotation from this exercise. Reference documents compress decisions; the lesson supplies context and retrieval practice.</p>

  <h2>Go deeper</h2>
  <p>Primary source: <a href="${lesson.source[1]}">${escapeHtml(lesson.source[0])}</a>. Read the linked section after attempting the exercise so the source resolves questions you have already made concrete.</p>

  <div class="note lesson-ai-help" data-generated="lesson-ai-help">
    <span class="callout-label">Something Unclear?</span>
    <p class="lesson-ai-context">Use your LLM of choice to critique your reasoning, but keep the product invariant and source evidence authoritative.</p>
    <h3 class="lesson-ai-prompt-label">Prompt your AI</h3>
    <p class="lesson-ai-prompt"><q>Help me practice ${escapeHtml(lesson.title)}. Focus on this decision: ${escapeHtml(lesson.lever)}. Give one production scenario, challenge it with a failure case, then ask one retrieval question.</q></p>
  </div>

  <footer class="lesson-footer">
    <nav class="lesson-nav" aria-label="Lesson navigation">
      <p>${prevLink} · <a href="../00-table_of_contents.html">Table of contents</a> · ${nextLink}</p>
    </nav>
    <p class="authorship">Authored by: Abineet Singh | July 2026</p>
  </footer>
</main>
<script src="../assets/quiz.js"></script>
<script src="../assets/dbviz.js"></script>
<script>
renderDataFlow("flow", ${js(flow)});
renderQuiz("quiz", ${js(quizzes)});
</script>
<script src="../../assets/progress-data.js"></script>
<script src="../../assets/progress.js"></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(lessonDir, filename), html);
  return { ...lesson, filename };
}

const rendered = lessons.map(renderLesson);

function tocHtml() {
  const sections = phases.map((phase) => {
    const items = rendered
      .filter((lesson) => lesson.id >= phase.range[0] && lesson.id <= phase.range[1])
      .map((lesson) => `<li><a href="lessons/${lesson.filename}"><span class="toc-number">${number(lesson.id)}</span><span>${escapeHtml(lesson.title)}</span></a></li>`)
      .join("\n        ");
    return `<section class="toc-phase"><h2>${escapeHtml(phase.title)}</h2>
      <ol>
        ${items}
      </ol>
    </section>`;
  }).join("\n");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="A 60-lesson course on SQL, schema design, performance, transactions, scaling, NoSQL, and applied data engineering.">
  <title>Production Databases & Data Systems</title>
  <link rel="stylesheet" href="assets/course.css">
  <link rel="stylesheet" href="../assets/progress.css">
</head>
<body>
<main>
  <span class="kicker">Course · 60 lessons · 8 phases</span>
  <h1>Production Databases &amp; Data Systems</h1>
  <p class="lede">From SQL and schema patterns to high-throughput operational systems, practical data engineering, and backend/platform interviews.</p>
  <div class="mission"><span class="callout-label">Course outcome</span>
    <p>Design, query, scale, evolve, recover, and defend the data layer behind a production product. PostgreSQL is the concrete default; NoSQL, search, vector, streaming, and analytical systems enter when a named workload justifies them.</p>
  </div>
  <p><a href="../index.html">← All courses</a> · <a href="reference/schema-pattern-catalog.html">Schema pattern catalog</a> · <a href="reference/interview-runbook.html">Interview runbook</a></p>
  <div class="book-toc">${sections}</div>
  <footer class="lesson-footer"><p class="authorship">Authored by: Abineet Singh | July 2026</p></footer>
</main>
<script src="../assets/progress-data.js"></script>
<script src="../assets/progress.js"></script>
</body>
</html>`;
}

fs.writeFileSync(path.join(root, "00-table_of_contents.html"), tocHtml());

console.log(`Built ${rendered.length} database lessons and table of contents.`);
