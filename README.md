# CS Fundamentals for Software Engineers

This repository contains self-paced courses for practicing data structures and algorithms, systems design, application security, security engineering, and production database and data-system design. It is intended for software engineers preparing for interviews who also want a stronger understanding of how these concepts apply to production systems.

Lessons are standalone, mobile-friendly HTML pages that can be opened directly in a browser. They combine concise explanations with diagrams, step-by-step animations, quizzes, spaced review, and lesson-specific prompts for working through unclear concepts with an LLM. Each course builds on earlier lessons, so it is best to complete them in sequence. Access the course here: <https://abineetsingh.github.io/CS-Foundations/index.html>.

![CS Foundations all-courses dashboard showing completed progress across Data Structures and Algorithms, Systems Design, and Security Engineering](./assets/all-courses-progress-dashboard.png)

## Courses

### Data Structures and Algorithms

The `DSA/` course contains 45 lessons covering:

- Complexity analysis and problem-solving foundations
- Arrays, strings, linked lists, stacks, and queues
- Trees, heaps, recursion, and backtracking
- Graph traversal and graph algorithms
- Dynamic programming and greedy techniques
- Interview communication and practice strategy
- AI-assisted practice and a DSA/ML capstone

### Systems Design

The `SYSTEMS/` course contains 46 lessons covering:

- How a single backend processes requests
- Databases, indexes, caching, and storage
- Distributed systems and partial failure
- Messaging, consistency, coordination, and reliability
- Production infrastructure and observability
- Architecture interviews, AI system design, and a production-shaped capstone

### Application Security and Security Engineering

The `SECURITY/` course contains 67 lessons across nine phases. It begins with security fundamentals and progresses through application security, secure software development, cloud security, and AI and LLM security.

Topics include:

- Security policies, threat modeling, trust boundaries, and risk
- Server-side vulnerabilities such as injection, SSRF, unsafe file handling, and race conditions
- Authentication, sessions, authorization, OAuth, and token security
- Browser security, XSS, CSRF, CORS, and client trust boundaries
- API security, multi-tenant isolation, webhooks, and resource abuse
- Secure development, code review, testing, supply-chain security, and CI/CD
- Practical cryptography using maintained libraries
- IAM, cloud boundaries, container hardening, and Kubernetes security
- Prompt injection, RAG security, agent tools, MCP, guardrails, security evals, and AI infrastructure
- Core application-security and secure AI architecture capstones

Every Security lesson includes a security-boundary animation, an immediate-feedback quiz, a practice exercise, source material, and links to reference documents. Phase 8 adds AI-specific attack-path diagrams and deterministic browser simulations for prompt injection, agent tool authorization, and guardrail evaluation.

The Security course is grounded in OWASP, NIST, PortSwigger, OpenSSF, official cloud and platform documentation, and production AI security guidance from Datadog, OpenAI, Anthropic, MCP, MITRE, and the OWASP GenAI project.

#### Security labs

Hands-on work currently uses three formats:

- External, disposable PortSwigger Web Security Academy labs for applicable web vulnerabilities
- Small code or architecture exercises included in the lesson pages
- Deterministic browser simulations embedded in selected AI security lessons

### Production Databases and Data Systems

The `DATABASES/` course contains 60 lessons across eight phases covering:

- Production SQL, relational modeling, and executable integrity constraints
- Relational schema patterns and anti-patterns, multi-tenancy, and schema evolution
- Indexes, query plans, cardinality, pagination, ORMs, and performance diagnosis
- Transactions, MVCC, isolation anomalies, locks, idempotency, and the outbox pattern
- Replication, backup and recovery, high availability, partitioning, sharding, migrations, and observability
- Redis, MongoDB, DynamoDB/Cassandra modeling, search, graph, time-series, and vector retrieval
- Practical OLTP/OLAP boundaries, dimensional modeling, batch, Kafka, CDC, data contracts, quality, lineage, and governance
- Backend/platform/data-system interview frameworks and a production product-data-platform capstone

Every Database lesson includes an interactive reasoning flow, an immediate-feedback quiz with spaced review, a production exercise, a maintained primary source, and a link into one of eleven printable references. The schema pattern catalog covers relational, document, wide-column, and analytical patterns as well as common anti-patterns.

## Using the repository

No application server or package installation is required for the lessons themselves.

1. Open `index.html`, choose a course, and use its table of contents to navigate the lessons.
2. Start with lesson `01` or select another lesson from the table of contents.
3. Work through the explanation and animation before answering the quiz.
4. Complete the practice exercise when one is provided.
5. Mark the lesson complete at the bottom of the page. Opening a lesson or using its quiz marks it in progress.
6. Use the previous, table of contents, and next controls at the end of each lesson to move through the course. The lesson header also provides reset and next-lesson actions.
7. Revisit missed quiz concepts after one day and again after one week.

Progress is stored in browser-local storage. It is private to that browser profile and device; publishing these static files does not publish a visitor's progress. The dashboard shows overall and per-course completion, phase-segmented progress, in-progress and completed lesson indicators, and a continue-learning shortcut. Lessons and course tables of contents include reset controls with confirmation.

Each lesson ends with a blue **Something Unclear?** section containing a concise, lesson-specific prompt that can be used with an LLM of choice.

For reliable tracking across pages while working locally, serve the repository from its root:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/`. Direct `file://` tabs may isolate storage by file depending on the browser.

Lesson filenames use two-digit numbers: `01` through `09`, followed by `10`, `11`, and so on. Every lesson footer includes the author and the month and year it was written.

You can open a lesson from Finder or with a command such as:

```bash
open SECURITY/lessons/01-security-is-policy-under-pressure.html
```

The courses are designed for regular practice rather than a single pass. A pace of one lesson per day leaves enough time for spaced repetition for better understanding and learning outcomes. 

## Repository structure

```text
.
├── index.html
├── assets/
│   ├── progress.css
│   ├── progress-data.js
│   └── progress.js
├── DSA/
│   ├── 00-table_of_contents.html
│   ├── lessons/
│   └── assets/
├── SYSTEMS/
│   ├── 00-table_of_contents.html
│   ├── lessons/
│   └── assets/
├── SECURITY/
│   ├── 00-table_of_contents.html
│   ├── LABS.md
│   ├── assets/
│   ├── lessons/
│   ├── reference/
│   └── labs/
└── DATABASES/
    ├── 00-table_of_contents.html
    ├── assets/
    ├── lessons/
    ├── reference/
    └── tools/
```

Local course directories may also contain ignored curricula, resources, missions, and working notes used to preserve teaching decisions while editing the material.

After adding, removing, renaming, or reordering lessons, regenerate the shared course manifest and page references:

```bash
node tools/build-progress.mjs
node tools/build-lesson-help.mjs
node tools/verify-progress.mjs
node tools/verify-lesson-help.mjs
```

## Future Enhancements

- Build a focused set of runnable local security labs with synthetic data, vulnerable and repaired behavior, automated tests, and deterministic cleanup
- Add a simple spaced-review schedule across all four courses
- Add more interview drills that combine DSA, systems design, and security decisions in one scenario
- Add automated accessibility and browser-rendering checks
- Improve keyboard navigation and print-friendly reference pages
- Add optional cloud and container exercises that can run safely within strict cost and permission limits
- Add suggested libraries and dependencies for further research and code-generation assistance
