import { Rule } from "../types";
import { cssRules } from "./cssRules";
import { rnRules } from "./rnRules";
import { tailwindRules } from "./tailwindRules";
import { textRules } from "./textRules";

export const allRules: Rule[] = [
  ...cssRules,
  ...rnRules,
  ...tailwindRules,
  ...textRules
];
