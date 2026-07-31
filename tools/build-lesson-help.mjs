import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const courses = ["DSA", "SYSTEMS", "SECURITY", "DATABASES"];
const generatedFooterPattern =
  /\n[ \t]*<p class="lesson-help" data-generated="lesson-help">[\s\S]*?<\/p>/g;
const oldFooterPattern =
  /\n[ \t]*<p>Questions or something unclear\? Ask your teacher before moving on\.<\/p>/g;
const generatedCalloutPattern =
  /<div class="note lesson-ai-help" data-generated="lesson-ai-help">[\s\S]*?<\/div>/;
const teacherCalloutPattern =
  /<div class="note">\s*<span class="callout-label">Your teacher(?:\s*—\s*final note)?<\/span>\s*<p>([\s\S]*?)<\/p>\s*<\/div>/i;
const defaultContext =
  "Use your LLM of choice to revisit any step that still feels unclear, then explain the idea back in your own words.";

function decodeHtml(value) {
  const named = {
    amp: "&",
    apos: "'",
    gt: ">",
    lt: "<",
    nbsp: "\u00a0",
    quot: '"',
  };

  return value
    .replace(/<[^>]+>/g, "")
    .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, key) => {
      if (key[0] === "#") {
        const radix = key[1].toLowerCase() === "x" ? 16 : 10;
        const digits = radix === 16 ? key.slice(2) : key.slice(1);
        return String.fromCodePoint(Number.parseInt(digits, radix));
      }
      return named[key.toLowerCase()] ?? entity;
    })
    .replace(/\s+/g, " ")
    .trim();
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function lessonTitle(html, filePath) {
  const match = html.match(/<h1>([\s\S]*?)<\/h1>/);
  if (!match) throw new Error(`${filePath}: missing h1`);
  return decodeHtml(match[1]);
}

function lessonSkill(html, filePath) {
  const existingPromptSkill = html.match(
    /<p class="lesson-ai-prompt"><q>[\s\S]*?Focus on this skill: ([\s\S]*?)\. Use one concrete example, then ask one check question\.<\/q><\/p>/,
  )?.[1];
  if (existingPromptSkill) return decodeHtml(existingPromptSkill);

  const match = html.match(/<p class="lede">([\s\S]*?)<\/p>/);
  if (!match) throw new Error(`${filePath}: missing lesson lede`);

  let skill = decodeHtml(match[1])
    .replace(/^One skill, learned today:\s*/i, "")
    .replace(/^Today's skill:\s*/i, "")
    .replace(/^The mission's success criteria, cashed in:\s*/i, "")
    .replace(/[.!?]$/, "");
  skill = skill.split(/\s+[—–;]\s+/)[0].trim();

  if (!skill || skill.length > 105) {
    return "identify and explain the lesson’s core decision";
  }
  return skill;
}

function neutralizeModelWording(value) {
  return value
    .replace(
      /(^|[.!?]\s+)(?:Claude Code|Claude)\b/g,
      "$1Your LLM of choice",
    )
    .replace(/\b(?:Claude Code|Claude)\b/g, "your LLM of choice");
}

function contextFromCallout(html) {
  const generated = html.match(generatedCalloutPattern)?.[0];
  if (generated) {
    return (
      generated.match(
        /<p class="lesson-ai-context">([\s\S]*?)<\/p>/,
      )?.[1] ?? defaultContext
    );
  }

  return html.match(teacherCalloutPattern)?.[1] ?? defaultContext;
}

function helpCallout(html, filePath) {
  const title = lessonTitle(html, filePath);
  const skill = lessonSkill(html, filePath);
  const context = neutralizeModelWording(contextFromCallout(html));
  const prompt = `Help me practice ${title}. Focus on this skill: ${skill}. Use one concrete example, then ask one check question.`;

  return `<div class="note lesson-ai-help" data-generated="lesson-ai-help">
    <span class="callout-label">Something Unclear?</span>
    <p class="lesson-ai-context">${context}</p>
    <h3 class="lesson-ai-prompt-label">Prompt your AI</h3>
    <p class="lesson-ai-prompt"><q>${escapeHtml(prompt)}</q></p>
  </div>`;
}

function updateLesson(html, filePath) {
  const callout = helpCallout(html, filePath);
  let nextHtml = html
    .replace(generatedFooterPattern, "")
    .replace(oldFooterPattern, "");

  if (generatedCalloutPattern.test(nextHtml)) {
    return nextHtml.replace(generatedCalloutPattern, callout);
  }

  if (teacherCalloutPattern.test(nextHtml)) {
    return nextHtml.replace(teacherCalloutPattern, callout);
  }

  const footerPattern = /(\n[ \t]*<footer class="lesson-footer">)/;
  if (!footerPattern.test(nextHtml)) {
    throw new Error(`${filePath}: lesson footer not found`);
  }
  return nextHtml.replace(footerPattern, `\n\n  ${callout}$1`);
}

let updated = 0;
let lessonCount = 0;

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
    const nextHtml = updateLesson(html, filePath);

    if (nextHtml !== html) {
      fs.writeFileSync(filePath, nextHtml);
      updated += 1;
    }
  }
}

console.log(
  `In-lesson AI help covers ${lessonCount} lessons; updated ${updated} files.`,
);
