/**
 * Author: Sascha Speidel
 * Created: 2026-12-28
 * SPDX-License-Identifier: GPL-3.0-only
 */
import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(js.configs.recommended, ...tseslint.configs.strict, {
  files: ["**/*.ts"],
  rules: {
    // Names are camelCase. Properties are not checked, the API uses snake_case.
    "@typescript-eslint/naming-convention": [
      "error",
      // Constants of a module are written as in the Python code
      { selector: "variable", modifiers: ["const", "global"], format: ["camelCase", "UPPER_CASE"] },
      {
        selector: ["variable", "function", "parameter"],
        format: ["camelCase"],
        leadingUnderscore: "allow",
      },
      { selector: "typeLike", format: ["PascalCase"] },
    ],
  },
});
