"use strict";
const CSS_EXTS = [".css", ".scss"];

function scanRegex(context, ruleId, severity, regex, message, suggestion) {
  const issues = [];
  context.lines.forEach((rawLine, index) => {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith("/*") || trimmed.startsWith("*") || trimmed.startsWith("//")) {
      return;
    }
    regex.lastIndex = 0;
    let match;
    while ((match = regex.exec(rawLine)) !== null) {
      issues.push({
        ruleId,
        severity,
        file: context.file,
        line: index + 1,
        column: match.index + 1,
        message: message(match),
        suggestion: suggestion(match),
        snippet: trimmed
      });
    }
  });
  return issues;
}

const cssRules = [
  {
    id: "RTL001",
    severity: "error",
    extensions: CSS_EXTS,
    check: (context) =>
      scanRegex(
        context,
        "RTL001",
        "error",
        /\bmargin-(left|right)\s*:/gi,
        (m) => `Avoid physical property margin-${m[1].toLowerCase()}.`,
        (m) => `Use margin-inline-${m[1].toLowerCase() === "left" ? "start" : "end"}:`
      )
  },
  {
    id: "RTL002",
    severity: "error",
    extensions: CSS_EXTS,
    check: (context) =>
      scanRegex(
        context,
        "RTL002",
        "error",
        /\bpadding-(left|right)\s*:/gi,
        (m) => `Avoid physical property padding-${m[1].toLowerCase()}.`,
        (m) => `Use padding-inline-${m[1].toLowerCase() === "left" ? "start" : "end"}:`
      )
  },
  {
    id: "RTL003",
    severity: "warning",
    extensions: CSS_EXTS,
    check: (context) =>
      scanRegex(
        context,
        "RTL003",
        "warning",
        /(?<![a-zA-Z0-9-])(left|right)\s*:/gi,
        (m) => `Avoid physical offset property ${m[1].toLowerCase()}.`,
        (m) => `Use inset-inline-${m[1].toLowerCase() === "left" ? "start" : "end"}:`
      )
  },
  {
    id: "RTL004",
    severity: "error",
    extensions: CSS_EXTS,
    check: (context) =>
      scanRegex(
        context,
        "RTL004",
        "error",
        /\btext-align\s*:\s*(left|right)\b/gi,
        (m) => `Avoid physical alignment text-align: ${m[1].toLowerCase()}.`,
        (m) => `Use text-align: ${m[1].toLowerCase() === "left" ? "start" : "end"}`
      )
  }
];

module.exports = { cssRules };
