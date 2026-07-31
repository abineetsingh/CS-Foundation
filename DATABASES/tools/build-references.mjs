import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "reference");
fs.mkdirSync(output, { recursive: true });

const documents = [
  {
    slug: "glossary",
    title: "Database & Data Systems Glossary",
    lede: "Stable language for reasoning across the entire course.",
    sections: [
      ["Core model", [
        ["Grain", "What exactly one row, document, item, or event represents."],
        ["Entity", "A thing with durable identity independent of its current attributes."],
        ["Relation", "A set of tuples under the relational model; implemented as a table in common SQL systems."],
        ["Primary key", "The candidate key selected as the row's canonical database identity."],
        ["Foreign key", "A database-enforced reference from child values to a candidate key in a parent relation."],
        ["Constraint", "A rule the authoritative database rejects when a write would make it false."],
        ["Access pattern", "A named read or write with actor, predicates, order, volume, latency, and consistency needs."],
      ]],
      ["Correctness and concurrency", [
        ["Transaction", "A unit whose operations commit or abort together under declared isolation and durability."],
        ["Invariant", "A property that must remain true across every allowed state transition."],
        ["MVCC", "Multi-version concurrency control: readers select visible row versions from a snapshot."],
        ["Isolation", "The contract governing which concurrent effects a transaction may observe."],
        ["Idempotency", "Repeated execution with the same identity converges on one durable business effect."],
        ["Linearizability", "Operations appear to take effect atomically between invocation and response."],
        ["Eventual consistency", "Replicas converge when updates stop, without promising immediate agreement."],
      ]],
      ["Performance and scale", [
        ["Selectivity", "The fraction of rows a predicate matches."],
        ["Cardinality", "The count of rows or distinct values at a plan stage; estimates drive plan selection."],
        ["Working set", "The actively accessed portion of data whose fit in memory strongly affects latency."],
        ["Replication", "Maintaining copies of data for availability, durability, geography, or read capacity."],
        ["Partitioning", "Dividing one logical dataset into subsets by a rule."],
        ["Sharding", "Partitioning data across independently serving database nodes or clusters."],
        ["Hot key", "A key or range receiving disproportionate load and limiting horizontal scale."],
      ]],
      ["Data movement", [
        ["System of record", "The authoritative owner whose committed state decides truth for a fact."],
        ["Derived view", "A rebuildable representation optimized for a read, such as cache, search index, or aggregate."],
        ["WAL", "Write-ahead log: durable change records written before modified data pages."],
        ["CDC", "Change data capture: converting committed database-log changes into downstream records."],
        ["Event log", "An ordered append-only sequence retained for consumption and replay."],
        ["Data contract", "An owned, versioned agreement about schema, semantics, quality, and compatibility."],
        ["Lineage", "Traceable provenance from a data product back through transformations to its sources."],
      ]],
    ],
  },
  {
    slug: "sql-cheatsheet",
    title: "Production SQL Cheatsheet",
    lede: "A question-to-query checklist plus PostgreSQL-flavored syntax.",
    sections: [
      ["Before typing", [
        ["1. State the grain", "Finish: “one result row represents …”"],
        ["2. Define the population", "Which rows qualify, over what time window, and under whose tenant or authorization scope?"],
        ["3. Name duplicate behavior", "Can joins multiply rows? Is DISTINCT repairing a mistake or expressing the question?"],
        ["4. Define null behavior", "Does missing mean unknown, not applicable, not yet observed, or absent relationship?"],
        ["5. Define order", "A LIMIT needs deterministic ORDER BY, usually with a unique tie-breaker."],
      ]],
      ["Query skeletons", [
        ["Latest row per parent", "<code>row_number() OVER (PARTITION BY parent_id ORDER BY happened_at DESC, id DESC)</code>, then keep rank 1."],
        ["Conditional aggregate", "<code>COUNT(*) FILTER (WHERE status = 'paid')</code> keeps population and condition visible."],
        ["Anti-join", "<code>WHERE NOT EXISTS (SELECT 1 FROM child c WHERE c.parent_id = p.id)</code> asks for parents with no match."],
        ["Running total", "<code>SUM(amount) OVER (PARTITION BY account_id ORDER BY happened_at, id)</code> preserves event rows."],
        ["Keyset page", "<code>WHERE (created_at, id) &lt; (:cursor_time, :cursor_id) ORDER BY created_at DESC, id DESC LIMIT :n</code>."],
        ["Upsert", "<code>INSERT ... ON CONFLICT (key) DO UPDATE ... RETURNING ...</code>; define whether different retry payloads are legal."],
      ]],
      ["Mutation safety", [
        ["Scope", "Use tenant and object identity in the authoritative statement, not only a preceding lookup."],
        ["Concurrency", "Prefer an atomic constraint or guarded update over check-then-act."],
        ["Evidence", "Use RETURNING, affected-row counts, and postcondition queries."],
        ["Transaction", "Group only operations that share one invariant; avoid network calls while holding it open."],
        ["Rollback", "Know whether the change is reversible before running it against production data."],
      ]],
    ],
  },
  {
    slug: "schema-design-runbook",
    title: "Schema Design Runbook",
    lede: "From product requirements to schema, representative queries, constraints, and evolution.",
    sections: [
      ["1 · Inventory the workload", [
        ["Reads", "Name actor, predicates, join/traversal, ordering, page size, frequency, latency, and freshness."],
        ["Writes", "Name transition, batch size, conflicts, retries, ordering, and required atomic scope."],
        ["Scale", "Estimate entity count, growth, row/document size, read/write QPS, skew, and retention."],
        ["Invariants", "Write each rule as a statement that must remain true under concurrency and failure."],
      ]],
      ["2 · Model meaning", [
        ["Identity", "Choose stable internal identity separately from mutable display attributes and public references."],
        ["Grain", "Declare one-row meaning for every table and one-event meaning for every stream."],
        ["Relationships", "Name cardinality, optionality, ownership, lifecycle, and delete behavior."],
        ["Fact ownership", "Give each authoritative fact one write owner and one canonical location."],
      ]],
      ["3 · Encode behavior", [
        ["Types", "Choose semantic types for money, time, identifiers, state, and structured values."],
        ["Constraints", "Use not-null, check, unique, foreign-key, exclusion, or trigger controls at the authoritative boundary."],
        ["Queries", "Write representative reads and writes before finalizing indexes or NoSQL keys."],
        ["Indexes", "Start with critical queries; account for equality, range, order, included columns, and write amplification."],
      ]],
      ["4 · Stress and evolve", [
        ["Races", "Run duplicate, concurrent, delayed, reordered, partial, and retried cases."],
        ["Growth", "Look for unbounded arrays, hot partitions, deep offsets, global indexes, and retention cost."],
        ["Evolution", "Plan expand/migrate/contract, mixed-version compatibility, backfill, validation, and rollback."],
        ["Operations", "Define monitoring, backup/restore, reconciliation, ownership, and a capacity threshold."],
      ]],
    ],
  },
  {
    slug: "schema-pattern-catalog",
    title: "Schema Design Pattern Catalog",
    lede: "Choose patterns from forces and invariants, not from familiarity.",
    sections: [
      ["Relational patterns", [
        ["Association entity", "Use for many-to-many relationships, especially when the relationship has role, state, provenance, or time. Composite uniqueness protects identity."],
        ["Adjacency list", "Store parent_id for ordinary trees. Add recursive queries, path caches, closure tables, or materialized paths only when traversal evidence justifies them."],
        ["State plus append-only history", "Keep current state for fast reads and immutable transitions for audit/reconstruction. Commit both atomically."],
        ["Ledger entries", "Represent value movement as balanced immutable entries; derive balances and reconcile. Do not overwrite financial history."],
        ["Effective-dated rows", "Use valid_from/valid_to or ranges when the business asks what was true at a past time. Prevent overlapping validity where required."],
        ["Soft deletion", "Use only when restore, audit, sync, or legal workflow needs it. Define uniqueness, cascading, query defaults, and eventual physical purge."],
        ["Materialized read model", "Precompute an expensive read when freshness and rebuild behavior are explicit. The source remains authoritative."],
        ["Subtype tables", "Keep shared identity in a base table and subtype-specific required fields in one-to-one child tables when variants have meaningfully different schemas."],
      ]],
      ["Relational anti-patterns", [
        ["EAV by default", "Entity-attribute-value trades schema evolution for weak types, difficult constraints, awkward queries, and hidden semantics. Reserve it for truly user-defined sparse attributes."],
        ["Universal JSON blob", "Useful at boundaries or for bounded flexible attributes; harmful when authoritative fields need relational constraints, joins, indexing, or independent updates."],
        ["Polymorphic foreign key", "A type plus object_id cannot use an ordinary foreign key. Prefer explicit association tables or a shared parent when integrity matters."],
        ["One giant nullable table", "Different subtypes with many unrelated nullable fields weaken invariants and make lifecycle ambiguous."],
        ["Premature counters", "Derived counters drift under retries and missed updates. Establish atomic update or rebuild/reconciliation before trusting them."],
      ]],
      ["Document patterns", [
        ["Embed bounded aggregates", "Store data together when it is read and atomically changed together and growth has a known bound."],
        ["Reference independent entities", "Reference when lifecycle, write frequency, fanout, size, or reuse makes copying unsafe."],
        ["Bucket", "Group time-series or event values into bounded time/count buckets to reduce document overhead and control growth."],
        ["Schema version", "Tag document versions and support tolerant reads plus controlled migration; flexibility does not remove contracts."],
        ["Extended reference", "Copy a small stable display subset while retaining authoritative reference; define propagation and tolerated staleness."],
      ]],
      ["Dynamo/wide-column patterns", [
        ["Item collection", "Co-locate related items under one partition key and order/query them with sort-key prefixes."],
        ["Query table", "Denormalize one table or index per critical access pattern; writes maintain multiple projections."],
        ["Write sharding", "Add a bounded shard suffix to distribute a hot logical key, accepting read fanout and aggregation."],
        ["Sparse secondary index", "Index only items carrying the indexed attribute, creating a focused materialized view."],
        ["Hierarchical sort key", "Encode ordered path components in a sort key for bounded prefix queries; document the grammar as a contract."],
      ]],
      ["Analytical patterns", [
        ["Transaction fact", "One row per business event at declared grain, with measures and dimension keys."],
        ["Periodic snapshot", "One row per entity per interval for state-over-time analysis; storage grows predictably."],
        ["Accumulating snapshot", "One row per workflow updated as milestones occur; useful for cycle time, but mutations and late events need care."],
        ["Conformed dimension", "Shared definitions and keys let facts across domains produce compatible metrics."],
        ["Slowly changing dimension type 2", "Create a new effective-dated version when attributes change so historical facts retain historical context."],
      ]],
    ],
  },
  {
    slug: "query-tuning-runbook",
    title: "Query Tuning Runbook",
    lede: "Diagnose latency with evidence before changing schema or configuration.",
    sections: [
      ["Locate the time", [
        ["End to end", "Separate queue/pool wait, connection setup, lock wait, database execution, result transfer, hydration, and application work."],
        ["Workload", "Capture normalized query, parameters shape, frequency, p50/p95/p99, rows returned, and change timeline."],
        ["Plan", "Use EXPLAIN; use ANALYZE only when executing the statement is safe. Read leaves upward and multiply rows by loops."],
      ]],
      ["Interpret evidence", [
        ["Estimate error", "Compare estimated and actual rows at each node; the earliest large divergence often explains a poor plan."],
        ["Access", "Check sequential/index scans, heap fetches, filter removals, buffers, reads, and temporary spill."],
        ["Join", "Evaluate outer row count, inner lookup cost, hash size, merge ordering, and repeated loops."],
        ["Sort/aggregate", "Check rows, width, memory, spill, grouping cardinality, and whether an index provides order."],
        ["Concurrency", "Inspect lock waits, active/idle transactions, pool saturation, cancellations, and replica conflicts."],
      ]],
      ["Change one lever", [
        ["Query", "Reduce result shape, bound work, remove fanout, use stable pagination, or express predicates clearly."],
        ["Index", "Match operator, equality/range/order, selectivity, included data, and write/storage budget."],
        ["Statistics", "Refresh or extend statistics when distributions or correlations invalidate estimates."],
        ["Model", "Precompute or denormalize only with an update, freshness, rebuild, and reconciliation plan."],
        ["Resources", "Increase capacity only after identifying the saturated resource and its scaling behavior."],
      ]],
      ["Verify", [
        ["Representative data", "Test realistic distribution, cardinality, cache state, concurrency, and parameters."],
        ["Regression", "Measure latency, work, throughput, write amplification, and plan stability before and after."],
        ["Rollout", "Use a reversible, observable rollout with thresholds and rollback criteria."],
      ]],
    ],
  },
  {
    slug: "transaction-runbook",
    title: "Transactions & Concurrency Runbook",
    lede: "Design the race before choosing the isolation or locking mechanism.",
    sections: [
      ["Invariant first", [
        ["State the rule", "Examples: balance never falls below zero; one active subscription per customer; at least one doctor remains on call."],
        ["Construct two actors", "Write the reads and writes of each concurrent transaction and interleave them adversarially."],
        ["Name the anomaly", "Lost update, write skew, duplicate creation, stale decision, phantom, or ordering violation."],
      ]],
      ["Choose a control", [
        ["Atomic statement", "Prefer one guarded mutation when it can encode the transition."],
        ["Constraint", "Unique/check/exclusion/foreign-key constraints make invalid commits lose the race."],
        ["Row lock", "Lock authoritative rows in a consistent order and keep the transaction short."],
        ["Serializable", "Use when predicate-level invariants are complex; handle serialization failures as normal retries."],
        ["Advisory/application lock", "Use only with clearly scoped identity, ownership, timeout, and failure behavior."],
      ]],
      ["Retry safely", [
        ["Idempotency key", "Scope it, bind it to normalized request content, persist outcome, and reject mismatched reuse."],
        ["Deadlock/serialization retry", "Use bounded jittered retries around the entire transaction, not from its middle."],
        ["External effects", "Use an outbox, saga, or compensating/reconciliation workflow rather than holding a database transaction over the network."],
      ]],
    ],
  },
  {
    slug: "operations-runbook",
    title: "Database Operations Runbook",
    lede: "The minimum evidence and procedures behind a production database.",
    sections: [
      ["Service health", [
        ["User signals", "Availability, p50/p95/p99 latency, error classes, and affected operations."],
        ["Workload", "Transactions/queries per second, rows, bytes, connection demand, and query mix."],
        ["Waits", "Locks, I/O, CPU scheduling, pool queue, WAL flush, checkpoints, and replication."],
        ["Capacity", "CPU, memory/working set, storage latency/space, WAL growth, table/index growth, and headroom."],
      ]],
      ["Durability and recovery", [
        ["RPO", "Maximum tolerable committed data loss, measured from real backup/archive/replication state."],
        ["RTO", "Maximum tolerable recovery time, measured by restore and failover drills."],
        ["Backup", "Encrypted, retained, access-controlled, monitored, and independent of the failure domain."],
        ["Restore", "Automated enough to rehearse; validates data, users, extensions, keys, and application compatibility."],
      ]],
      ["Incident sequence", [
        ["Stabilize", "Declare scope, stop compounding changes, preserve evidence, shed optional work, and protect recovery."],
        ["Diagnose", "Build timeline, compare healthy baseline, rank hypotheses, and make one discriminating check at a time."],
        ["Mitigate", "Prefer reversible reductions: rollback, traffic shaping, query kill, feature disable, or capacity relief."],
        ["Recover", "Verify user behavior and data invariants, not just green infrastructure."],
        ["Learn", "Separate trigger, root cause, contributing conditions, detection gaps, and prevention/mitigation work."],
      ]],
    ],
  },
  {
    slug: "migration-runbook",
    title: "Online Migration & Backfill Runbook",
    lede: "Expand, migrate, verify, contract; keep every intermediate version safe.",
    sections: [
      ["Plan", [
        ["Compatibility", "List old/new readers and writers across rollback and staggered deployment windows."],
        ["Cost", "Estimate rows, bytes, WAL, replica lag, locks, index build, and cache/downstream effects."],
        ["Checkpoint", "Choose monotonic resumable batches with durable progress and idempotent updates."],
        ["Success", "Define row counts, checksums, invariant queries, error rate, latency, and completion evidence."],
      ]],
      ["Execute", [
        ["Expand", "Add compatible schema first: nullable column/table/index or new event field."],
        ["Dual behavior", "Write or read both paths only when ownership and mismatch observability are explicit."],
        ["Backfill", "Throttle bounded batches; pause on lag, latency, lock, or error thresholds."],
        ["Verify", "Compare source and target continuously and sample semantic edge cases."],
        ["Contract", "Remove old behavior only after every consumer is migrated and rollback no longer requires it."],
      ]],
      ["Recover", [
        ["Pause", "A resumable backfill should stop safely without leaving ambiguous partial batches."],
        ["Rollback", "Know which application and schema versions remain compatible and which data transformation is irreversible."],
        ["Reconcile", "Retain a query or job that detects and repairs missed or divergent rows."],
      ]],
    ],
  },
  {
    slug: "datastore-decision-matrix",
    title: "Datastore Decision Matrix",
    lede: "Start with PostgreSQL; move or add a store for a named reason and accept its new bill.",
    sections: [
      ["Decision questions", [
        ["Correctness", "Which operations need atomicity, constraints, joins, ordering, read-your-writes, or multi-row invariants?"],
        ["Access", "Point lookup, bounded range, ad-hoc relation, traversal, full text, similarity, aggregation, or append/replay?"],
        ["Scale shape", "Read/write rate, item size, growth, skew, hot keys, geography, retention, and burst behavior?"],
        ["Evolution", "How often do schema, access patterns, indexes, and consumers change?"],
        ["Operations", "Who owns backup, failover, resharding, upgrades, cost, observability, and incident response?"],
      ]],
      ["Store fit", [
        ["Relational", "Default for transactions, constraints, joins, ad-hoc questions, and evolving products. Scale with indexes, cache, replicas, partitioning, then sharding when evidence demands it."],
        ["Key-value", "Excellent for known get/put access by stable key, TTL, and massive partitionable scale. Weak for unplanned queries and cross-key invariants."],
        ["Document", "Fits bounded aggregates with varied nested shape read together. Watch unbounded growth, copied facts, and relationship-heavy workflows."],
        ["Wide-column", "Fits high write throughput and bounded ordered reads within known partitions. Schema is query-driven; hot/large partitions are existential."],
        ["Search", "Fits text relevance and filtered discovery as a derived read model. Define lag, reindex, mapping evolution, and reconciliation."],
        ["Graph", "Fits repeated variable-depth traversal over richly connected data. Validate that ordinary joins or precomputed edges are insufficient."],
        ["Time series", "Fits timestamp-ordered append, rollups, retention, compression, and time windows. Separate high-cardinality tag risk from value volume."],
        ["Vector", "Fits similarity retrieval. Evaluate exact/ANN recall, filtering, updates, tenant authorization, cost, and whether the primary database is sufficient."],
        ["Analytical", "Fits broad scans and aggregates over columnar/history-oriented data. Isolate it from OLTP and define freshness/contracts."],
      ]],
      ["Polyglot rule", [
        ["Authority", "One system owns each fact."],
        ["Propagation", "Use commit-log/CDC/outbox-backed movement, not unsafe dual writes."],
        ["Freshness", "Every derived view has a stated lag expectation."],
        ["Rebuild", "Every derived store has replay, backfill, or reconciliation."],
        ["Deletion", "Retention, privacy deletion, and legal holds propagate across every copy."],
      ]],
    ],
  },
  {
    slug: "data-pipeline-runbook",
    title: "Data Pipeline Runbook",
    lede: "Design trustworthy movement from operational facts to analytical products.",
    sections: [
      ["Contract", [
        ["Ownership", "Name producing team, consuming products, support path, and authoritative source."],
        ["Semantics", "Declare grain, keys, event time, processing time, nulls, units, enumerations, and deletion behavior."],
        ["Compatibility", "Define additive/change/removal policy and consumer migration window."],
        ["Quality", "Test uniqueness, validity, referential integrity, completeness, freshness, and distribution."],
      ]],
      ["Execution", [
        ["Batch", "Use deterministic bounded partitions, checkpoints, staging, validation, and atomic publication."],
        ["Stream", "Choose key/partition/order, delivery semantics, checkpoint, retry, poison record, replay, and lag SLO."],
        ["CDC", "Plan snapshot plus log handoff, schema history, tombstones, source load, and replication-slot/log retention."],
        ["Backfill", "Run historical and live paths together without gaps or duplicates; reconcile at the boundary."],
      ]],
      ["Governance and operations", [
        ["Lineage", "Trace output fields and metrics to source columns/events and transformation versions."],
        ["Privacy", "Classify, minimize, authorize, encrypt, retain, delete, and audit every copy."],
        ["Observability", "Monitor throughput, lag, freshness, failure, retries, dead letters, quality, cost, and consumer health."],
        ["Recovery", "Practice replay and backfill; make consumers idempotent; protect source systems from catch-up storms."],
      ]],
    ],
  },
  {
    slug: "interview-runbook",
    title: "Database & Data-System Interview Runbook",
    lede: "Drive the conversation from requirements to evidence-backed tradeoffs.",
    sections: [
      ["0–5 min · Clarify", [
        ["Users and operations", "Name critical reads/writes and which are in scope."],
        ["Correctness", "State invariants, atomic boundaries, ordering, freshness, and tolerated loss."],
        ["Scale", "Estimate QPS, data volume, growth, skew, and geography."],
        ["Success", "Confirm latency, availability, durability, cost, and compliance priorities."],
      ]],
      ["5–15 min · Model", [
        ["Authority", "Name the system of record and ownership boundary."],
        ["Schema", "Declare grain, identity, relationships, constraints, lifecycle, and representative rows."],
        ["Queries", "Write the critical access patterns and one representative read/write."],
        ["Indexes/keys", "Connect each critical path to B-tree columns, partition/sort keys, or derived read models."],
      ]],
      ["15–30 min · Architecture", [
        ["Data flow", "Trace commit, cache/search/event/analytics propagation, reads, and failures."],
        ["Scale", "Add cache, replicas, partitioning, sharding, asynchronous work, or specialty stores only at named boundaries."],
        ["Correctness", "Walk a concurrent, duplicate, delayed, and partial case."],
        ["Evolution", "Cover migration, contracts, backfill, replay, and mixed versions."],
      ]],
      ["30–40 min · Deep dive", [
        ["Performance", "Use workload math, plans, hot keys, result volume, and saturation."],
        ["Reliability", "Cover backup/restore, failover, lag, retries, reconciliation, and degradation."],
        ["Operations", "Name SLOs, metrics, alerts, ownership, incident response, and cost controls."],
      ]],
      ["40–45 min · Close", [
        ["Tradeoffs", "Summarize why the choice fits, which failure modes it introduces, and when you would revisit it."],
        ["Risks", "Name the two largest uncertainties and the evidence or prototype needed next."],
        ["Avoid", "Do not list products, claim global ordering/exactly-once casually, ignore data evolution, or leave authority ambiguous."],
      ]],
    ],
  },
];

function html(document) {
  const sections = document.sections.map(([heading, entries]) => `
  <section>
    <h2>${heading}</h2>
    <dl>${entries.map(([term, definition]) => `
      <dt>${term}</dt>
      <dd>${definition}</dd>`).join("")}
    </dl>
  </section>`).join("");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${document.title}</title>
  <link rel="stylesheet" href="../assets/course.css">
  <style>
    dl { margin: 1rem 0; }
    dt { font-weight: 700; color: var(--db-blue); margin-top: .85rem; }
    dd { margin: .15rem 0 0 1.25rem; }
    @media print { dt { break-after: avoid; } dd { break-before: avoid; } }
  </style>
</head>
<body>
<main>
  <span class="kicker">Database course reference</span>
  <h1>${document.title}</h1>
  <p class="lede">${document.lede}</p>
  <p><a href="../00-table_of_contents.html">← Course contents</a></p>
  ${sections.trimStart()}
  <footer class="lesson-footer"><p class="authorship">Authored by: Abineet Singh | July 2026</p></footer>
</main>
</body>
</html>`;
}

for (const document of documents) {
  fs.writeFileSync(path.join(output, `${document.slug}.html`), html(document));
}
console.log(`Built ${documents.length} database reference documents.`);
