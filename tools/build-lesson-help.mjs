import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const oldHelp =
  "<p>Questions or something unclear? Ask your teacher before moving on.</p>";
const generatedHelpPattern =
  /<p class="lesson-help" data-generated="lesson-help">[\s\S]*?<\/p>/;

const courses = [
  { id: "dsa", directory: "DSA" },
  { id: "systems", directory: "SYSTEMS" },
  { id: "security", directory: "SECURITY" },
];

const sources = {
  dsa: {
    neetcode: {
      label: "NeetCode’s DSA course",
      url: "https://neetcode.io/courses/dsa-for-beginners/0",
    },
    pythonCosts: {
      label: "Python Wiki’s operation-cost table",
      url: "https://wiki.python.org/moin/TimeComplexity",
    },
    runestone: {
      label: "Miller and Ranum’s interactive DSA text",
      url: "https://runestone.academy/ns/books/published/pythonds3/index.html",
    },
    interview: {
      label: "Tech Interview Handbook’s algorithm guide",
      url: "https://www.techinterviewhandbook.org/algorithms/study-cheatsheet/",
    },
  },
  systems: {
    mdn: {
      label: "MDN’s guide to how the web works",
      url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works",
    },
    primer: {
      label: "the System Design Primer",
      url: "https://github.com/donnemartin/system-design-primer",
    },
    ddia: {
      label: "Designing Data-Intensive Applications",
      url: "https://dataintensive.net/",
    },
    sre: {
      label: "Google’s Site Reliability Engineering book",
      url: "https://sre.google/sre-book/table-of-contents/",
    },
    interview: {
      label: "Hello Interview’s system-design guide",
      url: "https://www.hellointerview.com/learn/system-design/in-a-hurry/introduction",
    },
    aiSystems: {
      label: "ByteByteGo’s visual system-design guides",
      url: "https://bytebytego.com/",
    },
  },
  security: {
    asvs: {
      label: "OWASP ASVS",
      url: "https://owasp.org/www-project-application-security-verification-standard/",
    },
    wstg: {
      label: "the OWASP Web Security Testing Guide",
      url: "https://owasp.org/www-project-web-security-testing-guide/",
    },
    portswigger: {
      label: "PortSwigger Web Security Academy",
      url: "https://portswigger.net/web-security/learning-paths",
    },
    threatModeling: {
      label: "the OWASP Threat Modeling Project",
      url: "https://owasp.org/www-project-threat-modeling/",
    },
    cheatSheets: {
      label: "the OWASP Cheat Sheet Series",
      url: "https://cheatsheetseries.owasp.org/",
    },
    passwordStorage: {
      label: "OWASP’s Password Storage Cheat Sheet",
      url: "https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html",
    },
    apiSecurity: {
      label: "the OWASP API Security Top 10",
      url: "https://owasp.org/API-Security/",
    },
    ssdf: {
      label: "NIST’s Secure Software Development Framework",
      url: "https://csrc.nist.gov/pubs/sp/800/218/final",
    },
    openssf: {
      label: "OpenSSF’s Developing Secure Software course",
      url: "https://openssf.org/training/courses/",
    },
    cryptoStorage: {
      label: "OWASP’s Cryptographic Storage Cheat Sheet",
      url: "https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html",
    },
    awsIam: {
      label: "AWS IAM security best practices",
      url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html",
    },
    kubernetes: {
      label: "the Kubernetes Security Checklist",
      url: "https://kubernetes.io/docs/concepts/security/security-checklist/",
    },
    trustworthyAgents: {
      label: "Anthropic’s trustworthy-agents research",
      url: "https://www.anthropic.com/research/trustworthy-agents",
    },
    promptInjection: {
      label: "OpenAI’s prompt-injection guide",
      url: "https://openai.com/safety/prompt-injections/",
    },
    mcpSecurity: {
      label: "MCP security best practices",
      url: "https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices",
    },
    llmTop10: {
      label: "the OWASP Top 10 for LLM Applications",
      url: "https://genai.owasp.org/resource/owasp-top-10-for-llm-applications-2025/",
    },
    dataControls: {
      label: "OpenAI’s platform data controls",
      url: "https://platform.openai.com/docs/models/default-usage-policies-by-endpoint",
    },
    guardrails: {
      label: "OpenAI Agents SDK guardrails guidance",
      url: "https://openai.github.io/openai-agents-python/guardrails/",
    },
    evals: {
      label: "OpenAI’s evaluation best practices",
      url: "https://platform.openai.com/docs/guides/evaluation-best-practices",
    },
    mitreAtlas: {
      label: "MITRE ATLAS",
      url: "https://atlas.mitre.org/",
    },
    aiInfrastructure: {
      label: "Datadog’s AI-infrastructure abuse guide",
      url: "https://www.datadoghq.com/blog/detect-abuse-ai-infrastructure/",
    },
    aiInterfaces: {
      label: "Datadog’s AI-interface abuse guide",
      url: "https://www.datadoghq.com/blog/detect-abuse-ai-interfaces/",
    },
    nistAi: {
      label: "the NIST Generative AI Profile",
      url: "https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence",
    },
  },
};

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

function sourceFor(courseId, lessonId) {
  const id = Number(lessonId);

  if (courseId === "dsa") {
    if (id === 1 || (id >= 3 && id <= 5)) return sources.dsa.pythonCosts;
    if (id === 2) return sources.dsa.runestone;
    if (id >= 41) return sources.dsa.interview;
    return sources.dsa.neetcode;
  }

  if (courseId === "systems") {
    if (id <= 4) return sources.systems.mdn;
    if (id <= 11) return id === 5 ? sources.systems.sre : sources.systems.primer;
    if (id <= 31) return sources.systems.ddia;
    if (id <= 39) return sources.systems.sre;
    if (id <= 43) return sources.systems.interview;
    return sources.systems.aiSystems;
  }

  if (id === 1 || id === 6 || id === 55) return sources.security.asvs;
  if (id === 2 || (id >= 39 && id <= 41)) return sources.security.wstg;
  if (id >= 3 && id <= 5) return sources.security.threatModeling;
  if ((id >= 7 && id <= 16) || (id >= 25 && id <= 30)) {
    return sources.security.portswigger;
  }
  if (id === 18) return sources.security.passwordStorage;
  if ((id >= 17 && id <= 24)) return sources.security.cheatSheets;
  if (id >= 31 && id <= 37) return sources.security.apiSecurity;
  if (id === 38 || id === 43 || id === 44) return sources.security.ssdf;
  if (id === 42) return sources.security.openssf;
  if (id >= 45 && id <= 50) return sources.security.cryptoStorage;
  if (id === 51 || id === 52) return sources.security.awsIam;
  if (id === 53 || id === 54) return sources.security.kubernetes;
  if (id === 56) return sources.security.trustworthyAgents;
  if (id === 57) return sources.security.promptInjection;
  if (id === 58) return sources.security.mcpSecurity;
  if (id === 59 || id === 60) return sources.security.llmTop10;
  if (id === 61) return sources.security.dataControls;
  if (id === 62) return sources.security.guardrails;
  if (id === 63) return sources.security.evals;
  if (id === 64) return sources.security.mitreAtlas;
  if (id === 65) return sources.security.aiInfrastructure;
  if (id === 66) return sources.security.aiInterfaces;
  return sources.security.nistAi;
}

function lessonTitle(html, filePath) {
  const match = html.match(/<h1>([\s\S]*?)<\/h1>/);
  if (!match) throw new Error(`${filePath}: missing h1`);
  return decodeHtml(match[1]);
}

function lessonSkill(html, title, filePath) {
  const match = html.match(/<p class="lede">([\s\S]*?)<\/p>/);
  if (!match) throw new Error(`${filePath}: missing lesson lede`);

  let skill = decodeHtml(match[1])
    .replace(/^One skill, learned today:\s*/i, "")
    .replace(/^Today's skill:\s*/i, "")
    .replace(/^The mission's success criteria, cashed in:\s*/i, "")
    .replace(/[.!?]$/, "");
  skill = skill.split(/\s+[—–]\s+/)[0].trim();

  if (!skill || skill.length > 155) {
    return `explain the key decision in “${title}” aloud`;
  }
  return skill;
}

function helpParagraph(courseId, lessonId, html, filePath) {
  const title = lessonTitle(html, filePath);
  const skill = lessonSkill(html, title, filePath);
  const source = sourceFor(courseId, lessonId);
  const prompt = `Help me practice ${title}. Focus on this outcome: ${skill}. Use one concrete example, then ask me one check question.`;

  return `<p class="lesson-help" data-generated="lesson-help">Something unclear? For further explanations, prompt your AI along the lines of: <q>${escapeHtml(prompt)}</q> Or refer to <a href="${escapeHtml(source.url)}">${escapeHtml(source.label)}</a>.</p>`;
}

let updated = 0;
let lessonCount = 0;

for (const course of courses) {
  const lessonDir = path.join(repoRoot, course.directory, "lessons");
  const lessonFiles = fs
    .readdirSync(lessonDir)
    .filter((file) => /^\d{2}-.+\.html$/.test(file))
    .sort();

  for (const filename of lessonFiles) {
    lessonCount += 1;
    const lessonId = filename.slice(0, 2);
    const filePath = path.join(lessonDir, filename);
    const html = fs.readFileSync(filePath, "utf8");
    const replacement = helpParagraph(course.id, lessonId, html, filePath);
    let nextHtml;

    if (generatedHelpPattern.test(html)) {
      nextHtml = html.replace(generatedHelpPattern, replacement);
    } else if (html.includes(oldHelp)) {
      nextHtml = html.replace(oldHelp, replacement);
    } else {
      throw new Error(`${filePath}: lesson help paragraph not found`);
    }

    if (nextHtml !== html) {
      fs.writeFileSync(filePath, nextHtml);
      updated += 1;
    }
  }
}

console.log(
  `Lesson help covers ${lessonCount} lessons; updated ${updated} files.`,
);
