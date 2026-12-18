"use strict";
const fs = require("fs");
const path = require("path");
const { DEFAULT_CONFIG, loadConfig } = require("./config");
const { fixContent, fixFile } = require("./fixer");
const { allRules } = require("./rules");
const { collectFiles } = require("./scanner");
const { formatTextReport, formatJsonReport } = require("./reporter");

function lintFile(filePath, ignoreRules = new Set()) {
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split(/\r?\n/);
  const extension = path.extname(filePath).toLowerCase();
  const context = { file: filePath, extension, lines };

  const issues = [];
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

function lintPath(targetPath, overrides) {
  const resolved = path.resolve(targetPath);
  const configDir = fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()
    ? resolved
    : path.dirname(resolved);
  const loaded = loadConfig(configDir);
  const config = {
    ignore: overrides?.ignore ?? loaded.ignore,
    extensions: overrides?.extensions ?? loaded.extensions,
    ignoreRules: overrides?.ignoreRules ?? loaded.ignoreRules
  };

  const ignoreSet = new Set(config.ignoreRules.map((id) => id.trim().toUpperCase()));
  const files = collectFiles(resolved, config);
  const issues = [];

  for (const file of files) {
    issues.push(...lintFile(file, ignoreSet));
  }
  return issues;
}

function fixPath(targetPath, overrides) {
  const resolved = path.resolve(targetPath);
  const configDir = fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()
    ? resolved
    : path.dirname(resolved);
  const loaded = loadConfig(configDir);
  const config = {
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

module.exports = {
  DEFAULT_CONFIG,
  loadConfig,
  fixContent,
  fixFile,
  fixPath,
  formatTextReport,
  formatJsonReport,
  lintFile,
  lintPath
};
