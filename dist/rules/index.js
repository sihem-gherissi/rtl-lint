"use strict";
const { cssRules } = require("./cssRules");
const { rnRules } = require("./rnRules");
const { tailwindRules } = require("./tailwindRules");
const { textRules } = require("./textRules");

const allRules = [
  ...cssRules,
  ...rnRules,
  ...tailwindRules,
  ...textRules
];

module.exports = { allRules };
