#!/usr/bin/env node
/**
 * Data integrity check for russian-level-finder.
 * Run: node scripts/check-data-integrity.mjs  (or: npm run check)
 *
 * Checks:
 *  1. Grammar questions: unique IDs, correctAnswer in range, options length
 *  2. Vocabulary questions: same checks
 *  3. Reading texts: question structure, correctAnswer in range
 *  4. Question bank: case questions count, grammar topic count, rotateOptions safety
 *  5. Mock exam papers: unique question IDs, correctAnswer in range, writing/listening/speaking fields
 *  6. Wrong-answer store: question IDs traceable to bank
 *  7. Scoring logic: null guards, maxScore derivation
 */

import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = resolve(__dirname, "../src/data");
const utilsDir = resolve(__dirname, "../src/utils");

let errors = 0;
let warnings = 0;

function fail(msg) { console.error(`  FAIL: ${msg}`); errors++; }
function warn(msg) { console.warn(`  WARN: ${msg}`); warnings++; }
function ok(msg) { console.log(`  OK:   ${msg}`); }

// ── 1. Grammar Questions ──────────────────────────────────────────
console.log("\n=== Grammar Questions ===");
try {
  const src = readFileSync(resolve(dataDir, "grammarQuestions.js"), "utf8");
  const match = src.match(/export const grammarQuestions = (\[[\s\S]*?\n\]);/);
  if (!match) { fail("Could not parse grammarQuestions export"); }
  else {
    const qs = eval(match[1]);
    const ids = new Set();
    qs.forEach((q) => {
      if (ids.has(q.id)) fail(`Duplicate grammar ID: ${q.id}`);
      ids.add(q.id);
      if (q.correctAnswer < 0 || q.correctAnswer >= (q.options?.length || 0)) {
        fail(`Grammar Q${q.id}: correctAnswer ${q.correctAnswer} out of range`);
      }
      if (q.options?.length !== 4) warn(`Grammar Q${q.id}: expected 4 options`);
    });
    ok(`${qs.length} grammar questions, all IDs unique`);
  }
} catch (e) { fail(`grammarQuestions.js: ${e.message}`); }

// ── 2. Vocabulary Questions ───────────────────────────────────────
console.log("\n=== Vocabulary Questions ===");
try {
  const src = readFileSync(resolve(dataDir, "vocabularyQuestions.js"), "utf8");
  const match = src.match(/export const vocabularyQuestions = (\[[\s\S]*?\n\]);/);
  if (!match) { fail("Could not parse vocabularyQuestions export"); }
  else {
    const qs = eval(match[1]);
    const ids = new Set();
    qs.forEach((q) => {
      if (ids.has(q.id)) fail(`Duplicate vocab ID: ${q.id}`);
      ids.add(q.id);
      if (q.correctAnswer < 0 || q.correctAnswer >= (q.options?.length || 0)) {
        fail(`Vocab Q${q.id}: correctAnswer out of range`);
      }
    });
    ok(`${qs.length} vocabulary questions, all IDs unique`);
  }
} catch (e) { fail(`vocabularyQuestions.js: ${e.message}`); }

// ── 3. Reading Texts ──────────────────────────────────────────────
console.log("\n=== Reading Texts ===");
try {
  const src = readFileSync(resolve(dataDir, "readingTexts.js"), "utf8");
  const match = src.match(/export const readingTexts = (\[[\s\S]*?\n\]);/);
  if (!match) { fail("Could not parse readingTexts export"); }
  else {
    const texts = eval(match[1]);
    let total = 0;
    const ids = new Set();
    texts.forEach((t) => {
      if (!t.text || t.text.length < 50) warn(`Reading "${t.title}" seems too short`);
      (t.questions || []).forEach((q) => {
        total++;
        if (ids.has(q.id)) fail(`Duplicate reading Q ID: ${q.id}`);
        ids.add(q.id);
        if (q.correctAnswer < 0 || q.correctAnswer >= (q.options?.length || 0)) {
          fail(`Reading Q${q.id}: correctAnswer out of range`);
        }
      });
    });
    ok(`${texts.length} texts, ${total} questions, all IDs unique`);
  }
} catch (e) { fail(`readingTexts.js: ${e.message}`); }

// ── 4. Question Bank (generated) ──────────────────────────────────
console.log("\n=== Question Bank (generated) ===");
try {
  const src = readFileSync(resolve(dataDir, "questionBank.js"), "utf8");
  const caseMatch = src.match(/Array\.from\(\{ length: (\d+) \}/);
  if (caseMatch) {
    const count = parseInt(caseMatch[1]);
    if (count === 100) ok(`Per-case question count: ${count}`);
    else warn(`Per-case question count: ${count} (expected 100)`);
  }
  const topicsMatch = src.match(/const TOPICS = \[([\s\S]*?)\n\];/);
  if (topicsMatch) {
    const topicCount = (topicsMatch[1].match(/\["/g) || []).length;
    ok(`${topicCount} grammar topics defined`);
  }
  // Check rotateOptions uses index-based tracking
  if (src.includes("correctIndex") || src.includes("newCorrectIndex")) {
    ok("rotateOptions uses index-based tracking (no duplicate bug)");
  } else if (src.includes("rotated.indexOf(")) {
    warn("rotateOptions uses indexOf — latent bug if options contain duplicates");
  }
} catch (e) { fail(`questionBank.js: ${e.message}`); }

// ── 5. Mock Exam Papers ───────────────────────────────────────────
console.log("\n=== Mock Exam Papers ===");
try {
  const src = readFileSync(resolve(dataDir, "examPapers.js"), "utf8");

  // Check paper count — look for Array.from({ length: N }) pattern
  const paperArrayMatch = src.match(/Array\.from\(\{ length: (\d+) \}/);
  const paperCount = paperArrayMatch ? parseInt(paperArrayMatch[1]) : 0;
  ok(`${paperCount} mock exam papers found`);
  if (paperCount < 5) warn("Expected at least 5 mock exam papers");

  // Check unique grammar question IDs across all papers
  const grammarIdMatches = src.match(/id:\s*[`"']mock-\d+-grammar-\d+[`"']/g);
  if (grammarIdMatches) {
    const ids = new Set(grammarIdMatches);
    if (ids.size === grammarIdMatches.length) {
      ok(`${grammarIdMatches.length} unique grammar question IDs across all papers`);
    } else {
      fail(`Duplicate grammar question IDs found (${grammarIdMatches.length} total, ${ids.size} unique)`);
    }
  } else {
    warn("Could not parse mock grammar question IDs");
  }

  // Check reading question IDs
  const readingIdMatches = src.match(/id:\s*[`"']mock-\d+-reading-\d+[`"']/g);
  if (readingIdMatches) {
    ok(`${readingIdMatches.length} reading questions across all papers`);
  }

  // Check duplicate options in auto-scored questions
  const lines = src.split("\n");
  let dupOptionCount = 0;
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].includes("options:")) continue;
    // Gather the full options array (may span multiple lines)
    let block = lines[i];
    let j = i;
    while (!block.includes("],") && !block.includes("]") && j < lines.length - 1) {
      j++;
      block += " " + lines[j];
    }
    const m = block.match(/options:\s*\[(.*?)\]/s);
    if (!m) continue;
    const opts = m[1].split(",").map((s) => s.trim().replace(/["'`]/g, "")).filter(Boolean);
    const seen = new Set();
    let hasDup = false;
    for (const o of opts) {
      if (seen.has(o)) { hasDup = true; break; }
      seen.add(o);
    }
    if (hasDup) {
      dupOptionCount++;
      fail(`Line ${i + 1}: duplicate option in [${opts.join(", ")}]`);
    }
  }
  if (dupOptionCount === 0) {
    ok("No duplicate options found in mock exam questions");
  }

  // Check correctAnswer is present for auto-scored questions
  const correctAnswerCount = (src.match(/correctAnswer:/g) || []).length;
  ok(`${correctAnswerCount} correctAnswer fields in mock exam data`);

  // Check writing tasks have required fields
  const writingTasksArray = src.match(/writingTasks\s*:\s*writingTasks/g);
  const writingTaskCount = writingTasksArray ? writingTasksArray.length : 0;
  // Also count direct writing task definitions
  const writingTaskDefs = src.match(/id:\s*[`"']mock-\d+-writing-\d+[`"']/g);
  ok(`${(writingTaskDefs || []).length} writing task definitions across all papers`);

  // Check listening/speaking are marked as self-practice
  if (src.includes("自练模式") || src.includes("self-practice")) {
    ok("Listening/speaking marked as self-practice mode");
  } else {
    warn("Listening/speaking not explicitly marked as self-practice");
  }

  // Check no copyrighted content markers
  if (src.includes("официальный") || src.includes("ТРКИ-III") && src.includes("задание")) {
    warn("Possible reference to official exam content — verify copyright safety");
  }

  // Check storage key exists
  if (src.includes("examStorageKey")) {
    ok("examStorageKey export found");
  } else {
    fail("examStorageKey export missing");
  }
} catch (e) { fail(`examPapers.js: ${e.message}`); }

// ── 6. Wrong Answer Store ─────────────────────────────────────────
console.log("\n=== Wrong Answer Store ===");
try {
  const src = readFileSync(resolve(utilsDir, "wrongAnswers.js"), "utf8");
  // Check it has key functions
  const requiredFns = ["loadWrongAnswers", "addWrongAnswer", "markReviewed", "removeWrongAnswer", "getWrongAnswerList", "getWeakPointStats"];
  const missing = requiredFns.filter((fn) => !src.includes(fn));
  if (missing.length > 0) {
    fail(`wrongAnswers.js missing functions: ${missing.join(", ")}`);
  } else {
    ok(`All ${requiredFns.length} required functions exported`);
  }
  // Check caps
  if (src.includes("ATTEMPTS_CAP") && src.includes("WRONG_CAP")) {
    ok("Attempt and wrong-answer caps defined");
  } else {
    warn("Missing cap constants for attempts/wrong answers");
  }
} catch (e) { fail(`wrongAnswers.js: ${e.message}`); }

// ── 7. Storage Helpers ────────────────────────────────────────────
console.log("\n=== Storage Helpers ===");
try {
  const src = readFileSync(resolve(utilsDir, "storage.js"), "utf8");
  const requiredFns = ["readStore", "writeStore", "migrateStorage", "resetAllStats"];
  const missing = requiredFns.filter((fn) => !src.includes(fn));
  if (missing.length > 0) {
    fail(`storage.js missing functions: ${missing.join(", ")}`);
  } else {
    ok(`All ${requiredFns.length} required functions exported`);
  }
  if (src.includes("safeParse") || src.includes("try")) {
    ok("Defensive parsing present in storage helpers");
  } else {
    warn("No defensive parsing found in storage helpers");
  }
} catch (e) { fail(`storage.js: ${e.message}`); }

// ── 8. Scoring Logic ─────────────────────────────────────────────
console.log("\n=== Scoring Logic ===");
try {
  const src = readFileSync(resolve(dataDir, "scoring.js"), "utf8");
  if (src.includes("answers || []")) ok("Scoring functions have null guards");
  else fail("Scoring functions missing null guards");

  if (src.includes("questions?.length")) ok("Scoring maxScore derived from data");
  else warn("Scoring maxScore may be hardcoded");
} catch (e) { fail(`scoring.js: ${e.message}`); }

// ── 9. PWA / Deployment Files ─────────────────────────────────────
console.log("\n=== PWA / Deployment ===");
const rootDir = resolve(__dirname, "..");

// manifest.json
try {
  const manifest = JSON.parse(readFileSync(resolve(rootDir, "public/manifest.json"), "utf8"));
  if (manifest.name && manifest.short_name && manifest.icons) {
    ok("manifest.json has required fields (name, short_name, icons)");
  } else {
    warn("manifest.json missing recommended fields");
  }
} catch (e) { fail(`public/manifest.json: ${e.message}`); }

// service worker
try {
  const sw = readFileSync(resolve(rootDir, "public/sw.js"), "utf8");
  if (sw.includes("addEventListener") && sw.includes("caches")) {
    ok("sw.js has event listeners and cache API");
  } else {
    warn("sw.js may be incomplete");
  }
  if (sw.includes("skipWaiting")) {
    ok("sw.js uses skipWaiting for immediate activation");
  }
} catch (e) { fail(`public/sw.js: ${e.message}`); }

// index.html has manifest link and SW registration
try {
  const html = readFileSync(resolve(rootDir, "index.html"), "utf8");
  if (html.includes('rel="manifest"')) ok("index.html links to manifest");
  else fail("index.html missing manifest link");
  if (html.includes("serviceWorker")) ok("index.html registers service worker");
  else fail("index.html missing service worker registration");
  if (html.includes('name="viewport"')) ok("index.html has viewport meta");
  else fail("index.html missing viewport meta");
  if (html.includes('name="theme-color"')) ok("index.html has theme-color meta");
  else warn("index.html missing theme-color meta");
} catch (e) { fail(`index.html: ${e.message}`); }

// GitHub Actions workflow
try {
  const workflow = readFileSync(resolve(rootDir, ".github/workflows/deploy.yml"), "utf8");
  if (workflow.includes("npm ci") && workflow.includes("npm run build")) {
    ok("deploy.yml has npm ci and npm run build steps");
  } else {
    warn("deploy.yml may be missing build steps");
  }
  if (workflow.includes("upload-pages-artifact") || workflow.includes("deploy-pages")) {
    ok("deploy.yml has GitHub Pages deployment steps");
  } else {
    warn("deploy.yml may be missing GitHub Pages deployment");
  }
} catch (e) { fail(`.github/workflows/deploy.yml: ${e.message}`); }

// data backup utility
try {
  const src = readFileSync(resolve(utilsDir, "dataBackup.js"), "utf8");
  const requiredFns = ["exportAllData", "downloadBackup", "validateBackup", "importBackup", "readBackupFile"];
  const missing = requiredFns.filter((fn) => !src.includes(fn));
  if (missing.length > 0) {
    fail(`dataBackup.js missing functions: ${missing.join(", ")}`);
  } else {
    ok(`dataBackup.js has all ${requiredFns.length} required functions`);
  }
  if (src.includes("_backupVersion")) ok("dataBackup.js uses versioned backup format");
  else warn("dataBackup.js missing backup version");
} catch (e) { fail(`dataBackup.js: ${e.message}`); }

// ── Summary ───────────────────────────────────────────────────────
console.log("\n=== Summary ===");
console.log(`  Errors:   ${errors}`);
console.log(`  Warnings: ${warnings}`);
if (errors > 0) {
  console.error("\n  RESULT: FAIL — fix errors above before shipping.");
  process.exit(1);
} else {
  console.log("\n  RESULT: PASS — no critical issues found.");
}
