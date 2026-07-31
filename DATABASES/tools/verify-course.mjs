import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lessonsDir = path.join(root, "lessons");
const referencesDir = path.join(root, "reference");
const lessons = fs.readdirSync(lessonsDir)
  .filter((file) => /^\d{2}-.+\.html$/.test(file))
  .sort();
const failures = [];
const check = (condition, message) => {
  if (!condition) failures.push(message);
};

check(lessons.length === 60, `expected 60 lessons, found ${lessons.length}`);
lessons.forEach((file, index) => {
  check(file.startsWith(String(index + 1).padStart(2, "0") + "-"), `sequence mismatch: ${file}`);
});

const classList = () => ({
  add() {},
  remove() {},
  toggle() {},
  contains() { return false; },
});
function element(tag = "div") {
  return {
    tagName: tag.toUpperCase(),
    children: [],
    dataset: {},
    classList: classList(),
    style: {},
    disabled: false,
    className: "",
    textContent: "",
    appendChild(child) { this.children.push(child); child.parentNode = this; return child; },
    addEventListener() {},
    querySelectorAll() { return []; },
    querySelector() { return null; },
  };
}

const containers = new Map();
const context = {
  console,
  Math,
  document: {
    createElement: (tag) => element(tag),
    createTextNode: (text) => ({ textContent: text }),
    getElementById(id) {
      if (!containers.has(id)) containers.set(id, element());
      return containers.get(id);
    },
  },
};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root, "assets", "quiz.js"), "utf8"), context);
vm.runInContext(fs.readFileSync(path.join(root, "assets", "dbviz.js"), "utf8"), context);
const renderQuiz = context.renderQuiz;
context.renderQuiz = (id, questions) => {
  questions.forEach((question, questionIndex) => {
    const counts = question.options.map((option) => option.trim().split(/\s+/).length);
    check(new Set(counts).size === 1, `${context.currentLesson}: quiz ${questionIndex + 1} options have unequal word counts`);
  });
  return renderQuiz(id, questions);
};

for (const file of lessons) {
  const full = path.join(lessonsDir, file);
  const html = fs.readFileSync(full, "utf8");
  check(html.length > 7500, `${file}: unexpectedly thin (${html.length} bytes)`);
  check(html.includes('renderDataFlow("flow"'), `${file}: missing data-flow animation`);
  check(html.includes('renderQuiz("quiz"'), `${file}: missing quiz`);
  check((html.match(/"prompt":/g) || []).length === 4, `${file}: expected four quiz questions`);
  check(html.includes("Primary source:"), `${file}: missing primary source`);
  check(html.includes('class="practice"'), `${file}: missing production exercise`);
  check(html.includes('data-generated="lesson-ai-help"'), `${file}: missing AI follow-up prompt`);
  check(html.includes("../00-table_of_contents.html"), `${file}: missing course navigation`);
  check(html.includes("Authored by: Abineet Singh | July 2026"), `${file}: missing authorship`);

  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const target = match[1];
    if (/^(?:https?:|#)/.test(target)) continue;
    const local = target.split("#")[0];
    const resolved = path.resolve(path.dirname(full), local);
    check(fs.existsSync(resolved), `${file}: broken local link ${target}`);
  }

  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((match) => match[1]);
  containers.clear();
  context.currentLesson = file;
  try {
    scripts.forEach((script, index) => vm.runInContext(script, context, {
      filename: `${file}:inline-${index}`,
    }));
  } catch (error) {
    failures.push(`${file}: widget runtime failed: ${error.stack}`);
  }
  check(containers.has("flow"), `${file}: flow did not initialize`);
  check(containers.has("quiz"), `${file}: quiz did not initialize`);
}

const references = fs.readdirSync(referencesDir)
  .filter((file) => file.endsWith(".html"))
  .sort();
check(references.length === 11, `expected 11 references, found ${references.length}`);
for (const file of references) {
  const html = fs.readFileSync(path.join(referencesDir, file), "utf8");
  check(html.includes("../00-table_of_contents.html"), `${file}: missing course link`);
  check(html.includes("@media print") || html.includes("course.css"), `${file}: missing printable styling`);
}

const toc = fs.readFileSync(path.join(root, "00-table_of_contents.html"), "utf8");
check((toc.match(/<section class="toc-phase">/g) || []).length === 8, "table of contents should have eight phases");
check((toc.match(/href="lessons\//g) || []).length === 60, "table of contents should link 60 lessons");
check((toc.match(/<h2>Phase \d: /g) || []).length === 8, "table of contents phase titles should use colons");
check(!/Production Databases/.test(toc), "table of contents should not use the old Production Databases title");

if (failures.length) {
  console.error(`Database course verification failed (${failures.length}):`);
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}
console.log(`Verified ${lessons.length} lessons, ${references.length} references, ${lessons.length} animations, and ${lessons.length * 4} quiz questions.`);
