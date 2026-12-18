import path from "path";
import { Issue } from "./types";

export function formatTextReport(issues: Issue[], cwd: string): string {
  if (issues.length === 0) {
    return "rtl-lint: no issues found.";
  }

  const grouped = new Map<string, Issue[]>();
  for (const issue of issues) {
    const rel = path.relative(cwd, issue.file) || issue.file;
    const list = grouped.get(rel) ?? [];
    list.push(issue);
    grouped.set(rel, list);
  }

  const lines: string[] = [];
  let errors = 0;
  let warnings = 0;

  for (const [file, fileIssues] of grouped.entries()) {
    lines.push(file);
    for (const issue of fileIssues) {
      if (issue.severity === "error") {
        errors += 1;
      } else {
        warnings += 1;
      }
      lines.push(
        `  ${issue.line}:${issue.column}  ${issue.severity}  ${issue.ruleId}  ${issue.message} (${issue.suggestion})`
      );
      lines.push(`    ${issue.snippet}`);
    }
    lines.push("");
  }

  lines.push(`Found ${issues.length} issue(s): ${errors} error(s), ${warnings} warning(s).`);
  return lines.join("\n");
}

export function formatJsonReport(issues: Issue[], cwd: string): string {
  const errors = issues.filter((i) => i.severity === "error").length;
  const warnings = issues.filter((i) => i.severity === "warning").length;

  return JSON.stringify(
    {
      summary: { total: issues.length, errors, warnings },
      issues: issues.map((issue) => ({
        ...issue,
        file: path.relative(cwd, issue.file) || issue.file
      }))
    },
    null,
    2
  );
}
