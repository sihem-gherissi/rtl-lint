import { Issue, Rule } from "../types";

const JSX_EXTS = [".jsx", ".tsx"];
const ARABIC_CHAR_REGEX = /[\u0600-\u06FF]/;
const JSX_TEXT_REGEX = />([^<>{]*[\u0600-\u06FF][^<>{]*)</g;
const BIDI_SENSITIVE_REGEX = /(?:[$€£%]|[A-Za-z]{2,}|\d+[.,/]\d+)/;
const ISOLATED_TAG_REGEX = /(dir\s*=\s*["']auto["']|<bdi\b|unicodeBidi|\u2066|\u2067|\u2068)/;

export const textRules: Rule[] = [
  {
    id: "RTL007",
    severity: "warning",
    extensions: JSX_EXTS,
    check: (context) => {
      const issues: Issue[] = [];
      context.lines.forEach((rawLine, index) => {
        const trimmed = rawLine.trim();
        if (trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*")) {
          return;
        }
        JSX_TEXT_REGEX.lastIndex = 0;
        let match: RegExpExecArray | null;
        while ((match = JSX_TEXT_REGEX.exec(rawLine)) !== null) {
          const text = match[1].trim();
          if (!ARABIC_CHAR_REGEX.test(text)) {
            continue;
          }
          issues.push({
            ruleId: "RTL007",
            severity: "warning",
            file: context.file,
            line: index + 1,
            column: match.index + 2,
            message: `Hardcoded Arabic text found: "${text}".`,
            suggestion: "Extract into an i18n translation helper such as t(...)",
            snippet: trimmed
          });
        }
      });
      return issues;
    }
  },
  {
    id: "RTL008",
    severity: "warning",
    extensions: JSX_EXTS,
    check: (context) => {
      const issues: Issue[] = [];
      context.lines.forEach((rawLine, index) => {
        const trimmed = rawLine.trim();
        if (trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*")) {
          return;
        }
        if (ISOLATED_TAG_REGEX.test(rawLine)) {
          return;
        }
        JSX_TEXT_REGEX.lastIndex = 0;
        let match: RegExpExecArray | null;
        while ((match = JSX_TEXT_REGEX.exec(rawLine)) !== null) {
          const text = match[1].trim();
          if (ARABIC_CHAR_REGEX.test(text) && BIDI_SENSITIVE_REGEX.test(text)) {
            issues.push({
              ruleId: "RTL008",
              severity: "warning",
              file: context.file,
              line: index + 1,
              column: match.index + 2,
              message: "Mixed Arabic and Latin/numeric/currency text without bidi isolation.",
              suggestion: 'Wrap with <bdi> or set dir="auto"',
              snippet: trimmed
            });
          }
        }
      });
      return issues;
    }
  }
];
