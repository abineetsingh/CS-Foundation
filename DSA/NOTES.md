# Working Notes

## User preferences
- Language: Python (only)
- Cadence: 1–2 hours daily, 1–3 month horizon
- Level at start (2026-07-16): true beginner — big-O and basic structures unfamiliar/shaky
- Motivation is dual: interviews at AI labs (near-term) + foundation for ML/agentic research (long-term). When possible, connect DSA concepts to ML/AI examples (e.g., hash maps → KV caches, graphs → computation graphs, heaps → beam search) — this lands well with the mission.

## Teaching plan
Full 45-lesson syllabus lives in CURRICULUM.md (5 phases + ongoing practice). Author lessons one at a time from that list; adapt order/scope based on learning records.

## Session log
- 2026-07-16: Workspace created. Mission established. Lesson 01 (Big-O) authored.
- 2026-07-16: User asked for the full mastery path — CURRICULUM.md written (45 lessons, 5 phases, ~13 weeks).
- 2026-07-16: User requested ALL lessons generated up front (accepted the can't-adapt caveat). Lessons 02–45 authored, plus reference/patterns-cheatsheet.html, reference/python-toolkit.html, reference/glossary.html. Every quiz from 02 on includes a spaced-review question from 1–2 lessons back. Revise individual lessons as quiz results arrive. User is on Fable 5; advised to stay on it for tutoring sessions.
- 2026-07-17: User asked for thorough interactive visuals/animations in every lesson. Built assets/viz.js (shared engine: step-player with play/step controls; views: array, list, stack, kv, grid, spans/timeline, tree(SVG), graph(SVG); interactive `runnable` form-driven widgets; bespoke growthExplorer + hashDemo) and assets/viz.css. All 45 lessons now have ≥1 visualization (46 widgets total; interactive runnables in 14, 19, 21, 28, 36, 38, 40 + Big-O slider in 01 + hash demo in 05). Verified by a stub-DOM runtime harness rendering every frame of every widget, including edge-case inputs for runnables. When authoring/revising lessons: reuse viz.js views, don't inline new engine code; avoid HTML entities in SVG node labels (textContent doesn't decode them).
