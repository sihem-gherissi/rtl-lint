import fs from "fs";
import path from "path";
import { loadConfig } from "./config";
import { fixFile } from "./fixer";
import { allRules } from "./rules";
import { collectFiles } from "./scanner";
import { FixResult, Issue, LinterConfig } from "./types";

export { FixResult, Issue, LinterConfig } from "./types";
export { loadConfig, DEFAULT_CONFIG } from "./config";
export { fixContent, fixFile } from "./fixer";
export { formatTextReport, formatJsonReport } from "./reporter";

export function lintFile(filePath: string, ignoreRules: Set<string> = new Set()): Issue[] {
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split(/\r?\n/);
  const extension = path.extname(filePath).toLowerCase();
  const context = { file: filePath, extension, lines };

  const issues: Issue[] = [];
  for (const rule of allRules) {
    if (ignoreRules.has(rule.id)) {
      continue;
    }
    if (!rule.extensions.includes(extension)) {
      continue;
    }
    issues.push(...rule.check(context));
  }
  return issues;
}

export function lintPath(targetPath: string, overrides?: Partial<LinterConfig>): Issue[] {
  const resolved = path.resolve(targetPath);
  const configDir = fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()
    ? resolved
    : path.dirname(resolved);
  const loaded = loadConfig(configDir);
  const config: LinterConfig = {
    ignore: overrides?.ignore ?? loaded.ignore,
    extensions: overrides?.extensions ?? loaded.extensions,
    ignoreRules: overrides?.ignoreRules ?? loaded.ignoreRules
  };

  const ignoreSet = new Set(config.ignoreRules.map((id) => id.trim().toUpperCase()));
  const files = collectFiles(resolved, config);
  const issues: Issue[] = [];

  for (const file of files) {
    issues.push(...lintFile(file, ignoreSet));
  }
  return issues;
}

export function fixPath(targetPath: string, overrides?: Partial<LinterConfig>): FixResult[] {
  const resolved = path.resolve(targetPath);
  const configDir = fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()
    ? resolved
    : path.dirname(resolved);
  const loaded = loadConfig(configDir);
  const config: LinterConfig = {
    ignore: overrides?.ignore ?? loaded.ignore,
    extensions: overrides?.extensions ?? loaded.extensions,
    ignoreRules: overrides?.ignoreRules ?? loaded.ignoreRules
  };

  const ignoreSet = new Set(config.ignoreRules.map((id) => id.trim().toUpperCase()));
  const files = collectFiles(resolved, config);

  return files.map((file) => {
    const replacements = fixFile(file, ignoreSet);
    return {
      file,
      replacements,
      updated: replacements > 0
    };
  });
}
