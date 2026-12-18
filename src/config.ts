import fs from "fs";
import path from "path";
import { LinterConfig } from "./types";

export const DEFAULT_CONFIG: LinterConfig = {
  ignore: ["node_modules", "dist", "build", ".git", "coverage", ".next", ".expo"],
  extensions: [".css", ".scss", ".js", ".jsx", ".ts", ".tsx"],
  ignoreRules: []
};

export function loadConfig(startDir: string, explicitPath?: string): LinterConfig {
  const configFile = explicitPath
    ? path.resolve(explicitPath)
    : path.join(startDir, ".rtllintrc.json");

  if (!fs.existsSync(configFile)) {
    return { ...DEFAULT_CONFIG };
  }

  const raw = JSON.parse(fs.readFileSync(configFile, "utf8")) as Partial<LinterConfig>;
  return {
    ignore: Array.isArray(raw.ignore) ? raw.ignore : [...DEFAULT_CONFIG.ignore],
    extensions: Array.isArray(raw.extensions) ? raw.extensions : [...DEFAULT_CONFIG.extensions],
    ignoreRules: Array.isArray(raw.ignoreRules) ? raw.ignoreRules : []
  };
}
