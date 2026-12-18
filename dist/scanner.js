"use strict";
const fs = require("fs");
const path = require("path");

function collectFiles(targetPath, config) {
  const resolved = path.resolve(targetPath);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Path not found: ${targetPath}`);
  }

  const stats = fs.statSync(resolved);
  if (stats.isFile()) {
    const ext = path.extname(resolved).toLowerCase();
    return config.extensions.includes(ext) ? [resolved] : [];
  }

  const results = [];
  walk(resolved, config, results);
  return results;
}

function walk(dir, config, results) {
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

module.exports = { collectFiles };
