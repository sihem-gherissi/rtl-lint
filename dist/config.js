"use strict";
const fs = require("fs");
const path = require("path");

const DEFAULT_CONFIG = {
  ignore: ["node_modules", "dist", "build", ".git", "coverage", ".next", ".expo"],
  extensions: [".css", ".scss", ".js", ".jsx", ".ts", ".tsx"],
  ignoreRules: []
};

function loadConfig(startDir, explicitPath) {
  const configFile = explicitPath
    ? path.resolve(explicitPath)
    : path.join(startDir, ".rtllintrc.json");

  if (!fs.existsSync(configFile)) {
    return { ...DEFAULT_CONFIG };
  }

  const raw = JSON.parse(fs.readFileSync(configFile, "utf8"));
  return {
    ignore: Array.isArray(raw.ignore) ? raw.ignore : [...DEFAULT_CONFIG.ignore],
    extensions: Array.isArray(raw.extensions) ? raw.extensions : [...DEFAULT_CONFIG.extensions],
    ignoreRules: Array.isArray(raw.ignoreRules) ? raw.ignoreRules : []
  };
}

module.exports = { DEFAULT_CONFIG, loadConfig };
