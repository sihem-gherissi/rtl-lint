import fs from "fs";
import path from "path";
import { LinterConfig } from "./types";

export function collectFiles(targetPath: string, config: LinterConfig): string[] {
  const resolved = path.resolve(targetPath);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Path not found: ${targetPath}`);
  }

  const stats = fs.statSync(resolved);
  if (stats.isFile()) {
    const ext = path.extname(resolved).toLowerCase();
    return config.extensions.includes(ext) ? [resolved] : [];
  }

  const results: string[] = [];
  walk(resolved, config, results);
  return results;
}

function walk(dir: string, config: LinterConfig, results: string[]): void {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (config.ignore.includes(entry.name)) {
        continue;
      }
      walk(path.join(dir, entry.name), config, results);
      continue;
    }

    if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (config.extensions.includes(ext)) {
        results.push(path.join(dir, entry.name));
      }
    }
  }
}
