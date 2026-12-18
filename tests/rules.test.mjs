import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { fixContent, lintFile, lintPath } = require("../dist/index.js");

const fixturesDir = path.resolve("tests/fixtures");

test("detects CSS rules RTL001 to RTL004", () => {
  const issues = lintFile(path.join(fixturesDir, "sample.css"));
  const ids = issues.map((i) => i.ruleId);
  assert.deepEqual(ids, ["RTL001", "RTL002", "RTL003", "RTL004"]);
});

test("detects React Native, Tailwind, and JSX text rules RTL005 to RTL008", () => {
  const issues = lintFile(path.join(fixturesDir, "Sample.tsx"));
  const ids = new Set(issues.map((i) => i.ruleId));
  assert.ok(ids.has("RTL005"));
  assert.ok(ids.has("RTL006"));
  assert.ok(ids.has("RTL007"));
  assert.ok(ids.has("RTL008"));
  const rtl008 = issues.filter((i) => i.ruleId === "RTL008");
  assert.equal(rtl008.length, 1);
});

test("supports ignoring rules", () => {
  const issues = lintPath(fixturesDir, { ignoreRules: ["RTL007", "RTL008"] });
  assert.ok(issues.every((i) => i.ruleId !== "RTL007" && i.ruleId !== "RTL008"));
});

test("auto-fixes CSS directional properties", () => {
  const input = fs.readFileSync(path.join(fixturesDir, "sample.css"), "utf8");
  const result = fixContent(input, ".css");
  assert.equal(result.replacements, 4);
  assert.ok(result.content.includes("margin-inline-start: 16px;"));
  assert.ok(result.content.includes("padding-inline-end: 12px;"));
  assert.ok(result.content.includes("inset-inline-start: 0;"));
  assert.ok(result.content.includes("text-align: start;"));
});

test("auto-fixes React Native and Tailwind directional properties", () => {
  const input = fs.readFileSync(path.join(fixturesDir, "Sample.tsx"), "utf8");
  const result = fixContent(input, ".tsx");
  assert.equal(result.replacements, 5);
  assert.ok(result.content.includes("marginStart: 12,"));
  assert.ok(result.content.includes("paddingEnd: 8"));
  assert.ok(result.content.includes('className="ms-4 text-start md:pe-6"'));
});
