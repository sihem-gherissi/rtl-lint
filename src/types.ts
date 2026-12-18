export type Severity = "error" | "warning";

export interface Issue {
  ruleId: string;
  severity: Severity;
  file: string;
  line: number;
  column: number;
  message: string;
  suggestion: string;
  snippet: string;
}

export interface RuleContext {
  file: string;
  extension: string;
  lines: string[];
}

export interface Rule {
  id: string;
  severity: Severity;
  extensions: string[];
  check: (context: RuleContext) => Issue[];
}

export interface LinterConfig {
  ignore: string[];
  extensions: string[];
  ignoreRules: string[];
}

export interface FixResult {
  file: string;
  replacements: number;
  updated: boolean;
}

export interface CliOptions {
  targetPath: string;
  json: boolean;
  fix: boolean;
  ignoreRules: string[];
  configPath?: string;
}
