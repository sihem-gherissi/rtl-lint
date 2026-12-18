"use strict";
const JS_EXTS = [".js", ".jsx", ".ts", ".tsx"];

const REPLACEMENTS = {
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

const RN_PROP_REGEX = new RegExp(`\\b(${Object.keys(REPLACEMENTS).join("|")})\\s*:`, "g");

const rnRules = [
  {
    id: "RTL005",
    severity: "error",
    extensions: JS_EXTS,
    check: (context) => {
      const issues = [];
      context.lines.forEach((rawLine, index) => {
        const trimmed = rawLine.trim();
        if (trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*")) {
          return;
        }
        RN_PROP_REGEX.lastIndex = 0;
        let match;
        while ((match = RN_PROP_REGEX.exec(rawLine)) !== null) {
          const prop = match[1];
          const replacement = REPLACEMENTS[prop];
          if ((prop === "left" || prop === "right") && /textAlign/.test(rawLine)) {
            continue;
          }
          issues.push({
            ruleId: "RTL005",
            severity: "error",
            file: context.file,
            line: index + 1,
            column: match.index + 1,
            message: `Avoid physical React Native style property "${prop}".`,
            suggestion: `Use "${replacement}" instead`,
            snippet: trimmed
          });
        }
      });
      return issues;
    }
  }
];

module.exports = { rnRules };
