import { Issue, Rule } from "../types";

const JS_EXTS = [".js", ".jsx", ".ts", ".tsx"];

const CLASS_ATTR_REGEX = /className\s*=\s*(?:"([^"]*)"|'([^']*)'|\{\s*\`([^\`]*)\`\s*\})/g;
const DIRECTIONAL_CLASS_REGEX = /(?:^|\s)((?:[a-z0-9-]+:)*(?:ml|mr|pl|pr|left|right|text-left|text-right)(?:-[a-zA-Z0-9[\]./%-]+)?)(?=\s|$)/g;

function suggestTailwindClass(token: string): string {
  const parts = token.split(":");
  const base = parts.pop() ?? token;
  const prefix = parts.length > 0 ? `${parts.join(":")}:` : "";

  if (base.startsWith("ml-")) return `${prefix}ms-${base.slice(3)}`;
  if (base.startsWith("mr-")) return `${prefix}me-${base.slice(3)}`;
  if (base.startsWith("pl-")) return `${prefix}ps-${base.slice(3)}`;
  if (base.startsWith("pr-")) return `${prefix}pe-${base.slice(3)}`;
  if (base.startsWith("left-")) return `${prefix}start-${base.slice(5)}`;
  if (base.startsWith("right-")) return `${prefix}end-${base.slice(6)}`;
  if (base === "text-left") return `${prefix}text-start`;
  if (base === "text-right") return `${prefix}text-end`;
  return token;
}

export const tailwindRules: Rule[] = [
  {
    id: "RTL006",
    severity: "error",
    extensions: JS_EXTS,
    check: (context) => {
      const issues: Issue[] = [];
      context.lines.forEach((rawLine, index) => {
        const trimmed = rawLine.trim();
        if (trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*")) {
          return;
        }
        CLASS_ATTR_REGEX.lastIndex = 0;
        let attrMatch: RegExpExecArray | null;
        while ((attrMatch = CLASS_ATTR_REGEX.exec(rawLine)) !== null) {
          const classValue = attrMatch[1] ?? attrMatch[2] ?? attrMatch[3] ?? "";
          DIRECTIONAL_CLASS_REGEX.lastIndex = 0;
          let clsMatch: RegExpExecArray | null;
          while ((clsMatch = DIRECTIONAL_CLASS_REGEX.exec(classValue)) !== null) {
            const token = clsMatch[1];
            const suggested = suggestTailwindClass(token);
            if (suggested === token) {
              continue;
            }
            issues.push({
              ruleId: "RTL006",
              severity: "error",
              file: context.file,
              line: index + 1,
              column: attrMatch.index + 1,
              message: `Avoid directional Tailwind class "${token}".`,
              suggestion: `Use "${suggested}" instead`,
              snippet: trimmed
            });
          }
        }
      });
      return issues;
    }
  }
];
