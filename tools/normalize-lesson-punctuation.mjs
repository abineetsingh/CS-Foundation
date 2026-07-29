import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const courses = ["DSA", "SYSTEMS", "SECURITY"];
const encodedEmDashPattern = /&(?:mdash|#8212|#x2014);/gi;

function normalizeLine(line) {
  let nextLine = line.replace(encodedEmDashPattern, "—");
  if (!nextLine.includes("—")) return nextLine;

  nextLine = nextLine
    .replace(/<title>([\s\S]*?)<\/title>/g, (title) =>
      title.replace(/\s*—\s*/g, " - "),
    )
    .replace(/<a\b[^>]*>[\s\S]*?<\/a>/g, (link) =>
      link.replace(/\s+—\s+/g, " - "),
    )
    .replace(/<h([1-6])\b[^>]*>[\s\S]*?<\/h\1>/g, (heading) =>
      heading
        .replace(/\s+—\s+(?=(?:and|or|but)\b)/gi, " ")
        .replace(/\s+—\s+/g, ": "),
    )
    .replace(
      /\b(Model|Failure|Control|Spaced review|Primary source)\s+—\s+/g,
      "$1: ",
    )
    .replace(/(<td>)\s*—\s*(<\/td>)/g, "$1-$2")
    .replace(/(["'`])\s*—\s*\1/g, "$1-$1")
    .replace(
      /([\p{L}\p{N})])\s*—\s*([^—<>.!?\n]{1,180}?)\s*—\s*([\p{L}\p{N}(])/gu,
      "$1, $2, $3",
    )
    .replace(
      /\s+—\s+(?=(?:and|but|or|so|yet|which|where|when|even though|although)\b)/gi,
      ", ",
    )
    .replace(/\s+—\s+(?=because\b)/gi, " ")
    .replace(/\s+—\s+(?=(?:not|instead|rather)\b)/gi, ", ")
    .replace(
      /\s+—\s+(?=(?:it|this|that|they|we|you|i|he|she)\b)/gi,
      "; ",
    )
    .replace(/\s+—\s+/g, ": ")
    .replace(/\s*—\s*/g, ": ");

  return nextLine;
}

let lessonCount = 0;
let updatedCount = 0;
let replacementCount = 0;

for (const course of courses) {
  const lessonDir = path.join(repoRoot, course, "lessons");
  const lessonFiles = fs
    .readdirSync(lessonDir)
    .filter((file) => /^\d{2}-.+\.html$/.test(file))
    .sort();

  for (const filename of lessonFiles) {
    lessonCount += 1;
    const filePath = path.join(lessonDir, filename);
    const html = fs.readFileSync(filePath, "utf8");
    const beforeCount =
      (html.match(/—/g) ?? []).length +
      (html.match(encodedEmDashPattern) ?? []).length;
    const nextHtml = html
      .split("\n")
      .map((line) => normalizeLine(line))
      .join("\n");

    if (nextHtml !== html) {
      fs.writeFileSync(filePath, nextHtml);
      updatedCount += 1;
      replacementCount += beforeCount;
    }
  }
}

console.log(
  `Normalized ${replacementCount} em dashes across ${updatedCount} of ${lessonCount} lessons.`,
);
