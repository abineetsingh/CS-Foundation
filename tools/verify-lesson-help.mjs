import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const courses = ["DSA", "SYSTEMS", "SECURITY", "DATABASES"];
const failures = [];
let lessonCount = 0;

function check(condition, message) {
  if (!condition) failures.push(message);
}

for (const course of courses) {
  const lessonDir = path.join(repoRoot, course, "lessons");
  const lessonFiles = fs
    .readdirSync(lessonDir)
    .filter((file) => /^\d{2}-.+\.html$/.test(file))
    .sort();

  for (const filename of lessonFiles) {
    lessonCount += 1;
    const relativePath = `${course}/lessons/${filename}`;
    const html = fs.readFileSync(path.join(lessonDir, filename), "utf8");
    check(
      !html.includes("—") && !/&(?:mdash|#8212|#x2014);/i.test(html),
      `${relativePath} still contains an em dash`,
    );
    const helps = [
      ...html.matchAll(
        /<div class="note lesson-ai-help" data-generated="lesson-ai-help">([\s\S]*?)<\/div>/g,
      ),
    ];
    check(
      helps.length === 1,
      `${relativePath} should contain one in-lesson AI help callout`,
    );
    check(
      !html.includes('data-generated="lesson-help"'),
      `${relativePath} still contains the footer lesson help`,
    );
    check(
      !/<span class="callout-label">Your teacher/i.test(html),
      `${relativePath} still contains a Your teacher label`,
    );
    if (helps.length !== 1) continue;

    const help = helps[0][1];
    const prompt = help.match(/<q>([\s\S]*?)<\/q>/)?.[1] ?? "";
    check(
      help.includes(
        '<span class="callout-label">Something Unclear?</span>',
      ),
      `${relativePath} is missing the Something Unclear? label`,
    );
    check(
      help.includes(
        '<h3 class="lesson-ai-prompt-label">Prompt your AI</h3>',
      ),
      `${relativePath} is missing the Prompt your AI heading`,
    );
    check(prompt.length > 70, `${relativePath} has an underspecified AI prompt`);
    check(prompt.length < 280, `${relativePath} AI prompt is too long`);
    check(
      !/\bClaude(?: Code)?\b/i.test(help),
      `${relativePath} AI help is not model-neutral`,
    );
    check(
      /your LLM of choice/i.test(help),
      `${relativePath} should direct the learner to their LLM of choice`,
    );
  }
}

check(lessonCount === 218, `expected 218 lessons, found ${lessonCount}`);

if (failures.length) {
  console.error(`Lesson-help verification failed (${failures.length}):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Lesson-help verification passed for ${lessonCount} lessons.`);
}
