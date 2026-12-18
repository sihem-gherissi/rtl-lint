#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { formatJsonReport, formatTextReport, lintPath, loadConfig } from "./index";
import { CliOptions } from "./types";

function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    targetPath: ".",
    json: false,
    ignoreRules: []
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--json") {
      options.json = true;
    } else if (arg === "--ignore-rules" && argv[i + 1]) {
      options.ignoreRules = argv[i + 1]
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean);
      i += 1;
    } else if (arg === "--config" && argv[i + 1]) {
      options.configPath = argv[i + 1];
      i += 1;
    } else if (arg === "--help" || arg === "-h") {
      process.stdout.write(
        "Usage: rtl-lint [path] [--json] [--ignore-rules RTL007,RTL008] [--config path]\n"
      );
      process.exit(0);
    } else if (!arg.startsWith("-")) {
      options.targetPath = arg;
    }
  }
  return options;
}

function main(): void {
  const options = parseArgs(process.argv.slice(2));
  const cwd = process.cwd();
  const resolved = path.resolve(options.targetPath);
  const configDir = fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()
    ? resolved
    : path.dirname(resolved);
  const baseConfig = loadConfig(configDir, options.configPath);
  const mergedIgnore = Array.from(new Set([...baseConfig.ignoreRules, ...options.ignoreRules]));

  const issues = lintPath(options.targetPath, {
    ignore: baseConfig.ignore,
    extensions: baseConfig.extensions,
    ignoreRules: mergedIgnore
  });

  const output = options.json
    ? formatJsonReport(issues, cwd)
    : formatTextReport(issues, cwd);

  process.stdout.write(`${output}\n`);
  const hasErrors = issues.some((issue) => issue.severity === "error");
  process.exit(hasErrors ? 1 : 0);
}

main();
