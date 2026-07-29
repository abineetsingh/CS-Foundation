import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];

function check(condition, message) {
  if (!condition) failures.push(message);
}

function count(source, needle) {
  return source.split(needle).length - 1;
}

function loadManifest() {
  const manifestPath = path.join(repoRoot, "assets", "progress-data.js");
  check(fs.existsSync(manifestPath), "assets/progress-data.js is missing");
  if (!fs.existsSync(manifestPath)) return [];

  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(manifestPath, "utf8"), context, {
    filename: manifestPath,
  });
  return context.window.CS_FOUNDATIONS_COURSES ?? [];
}

function verifyPage(filePath, assetPrefix) {
  const relativePath = path.relative(repoRoot, filePath);
  const html = fs.readFileSync(filePath, "utf8");
  const expected = [
    `${assetPrefix}assets/progress.css`,
    `${assetPrefix}assets/progress-data.js`,
    `${assetPrefix}assets/progress.js`,
  ];

  for (const assetHref of expected) {
    check(
      count(html, assetHref) === 1,
      `${relativePath} must reference ${assetHref} exactly once`,
    );
    check(
      fs.existsSync(path.resolve(path.dirname(filePath), assetHref)),
      `${relativePath} references missing ${assetHref}`,
    );
  }
}

const courses = loadManifest();
check(courses.length === 3, `expected 3 courses, found ${courses.length}`);

const expectedTotals = new Map([
  ["dsa", 45],
  ["systems", 46],
  ["security", 67],
]);
const seenLessonHrefs = new Set();
let lessonTotal = 0;

for (const course of courses) {
  const lessons = course.phases.flatMap((phase) => phase.lessons);
  lessonTotal += lessons.length;
  check(
    lessons.length === expectedTotals.get(course.id),
    `${course.id} should contain ${expectedTotals.get(course.id)} lessons, found ${lessons.length}`,
  );
  check(course.phases.length > 0, `${course.id} has no phases`);

  for (const [index, lesson] of lessons.entries()) {
    const expectedId = String(index + 1).padStart(2, "0");
    check(
      lesson.id === expectedId,
      `${course.id} lesson ${lesson.href} should have id ${expectedId}`,
    );
    check(
      !seenLessonHrefs.has(lesson.href),
      `duplicate lesson href ${lesson.href}`,
    );
    seenLessonHrefs.add(lesson.href);
    const lessonPath = path.join(repoRoot, lesson.href);
    check(fs.existsSync(lessonPath), `missing lesson ${lesson.href}`);
    if (fs.existsSync(lessonPath)) {
      verifyPage(lessonPath, "../../");
      const lessonHtml = fs.readFileSync(lessonPath, "utf8");
      check(
        !lessonHtml.includes('href="../CURRICULUM.md"'),
        `${lesson.href} must not link to CURRICULUM.md`,
      );
    }
  }

  const tocPath = path.join(repoRoot, course.tocHref);
  check(fs.existsSync(tocPath), `missing table of contents ${course.tocHref}`);
  if (fs.existsSync(tocPath)) {
    verifyPage(tocPath, "../");
    const tocHtml = fs.readFileSync(tocPath, "utf8");
    check(
      count(tocHtml, 'href="../all_courses_index.html"') === 1,
      `${course.tocHref} must link to all_courses_index.html exactly once`,
    );
  }
}

check(lessonTotal === 158, `expected 158 lessons, found ${lessonTotal}`);
const allCoursesPath = path.join(repoRoot, "all_courses_index.html");
check(fs.existsSync(allCoursesPath), "all_courses_index.html is missing");
if (fs.existsSync(allCoursesPath)) verifyPage(allCoursesPath, "");
check(
  !fs.existsSync(path.join(repoRoot, "index.html")),
  "the superseded index.html still exists",
);

const progressScript = fs.readFileSync(
  path.join(repoRoot, "assets", "progress.js"),
  "utf8",
);
check(
  progressScript.includes("cp-next-lesson-link"),
  "lesson progress UI is missing the next-lesson header link",
);
check(
  progressScript.includes("cp-lesson-nav-grid"),
  "lesson progress UI is missing the three-button navigation grid",
);
check(
  !progressScript.includes("cp-proceed-link"),
  "lesson progress UI still contains the superseded proceed link",
);
check(
  progressScript.includes("function resetLesson(courseId, lessonId)"),
  "lesson progress UI is missing lesson-only reset storage behavior",
);
check(
  progressScript.includes("createLessonResetModal(course, lesson"),
  "lesson pages are missing the lesson-specific reset confirmation",
);
check(
  progressScript.includes('title: `Reset ${lessonName}?`'),
  "lesson reset confirmation is missing the lesson name",
);
check(
  progressScript.includes(
    '"This clears the progress of ",',
  ),
  "lesson reset confirmation copy does not explain its scope and redirect",
);
check(
  progressScript.includes(
    '" and returns the user back to the table of contents where another lesson can be navigated to. How would you like to proceed?",',
  ),
  "lesson reset confirmation copy does not explain its scope and redirect",
);
check(
  progressScript.includes('element("em", "", lessonName)'),
  "lesson reset confirmation does not emphasize the lesson name",
);
check(
  progressScript.includes("resetLesson(course.id, lesson.id);"),
  "lesson reset does not clear only the current lesson",
);
check(
  count(progressScript, "resetCourse(course.id);") === 1,
  "course reset should be used only from the table of contents",
);

if (failures.length) {
  console.error(`Progress verification failed (${failures.length}):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(
    `Progress verification passed for ${courses.length} courses and ${lessonTotal} lessons.`,
  );
}
