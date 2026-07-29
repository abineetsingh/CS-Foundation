import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const courses = ["DSA", "SYSTEMS", "SECURITY"];
const failures = [];
let lessonCount = 0;

function check(condition, message) {
  if (!condition) failures.push(message);
}

for (const course of courses) {
  const resources = fs.readFileSync(
    path.join(repoRoot, course, "RESOURCES.md"),
    "utf8",
  );
  const lessonDir = path.join(repoRoot, course, "lessons");
  const lessonFiles = fs
    .readdirSync(lessonDir)
    .filter((file) => /^\d{2}-.+\.html$/.test(file))
    .sort();

  for (const filename of lessonFiles) {
    lessonCount += 1;
    const relativePath = `${course}/lessons/${filename}`;
    const html = fs.readFileSync(path.join(lessonDir, filename), "utf8");
    const helps = [
      ...html.matchAll(
        /<p class="lesson-help" data-generated="lesson-help">([\s\S]*?)<\/p>/g,
      ),
    ];
    check(helps.length === 1, `${relativePath} should contain one lesson help`);
    check(
      !html.includes(
        "Questions or something unclear? Ask your teacher before moving on.",
      ),
      `${relativePath} still contains the old teacher prompt`,
    );
    if (helps.length !== 1) continue;

    const help = helps[0][1];
    const prompt = help.match(/<q>([\s\S]*?)<\/q>/)?.[1] ?? "";
    const source = help.match(/<a href="([^"]+)">/)?.[1] ?? "";
    check(prompt.length > 70, `${relativePath} has an underspecified AI prompt`);
    check(prompt.length < 330, `${relativePath} AI prompt is too long`);
    check(Boolean(source), `${relativePath} is missing a reference link`);
    check(
      resources.includes(source),
      `${relativePath} links a source not listed in ${course}/RESOURCES.md`,
    );
  }
}

check(lessonCount === 158, `expected 158 lessons, found ${lessonCount}`);

if (failures.length) {
  console.error(`Lesson-help verification failed (${failures.length}):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Lesson-help verification passed for ${lessonCount} lessons.`);
}
