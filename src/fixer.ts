import fs from "fs";
import path from "path";

const CSS_EXTS = new Set([".css", ".scss"]);
const JS_EXTS = new Set([".js", ".jsx", ".ts", ".tsx"]);

const RN_MAP: Record<string, string> = {
  marginLeft: "marginStart",
  marginRight: "marginEnd",
  paddingLeft: "paddingStart",
  paddingRight: "paddingEnd",
  borderLeftWidth: "borderStartWidth",
  borderRightWidth: "borderEndWidth",
  borderLeftColor: "borderStartColor",
  borderRightColor: "borderEndColor",
  left: "start",
  right: "end"
};

const RN_REGEX = new RegExp(`\\b(${Object.keys(RN_MAP).join("|")})(\\s*:)`, "g");
const CLASS_ATTR_REGEX = /(className\s*=\s*)(?:"([^"]*)"|'([^']*)'|\{\s*\`([^\`]*)\`\s*\})/g;
const TW_TOKEN_REGEX = /(^|\s)((?:[a-z0-9-]+:)*(?:ml|mr|pl|pr|left|right|text-left|text-right)(?:-[a-zA-Z0-9[\]./%-]+)?)(?=\s|$)/g;

function fixTailwindToken(token: string): string {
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

export function fixContent(
  content: string,
  extension: string,
  ignoreRules: Set<string> = new Set()
): { content: string; replacements: number } {
  const eol = content.includes("\r\n") ? "\r\n" : "\n";
  const lines = content.split(/\r?\n/);
  let replacements = 0;

  const updatedLines = lines.map((line) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*")) {
      return line;
    }

    let next = line;

    if (CSS_EXTS.has(extension)) {
      if (!ignoreRules.has("RTL001")) {
        next = next.replace(/\bmargin-(left|right)(\s*:)/gi, (_m, dir: string, colon: string) => {
          replacements += 1;
          return `margin-inline-${dir.toLowerCase() === "left" ? "start" : "end"}${colon}`;
        });
      }
      if (!ignoreRules.has("RTL002")) {
        next = next.replace(/\bpadding-(left|right)(\s*:)/gi, (_m, dir: string, colon: string) => {
          replacements += 1;
          return `padding-inline-${dir.toLowerCase() === "left" ? "start" : "end"}${colon}`;
        });
      }
      if (!ignoreRules.has("RTL003")) {
        next = next.replace(/(?<![a-zA-Z0-9-])(left|right)(\s*:)/gi, (_m, dir: string, colon: string) => {
          replacements += 1;
          return `inset-inline-${dir.toLowerCase() === "left" ? "start" : "end"}${colon}`;
        });
      }
      if (!ignoreRules.has("RTL004")) {
        next = next.replace(/\b(text-align\s*:\s*)(left|right)\b/gi, (_m, lead: string, dir: string) => {
          replacements += 1;
          return `${lead}${dir.toLowerCase() === "left" ? "start" : "end"}`;
        });
      }
    }

    if (JS_EXTS.has(extension)) {
      if (!ignoreRules.has("RTL005")) {
        next = next.replace(RN_REGEX, (full, prop: string, colon: string) => {
          if ((prop === "left" || prop === "right") && /textAlign/.test(next)) {
            return full;
          }
          replacements += 1;
          return `${RN_MAP[prop]}${colon}`;
        });
      }
      if (!ignoreRules.has("RTL006")) {
        next = next.replace(
          CLASS_ATTR_REGEX,
          (full, attrPrefix: string, dq?: string, sq?: string, bt?: string) => {
            const value = dq ?? sq ?? bt ?? "";
            const fixedValue = value.replace(TW_TOKEN_REGEX, (_m, space: string, token: string) => {
              const target = fixTailwindToken(token);
              if (target !== token) {
                replacements += 1;
              }
              return `${space}${target}`;
            });
            if (fixedValue === value) {
              return full;
            }
            if (dq !== undefined) return `${attrPrefix}"${fixedValue}"`;
            if (sq !== undefined) return `${attrPrefix}'${fixedValue}'`;
            return `${attrPrefix}{\`${fixedValue}\`}`;
          }
        );
      }
    }

    return next;
  });

  return { content: updatedLines.join(eol), replacements };
}

export function fixFile(filePath: string, ignoreRules: Set<string> = new Set()): number {
  const original = fs.readFileSync(filePath, "utf8");
  const extension = path.extname(filePath).toLowerCase();
  const result = fixContent(original, extension, ignoreRules);
  if (result.replacements > 0) {
    fs.writeFileSync(filePath, result.content, "utf8");
  }
  return result.replacements;
}
